"use client";

import Link from "next/link";
import { useProfile } from "@/features/profile/ui/ProfileProvider";
import type { LabelRound } from "@/features/curriculum/picture-label-rounds";
import { LabelThePicture } from "./LabelThePicture";
import { useEffect, useId, useRef, useState } from "react";
import type { GrammarPractice, GrammarQuestion, GrammarQuizId } from "@/features/curriculum/grammar-practice";
import { usePronunciation } from "@/features/curriculum/use-pronunciation";
import { normalizeWord, scramble, type VocabularyItem } from "./vocabulary";
import { WordHunt } from "./WordHunt";
import { SpellAndSpot } from "./SpellAndSpot";
import { SortWords } from "./SortWords";
import { SportsPicture } from "./SportsPicture";
import { PictureDrop } from "./PictureDrop";
import { FoodGroupRound, getGroupedFoods } from "./FoodGroupRound";
import { gameName, getPracticeGames, isGrammarQuiz, type Game, type PracticeUnit } from "./game-menu";
import { getGrammarPhraseVocabulary } from "./unit-content";
import { playRetrySound } from "./answer-sound";
import styles from "./sports.module.css";

const gymnastics: VocabularyItem = {
  word: "gymnastics", translation: "gimnasia", picture: "🤸", group: "Do",
  audioPath: "/audio/en-gb/gymnastics.mp3",
  phrase: "I do gymnastics", sortPhrase: "do gymnastics",
};

const categories = [
  { id: "vocabulary", label: "Vocabulario", icon: "🔤" },
  { id: "grammar", label: "Gramática", icon: "💬" },
] as const;

function scienceVocabulary(vocabulary: VocabularyItem[], game: Game["id"]) {
  if (game === "food-sort" || game === "food-find") return getGroupedFoods(vocabulary);
  if (game === "phrase") {
    return vocabulary.filter(({ phrase }) => phrase.includes(" ") && phrase.split(" ").length <= 6);
  }
  if (game === "hunt") {
    return vocabulary.filter(({ word }) => /^[a-z]{2,12}$/.test(word.replaceAll(" ", "")));
  }
  return vocabulary;
}

