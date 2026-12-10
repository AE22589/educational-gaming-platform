import { describe, expect, it } from "vitest";
import type { ProfileState } from "@/types/contracts";
import type {
  ExclusiveWriterLease,
  LoadResult,
  SaveResult,
  SnapshotStore,
  WriterCoordinator,
  WriterOwnership,
} from "./ports";
import { createEmptyProfile, ProfileService } from "./service";
import { EMPTY_CONTENT_BUNDLE, ValidatedProfileCatalog } from "./catalog";

class MemorySnapshotStore implements SnapshotStore {
  value: ProfileState | null;
  failNextSave = false;

  constructor(initial: ProfileState | null = null) {
    this.value = initial;
  }

  async load(): Promise<LoadResult> {
    return this.value
      ? { status: "ready", snapshot: structuredClone(this.value) }
      : { status: "empty" };
  }

  async save(
    snapshot: ProfileState,
    expectedRevision: number | null,
    lease: ExclusiveWriterLease,
  ): Promise<SaveResult> {
    if (!lease.isActive()) return { status: "unsaved", reason: "conflict" };
    if (this.failNextSave) {
      this.failNextSave = false;
      return { status: "unsaved", reason: "unavailable" };
    }
    if (
      expectedRevision === null
        ? this.value !== null
        : this.value?.revision !== expectedRevision
    )
      return { status: "unsaved", reason: "conflict" };
    this.value = structuredClone(snapshot);
    return { status: "saved", revision: snapshot.revision };
  }

  async restoreBackup(): Promise<LoadResult> {
    return this.value
      ? { status: "ready", snapshot: structuredClone(this.value) }
      : { status: "empty" };
  }

  async importSnapshot(raw: string): Promise<LoadResult> {
    return { status: "recovery", reason: "invalid-data", raw };
  }

  async clear(): Promise<SaveResult> {
    this.value = null;
    return { status: "saved", revision: 0 };
  }

  async exportRaw(): Promise<string | null> {
    return this.value ? JSON.stringify(this.value) : null;
  }
}

function createWriter(): WriterCoordinator {
  const lease: ExclusiveWriterLease = {
    id: "test-writer",
    isActive: () => true,
    release: () => undefined,
  };
  const ownership: WriterOwnership = { status: "exclusive", lease };
  return { acquire: async () => ownership };
}

function createService(store: SnapshotStore): ProfileService {
  return new ProfileService(
    store,
    createWriter(),
    new ValidatedProfileCatalog(EMPTY_CONTENT_BUNDLE),
  );
}

