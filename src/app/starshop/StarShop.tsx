"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { TitleBranch } from "@/app/_components/TitleBranch";
import { FriendCareMeters, useCareClock } from "@/features/avatar/ui/FriendCareMeters";
import { caveArt } from "@/features/avatar/cave-art";
import { companions } from "@/features/avatar/catalog";
import { useProfile } from "@/features/profile/ui/ProfileProvider";
import { bathOptions, careLevel, careMeterFor, clothingTypes, products, roomTypes, shopPrice, shopTypes, starShopProduct, type ClothingType, type Product, type RoomType } from "@/features/shop/star-catalog";
import { productSprites } from "./product-art";
import styles from "./starshop.module.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const roomCompanionArt: Record<(typeof companions)[number]["id"], { src: string; width: number; height: number }> = {
  dragon: { src: "/learning/dragon-progress.webp", width: 640, height: 640 },
  "water-creature": { src: "/water-cave/sleep.webp", width: 512, height: 342 },
  kitten: { src: "/myfriend/kitten-room.webp", width: 1281, height: 1228 },
  unicorn: { src: "/myfriend/unicorn-room.webp", width: 1290, height: 1219 },
  fairy: { src: "/myfriend/fairy-room.webp", width: 1265, height: 1244 },
  fox: { src: "/myfriend/fox-room.webp", width: 1275, height: 1233 },
  dog: { src: "/myfriend/dog-room.webp", width: 1287, height: 1222 },
  dino: { src: "/myfriend/dino-room.webp", width: 1300, height: 1209 },
  griffin: { src: "/myfriend/griffin-room.webp", width: 1288, height: 1221 },
  panda: { src: "/myfriend/panda-room.webp", width: 1288, height: 1221 },
};
const productArt: Record<string, string> = {
  "apple-snack": "/shop/apple.webp",
  "cozy-bed": "/shop/leaf-bed.webp",
  plant: "/shop/glow-plant.webp",
};

function Curtains({ item }: { item: Product }) {
  return <span aria-hidden="true" className={styles.curtains} style={{ "--curtain-color": item.color } as CSSProperties}>
    <span />
    <span />
  </span>;
}

function ItemArt({ item }: { item: Product }) {
  if (item.category === "Curtains") return <Curtains item={item} />;
  const sprite = productSprites.get(item.id);
  if (sprite) return <span aria-hidden="true" className={styles.sprite} style={{
    backgroundImage: `url("${basePath}${sprite.path}")`, backgroundSize: sprite.size, backgroundPosition: sprite.position,
  }} />;
  const art = productArt[item.id];
  if (art) return <Image src={basePath + art} alt="" width={180} height={180} unoptimized className="shop-product-image" />;
  return <span aria-hidden="true" className={styles.itemArt} data-kind={item.category} style={{ "--item-color": item.color } as CSSProperties}>{item.icon}</span>;
}