export function UnitGames({ vocabulary, pictureMatchVocabulary, unit, availableGames, grammarGames, grammarPractice, vocabularyOnly, labelRounds, bodyMissionHref, examPractice = false }: {
  vocabulary: VocabularyItem[];
  pictureMatchVocabulary: VocabularyItem[];
  availableGames: string[];
  unit: PracticeUnit;
  grammarGames?: readonly string[] | undefined;
  grammarPractice?: GrammarPractice | undefined;
  vocabularyOnly?: boolean;
  examPractice?: boolean;
  labelRounds?: readonly LabelRound[] | undefined;
  bodyMissionHref?: string | undefined;
}) {
  const [game, setGame] = useState<Game | null>(null);
  const [category, setCategory] = useState<(typeof categories)[number]["id"]>("vocabulary");
  const tabsId = useId();
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const [selection, setSelection] = useState(0);
  const [stars, setStars] = useState(0);
  const { service } = useProfile();

  function earnStar(question: readonly unknown[]) {
    if (!game || !service) return;
    void service.earnPracticeStar([game.id, ...question]).then((earned) => {
      if (earned) setStars((count) => count + 1);
    });
  }
  const [bestScores, setBestScores] = useState<Partial<Record<Game["id"], number>>>({});
  const [matchOrder, setMatchOrder] = useState(pictureMatchVocabulary);
  const audio = useRef<AudioContext | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (selection === 0 || !heading.current) return;
    if (game?.id === "picture-drop") {
      heading.current.focus({ preventScroll: true });
      heading.current.scrollIntoView({ block: "start" });
    } else {
      heading.current.focus();
    }
  }, [game?.id, selection]);

  useEffect(() => () => {
    void audio.current?.close().catch(() => {});
    audio.current = null;
  }, []);

  function complete(id: Game["id"], score: number) {
    setBestScores((previous) => ({ ...previous, [id]: Math.max(previous[id] ?? 0, score) }));
    if (id === "match") {
      const seed = Math.floor(Math.random() * 0x100000000);
      setMatchOrder((previous) => {
        const next = scramble(previous, seed);
        if (next[0] === previous[0]) next.push(next.shift()!);
        return next;
      });
    }
  }

  function playMatchRetry() {
    if (typeof AudioContext === "undefined") return;
    try {
      audio.current ??= new AudioContext();
      void playRetrySound(audio.current).catch(() => {});
    } catch {
      // The counters and visual feedback still work when audio is unavailable.
    }
  }

  const science = unit === "healthy-habits";
  const grammarPhrases = grammarPractice ? getGrammarPhraseVocabulary(vocabulary, grammarPractice.phrases) : [];
  const menu = getPracticeGames(availableGames, unit).filter(({ id }) => {
    if (id === "body-mission") return Boolean(bodyMissionHref);
    if (id === "label-picture") return Boolean(labelRounds?.length);
    if (isGrammarQuiz(id)) return Boolean(grammarPractice?.[id]?.length);
    if (id === "picture-drop") return pictureMatchVocabulary.length > 0;
    if (id === "match") return true;
    return !science || scienceVocabulary(vocabulary, id).length > 0;
  });
  const isGrammar = (entry: (typeof menu)[number]) =>
    grammarGames?.includes(gameName(entry, unit));
  const groupedMenu = {
    vocabulary: menu.filter((entry) => !isGrammar(entry)),
    grammar: menu.filter(isGrammar),
  };
  const useSpanishClues = science && vocabulary.some(({ picture }) => !picture);
  const sorting = unit === "sports" && !vocabulary.some(({ word }) => word === gymnastics.word)
    ? [...vocabulary, gymnastics] : vocabulary;
  if (!(vocabularyOnly ? groupedMenu.vocabulary : menu).length) return <p>¡Las actividades estarán disponibles pronto!</p>;

  function chooseCategory(next: typeof category) {
    if (category === next) return;
    setCategory(next);
    setGame(null);
  }

  function renderMenu(entries: typeof menu) {
    return (
      <section className={styles.catalog} aria-label={vocabularyOnly ? "Juegos de vocabulario" : grammarGames ? "Juegos de inglés" : "Juegos de ciencias"}>
        {entries.length === 0 && <p className={styles.emptyCategory}>Todavía no hay juegos de esta categoría.</p>}
        {entries.map((entry) => {
          if (entry.id === "body-mission" && bodyMissionHref) {
            return (
              <Link key={entry.id} href={bodyMissionHref} className={styles.card} data-color={entry.color}
                aria-label={entry.name}>
                <span className={styles.cardArt} aria-hidden="true">{entry.art}</span>
                <span className={styles.cardCopy}><strong className={styles.cardTitle}>{entry.name}</strong>
                  <span>{entry.description}</span></span>
                <span className={styles.arrow} aria-hidden="true">›</span>
              </Link>
            );
          }
          const best = bestScores[entry.id];
          const questions = isGrammarQuiz(entry.id) ? grammarPractice?.[entry.id]?.length ?? 0
            : entry.id === "phrase" && grammarPhrases.length ? grammarPhrases.length
            : entry.id === "label-picture" ? labelRounds?.reduce((total, round) => total + round.spots.length, 0) ?? 0
            : entry.id === "sort" ? sorting.length
            : entry.id === "match" || entry.id === "picture-drop" ? pictureMatchVocabulary.length : vocabulary.length;
          const seasonalSort = unit === "seasons" && entry.id === "sort";
          const sportsGrammarSort = unit === "sports" && entry.id === "grammar-sort";
          const name = gameName(entry, unit);
          const description = sportsGrammarSort ? "Elige el verbo que va con cada deporte."
            : seasonalSort ? "Clasifica el tiempo, las estaciones y las actividades."
            : entry.id === "match" && useSpanishClues ? "Une cada imagen con su palabra."
            : entry.description;
          const art = unit === "seasons" && entry.id === "match" ? "🖼️ ☀️"
            : sportsGrammarSort ? "🚲 🏸" : seasonalSort ? "☀️ 🍂" : entry.art;
          return (
            <button key={entry.id} type="button" className={styles.card} data-color={entry.color}
              aria-expanded={game?.id === entry.id} aria-controls="unit-game"
              onClick={() => {
                setGame({ ...entry, name });
                setSelection((previous) => previous + 1);
              }}>
              <span className={styles.cardArt} aria-hidden="true">{art}</span>
              <span className={styles.cardCopy}>
                <strong className={styles.cardTitle} lang="en">
                  {name}
                  {!science && best !== undefined && (
                    <span className={styles.medal} role="img"
                      aria-label={`Best score: ${best} of ${questions} correct on the first try`}>
                      ★<span aria-hidden="true" style={{ width: `${best / questions * 100}%` }}>★</span>
                    </span>
                  )}
                </strong>
                <span>{description}</span>
              </span>
              <span className={styles.arrow} aria-hidden="true">›</span>
            </button>
          );
        })}
      </section>
    );
  }

  return (
    <>
      {vocabularyOnly ? renderMenu(groupedMenu.vocabulary) : !grammarGames ? renderMenu(menu) : (
        <div className={styles.categorizedMenu}>
          <div className={styles.gameTabs} role="tablist" aria-label="Categorías de juegos">
            {categories.map(({ id, label, icon }, index) => {
              const selected = id === category;
              const count = groupedMenu[id].length;
              return (
                <button key={id} type="button" role="tab" id={`${tabsId}-${id}`}
                  aria-selected={selected} aria-controls={`${tabsId}-${id}-panel`} tabIndex={selected ? 0 : -1}
                  ref={(button) => { tabButtons.current[index] = button; }}
                  onClick={() => chooseCategory(id)}
                  onKeyDown={(event) => {
                    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                    event.preventDefault();
                    const target = event.key === "Home" ? 0 : event.key === "End" ? categories.length - 1 : 1 - index;
                    chooseCategory(categories[target]!.id);
                    tabButtons.current[target]?.focus();
                  }}>
                  <span className={styles.tabIcon} aria-hidden="true">{icon}</span>
                  {label}
                  <span className={styles.tabCount} aria-hidden="true">{count}</span>
                </button>
              );
            })}
          </div>
          {categories.map(({ id }) => (
            <div key={id} role="tabpanel" id={`${tabsId}-${id}-panel`}
              aria-labelledby={`${tabsId}-${id}`} hidden={category !== id}>
              {category === id && renderMenu(groupedMenu[id])}
            </div>
          ))}
        </div>
      )}
      {game && <div className={styles.starCounter} role="status" lang="en">
        <span aria-hidden="true">⭐</span> Stars <strong>{stars}</strong>
      </div>}
      <section id="unit-game" className={styles.play} hidden={!game} aria-labelledby="unit-game-title">
        {game && (
          <>
            <h2 id="unit-game-title" ref={heading} tabIndex={-1} lang="en">{game.name}</h2>
            {game.id === "match" && !pictureMatchVocabulary.length ? (
              <p>Las imágenes de este juego estarán disponibles pronto.</p>
            ) : game.id === "picture-drop" ? (
              <PictureDrop key={selection} vocabulary={pictureMatchVocabulary}
                onComplete={(score) => complete(game.id, score)}
                onStar={earnStar}
                onReplay={() => setSelection((previous) => previous + 1)} />
            ) : game.id === "label-picture" && labelRounds ? (
              <LabelThePicture key={selection} rounds={labelRounds}
                onComplete={(score) => complete(game.id, score)}
                onStar={earnStar}
                onReplay={() => setSelection((previous) => previous + 1)} />
            ) : game.id !== "body-mission" && game.id !== "label-picture" && <Activity key={selection} game={{ ...game, id: game.id }} matchOrder={matchOrder}
              grammarQuestions={isGrammarQuiz(game.id) ? grammarPractice?.[game.id] : undefined}
              vocabulary={game.id === "match" ? pictureMatchVocabulary
                : game.id === "phrase" && grammarPhrases.length ? grammarPhrases
                : science ? scienceVocabulary(vocabulary, game.id) : game.id === "sort" ? sorting : vocabulary} unit={unit}
              examPractice={examPractice}
              onComplete={(score) => complete(game.id, score)} onMatchRetry={playMatchRetry}
              onStar={earnStar} />}
          </>
        )}
      </section>
    </>
  );
}