describe("shop profile transactions", () => {
  it("keeps one lifetime reward when concurrent answers repeat and the star is spent", async () => {
    const store = new MemorySnapshotStore({ ...createEmptyProfile(), stars: 9 });
    const service = createService(store);
    await service.initialize();
    const attempts = await Promise.all([
      service.earnPracticeStar(["match", "apple"]),
      service.earnPracticeStar(["match", "apple"]),
    ]);
    expect(attempts.sort()).toEqual([false, true]);
    expect(await service.useStarShopItem("apple-snack")).toBe("saved");
    expect(store.value).toMatchObject({
      stars: 0,
      rewardLedger: [{ amount: 1 }],
      starShop: { care: { Food: { level: 70 } } },
    });
    service.dispose();
  });

  it("adds one Happiness point per star spent on the first purchase only", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();
    expect(await service.useStarShopItem("cozy-bed")).toBe("saved");
    expect(await service.useStarShopItem("cozy-bed")).toBe("saved");
    expect(store.value).toMatchObject({
      stars: 80,
      ownedItemIds: ["cozy-bed"],
      starShop: { care: { Happiness: { level: 80 } } },
    });
    service.dispose();
  });

  it("carries a timestamp-only meter into the daily care schedule", async () => {
    const timestamp = Date.now() - 3 * 864_000;
    const store = new MemorySnapshotStore({
      ...createEmptyProfile(),
      careStartedAt: undefined,
      starShop: { room: {}, care: { Food: timestamp } },
    });
    const service = createService(store);
    await service.initialize();
    expect(store.value).toMatchObject({ starShop: { care: { Food: { level: 97 } } } });
    service.dispose();
  });
  it("preserves a legacy companion name and birthday with existing profile data", async () => {
    const initial = { ...createEmptyProfile(), stars: 17, inventory: { apple: 3 } };
    const store = new MemorySnapshotStore(initial);
    const service = createService(store);
    await service.initialize();
    const friend = { avatarId: "dragon", name: "Draco", birthday: "2026-01-01" };
    expect(await service.importLegacyCompanion(friend)).toBe(true);
    expect(store.value).toMatchObject({ selectedCompanionId: "dragon", legacyCompanion: friend, stars: 17, inventory: { apple: 3 } });
    service.dispose();
  });

  it("retains a companion's birthday and inventory when renaming", async () => {
    const store = new MemorySnapshotStore({ ...createEmptyProfile(), stars: 15, inventory: { apple: 2 } });
    const service = createService(store);
    await service.initialize();
    expect(await service.selectCompanion("dragon", "Draco", "2025-01-02")).toBe(true);
    expect(await service.selectCompanion("dragon", "Luna", "2026-03-04")).toBe(true);
    expect(store.value).toMatchObject({ stars: 15, inventory: { apple: 2 }, companions: { dragon: { name: "Luna", birthday: "2025-01-02" } } });
    service.dispose();
  });

  it("retains an unavailable legacy friend's information without selecting it", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();
    const friend = { avatarId: "kitten", name: "Luna", birthday: "2025-06-01" };
    expect(await service.importLegacyCompanion(friend)).toBe(true);
    expect(await service.selectCompanion("dragon", "Draco", "2026-01-01")).toBe(true);
    expect(store.value).toMatchObject({ legacyCompanion: friend, selectedCompanionId: "dragon", companions: { kitten: { name: "Luna", birthday: "2025-06-01" } } });
    service.dispose();
  });

  it("does not report a failed legacy save as successful", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();
    store.failNextSave = true;
    expect(await service.importLegacyCompanion({ avatarId: "dragon", name: "Draco", birthday: "2025-01-01" })).toBe(false);
    expect(store.value).toMatchObject({ legacyCompanion: null, selectedCompanionId: null });
    service.dispose();
  });
  it("persists only available companion selections without changing progress or inventory", async () => {
    const initial = { ...createEmptyProfile(), stars: 17, inventory: { apple: 3 } };
    const store = new MemorySnapshotStore(initial);
    const service = createService(store);
    await service.initialize();
    for (const id of ["kitten", "fairy", "fox", "panda", "unicorn", "dog", "griffin", "dino"]) {
      expect(await service.selectCompanion(id)).toBe(false);
    }
    expect(store.value).toEqual(initial);
    expect(await service.selectCompanion("dragon", "Draco", "2026-01-01")).toBe(true);
    expect(store.value).toEqual({ ...initial, selectedCompanionId: "dragon", companions: { dragon: { name: "Draco", birthday: "2026-01-01" } }, revision: 1 });
    service.dispose();
    const reloaded = createService(store);
    await reloaded.initialize();
    expect(reloaded.getState()).toMatchObject({ status: "ready", snapshot: { selectedCompanionId: "dragon", stars: 17, inventory: { apple: 3 } } });
    reloaded.dispose();
  });

  it("preserves both companions and inventory when switching back and forth", async () => {
    const store = new MemorySnapshotStore({ ...createEmptyProfile(), stars: 17, inventory: { apple: 3 } });
    const service = createService(store);
    await service.initialize();
    expect(await service.selectCompanion("dragon", "Draco", "2025-01-01")).toBe(true);
    expect(await service.selectCompanion("water-creature", "Nami", "2026-01-01")).toBe(true);
    expect(await service.selectCompanion("dragon")).toBe(true);
    expect(await service.selectCompanion("water-creature")).toBe(true);
    expect(store.value).toMatchObject({ selectedCompanionId: "water-creature", stars: 17, inventory: { apple: 3 }, companions: { dragon: { name: "Draco", birthday: "2025-01-01" }, "water-creature": { name: "Nami", birthday: "2026-01-01" } } });
    service.dispose();
  });

  it("does not report a failed companion save as successful", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();
    store.failNextSave = true;
    expect(await service.selectCompanion("dragon", "Draco", "2026-01-01")).toBe(false);
    expect(store.value?.selectedCompanionId).toBeNull();
    service.dispose();
  });
  it("gives a new profile 100 stars and saves repeat apple purchases atomically", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();
    expect(service.getState()).toMatchObject({ status: "ready", snapshot: { stars: 100 } });

    expect(await service.purchaseApple()).toMatchObject({ status: "purchased", stars: 99, appleCount: 1 });
    expect(await service.purchaseApple()).toMatchObject({ status: "purchased", stars: 98, appleCount: 2 });
    expect(store.value).toMatchObject({ stars: 98, inventory: { apple: 2 }, revision: 2 });
    service.dispose();

    const reloaded = createService(store);
    await reloaded.initialize();
    expect(reloaded.getState()).toMatchObject({ status: "ready", snapshot: { stars: 98, inventory: { apple: 2 } } });
    reloaded.dispose();
  });

  it("buys curtains independently of the wall and rehangs owned curtains for free", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();

    expect(await service.useStarShopItem("sky")).toBe("saved");
    expect(await service.useStarShopItem("rose-curtains")).toBe("saved");
    expect(await service.useStarShopItem("sky-curtains")).toBe("saved");
    expect(await service.useStarShopItem("rose-curtains")).toBe("saved");
    expect(store.value).toMatchObject({
      stars: 58,
      ownedItemIds: ["sky", "rose-curtains", "sky-curtains"],
      starShop: { room: { walls: "sky", curtains: "rose-curtains" } },
    });
    service.dispose();
  });

  it("charges for a shower once, refills cleanliness, and adds no owned item", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();

    expect(await service.useStarShopItem("shower")).toBe("saved");
    expect(await service.useStarShopItem("bath")).toBe("already-clean");
    expect(store.value).toMatchObject({
      stars: 60,
      ownedItemIds: [],
      starShop: { care: { Cleanliness: { level: 100, updatedAt: expect.any(Number) } } },
    });
    service.dispose();
  });

  it("charges only for the care points that fit and does not sell care at full", async () => {
    const store = new MemorySnapshotStore({
      ...createEmptyProfile(),
      stars: 8,
      starShop: { room: {}, care: {
        Food: { level: 95, updatedAt: Date.now() },
        Cleanliness: { level: 97, updatedAt: Date.now() },
      } },
    });
    const service = createService(store);
    await service.initialize();
    expect(await service.useStarShopItem("apple-snack")).toBe("saved");
    expect(await service.useStarShopItem("apple-snack")).toBe("already-fed");
    expect(await service.useStarShopItem("bath")).toBe("saved");
    expect(await service.useStarShopItem("soap")).toBe("already-clean");
    expect(store.value).toMatchObject({
      stars: 0,
      starShop: { care: { Food: { level: 100 }, Cleanliness: { level: 100 } } },
    });
    service.dispose();
  });

  it("rejects an unaffordable bath without changing cleanliness", async () => {
    const store = new MemorySnapshotStore({ ...createEmptyProfile(), stars: 6 });
    const service = createService(store);
    await service.initialize();

    expect(await service.useStarShopItem("bath")).toBe("insufficient-stars");
    expect(store.value).toMatchObject({ stars: 6, ownedItemIds: [] });
    expect(store.value).not.toHaveProperty("starShop");
    service.dispose();
  });

  it("preserves an existing profile balance when it cannot afford an apple", async () => {
    const existing = { ...createEmptyProfile(), stars: 0 };
    const store = new MemorySnapshotStore(existing);
    const service = createService(store);
    await service.initialize();

    expect(await service.purchaseApple()).toEqual({ status: "insufficient-stars" });
    expect(store.value).toMatchObject({ stars: 0, inventory: {} });
    service.dispose();
  });

  it("does not acknowledge an apple purchase when its snapshot write fails", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();
    store.failNextSave = true;

    expect(await service.purchaseApple()).toEqual({ status: "unsaved", reason: "unavailable" });
    expect(store.value).toMatchObject({ stars: 100, inventory: {}, revision: 0 });
    service.dispose();
  });

  it("consumes one saved apple per successful feeding and does not go below zero", async () => {
    const store = new MemorySnapshotStore({
      ...createEmptyProfile(),
      inventory: { apple: 1 },
    });
    const service = createService(store);
    await service.initialize();

    expect(await service.consumeApple()).toEqual({ status: "consumed", appleCount: 0 });
    expect(await service.consumeApple()).toEqual({ status: "empty" });
    expect(store.value).toMatchObject({ inventory: { apple: 0 }, revision: 1 });
    service.dispose();
  });

  it("does not consume an apple when saving the feeding transaction fails", async () => {
    const store = new MemorySnapshotStore({
      ...createEmptyProfile(),
      inventory: { apple: 1 },
    });
    const service = createService(store);
    await service.initialize();
    store.failNextSave = true;

    expect(await service.consumeApple()).toEqual({ status: "unsaved", reason: "unavailable" });
    expect(store.value).toMatchObject({ inventory: { apple: 1 }, revision: 0 });
    service.dispose();
  });

  it("buys water for one star and consumes one saved unit per successful drink", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();

    expect(await service.purchaseWater()).toEqual({ status: "purchased", stars: 99, waterCount: 1 });
    expect(await service.purchaseWater()).toEqual({ status: "purchased", stars: 98, waterCount: 2 });
    expect(store.value).toMatchObject({ stars: 98, inventory: { water: 2 }, revision: 2 });
    expect(await service.consumeWater()).toEqual({ status: "consumed", waterCount: 1 });
    expect(await service.consumeWater()).toEqual({ status: "consumed", waterCount: 0 });
    expect(await service.consumeWater()).toEqual({ status: "empty" });
    expect(store.value).toMatchObject({ inventory: { water: 0 }, revision: 4 });
    service.dispose();
  });

  it("does not deduct stars or water when an unaffordable or unsaved purchase fails", async () => {
    const existing = { ...createEmptyProfile(), stars: 0 };
    const store = new MemorySnapshotStore(existing);
    const service = createService(store);
    await service.initialize();

    expect(await service.purchaseWater()).toEqual({ status: "insufficient-stars" });
    expect(store.value).toMatchObject({ stars: 0, inventory: {}, revision: 0 });
    service.dispose();

    const saveStore = new MemorySnapshotStore();
    const saveService = createService(saveStore);
    await saveService.initialize();
    saveStore.failNextSave = true;
    expect(await saveService.purchaseWater()).toEqual({ status: "unsaved", reason: "unavailable" });
    expect(saveStore.value).toMatchObject({ stars: 100, inventory: {}, revision: 0 });
    saveService.dispose();
  });
});

