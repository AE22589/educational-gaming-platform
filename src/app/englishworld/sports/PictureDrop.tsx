"use client";

import { useRef, useState, type PointerEvent } from "react";
import { usePronunciation } from "@/features/curriculum/use-pronunciation";
import { SportsPicture } from "./SportsPicture";
import { scramble, type VocabularyItem } from "./vocabulary";
import styles from "./picture-drop.module.css";

const picturesPerRound = 4;

function makeRounds(vocabulary: VocabularyItem[]) {
  const rounds: VocabularyItem[][] = [];
  for (const item of vocabulary) {
    // Separate repeated labels and shared images so every drop has a clear target.
    const round = rounds.find((entries) => entries.length < picturesPerRound &&
      entries.every(({ word, picture }) => word !== item.word && picture !== item.picture));
    if (round) round.push(item);
    else rounds.push([item]);
  }
  return rounds;
}

export function PictureDrop({ vocabulary, onStar, onComplete, onReplay }: {
  vocabulary: VocabularyItem[];
  onStar: (question: readonly unknown[]) => void;
  onComplete: (score: number) => void;
  onReplay: () => void;
}) {
  const [rounds] = useState(() => makeRounds(vocabulary));
  const [round, setRound] = useState(0);
  const [matched, setMatched] = useState<string[]>([]);
  const [selected, setSelected] = useState<string>();
  const [retry, setRetry] = useState<string>();
  const [hover, setHover] = useState<string>();
  const [ghost, setGhost] = useState<{ word: string; x: number; y: number }>();
  const gesture = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const missed = useRef(new Set<number>());
  const board = useRef<HTMLDivElement>(null);
  const { play } = usePronunciation();
  const pictures = rounds[round]!;
  const tiles = scramble(pictures, round + 1);
  const totalRounds = rounds.length;
  const finishedRound = matched.length === pictures.length;
  const finishedGame = finishedRound && round + 1 === totalRounds;

  function match(word: string, picture: VocabularyItem) {
    if (matched.includes(picture.word)) return;
    if (word !== picture.word) {
      missed.current.add(round * picturesPerRound + pictures.findIndex((item) => item.word === word));
      setRetry(picture.word);
      return;
    }

    setMatched([...matched, word]);
    setSelected(undefined);
    setRetry(undefined);
    play(picture.audioPath);
    onStar([picture.word, picture.translation, picture.picture]);
    if (matched.length + 1 === pictures.length && round + 1 === totalRounds) {
      onComplete(vocabulary.length - missed.current.size);
    }
  }

  function targetAt(x: number, y: number) {
    const target = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-picture]");
    return target && board.current?.contains(target) ? target.dataset.picture : undefined;
  }

  function move(event: PointerEvent<HTMLButtonElement>, word: string) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    const { clientX: x, clientY: y } = event;
    if (!start.moved && Math.hypot(x - start.x, y - start.y) < 7) return;
    start.moved = true;
    setGhost({ word, x, y });
    setHover(targetAt(x, y));
  }

  function clearGesture() {
    gesture.current = null;
    setGhost(undefined);
    setHover(undefined);
  }

  return (
    <div className={styles.board} ref={board}>
      <p className={styles.instructions}>Arrastra cada palabra a su dibujo. O toca primero la palabra y luego el dibujo.</p>
      <p className={styles.progress}>Ronda {round + 1} de {totalRounds} · {matched.length} de {pictures.length} parejas</p>
      <div className={styles.tiles} aria-label="Palabras en inglés" role="group">
        {tiles.map(({ word }) => (
          <button key={word} type="button" lang="en" className={styles.tile} disabled={matched.includes(word)}
            aria-pressed={selected === word} data-dragging={ghost?.word === word}
            onClick={(event) => {
              if (event.detail !== 0) return;
              setSelected(word);
              setRetry(undefined);
            }}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
              setSelected(word);
              setRetry(undefined);
            }}
            onPointerMove={(event) => move(event, word)}
            onPointerUp={(event) => {
              if (gesture.current?.id !== event.pointerId) return;
              const target = gesture.current.moved && targetAt(event.clientX, event.clientY);
              clearGesture();
              const picture = pictures.find((item) => item.word === target);
              if (picture) match(word, picture);
            }}
            onLostPointerCapture={clearGesture}>
            {word}
          </button>
        ))}
      </div>
      <div className={styles.pictures} role="group" aria-label="Dibujos para emparejar">
        {pictures.map((picture) => {
          const solved = matched.includes(picture.word);
          return (
            <button key={picture.word} type="button" className={styles.target} disabled={solved}
              data-picture={picture.word} data-hover={hover === picture.word}
              data-retry={retry === picture.word} onClick={() => selected && match(selected, picture)}>
              <SportsPicture item={picture} />
              <span className={styles.slot} lang={solved ? "en" : undefined}>
                {solved ? `✓ ${picture.word}` : "Aquí"}
              </span>
            </button>
          );
        })}
      </div>
      <p className={styles.feedback} role="status">
        {finishedGame ? "¡Genial! Has encontrado todas las parejas."
          : finishedRound ? "¡Ronda completa!"
          : retry ? "Casi. Prueba con otro dibujo."
          : matched.length > 0 && !selected ? "¡Bien hecho!" : ""}
      </p>
      {finishedRound && <button type="button" className={styles.next}
        onClick={() => {
          if (finishedGame) {
            onReplay();
          } else {
            setRound(round + 1);
            setMatched([]);
            board.current?.scrollIntoView({ block: "start" });
          }
        }}>{finishedGame ? "Jugar de nuevo" : "Siguiente ronda"}</button>}
      {ghost && <span aria-hidden="true" lang="en" className={`${styles.tile} ${styles.ghost}`}
        style={{ left: ghost.x, top: ghost.y }}>{ghost.word}</span>}
    </div>
  );
}