function Activity({ game, matchOrder, vocabulary, unit, grammarQuestions, examPractice, onComplete, onMatchRetry, onStar }: {
  examPractice: boolean;
  game: Game & { id: Exclude<Game["id"], "picture-drop" | "label-picture" | "body-mission"> };
  matchOrder: VocabularyItem[];
  vocabulary: VocabularyItem[];
  unit: PracticeUnit;
  grammarQuestions: readonly GrammarQuestion[] | undefined;
  onComplete: (score: number) => void;
  onMatchRetry: () => void;
  onStar: (question: readonly unknown[]) => void;
}) {
  const [round, setRound] = useState(0);
  const [words, setWords] = useState(game.id === "match" ? matchOrder : vocabulary);
  const [mistakes, setMistakes] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const run = useRef({ solved: 0, firstTry: 0, missed: false });
  const progress = useRef<HTMLParagraphElement>(null);
  const { play, stop } = usePronunciation();
  const questions = grammarQuestions?.length ?? vocabulary.length;
  const total = game.id === "hunt" ? Math.ceil(questions / 4) : questions;

  function recordAnswer(correct: boolean, audioPath?: string, foundWord?: string) {
    const score = run.current;
    if (correct) {
      play(audioPath);
      if (!score.missed) score.firstTry += 1;
      const item = game.id === "match" || game.id === "phrase" ? words[round] : vocabulary[round];
      const grammar = grammarQuestions?.[round];
      if (grammar) onStar(grammar.slice(0, 2));
      else if (foundWord) onStar([normalizeWord(foundWord)]);
      else if (item) onStar([normalizeWord(item.word), item.translation,
        game.id === "phrase" ? item.phrase : game.id === "match" ? item.picture : undefined]);
      score.missed = false;
      score.solved += 1;
      setCorrectCount(score.solved);
      if (score.solved === questions) onComplete(score.firstTry);
    } else {
      score.missed = true;
      setMistakes((count) => count + 1);
      if (game.id === "match") onMatchRetry();
    }
  }

  function replay() {
    run.current = { solved: 0, firstTry: 0, missed: false };
    setCorrectCount(0);
    setMistakes(0);
    if (game.id === "match") setWords(matchOrder);
    if (game.id === "phrase" && vocabulary.some(({ phraseClue }) => phraseClue)) {
      setWords((previous) => scramble(previous, Math.floor(Math.random() * 0x100000000)));
    }
    advance(0);
  }

  function advance(next: number) {
    stop();
    setRound(next);
    progress.current?.focus();
  }

  const roundProps = { round, onAnswer: recordAnswer, onNext: () => advance(round + 1) };

  return (
    <>
      <p className={styles.progress} tabIndex={-1} ref={progress}>
        {round === total ? "Juego completado" : `Ronda ${round + 1} de ${total}`}
      </p>
      {round === total ? (
        <div className={styles.finished}>
          <span aria-hidden="true">🏆</span>
          <p>¡Muy bien! Has completado todas las rondas.</p>
          <button className={styles.primary} onClick={replay}>Volver a jugar</button>
        </div>
      ) : isGrammarQuiz(game.id) ? (
        <GrammarRound key={round} question={grammarQuestions![round]!} mode={game.id} sports={unit === "sports"} {...roundProps} />
      ) : game.id === "hunt" ? (
        <WordHunt key={round} vocabulary={vocabulary} {...roundProps} />
      ) : game.id === "spot" ? (
        (unit === "sports" || unit === "seasons") && <SpellAndSpot key={round} vocabulary={vocabulary} unit={unit} {...roundProps} />
      ) : game.id === "sort" ? (
        (unit === "sports" || unit === "seasons") && <SortWords key={round} item={vocabulary[round]!} unit={unit} {...roundProps} />
      ) : game.id === "food-sort" || game.id === "food-find" ? (
        <FoodGroupRound key={round} mode={game.id} vocabulary={vocabulary} {...roundProps} />
      ) : (
        <VocabularyRound key={round} id={game.id}
          vocabulary={vocabulary} item={(game.id === "match" || game.id === "phrase" ? words : vocabulary)[round]!}
          spanishControls={unit === "healthy-habits" || examPractice} {...roundProps} />
      )}
      <div className={styles.results} role="status">
        <span lang={unit === "healthy-habits" ? "es" : "en"}>✓ {unit === "healthy-habits" ? "Aciertos" : "Correct"} <strong>{correctCount}</strong></span>
        <span lang={unit === "healthy-habits" ? "es" : "en"}>✕ {unit === "healthy-habits" ? "Errores" : "Mistakes"} <strong>{mistakes}</strong></span>
      </div>
    </>
  );
}

