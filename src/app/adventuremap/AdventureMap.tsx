"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { companionSprites, legacyCompanionImages } from "@/features/avatar/companion-art";
import { companions } from "@/features/avatar/catalog";
import { useProfile } from "@/features/profile/ui/ProfileProvider";
import { finalLevel, levelsPerSection, mapBackground, mapSections, starsPerLevel } from "./map-preview";
import styles from "./map.module.css";

const assetBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const checkpointMilestones = [33, 66, starsPerLevel];

export function AdventureMap() {
  const { state } = useProfile();
  const trailRef = useRef<HTMLOListElement>(null);
  const lifetimeStars = state.status === "ready"
    ? state.snapshot.rewardLedger.reduce((total, reward) => total + reward.amount, 0)
    : 0;
  const level = Math.min(finalLevel, Math.floor(lifetimeStars / starsPerLevel));
  const finished = level === finalLevel;
  const nextLevel = Math.min(level + 1, finalLevel);
  const levelProgress = finished ? starsPerLevel : lifetimeStars % starsPerLevel;
  const sectionIndex = Math.floor((nextLevel - 1) / levelsPerSection);
  const section = mapSections[sectionIndex]!;
  const firstSectionLevel = sectionIndex * levelsPerSection + 1;
  const lastSectionLevel = firstSectionLevel + levelsPerSection - 1;
  const status = state.status;

  useEffect(() => {
    const trail = trailRef.current;
    const step = trail?.children.item(nextLevel - firstSectionLevel);
    if (!(step instanceof HTMLElement) || !trail) return;
    const revealStep = () => {
      trail.scrollLeft = step.offsetLeft - (trail.clientWidth - step.offsetWidth) / 2;
    };

    revealStep();
    const observer = new ResizeObserver(revealStep);
    observer.observe(trail);
    return () => observer.disconnect();
  }, [firstSectionLevel, nextLevel, status]);

  if (state.status !== "ready") {
    return (
      <div className={styles.page}>
        <header className={styles.intro}><h1>Mapa de aventuras</h1></header>
        <p className={styles.panel} role={state.status === "loading" ? "status" : "alert"}>
          {state.status === "loading" ? "Cargando tu aventura…" : "No podemos cargar tu progreso ahora."}
        </p>
      </div>
    );
  }
  const { selectedCompanionId, legacyCompanion } = state.snapshot;
  const friendId = selectedCompanionId ?? legacyCompanion?.avatarId ?? "dragon";
  const friend = companions.find(({ id }) => id === friendId);
  const friendImage = friend ? companionSprites[friend.id].src : legacyCompanionImages[friendId];
  const friendName = state.snapshot.companions[friendId]?.name ?? legacyCompanion?.name ?? friend?.name;

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <h1>Mapa de aventuras</h1>
      </header>

      <div className={styles.layout}>
        <aside className={styles.panel} aria-labelledby="map-progress-title">
          <Image
            className={styles.avatar}
            src={assetBasePath + "/homepage/avatar-girl.webp"}
            alt=""
            width={80}
            height={80}
            unoptimized
          />
          <div className={styles.summary}>
            <h2 id="map-progress-title">Nivel {level}</h2>
            <p className={styles.stars}><span aria-hidden="true">★</span> {lifetimeStars} estrellas ganadas</p>
          </div>
          <div className={styles.progress}>
            <label htmlFor="map-progress">
              {finished ? "Aventura completada" : <>Progreso al nivel {nextLevel}</>}
            </label>
            <progress id="map-progress" value={levelProgress} max={starsPerLevel} />
            <p>{finished ? <>¡Has alcanzado el nivel {finalLevel}!</> : <>Te faltan {starsPerLevel - levelProgress} estrellas</>}</p>
          </div>
        </aside>

        <section className={styles.map} data-theme={section.theme} aria-labelledby="map-section-title">
          <Image
            className={styles.landscape}
            src={assetBasePath + mapBackground}
            alt=""
            fill
            sizes="(max-width: 720px) 100vw, 75vw"
            unoptimized
          />
          <header className={styles.scene}>
            <div className={styles.sceneText}>
              <p>Sección {sectionIndex + 1} de {mapSections.length}</p>
              <h2 id="map-section-title">{section.name}</h2>
              <p>Niveles {firstSectionLevel} a {lastSectionLevel}</p>
            </div>
          </header>

          <div className={styles.trailSurface}>
            <ol ref={trailRef} className={styles.trail} start={firstSectionLevel} aria-label="Niveles de la sección" tabIndex={0}>
              {Array.from({ length: levelsPerSection }, (_, index) => {
                const checkpoint = firstSectionLevel + index;
                const status = checkpoint <= level ? "complete" : checkpoint === nextLevel ? "next" : "locked";
                const statusLabel = { complete: "completado", next: "siguiente", locked: "bloqueado" }[status];
                const progress = status === "complete" ? starsPerLevel : status === "next" ? levelProgress : 0;
                const filledCount = checkpointMilestones.filter((milestone) => progress >= milestone).length;
                return (
                  <li key={checkpoint} data-status={status} aria-current={status === "next" ? "step" : undefined}>
                    {checkpoint === nextLevel && friendImage && (
                      <span className={styles.friend}>
                        <Image
                          src={assetBasePath + friendImage}
                          alt={friendName ?? "Mi amigo"}
                          fill
                          sizes="(max-width: 720px) 57px, 85px"
                          unoptimized
                        />
                      </span>
                    )}
                    <span className={styles.marker}>
                      <span className={styles.srOnly}>Nivel </span>{checkpoint}
                      <span className={styles.srOnly}>, {statusLabel}</span>
                    </span>
                    <span className={styles.stepStars} role="img" aria-label={`${filledCount} de 3 estrellas`}>
                      {checkpointMilestones.map((milestone) => (
                        <span key={milestone} aria-hidden="true" data-filled={progress >= milestone}>★</span>
                      ))}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className={styles.scrollHint}>Desliza para ver más niveles →</p>
            <ul className={styles.legend} aria-label="Leyenda">
              <li><span data-status="complete" aria-hidden="true">✓</span> Completado</li>
              {!finished && <>
                <li><span data-status="next" aria-hidden="true" /> Siguiente</li>
                <li><span data-status="locked" aria-hidden="true" /> Bloqueado</li>
              </>}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
