"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import styles from "@/app/myfriend/myfriend.module.css";
import { careLevel, careTypes } from "@/features/shop/star-catalog";

import type { ProfileState } from "@/types/contracts";

const meterArt = {
  Food: { image: "/vocabulary/science/science-2-b2-s02/food-and-drinks/soup-supplied.webp", tone: styles.hunger },
  Happiness: { image: null, tone: styles.happy },
  Cleanliness: { image: "/vocabulary/science/science-2-b2-s02/accidents-and-safety/shower-supplied.webp", tone: styles.clean },
};

export function useCareClock() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const update = () => setNow(Date.now());
    const initial = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 60_000);
    return () => { window.clearTimeout(initial); window.clearInterval(interval); };
  }, []);
  return now;
}

export function FriendCareMeters({ basePath, care, now, startedAt }: {
  basePath: string;
  care: NonNullable<ProfileState["starShop"]>["care"] | undefined;
  now: number;
  startedAt?: number | undefined;
}) {
  const id = useId();
  return <div className={styles.stats}>
    {careTypes.map((label) => {
      const { image, tone } = meterArt[label];
      const value = careLevel(care?.[label], now, startedAt);
      return <div className={styles.stat} key={label}>
        <label htmlFor={`${id}-${label}`} lang="en">
          {image ? <Image src={basePath + image} alt="" width={26} height={26} unoptimized /> : <span aria-hidden="true">😊</span>}
          {label}
        </label>
        <meter className={tone} id={`${id}-${label}`} min={0} max={100} value={value}>{value}%</meter>
      </div>;
    })}
  </div>;
}