const grammarInstructions: Record<GrammarQuizId, string> = {
  "fill-blank": "Elige la opción que completa la frase.",
  "choose-answer": "Elige la respuesta correcta.",
  "fix-mistake": "Elige con qué palabra corregir la parte señalada.",
  "grammar-sort": "Lee la tarjeta y elige su grupo.",
};

function GrammarRound({ question, mode, sports, round, onAnswer, onNext }: {
  question: GrammarQuestion;
  mode: GrammarQuizId;
  sports: boolean;
  round: number;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
}) {
  const [picked, setPicked] = useState<string>();
  const [prompt, answer, ...distractors] = question;
  const choices = [answer, ...distractors];
  const options = mode === "grammar-sort" ? choices.sort() : scramble(choices, round + 7);
  const sportsSort = mode === "grammar-sort" && sports;
  const correct = picked === answer;
  const replacement = mode === "fill-blank" ? /(___)/ : /\[([^\]]+)\]/;
  const [before, target, after] = prompt.split(replacement);
  const nextButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (correct) nextButton.current?.focus();
  }, [correct]);

  return (
    <>
      <p className={styles.prompt}>{sportsSort ? "¿Qué verbo va con este deporte?" : grammarInstructions[mode]}</p>
      <p className={styles.grammarPrompt} lang="en">
        {mode === "fill-blank" || mode === "fix-mistake" ? (
          <>{before}<span className={mode === "fix-mistake" && !correct ? styles.grammarMistake : styles.grammarBlank}
            aria-label={mode === "fill-blank" && !correct ? "blank" : undefined}>{correct ? answer : target}</span>{after}</>
        ) : sportsSort && correct ? `${answer.toLowerCase()} ${prompt}` : prompt}
      </p>
      <div className={styles.choices} lang="en">
        {options.map((option) => (
          <button key={option} type="button" className={styles.tile} disabled={correct}
            lang={["Ahora", "Gustos", "Norma"].includes(option) ? "es" : undefined}
            data-answer={picked === option ? (correct ? "correct" : "retry") : undefined}
            onClick={() => {
              setPicked(option);
              onAnswer(option === answer);
            }}>{option}</button>
        ))}
      </div>
      <p className={styles.feedback} role="status">{correct ? "¡Muy bien!" : picked ? "Casi. ¡Inténtalo otra vez!" : ""}</p>
      {correct && <button ref={nextButton} className={styles.primary} onClick={onNext}>Continuar →</button>}
    </>
  );
}

