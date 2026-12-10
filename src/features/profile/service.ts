import {
  answerAttemptSchema,
  profileStateSchema,
  validateSessionReferences,
  type AnswerAttempt,
  type LearningEvidence,
  type ProfileState,
  type SessionState,
  type BodyMissionProgress,
} from "@/types/contracts";
import { deriveMastery, type MasterySummary } from "@/features/rewards/mastery";
import type { ProfileCatalog } from "./catalog";
import { PROFILE_SCHEMA_VERSION } from "@/types/contracts";
import {
  type AttemptResult,
  type BodyMissionPlacementResult,
  type ConsumeAppleResult,
  type ConsumeWaterResult,
  type ExclusiveWriterLease,
  type LoadResult,
  type ProfileStatus,
  type PurchaseResult,
  type PurchaseWaterResult,
  type RecoveryPort,
  type SaveResult,
  type SnapshotStore,
  type StartRunResult,
  type WriterCoordinator,
  type WriterOwnership,
  type ProfilePort,
} from "./ports";
import { createSession } from "./sessions";
import { decodeSnapshot } from "./snapshot";
import { APPLE_ITEM_ID, APPLE_PRICE_STARS, WATER_ITEM_ID, WATER_PRICE_STARS } from "@/features/shop/catalog";
import { roundWords } from "@/features/learning/body-parts-mission";
import { AVAILABLE_COMPANION_IDS } from "@/features/avatar/catalog";
import { careGain, careLevel, careMeterFor, careTypes, roomTypes, shopPrice, starShopProduct, type RoomType } from "@/features/shop/star-catalog";

export function createEmptyProfile(): ProfileState {
  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    revision: 0,
    stars: 100,
    careStartedAt: Date.now(),
    inventory: {},
    ownedItemIds: [],
    equipment: {},
    learningEvidence: [],
    masteryPolicyVersion: "mastery-v1",
    activeSession: null,
    archivedSessions: [],
    processedAttemptIds: [],
    processedRewardKeys: [],
    rewardLedger: [],
    bodyMissionProgress: null,
    selectedCompanionId: null,
    legacyCompanion: null,
    companions: {},
  };
}

export class ProfileService implements ProfilePort, RecoveryPort {
  private readonly listeners = new Set<() => void>();
  private readonly initial: ProfileStatus = { status: "loading" };
  private state: ProfileStatus = this.initial;
  private persisted: ProfileState | null = null;
  private ownership: WriterOwnership | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private initialized = false;

  constructor(
    private readonly store: SnapshotStore,
    private readonly writer: WriterCoordinator,
    private readonly catalog: ProfileCatalog,
    private readonly now: () => string = () => new Date().toISOString(),
  ) {}

  getState = (): ProfileStatus => this.state;
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getMastery(nowIso = this.now()): MasterySummary[] {
    const snapshot =
      this.state.status === "ready"
        ? this.state.snapshot
        : this.state.status === "unsaved"
          ? this.state.pending
          : null;
    return snapshot ? deriveMastery(snapshot.learningEvidence, nowIso) : [];
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    this.publish(this.initial);
    try {
      this.ownership = await this.writer.acquire();
      const loaded = await this.store.load();
      if (loaded.status === "ready") {
        if (!this.validatePersistedSessions(loaded.snapshot)) {
          const raw = await this.store.exportRaw();
          this.publish({ status: "recovery", reason: "invalid-data", raw });
          return;
        }
        this.persisted = loaded.snapshot;
        if (this.lease() && loaded.snapshot.careStartedAt === undefined) {
          const now = Date.parse(this.now());
          const shop = loaded.snapshot.starShop;
          const care = { ...shop?.care };
          for (const label of careTypes) {
            const reading = care[label];
            if (typeof reading === "number") care[label] = { level: careLevel(reading, now), updatedAt: now };
          }
          await this.persist({
            ...loaded.snapshot, revision: loaded.snapshot.revision + 1, careStartedAt: now,
            ...(shop ? { starShop: { ...shop, care } } : {}),
          });
          return;
        }
        this.publishReady(loaded.snapshot);
        return;
      }
      if (loaded.status === "recovery") {
        this.publish(loaded);
        return;
      }
      const initial = createEmptyProfile();
      if (this.lease()) {
        const saved = await this.store.save(initial, null, this.lease()!);
        if (saved.status === "saved") {
          this.persisted = initial;
          this.publishReady(initial);
          return;
        }
        this.publish({ status: "unsaved", pending: initial, reason: saved.reason });
        return;
      }
      // A read-only tab may show a temporary zero profile, but cannot create or save it.
      this.publishReady(initial);
    } catch {
      this.publish({ status: "recovery", reason: "unavailable", raw: null });
    }
  }

