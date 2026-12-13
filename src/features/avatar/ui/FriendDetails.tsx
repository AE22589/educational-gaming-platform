"use client";

import Image from "next/image";
import Link from "next/link";
import { TitleBranch } from "@/app/_components/TitleBranch";
import styles from "@/app/myfriend/myfriend.module.css";
import { useProfile } from "@/features/profile/ui/ProfileProvider";
import { FriendCareMeters, useCareClock } from "./FriendCareMeters";
import { legacyCompanionImages } from "../companion-art";
import { companions } from "../catalog";

export function FriendDetails({ basePath, friend, onOpenCave, onChooseFriend, onEdit }: {
  basePath: string;
  friend: { avatarId: string; name: string; birthday: string };
  onOpenCave?: (() => void) | undefined;
  onChooseFriend: () => void;
  onEdit?: (() => void) | undefined;
}) {
  const image = companions.find((item) => item.id === friend.avatarId)?.image ?? legacyCompanionImages[friend.avatarId];
  const { state } = useProfile();
  const now = useCareClock();
  const care = state.status === "ready" ? state.snapshot.starShop?.care : undefined;
  return <section className={`shop-window ${styles.scene}`} aria-labelledby="friend-details-title">
    <header className={styles.header}><h1 id="friend-details-title"><span className="shop-title-row"><TitleBranch side="left" /><span lang="en">My Little Friend</span><TitleBranch side="right" /></span><small>Mi pequeño amigo</small></h1></header>
    <article className={styles.profile} aria-labelledby="friend-details-name">
      {onEdit && <button type="button" className={styles.edit} aria-label="Editar nombre" onClick={onEdit}><span aria-hidden="true">✏️</span></button>}
      <div className={styles.identity}>
        {image && <div className={styles.portrait}><Image src={basePath + image} alt="" fill sizes="(max-width: 500px) 70vw, 290px" unoptimized /></div>}
        <h2 id="friend-details-name" className={styles.name}>{friend.name}</h2>
      </div>
      <div className={styles.details}>
        <FriendCareMeters basePath={basePath} care={care} now={now} startedAt={state.status === "ready" ? state.snapshot.careStartedAt : undefined} />
        <div className={styles.birthday}><span aria-hidden="true">🎂</span><div lang="en"><strong>Birthday</strong><time dateTime={friend.birthday}>{new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${friend.birthday}T00:00:00Z`))}</time></div></div>
      </div>
    </article>
    <div className={styles.actions}>{onOpenCave && <button type="button" className={styles.cave} onClick={onOpenCave}>Visitar la cueva</button>}<Link href="/starshop" className={styles.shop}><span aria-hidden="true">⭐</span> <span lang="en">Star Shop</span><span aria-hidden="true">→</span></Link><button type="button" className={styles.shop} onClick={onChooseFriend}>Cambiar de amigo <span aria-hidden="true">→</span></button></div>
  </section>;
}