describe("body-parts mission profile rewards", () => {
  it("awards one star per placement across replays", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();
    const started = await service.startBodyMission();
    expect(started.status).toBe("started");
    await service.setBodyMissionDemoSeen();
    for (const id of ["eye", "ear", "nose", "mouth"])
      await service.placeBodyMissionWord(id, 1);
    expect(service.getState()).toMatchObject({ status: "ready", snapshot: { stars: 104, bodyMissionProgress: { round: 1, placedWordIds: ["eye", "ear", "nose", "mouth"] } } });
    expect(await service.placeBodyMissionWord("mouth", 1)).toMatchObject({ status: "duplicate" });
    expect(await service.continueBodyMission()).toBe(true);
    for (const id of ["head", "arm", "hand", "leg", "foot"])
      await service.placeBodyMissionWord(id, 2);
    expect(service.getState()).toMatchObject({ status: "ready", snapshot: { stars: 109, bodyMissionProgress: { status: "completed", placedWordIds: ["eye", "ear", "nose", "mouth", "head", "arm", "hand", "leg", "foot"] } } });
    service.dispose();

    const reloaded = createService(store);
    await reloaded.initialize();
    expect(reloaded.getState()).toMatchObject({ status: "ready", snapshot: { stars: 109, bodyMissionProgress: { status: "completed" } } });
    const replay = await reloaded.startBodyMission();
    expect(replay).toMatchObject({ status: "started", progress: { round: 1, placedWordIds: [], demoSeen: true } });
    expect(await reloaded.placeBodyMissionWord("eye", 1)).toMatchObject({ status: "placed" });
    expect(reloaded.getState()).toMatchObject({ status: "ready", snapshot: { stars: 109 } });
    reloaded.dispose();
  });

  it("keeps progress and rewards unchanged when a save fails", async () => {
    const store = new MemorySnapshotStore();
    const service = createService(store);
    await service.initialize();
    await service.startBodyMission();
    store.failNextSave = true;
    expect(await service.placeBodyMissionWord("eye", 1)).toEqual({ status: "unsaved" });
    expect(store.value).toMatchObject({ stars: 100, bodyMissionProgress: { placedWordIds: [] } });
    service.dispose();
  });
});