  async submitAttempt(input: AnswerAttempt): Promise<AttemptResult> {
    return this.serial(async () => {
      if (this.state.status !== "ready")
        return { status: "rejected", reason: "not-ready" };
      const snapshot = this.state.snapshot as ProfileState;
      if (this.state.ownership !== "exclusive")
        return { status: "rejected", reason: "read-only" };
      const session = snapshot.activeSession;
      if (!session) return { status: "rejected", reason: "not-ready" };
      if (snapshot.processedAttemptIds.includes(input.attemptId)) {
        const recorded = [...snapshot.archivedSessions, session].find((run) =>
          run.results.some((attempt) => attempt.attemptId === input.attemptId),
        );
        return recorded
          ? {
              status: "duplicate",
              revision: snapshot.revision,
              session: recorded,
            }
          : { status: "rejected", reason: "invalid-attempt" };
      }
      const attemptShape = answerAttemptSchema.safeParse(input);
      if (!attemptShape.success || input.runId !== session.runId)
        return { status: "rejected", reason: "invalid-attempt" };
      const mission = this.catalog.getMission(session.missionId, session.missionVersion);
      if (!mission) return { status: "rejected", reason: "invalid-attempt" };
      let trustedSession: SessionState;
      try {
        trustedSession = validateSessionReferences(session, mission);
      } catch {
        return { status: "rejected", reason: "invalid-attempt" };
      }
      const question = mission.questions.find((q) => q.id === input.questionId);
      if (!question || trustedSession.questionStates[question.id] !== "available")
        return { status: "rejected", reason: "locked-question" };
      if (!trustedSession.optionsByQuestion[question.id]?.includes(input.selectedOptionId))
        return { status: "rejected", reason: "invalid-attempt" };
      const item = this.catalog.getLearningItem(question.learningItemId);
      if (!item || input.contentVersion !== item.contentVersion)
        return { status: "rejected", reason: "invalid-attempt" };
      const priorAttempts = trustedSession.results.filter(
        (attempt) => attempt.questionId === question.id,
      );
      if (input.attemptIndex !== priorAttempts.length + 1)
        return { status: "rejected", reason: "invalid-attempt" };

      const correct = input.selectedOptionId === question.correctOptionId;
      const attempt: AnswerAttempt = {
        ...input,
        correct,
        timestamp: this.now(),
        contentVersion: item.contentVersion,
      };
      const nextSession: SessionState = {
        ...trustedSession,
        questionStates: { ...trustedSession.questionStates },
        results: [...trustedSession.results, attempt],
      };
      const evidence: LearningEvidence[] = item.skillIds.map((skillId) => ({
        subjectId: item.subjectId,
        skillId,
        learningItemId: item.id,
        attempt,
      }));
      const next: ProfileState = {
        ...snapshot,
        revision: snapshot.revision + 1,
        learningEvidence: [...snapshot.learningEvidence, ...evidence],
        processedAttemptIds: [...snapshot.processedAttemptIds, attempt.attemptId],
        processedRewardKeys: [...snapshot.processedRewardKeys],
        rewardLedger: [...snapshot.rewardLedger],
      };
      if (correct) {
        nextSession.questionStates[question.id] = "solved";
        const rewardKey = `mission:${session.missionId}:${question.id}`;
        const previouslyEarned = snapshot.rewardLedger.some((entry) =>
          entry.kind === "question-solved" && entry.questionId === question.id &&
          snapshot.archivedSessions.some((run) => run.runId === entry.runId && run.missionId === session.missionId));
        if (!previouslyEarned) {
          this.addReward(next, {
            key: rewardKey,
            runId: session.runId,
            questionId: question.id,
            kind: "question-solved",
            amount: 1,
            timestamp: attempt.timestamp,
          });
        }
        const nextQuestionId = nextSession.questionOrder.find(
          (id) => nextSession.questionStates[id] !== "solved",
        );
        if (nextQuestionId)
          nextSession.questionStates[nextQuestionId] = "available";
      }
      const completed = nextSession.questionOrder.every(
        (id) => nextSession.questionStates[id] === "solved",
      );
      if (completed) {
        nextSession.status = "completed";
        next.archivedSessions = [...next.archivedSessions, nextSession];
        next.activeSession = null;
      } else {
        next.activeSession = nextSession;
      }
      const result = await this.persist(next);
      return result.status === "saved"
        ? { status: "accepted", revision: result.revision, session: nextSession }
        : result;
    });
  }

