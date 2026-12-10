"use client";

import Image from "next/image";
import { useState } from "react";
import { useProfile } from "@/features/profile/ui/ProfileProvider";
import { adventurePreview } from "./map-preview";
import styles from "./map.module.css";

const assetBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function AdventureMap() {
  const [showForest, setShowForest] = useState(false);
  const { state } = useProfile();
  const lifetimeStars = state.status === "ready"
    ? state.snapshot.rewardLedger.reduce((total, reward) => total + reward.amount, 0)
    : 0;
  const level = Math.floor(lifetimeStars / 100);
  const levelProgress = lifetimeStars % 100;

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>✦ El mundo de Chispitas</p>
        <h1>Mapa de aventuras</h1>
      </header>

      <div className={styles.layout}>
        <aside className={styles.panel} aria-labelledby="map-progress-title">
          <Image
            className={styles.avatar}
            src={assetBasePath + adventurePreview.avatarPath}
            alt="Avatar de ejemplo"
            width={92}
            height={92}
            unoptimized
          />
          <h2 id="map-progress-title">Nivel {level}</h2>
          <p className={styles.stars}><span aria-hidden="true">★</span> {lifetimeStars} estrellas ganadas</p>
          <label className={styles.progressLabel} htmlFor="map-progress">Progreso al nivel {level + 1}</label>
          <progress id="map-progress" value={levelProgress} max={100} />
          <p className={styles.progressText}>Te faltan {100 - levelProgress} estrellas</p>
          {showForest && (
            <button className={styles.overviewButton} type="button" onClick={() => setShowForest(false)}>
              See the big map
            </button>
          )}
        </aside>

        <section className={styles.map} aria-label={showForest ? "Bosque Encantado detail" : "Adventure world map"}>
          <div className={styles.artwork}>
            <Image
              src={assetBasePath + (showForest ? adventurePreview.forestImage : adventurePreview.worldImage)}
              alt={showForest
                ? "Bosque Encantado with five numbered checkpoints along a winding path"
                : "Fantasy world map showing Bosque Encantado and four more adventure sections"}
              width={1679}
              height={937}
              sizes="(max-width: 800px) 100vw, 75vw"
              unoptimized
              priority
            />
            {!showForest && (
              <button
                className={styles.playButton}
                type="button"
                onClick={() => setShowForest(true)}
                aria-label="See Bosque Encantado steps"
              >
                <span className={styles.visuallyHidden}>See Bosque Encantado steps</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