function VocabularyRound({ id, round, item, vocabulary, spanishControls, onAnswer, onNext }: {
  id: Exclude<Game["id"], "picture-drop" | "label-picture" | "body-mission" | "hunt" | "spot" | "sort" | "food-sort" | "food-find" | GrammarQuizId>;
  round: number;
  item: VocabularyItem;
  vocabulary: VocabularyItem[];
  spanishControls: boolean;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
}) {
  const [feedback, setFeedback] = useState<"correct" | "retry" | null>(null);
  const answered = useRef(false);
  const [answer, setAnswer] = useState("");
  const [audioMessage, setAudioMessage] = useState("");
  const [waitingForPronunciation, setWaitingForPronunciation] = useState(false);
  const pronunciation = useRef<HTMLAudioElement>(null);
  const audioPath = id === "phrase" && item.phrase !== item.word ? item.phraseAudioPath : item.audioPath;
  const clue = spanishControls && !item.picture ? "la pista en español" : "el dibujo";
  const correct = feedback === "correct";
  const letters = Array.from(item.word);
  const letterPositions = letters.flatMap((letter, index) => /\p{L}/u.test(letter) ? [index] : []);
  const missing = letterPositions[(round + 1) % letterPositions.length]!;
  const letter = letters[missing]!;
  const options = scramble([letter, ...Array.from("aeiotrsl").filter((option) => option !== letter)
    .slice(round % 4, round % 4 + 2)], round + 9);
  const matchDistractors = scramble([...new Map(vocabulary.map((entry) => [normalizeWord(entry.word), entry])).values()]
    .filter((entry) => entry.picture !== item.picture && normalizeWord(entry.word) !== normalizeWord(item.word)), round + 5).slice(0, 3);
  const matchOptions = scramble([item, ...matchDistractors], round + 11);

  function finishMatchPronunciation() {
    if (id === "match") setWaitingForPronunciation(false);
  }

  function playPronunciation() {
    const clip = pronunciation.current;
    if (!clip || (id === "match" && clip.error)) {
      if (id === "spell") setAudioMessage(`Puedes usar ${clue}.`);
      return;
    }
    if (id === "spell") setAudioMessage("");
    if (id === "match") setWaitingForPronunciation(true);
    clip.currentTime = 0;
    void clip.play().catch(() => {
      if (!clip.isConnected) return;
      finishMatchPronunciation();
      if (id === "spell") setAudioMessage(`No se pudo reproducir el audio. Usa ${clue}.`);
    });
  }

  useEffect(() => {
    const clip = pronunciation.current;
    return () => clip?.pause();
  }, []);

  function check(value: string, expected: string) {
    if (answered.current) return;
    const matches = normalizeWord(value) === normalizeWord(expected);
    answered.current = matches;
    if (matches) playPronunciation();
    setFeedback(matches ? "correct" : "retry");
    onAnswer(matches);
  }

  return (
    <>
      <p className={styles.prompt}>{{
        match: `¿Qué palabra va con ${clue}?`,
        mystery: "Elige la letra que falta.",
        phrase: "Arrastra o toca las palabras y pulsa Check.",
        spell: `Mira ${clue} o escucha la palabra. Escríbela en inglés.`,
        scramble: "Toca las letras en el orden correcto. Junta las palabras si hay más de una.",
      }[id]}</p>
      <SportsPicture item={item} />
      {id === "phrase" && item.phraseClue && <p className={styles.grammarPrompt} lang="es">{item.phraseClue}</p>}
      {audioPath && (
        <audio ref={pronunciation} preload="none" src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${audioPath}`}
          onEnded={finishMatchPronunciation} onError={finishMatchPronunciation} />
      )}
      {id === "match" && (
        <div className={styles.choices} lang="en">
          {matchOptions.map(({ word }) => (
            <button className={styles.tile} key={word} disabled={correct}
              onClick={() => check(word, item.word)}>{word}</button>
          ))}
        </div>
      )}
      {id === "mystery" && (
        <>
          <p className={styles.missing} lang="en" aria-label={letters.map((value, index) =>
            index === missing ? "blank" : value).join(" ")}>
            {letters.map((value, index) => index === missing ? "_" : value).join("")}
          </p>
          <div className={styles.choices} lang="en">
            {options.map((option) => (
              <button className={styles.tile} key={option} disabled={correct}
                onClick={() => check(option, letter)}>{option}</button>
            ))}
          </div>
        </>
      )}
      {id === "spell" && (
        <>
          <button className={styles.tile} lang="en" onClick={playPronunciation}>
            <span aria-hidden="true">🔊</span> Listen
          </button>
          <p role="status" className={styles.audioMessage}>{audioMessage}</p>
          <form className={styles.choices} onSubmit={(event) => {
            event.preventDefault();
            check(answer, item.word);
          }}>
            <input className={styles.input} aria-label="Escribe la palabra en inglés" lang="en"
              value={answer} readOnly={correct} autoComplete="off" autoCorrect="off"
              spellCheck={false} autoCapitalize="none" onChange={(event) => {
                setAnswer(event.target.value);
                setFeedback(null);
              }} />
            <button className={styles.primary} lang="en" disabled={correct || !answer.trim()}>Check</button>
          </form>
        </>
      )}
      {(id === "phrase" || id === "scramble") && (
        <OrderTiles tokens={id === "phrase" ? item.phrase.split(" ") : item.word.replaceAll(" ", "").split("")}
          isPhrase={id === "phrase"} seed={round + 2} correct={correct}
          onEdit={() => setFeedback(null)} onCheck={check} />
      )}
      <p className={styles.feedback} role="status">
        {correct ? <>¡Muy bien! <strong lang="en">{id === "phrase" ? item.phrase : item.word}</strong></>
          : feedback === "retry" ? "Casi. ¡Inténtalo otra vez!" : ""}
      </p>
      {correct && <button className={styles.primary} disabled={waitingForPronunciation} onClick={onNext}>Continuar →</button>}
    </>
  );
}

function OrderTiles({ tokens, isPhrase, seed, correct, onEdit, onCheck }: {
  tokens: string[];
  isPhrase: boolean;
  seed: number;
  correct: boolean;
  onEdit: () => void;
  onCheck: (value: string, expected: string) => void;
}) {
  const [ordered, setOrdered] = useState<number[]>([]);
  const dragged = useRef<number | null>(null);
  const tileButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const separator = isPhrase ? " " : "";
  const available = scramble(tokens.map((_, index) => index), seed)
    .filter((index) => !ordered.includes(index));

  function place(index: number, before?: number) {
    const remaining = ordered.filter((entry) => entry !== index);
    const position = before === undefined ? remaining.length : remaining.indexOf(before);
    if (correct || position < 0) return;
    remaining.splice(position, 0, index);
    setOrdered(remaining);
    onEdit();
  }

  function tile(index: number, placed: boolean) {
    return (
      <button key={index} className={styles.tile} type="button" lang="en"
        ref={(button) => { tileButtons.current[index] = button; }}
        disabled={correct} draggable={isPhrase && !correct}
        onDragStart={(event) => {
          dragged.current = index;
          event.dataTransfer.setData("text/plain", tokens[index]!);
          event.dataTransfer.effectAllowed = "move";
        }}
        onDragEnd={() => { dragged.current = null; }}
        onDragOver={(event) => {
          if (placed && dragged.current !== null) event.preventDefault();
        }}
        onDrop={(event) => {
          if (!placed || dragged.current === null) return;
          event.stopPropagation();
          event.preventDefault();
          place(dragged.current, index);
        }}
        onClick={(event) => {
          if (placed) {
            setOrdered(ordered.filter((entry) => entry !== index));
            onEdit();
          } else place(index);
          if (event.detail === 0) requestAnimationFrame(() => tileButtons.current[index]?.focus());
        }}>{tokens[index]}</button>
    );
  }

  return (
    <>
      <div className={styles.answerTray} role="group" aria-label="Tu respuesta"
        onDragOver={(event) => {
          if (dragged.current !== null) event.preventDefault();
        }}
        onDrop={(event) => {
          event.preventDefault();
          if (dragged.current !== null) place(dragged.current);
        }}>
        {ordered.length ? ordered.map((index) => tile(index, true)) : <span>Tu respuesta va aquí</span>}
      </div>
      <div className={styles.choices} role="group" aria-label={isPhrase ? "Palabras disponibles" : "Letras disponibles"}>
        {available.map((index) => tile(index, false))}
      </div>
      <div className={styles.actions}>
        <button className={isPhrase ? styles.eraser : styles.tile}
          aria-label={isPhrase ? "Borrar la frase" : undefined}
          disabled={correct || !ordered.length} onClick={() => {
          setOrdered([]);
          onEdit();
        }}>{isPhrase ? <span className={styles.eraserIcon} aria-hidden="true" /> : "Borrar"}</button>
        <button className={styles.primary} lang="en"
          disabled={correct || ordered.length !== tokens.length}
          onClick={() => onCheck(ordered.map((index) => tokens[index]).join(separator), tokens.join(separator))}>
          Check
        </button>
      </div>
    </>
  );
}