  async startRun(input: {
    missionId: string;
    missionVersion: string;
    confirmReplacement: boolean;
  }): Promise<StartRunResult> {
    return this.serial(async () => {
      if (this.state.status !== "ready") return { status: "unsaved" };
      if (this.state.ownership !== "exclusive" || !this.lease())
        return { status: "read-only" };
      const current = this.state.snapshot as ProfileState;
      if (current.activeSession && !input.confirmReplacement)
        return { status: "confirmation-required" };
      const mission = this.catalog.getMission(input.missionId, input.missionVersion);
      if (!mission) return { status: "unavailable" };
      const seed = crypto.randomUUID();
      const run = createSession(mission, crypto.randomUUID(), seed);
      const archived = current.activeSession
        ? [{ ...current.activeSession, status: "abandoned" as const }]
        : [];
      const next = profileStateSchema.parse({
        ...current,
        revision: current.revision + 1,
        activeSession: run,
        archivedSessions: [...current.archivedSessions, ...archived],
      });
      const saved = await this.persist(next);
      return saved.status === "saved"
        ? { status: "started", session: run }
        : { status: "unsaved" };
    });
  }

  async startBodyMission(): Promise<{ status: "started"; progress: BodyMissionProgress } | { status: "read-only" | "not-ready" | "unsaved" }> {
    return this.serial(async () => {
      if (this.state.status !== "ready") return { status: "not-ready" };
      if (this.state.ownership !== "exclusive" || !this.lease()) return { status: "read-only" };
      const current = this.state.snapshot as ProfileState;
      const previous = current.bodyMissionProgress;
      if (previous?.status === "active") return { status: "started", progress: previous };
      const progress: BodyMissionProgress = {
        runId: crypto.randomUUID(),
        demoSeen: previous?.demoSeen ?? false,
        round: 1,
        placedWordIds: [],
        assistedWordIds: [],
        status: "active",
      };
      const saved = await this.persist(profileStateSchema.parse({ ...current, revision: current.revision + 1, bodyMissionProgress: progress }));
      return saved.status === "saved" ? { status: "started", progress } : { status: "unsaved" };
    });
  }

  async setBodyMissionDemoSeen(): Promise<boolean> {
    return this.serial(async () => {
      if (this.state.status !== "ready" || this.state.ownership !== "exclusive" || !this.lease()) return false;
      const current = this.state.snapshot as ProfileState;
      const progress = current.bodyMissionProgress;
      if (!progress || progress.demoSeen) return Boolean(progress?.demoSeen);
      const saved = await this.persist(profileStateSchema.parse({ ...current, revision: current.revision + 1, bodyMissionProgress: { ...progress, demoSeen: true } }));
      return saved.status === "saved";
    });
  }

