import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import type { LabelRound } from "@/features/curriculum/picture-label-rounds";
import { scramble } from "./vocabulary";
import shared from "./picture-drop.module.css";
import styles from "./label-the-picture.module.css";

export function LabelThePicture({ rounds, onStar, onComplete, onReplay }: {
  rounds: readonly LabelRound[];
  onStar: (question: readonly unknown[]) => void;
  onComplete: (score: number) => void;
  onReplay: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [matched, setMatched] = useState<string[]>([]);
  const [selected, setSelected] = useState<string>();
  const [retry, setRetry] = useState<string>();
  const [drag, setDrag] = useState<{ word: string; x: number; y: number; target: string | undefined }>();
  const gesture = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const mistakes = useRef(new Set<string>());
  const round = rounds[index]!;
  const finished = matched.length === round.spots.length;
  const last = index === rounds.length - 1;
  const words = scramble(round.spots, index + 1);

  function choose(word: string) {
    setSelected(word);
    setRetry(undefined);
  }

  function match(word: string, target: string) {
    if (matched.includes(target)) return;
    if (word !== target) {
      mistakes.current.add(`${index}:${word}`);
      setRetry(target);
      return;
    }
    const next = [...matched, word];
    setMatched(next);
    setSelected(undefined);
    setRetry(undefined);
    onStar([round.title, word]);
    if (last && next.length === round.spots.length) {
      onComplete(rounds.reduce((total, item) => total + item.spots.length, 0) - mistakes.current.size);
    }
  }

  function targetAt(x: number, y: number) {
    const target = document.elementFromPoint(x, y)?.closest<HTMLButtonElement>("[data-label-target]:enabled");
    return target && board.current?.contains(target) ? target.dataset.labelTarget : undefined;
  }

  function clearGesture() {
    gesture.current = null;
    setDrag(undefined);
  }

  function move(event: PointerEvent<HTMLButtonElement>, word: string) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    const { clientX: x, clientY: y } = event;
    if (!start.moved && Math.hypot(x - start.x, y - start.y) < 8) return;
    start.moved = true;
    setDrag({ word, x, y, target: targetAt(x, y) });
  }

  return (
    <div className={shared.board} ref={board}>
      <p className={shared.instructions}>Arrastra cada palabra a su lugar en la imagen. También puedes tocar la palabra y luego su lugar.</p>
      <p className={shared.progress}>Ronda {index + 1} de {rounds.length} · {round.title} · {matched.length} de {round.spots.length}</p>
      <div className={styles.layout}>
        <div className={`${shared.tiles} ${styles.words}`} role="group" aria-label="Palabras en inglés">
          {words.map(({ word }) => (
            <button key={word} type="button" className={shared.tile} lang="en" disabled={matched.includes(word)}
              aria-pressed={selected === word} data-dragging={drag?.word === word}
              onClick={(event) => { if (event.detail === 0) choose(word); }}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
                choose(word);
              }}
              onPointerMove={(event) => move(event, word)}
              onPointerUp={(event) => {
                if (gesture.current?.id !== event.pointerId) return;
                const target = gesture.current.moved && targetAt(event.clientX, event.clientY);
                clearGesture();
                if (target) match(word, target);
              }}
              onLostPointerCapture={clearGesture}>
              {word}
            </button>
          ))}
        </div>
        <div className={styles.scene}>
          <Image unoptimized src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${round.image}`}
            width={720} height={480} alt={round.alt} />
          <svg className={styles.leaders} viewBox="0 0 360 240" aria-hidden="true">
            {round.spots.map(({ word, field, point }) => point && (
              <g key={word}>
                <path d={`M${field[0] * 3.6} ${field[1] * 2.4} L${point[0] * 3.6} ${point[1] * 2.4}`} />
                <circle cx={point[0] * 3.6} cy={point[1] * 2.4} r="4" />
              </g>
            ))}
          </svg>
          {round.spots.map(({ word, field }, spot) => {
            const solved = matched.includes(word);
            return (
              <button key={word} type="button" className={styles.field}
                style={{ left: `${field[0]}%`, top: `${field[1]}%` }}
                data-label-target={word} data-hover={drag?.target === word} data-retry={retry === word}
                aria-label={solved ? word : `Lugar ${spot + 1}`} lang={solved ? "en" : undefined}
                disabled={solved} onClick={() => { if (selected) match(selected, word); }}>
                {solved ? word : spot + 1}
              </button>
            );
          })}
        </div>
      </div>
      <p className={shared.feedback} role="status">
        {finished ? (last ? "¡Lo lograste! Has completado el juego." : "¡Ronda completa!")
          : retry ? "Casi. Prueba otro lugar." : matched.length && !selected ? "¡Bien hecho!" : ""}
      </p>
      {finished && <button type="button" className={shared.next} onClick={() => {
        if (last) onReplay();
        else {
          setIndex(index + 1);
          setMatched([]);
        }
      }}>{last ? "Volver a jugar" : "Siguiente ronda"}</button>}
      {drag && <span className={`${shared.ghost} ${shared.tile}`} style={{ left: drag.x, top: drag.y }}
        aria-hidden="true">{drag.word}</span>}
    </div>
  );
}