export function StarShop() {
  const { service, state } = useProfile();
  const [tab, setTab] = useState<(typeof shopTypes)[number]>("Room");
  const [roomType, setRoomType] = useState<RoomType>("Beds");
  const [clothingType, setClothingType] = useState<ClothingType>("Tops");
  const [previewId, setPreviewId] = useState<string>();
  const [collection, setCollection] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const now = useCareClock();
  const [bathEffect, setBathEffect] = useState(0);
  const roomPreview = useRef<HTMLDivElement>(null);
  const snapshot = state.status === "ready" ? state.snapshot : null;
  const writable = state.status === "ready" && state.ownership === "exclusive" && !!service;
  const shop = snapshot?.starShop;
  const friendId = snapshot?.selectedCompanionId ?? snapshot?.legacyCompanion?.avatarId;
  const friend = companions.find(({ id }) => id === friendId) ?? companions[0];
  const cave = friend.id === "dragon" || friend.id === "water-creature" ? caveArt[friend.id].day : undefined;
  const roomFriend = roomCompanionArt[friend.id];
  const name = (friendId && snapshot?.companions[friendId]?.name) || snapshot?.legacyCompanion?.name || "My Friend";
  const owns = (item: Product) => item.price === 0 || !!snapshot?.ownedItemIds.includes(item.id);
  const owned = products.filter((item) => snapshot?.ownedItemIds.includes(item.id));
  const preview = previewId ? starShopProduct(previewId) : undefined;
  const roomItem = (type: RoomType) => {
    const id = shop?.room[type.toLowerCase()];
    return preview?.category === type ? preview : id ? starShopProduct(id) : undefined;
  };
  const walls = roomItem("Walls");
  const curtains = roomItem("Curtains");
  const choices = collection ? owned : products.filter((item) =>
    item.category === (tab === "Room" ? roomType : tab) && (tab !== "Clothes" || item.clothingType === clothingType),
  );

  function changeView(next: (typeof shopTypes)[number]) {
    setTab(next);
    setCollection(false);
    setPreviewId(undefined);
    setMessage("");
  }

  async function activate(item: Product) {
    if (!service || !writable || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const wasOwned = owns(item);
      const result = await service.useStarShopItem(item.id);
      if (result === "saved") {
        setPreviewId(undefined);
        if (item.category === "Food") setMessage("Food increased!");
        else if (bathOptions.some((option) => option.id === item.id)) {
          setBathEffect((count) => count + 1);
          setMessage("Cleanliness increased!");
        }
        else if (item.category === "Cleaning") setMessage("Cleanliness increased!");
        else if (item.category === "Toys" && wasOwned) setMessage(`Playing with ${item.name}!`);
        else setMessage(wasOwned ? `${item.name} is in your room.` : `${item.name} added to My Collection!`);
      } else if (result === "already-clean") setMessage("Your friend is already clean!");
      else if (result === "already-fed") setMessage("Food is already full!");
      else setMessage(result === "insufficient-stars" ? "You need more stars." : "Your change could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  const roomOpen = tab === "Room" && !collection;
  const clean = careLevel(shop?.care.Cleanliness, now, snapshot?.careStartedAt) === 100;
  function itemPrice(item: Product) {
    const meter = careMeterFor(item);
    return shopPrice(item, careLevel(shop?.care[meter], now, snapshot?.careStartedAt), owns(item));
  }
  const cleaningOpen = tab === "Cleaning" && !collection;
  const feedback = message || (state.status === "ready" && !writable ? "Open the shop in one tab to make changes." : "");
  return (
    <section className={`shop-window ${styles.shop}`} lang="en" aria-labelledby="starshop-title">
      <header className={styles.header}>
        <Link href="/myfriend">← My Friend</Link>
        <div className="shop-title-row"><TitleBranch side="left" /><h1 id="starshop-title">Star Shop</h1><TitleBranch side="right" /></div>
        <strong className={styles.balance} aria-label={`${snapshot?.stars ?? "Loading"} stars`}>⭐ {snapshot?.stars ?? "…"}</strong>
      </header>
      <nav className={styles.tabs} aria-label="Shop categories">
        {shopTypes.map((type) => <button className="shop-filter" key={type} aria-pressed={tab === type && !collection} onClick={() => changeView(type)}>{type}</button>)}
        <button className="shop-filter" aria-pressed={collection} onClick={() => { setCollection(true); setPreviewId(undefined); setMessage(""); }}>My Collection</button>
      </nav>

      <div className={styles.layout}>
        <aside className={styles.friend}>
          <div className={styles.friendPortrait}>
            <Image src={basePath + friend.image} alt="" width={140} height={140} unoptimized />
            {bathEffect > 0 && <span key={bathEffect} className={styles.bubbles} aria-hidden="true">🫧</span>}
          </div>
          <div className={styles.friendDetails}>
            <h2>{name}</h2>
            <FriendCareMeters basePath={basePath} care={shop?.care} now={now} startedAt={snapshot?.careStartedAt} />
            {cleaningOpen && <div className={styles.bathActions}>
              {bathOptions.map((option) => {
                const price = itemPrice(option);
                return <button key={option.id} className="shop-filter" disabled={clean || busy || !writable || (snapshot?.stars ?? 0) < price} onClick={() => void activate(option)}>
                  <ItemArt item={option} /> <span>{option.name} · ⭐ {price}</span>
                </button>;
              })}
              <span role="status">{feedback || (clean ? "Your friend is clean!" : "")}</span>
            </div>}
          </div>
        </aside>
        <div className={styles.catalog}>
          {roomOpen && (
            <section className={styles.previewPanel} aria-labelledby="room-title">
              <h2 id="room-title">Design Your Room</h2>
              <div className={styles.tabs} aria-label="Room categories">
                {roomTypes.map((type) => <button className="shop-filter" key={type} aria-pressed={roomType === type} onClick={() => { setRoomType(type); setPreviewId(undefined); setMessage(""); }}>{type}</button>)}
              </div>
              <div ref={roomPreview} tabIndex={-1} role="group" className={styles.room} aria-label="Room preview" style={{ "--wall-color": walls?.color } as CSSProperties}>
                {cave && <Image className={styles.caveArt} src={basePath + cave} alt="" fill sizes="(max-width: 630px) 100vw, 75vw" unoptimized />}
                {walls?.icon && <div className={styles.wallpaper} data-cave={cave ? "" : undefined} aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <span key={index}>{walls.icon}</span>)}</div>}
                {(!cave || curtains) && <div className={styles.window}>
                  {!cave && <div className={styles.windowGlass} role="img" aria-label="Sunny garden through an arched window">
                    <Image src={basePath + "/shop/sunny-window.webp"} alt="" fill sizes="(max-width: 630px) 25vw, 260px" unoptimized />
                  </div>}
                  {curtains && <Curtains item={curtains} />}
                </div>}
                {!cave && <div className={styles.floor} />}
                {roomTypes.filter((type) => type !== "Walls" && type !== "Curtains").map((type) => {
                  const item = roomItem(type);
                  return item && <div key={type} className={styles.furniture} data-slot={type} title={item.name}><ItemArt item={item} /></div>;
                })}
                <Image className={styles.roomFriend} src={basePath + roomFriend.src} alt={name} width={roomFriend.width} height={roomFriend.height} unoptimized />
                <span className={styles.previewLabel}>{preview ? `Previewing ${preview.name}` : "Room Preview"}</span>
              </div>
            </section>
          )}
          {tab === "Clothes" && !collection && <nav className={styles.tabs} aria-label="Clothing categories">
            {clothingTypes.map((type) => <button className="shop-filter" key={type} aria-pressed={clothingType === type} onClick={() => {
              setClothingType(type);
              setMessage("");
            }}>{type}</button>)}
          </nav>}
          <h2>{collection ? "My Collection" : roomOpen ? roomType : tab === "Clothes" ? clothingType : tab}</h2>
          {collection && !owned.length && <p>Your toys, clothes, and room items will appear here.</p>}
          <div className={styles.cards}>
            {choices.map((item) => {
              const ownedItem = owns(item);
              const isRoomItem = roomTypes.includes(item.category as RoomType);
              const active = isRoomItem && shop?.room[item.category.toLowerCase()] === item.id;
              const price = itemPrice(item);
              const full = price === 0 && careMeterFor(item) !== "Happiness";
              const affordable = (snapshot?.stars ?? 0) >= price;
              const priceLabel = full ? "Full" : item.price === 0 ? "Free" : ownedItem ? "Owned" : `⭐ ${price}`;
              return (
                <article key={item.id} className={`shop-product-card ${styles.card}`} data-preview={previewId === item.id}>
                  <div className="shop-product-art"><ItemArt item={item} /></div>
                  <h3>{item.name}</h3>
                  <p className="shop-item-price">{priceLabel}</p>
                  {isRoomItem && !collection && <button className="shop-filter" aria-pressed={previewId === item.id} onClick={() => {
                    setPreviewId(previewId === item.id ? undefined : item.id);
                    roomPreview.current?.focus();
                  }}>Preview</button>}
                  {(!ownedItem || isRoomItem || item.category === "Toys") && <button className="shop-buy-button" disabled={busy || !writable || active || full || !affordable} onClick={() => void activate(item)}>
                    {active ? "In Room" : ownedItem ? isRoomItem ? "Use in Room" : "Play" : full ? "Full" : affordable ? "Buy" : "Need more stars"}
                  </button>}
                </article>
              );
            })}
          </div>
          {!cleaningOpen && <p className={styles.feedback} role="status">{feedback}</p>}
        </div>
      </div>
    </section>
  );
}