  async placeBodyMissionWord(wordId: string, expectedRound: 1 | 2, assisted = false): Promise<BodyMissionPlacementResult> {
    return this.serial(async () => {
      if (this.state.status !== "ready" || this.state.ownership !== "exclusive" || !this.lease()) return { status: "rejected" };
      const current = this.state.snapshot as ProfileState;
      const progress = current.bodyMissionProgress;
      const validWords = roundWords(expectedRound).map((word) => word.id);
      if (!progress || progress.status !== "active" || progress.round !== expectedRound || !validWords.includes(wordId)) return { status: "rejected" };
      if (progress.placedWordIds.includes(wordId)) return { status: "duplicate", progress, stars: current.stars };
      const placedWordIds = [...progress.placedWordIds, wordId];
      const assistedWordIds = assisted && !progress.assistedWordIds.includes(wordId) ? [...progress.assistedWordIds, wordId] : progress.assistedWordIds;
      const next = profileStateSchema.parse({ ...current, revision: current.revision + 1, bodyMissionProgress: { ...progress, placedWordIds, assistedWordIds } });
      const completeRound = validWords.every((word) => placedWordIds.includes(word));
      const legacyRoundEarned = current.rewardLedger.some(({ kind, key }) =>
        kind === "body-round-complete" && key.endsWith(`:round-${expectedRound}`));
      if (!assisted && !legacyRoundEarned) {
        this.addReward(next, {
          key: `body-parts:${expectedRound}:${wordId}`, runId: progress.runId,
          kind: "question-solved", amount: 1, timestamp: this.now(),
        });
      }
      if (completeRound && expectedRound === 2)
        next.bodyMissionProgress = { ...next.bodyMissionProgress!, status: "completed" };
      const saved = await this.persist(next);
      if (saved.status !== "saved") return { status: "unsaved" };
      return { status: completeRound ? expectedRound === 2 ? "mission-complete" : "round-complete" : "placed", progress: next.bodyMissionProgress!, stars: next.stars };
    });
  }

  async continueBodyMission(): Promise<boolean> {
    return this.serial(async () => {
      if (this.state.status !== "ready" || this.state.ownership !== "exclusive" || !this.lease()) return false;
      const current = this.state.snapshot as ProfileState;
      const progress = current.bodyMissionProgress;
      if (!progress || progress.round !== 1 || progress.status !== "active" || !roundWords(1).every(({ id }) => progress.placedWordIds.includes(id))) return false;
      const saved = await this.persist(profileStateSchema.parse({ ...current, revision: current.revision + 1, bodyMissionProgress: { ...progress, round: 2 } }));
      return saved.status === "saved";
    });
  }

  async importLegacyCompanion(friend: { avatarId: string; name: string; birthday: string }): Promise<boolean> {
    return this.serial(async () => {
      if (this.state.status !== "ready" || this.state.ownership !== "exclusive" || !this.lease()) return false;
      const current = this.state.snapshot as ProfileState;
      if (current.legacyCompanion || current.selectedCompanionId) return true;
      const parsed = profileStateSchema.safeParse({ ...current, revision: current.revision + 1, legacyCompanion: friend, companions: { ...current.companions, [friend.avatarId]: { name: friend.name, birthday: friend.birthday } }, selectedCompanionId: friend.avatarId === "dragon" ? "dragon" : null });
      if (!parsed.success) return false;
      return (await this.persist(parsed.data)).status === "saved";
    });
  }

  async selectCompanion(id: string, name?: string, birthday?: string): Promise<boolean> {
    return this.serial(async () => {
      if (this.state.status !== "ready" || this.state.ownership !== "exclusive" || !this.lease()) return false;
      if (!AVAILABLE_COMPANION_IDS.includes(id)) return false;
      const current = this.state.snapshot as ProfileState;
      const previous = current.companions[id];
      const nextName = name?.trim() || previous?.name;
      const nextBirthday = previous?.birthday ?? birthday;
      if (!nextName || !nextBirthday) return false;
      const parsed = profileStateSchema.safeParse({ ...current, revision: current.revision + 1, selectedCompanionId: id, companions: { ...current.companions, [id]: { name: nextName, birthday: nextBirthday } } });
      if (!parsed.success) return false;
      return (await this.persist(parsed.data)).status === "saved";
    });
  }

