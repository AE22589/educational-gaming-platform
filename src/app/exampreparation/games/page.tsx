"use client";

import Link from "next/link";
import { UnitGames } from "../../englishworld/sports/UnitGames";
import gameStyles from "../../englishworld/sports/sports.module.css";
import { normalizeWord } from "../../englishworld/sports/vocabulary";
import { useExamPractice } from "../selection";
import styles from "../exam.module.css";

export default function ExamGamesPage() {
  const { selected } = useExamPractice();
  const count = selected.length;
  const usedWords = new Set<string>();
  const usedPictures = new Set<string>();
  const illustratedWords = selected.filter(({ word, picture }) => {
    const spelling = normalizeWord(word);
    if (!picture?.startsWith("/") || usedWords.has(spelling) || usedPictures.has(picture)) return false;
    usedWords.add(spelling);
    usedPictures.add(picture);
    return true;
  });
  const hasPictureGames = illustratedWords.length >= 2;
  const huntWords = selected.map(({ word }) => normalizeWord(word).replaceAll(" ", ""));
  const huntKeys = huntWords.map((word) => [word, Array.from(word).reverse().join("")].sort()[0]);
  const canHunt = huntWords.every((word) => /^[a-z]{2,12}$/.test(word)) &&
    new Set(huntKeys).size === count;
  const availableGames = [
    ...(hasPictureGames ? ["Picture Match", "Picture Drop"] : []),
    ...(selected.every(({ word }) => /\p{L}/u.test(word)) ? ["Mystery Word"] : []),
    "See It, Hear It, Spell It",
    ...(selected.every(({ word }) => word.replaceAll(" ", "").length > 1) ? ["Letter Scramble"] : []),
    ...(canHunt ? ["Word Hunt"] : []),
  ];

  return (
    <section className={`coming-soon ${styles.page}`} aria-labelledby="exam-games-title">
      <h1 id="exam-games-title">Mis juegos del examen</h1>
      {count > 0 ? (
        <>
          <p className={styles.intro}>Elige un juego para practicar {count === 1 ? "tu palabra" : `tus ${count} palabras`}.</p>
          {hasPictureGames && illustratedWords.length < count && (
            <p className={styles.intro}>En los juegos de imágenes practicarás {illustratedWords.length} palabras de tu lista.</p>
          )}
          <div className={`${gameStyles.page} ${gameStyles.standalone}`}>
            <UnitGames unit="vocabulary" vocabulary={selected} pictureMatchVocabulary={illustratedWords}
              availableGames={availableGames} vocabularyOnly examPractice />
          </div>
        </>
      ) : <p className={styles.intro}>Añade palabras a tu lista para crear tus juegos.</p>}
      <Link className="action" href="/exampreparation">{count ? "Editar mi lista" : "Elegir palabras"}</Link>
    </section>
  );
}