  async earnPracticeStar(question: readonly unknown[]): Promise<boolean> {
    const bytes = new TextEncoder().encode(JSON.stringify(question));
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    const key = `practice:${Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
    return this.serial(async () => {
      if (this.state.status !== "ready" || this.state.ownership !== "exclusive" || !this.lease()) return false;
      const current = this.state.snapshot as ProfileState;
      if (current.processedRewardKeys.includes(key)) return false;
      const next = {
        ...current, revision: current.revision + 1,
        processedRewardKeys: [...current.processedRewardKeys], rewardLedger: [...current.rewardLedger],
      };
      this.addReward(next, { key, runId: key, kind: "practice-question", amount: 1, timestamp: this.now() });
      return (await this.persist(next)).status === "saved";
    });
  }

  async useStarShopItem(itemId: string): Promise<"saved" | "already-clean" | "already-fed" | "insufficient-stars" | "unavailable"> {
    return this.serial(async () => {
      if (this.state.status !== "ready" || this.state.ownership !== "exclusive" || !this.lease())
        return "unavailable";
      const item = starShopProduct(itemId);
      if (!item) return "unavailable";
      const current = this.state.snapshot as ProfileState;
      const shop = current.starShop ?? { room: {}, care: {} };
      const now = Date.now();
      const meter = careMeterFor(item);
      const consumable = meter !== "Happiness";
      const owned = !consumable && current.ownedItemIds.includes(item.id);
      const level = careLevel(shop.care[meter], now, current.careStartedAt);
      if (consumable && level === 100) return meter === "Cleanliness" ? "already-clean" : "already-fed";
      const price = shopPrice(item, level, owned);
      if (price > current.stars) return "insufficient-stars";
      const gain = careGain(item, level, owned);
      const care = { ...shop.care };
      for (const label of careTypes) {
        const reading = care[label];
        if (typeof reading === "number") care[label] = { level: careLevel(reading, now), updatedAt: now };
      }
      if (gain) care[meter] = { level: level + gain, updatedAt: now };
      const room = roomTypes.includes(item.category as RoomType)
        ? { ...shop.room, [item.category.toLowerCase()]: item.id }
        : shop.room;
      const next = profileStateSchema.parse({
        ...current,
        revision: current.revision + 1,
        stars: current.stars - price,
        careStartedAt: current.careStartedAt ?? now,
        ownedItemIds: consumable || owned || price === 0 ? current.ownedItemIds : [...current.ownedItemIds, item.id],
        starShop: { room, care },
      });
      return (await this.persist(next)).status === "saved" ? "saved" : "unavailable";
    });
  }

  async purchaseApple(): Promise<PurchaseResult> {
    return this.serial(async () => {
      if (this.state.status !== "ready") return { status: "not-ready" };
      if (this.state.ownership !== "exclusive" || !this.lease())
        return { status: "read-only" };
      const current = this.state.snapshot as ProfileState;
      if (current.stars < APPLE_PRICE_STARS) return { status: "insufficient-stars" };
      const appleCount = (current.inventory[APPLE_ITEM_ID] ?? 0) + 1;
      const next = profileStateSchema.parse({
        ...current,
        revision: current.revision + 1,
        stars: current.stars - APPLE_PRICE_STARS,
        inventory: {
          ...current.inventory,
          [APPLE_ITEM_ID]: appleCount,
        },
      });
      const saved = await this.persist(next);
      return saved.status === "saved"
        ? { status: "purchased", stars: next.stars, appleCount }
        : { status: "unsaved", reason: saved.reason };
    });
  }

  async consumeApple(): Promise<ConsumeAppleResult> {
    return this.serial(async () => {
      if (this.state.status !== "ready") return { status: "not-ready" };
      if (this.state.ownership !== "exclusive" || !this.lease())
        return { status: "read-only" };
      const current = this.state.snapshot as ProfileState;
      const appleCount = current.inventory[APPLE_ITEM_ID] ?? 0;
      if (appleCount < 1) return { status: "empty" };
      const remaining = appleCount - 1;
      const next = profileStateSchema.parse({
        ...current,
        revision: current.revision + 1,
        inventory: { ...current.inventory, [APPLE_ITEM_ID]: remaining },
      });
      const saved = await this.persist(next);
      return saved.status === "saved"
        ? { status: "consumed", appleCount: remaining }
        : { status: "unsaved", reason: saved.reason };
    });
  }

  async purchaseWater(): Promise<PurchaseWaterResult> {
    return this.serial(async () => {
      if (this.state.status !== "ready") return { status: "not-ready" };
      if (this.state.ownership !== "exclusive" || !this.lease())
        return { status: "read-only" };
      const current = this.state.snapshot as ProfileState;
      if (current.stars < WATER_PRICE_STARS) return { status: "insufficient-stars" };
      const waterCount = (current.inventory[WATER_ITEM_ID] ?? 0) + 1;
      const next = profileStateSchema.parse({
        ...current,
        revision: current.revision + 1,
        stars: current.stars - WATER_PRICE_STARS,
        inventory: { ...current.inventory, [WATER_ITEM_ID]: waterCount },
      });
      const saved = await this.persist(next);
      return saved.status === "saved"
        ? { status: "purchased", stars: next.stars, waterCount }
        : { status: "unsaved", reason: saved.reason };
    });
  }

  async consumeWater(): Promise<ConsumeWaterResult> {
    return this.serial(async () => {
      if (this.state.status !== "ready") return { status: "not-ready" };
      if (this.state.ownership !== "exclusive" || !this.lease())
        return { status: "read-only" };
      const current = this.state.snapshot as ProfileState;
      const waterCount = current.inventory[WATER_ITEM_ID] ?? 0;
      if (waterCount < 1) return { status: "empty" };
      const remaining = waterCount - 1;
      const next = profileStateSchema.parse({
        ...current,
        revision: current.revision + 1,
        inventory: { ...current.inventory, [WATER_ITEM_ID]: remaining },
      });
      const saved = await this.persist(next);
      return saved.status === "saved"
        ? { status: "consumed", waterCount: remaining }
        : { status: "unsaved", reason: saved.reason };
    });
  }

  async abandonRun(confirmation: { confirmedAbandonment: true }): Promise<SaveResult> {
    if (!confirmation.confirmedAbandonment)
      return { status: "unsaved", reason: "invalid-data" };
    return this.serial(async () => {
      if (this.state.status !== "ready")
        return { status: "unsaved", reason: "unavailable" };
      if (this.state.ownership !== "exclusive" || !this.lease())
        return { status: "unsaved", reason: "conflict" };
      const current = this.state.snapshot as ProfileState;
      if (!current.activeSession)
        return { status: "unsaved", reason: "invalid-data" };
      const next = profileStateSchema.parse({
        ...current,
        revision: current.revision + 1,
        activeSession: null,
        archivedSessions: [
          ...current.archivedSessions,
          { ...current.activeSession, status: "abandoned" },
        ],
      });
      return this.persist(next);
    });
  }

  async retry(): Promise<LoadResult | SaveResult> {
    return this.serial(async () => {
      if (this.state.status === "unsaved" && this.persisted) {
        if (!this.lease()) await this.acquire();
        const lease = this.lease();
        if (!lease) return { status: "unsaved", reason: "conflict" };
        const pending = this.state.pending as ProfileState;
        const saved = await this.store.save(pending, this.persisted.revision, lease);
        if (saved.status === "saved") {
          this.persisted = pending;
          this.publishReady(pending);
        } else if (saved.reason === "conflict") {
          const latest = await this.store.load();
          await this.publishLoad(latest);
        }
        return saved;
      }
      await this.acquire();
      const loaded = await this.store.load();
      await this.publishLoad(loaded);
      return loaded;
    });
  }

  async restoreBackup(): Promise<LoadResult | SaveResult> {
    return this.serial(async () => {
      await this.acquire();
      const lease = this.lease();
      if (!lease) return { status: "unsaved", reason: "conflict" };
      const result = await this.store.restoreBackup(lease);
      await this.publishLoad(result);
      return result;
    });
  }

  async exportRaw(): Promise<string | null> {
    if (this.state.status === "unsaved")
      return JSON.stringify(this.state.pending, null, 2);
    if (this.state.status === "recovery" && this.state.raw !== null)
      return this.state.raw;
    return this.store.exportRaw();
  }

  async importSnapshot(raw: string): Promise<LoadResult> {
    return this.serial(async () => {
      await this.acquire();
      const lease = this.lease();
      if (!lease)
        return { status: "recovery", reason: "conflict", raw };
      const decoded = decodeSnapshot(raw);
      if (decoded.status === "recovery") {
        this.publish(decoded);
        return decoded;
      }
      if (decoded.status !== "ready")
        return { status: "recovery", reason: "invalid-data", raw };
      if (!this.validatePersistedSessions(decoded.snapshot)) {
        const invalid = { status: "recovery" as const, reason: "invalid-data" as const, raw };
        this.publish(invalid);
        return invalid;
      }
      const imported = await this.store.importSnapshot(raw, lease);
      await this.publishLoad(imported);
      return imported;
    });
  }

  async reset(confirmation: { confirmedDataLoss: true }): Promise<LoadResult> {
    if (!confirmation.confirmedDataLoss)
      return { status: "recovery", reason: "invalid-data", raw: null };
    return this.serial(async () => {
      await this.acquire();
      const lease = this.lease();
      if (!lease) return { status: "recovery", reason: "conflict", raw: null };
      const cleared = await this.store.clear(lease);
      if (cleared.status !== "saved")
        return { status: "recovery", reason: cleared.reason, raw: null };
      this.persisted = null;
      const empty = createEmptyProfile();
      const saved = await this.store.save(empty, null, lease);
      if (saved.status !== "saved") {
        this.publish({ status: "unsaved", pending: empty, reason: saved.reason });
        return { status: "recovery", reason: saved.reason, raw: null };
      }
      this.persisted = empty;
      this.publishReady(empty);
      return { status: "ready", snapshot: empty };
    });
  }

  dispose(): void {
    if (this.ownership?.status === "exclusive") this.ownership.lease.release();
    this.ownership = null;
    const writer = this.writer as WriterCoordinator & { dispose?: () => void };
    writer.dispose?.();
  }

  private addReward(
    state: ProfileState,
    reward: ProfileState["rewardLedger"][number],
  ): void {
    if (state.processedRewardKeys.includes(reward.key)) return;
    state.processedRewardKeys.push(reward.key);
    state.rewardLedger.push(reward);
    state.stars += reward.amount;
  }

  private async persist(next: ProfileState): Promise<SaveResult> {
    const lease = this.lease();
    const prior = this.persisted;
    if (!lease || !prior)
      return { status: "unsaved", reason: "conflict" };
    const saved = await this.store.save(next, prior.revision, lease);
    if (saved.status === "saved") {
      this.persisted = next;
      this.publishReady(next);
      return saved;
    }
    this.publish({ status: "unsaved", pending: next, reason: saved.reason });
    return saved;
  }

  private validatePersistedSessions(snapshot: ProfileState): boolean {
    const sessions = [
      ...snapshot.archivedSessions,
      ...(snapshot.activeSession ? [snapshot.activeSession] : []),
    ];
    const sessionAttempts = new Map<string, AnswerAttempt>();
    const expectedEvidence = new Map<string, AnswerAttempt>();
    for (const session of sessions) {
      const mission = this.catalog.getMission(session.missionId, session.missionVersion);
      if (!mission) return false;
      try {
        const checked = validateSessionReferences(session, mission);
        for (const attempt of checked.results) {
          const question = mission.questions.find((q) => q.id === attempt.questionId);
          const item = question
            ? this.catalog.getLearningItem(question.learningItemId)
            : null;
          if (
            !question ||
            !item ||
            attempt.contentVersion !== item.contentVersion ||
            attempt.correct !== (attempt.selectedOptionId === question.correctOptionId)
          )
            return false;
          sessionAttempts.set(attempt.attemptId, attempt);
          for (const skillId of item.skillIds) {
            const key = `${attempt.attemptId}\u0000${item.subjectId}\u0000${skillId}\u0000${item.id}`;
            expectedEvidence.set(key, attempt);
          }
        }
      } catch {
        return false;
      }
    }
    const actualEvidence = new Map(
      snapshot.learningEvidence.map((entry) => [
        `${entry.attempt.attemptId}\u0000${entry.subjectId}\u0000${entry.skillId}\u0000${entry.learningItemId}`,
        entry.attempt,
      ]),
    );
    const sameIds = (left: readonly string[], right: Iterable<string>) => {
      const rightSet = new Set(right);
      return left.length === rightSet.size && left.every((id) => rightSet.has(id));
    };
    if (
      !sameIds(snapshot.processedAttemptIds, sessionAttempts.keys()) ||
      !sameIds(
        snapshot.processedAttemptIds,
        [...actualEvidence.values()].map((attempt) => attempt.attemptId),
      ) ||
      expectedEvidence.size !== actualEvidence.size
    )
      return false;
    for (const [key, expected] of expectedEvidence) {
      const actual = actualEvidence.get(key);
      if (
        !actual ||
        actual.runId !== expected.runId ||
        actual.questionId !== expected.questionId ||
        actual.attemptIndex !== expected.attemptIndex ||
        actual.selectedOptionId !== expected.selectedOptionId ||
        actual.correct !== expected.correct ||
        actual.helpUsed !== expected.helpUsed ||
        actual.timestamp !== expected.timestamp ||
        actual.contentVersion !== expected.contentVersion
      )
        return false;
    }
    return true;
  }

  private async acquire(): Promise<void> {
    if (this.ownership?.status === "exclusive") {
      this.ownership.lease.release();
    }
    this.ownership = await this.writer.acquire();
  }

  private lease(): ExclusiveWriterLease | null {
    if (this.ownership?.status !== "exclusive") return null;
    return this.ownership.lease.isActive() ? this.ownership.lease : null;
  }

  private async publishLoad(result: LoadResult): Promise<void> {
    if (result.status === "ready") {
      if (!this.validatePersistedSessions(result.snapshot)) {
        const raw = await this.store.exportRaw();
        this.publish({ status: "recovery", reason: "invalid-data", raw });
        return;
      }
      this.persisted = result.snapshot;
      this.publishReady(result.snapshot);
      return;
    }
    if (result.status === "empty") {
      const empty = createEmptyProfile();
      const lease = this.lease();
      if (lease) {
        const saved = await this.store.save(empty, null, lease);
        if (saved.status === "saved") {
          this.persisted = empty;
          this.publishReady(empty);
        } else this.publish({ status: "unsaved", pending: empty, reason: saved.reason });
      } else this.publishReady(empty);
      return;
    }
    this.publish(result);
  }

  private publishReady(snapshot: ProfileState): void {
    this.publish({
      status: "ready",
      snapshot,
      ownership: this.lease() ? "exclusive" : "read-only",
    });
  }

  private publish(next: ProfileStatus): void {
    this.state = next;
    for (const listener of this.listeners) listener();
  }

  private serial<T>(work: () => Promise<T>): Promise<T> {
    const current = this.queue.then(work, work);
    this.queue = current.then(
      () => undefined,
      () => undefined,
    );
    return current;
  }
}
