import Link from "next/link";
import Image from "next/image";
import { getSectionTone, worksheets, type CurriculumUnit, type World } from "@/features/curriculum/catalog";
import { isWorksheetPdf } from "@/features/curriculum/worksheet-files";
import styles from "../englishworld/english-world.module.css";
import scienceStyles from "../scienceworld/science-world.module.css";
import socialStyles from "../socialscienceworld/social-science-world.module.css";
import { getUnitActivity } from "./unit-activity";

export function WorldCatalog({ world, title, units }: {
  world: World;
  title: string;
  units: CurriculumUnit[];
}) {
  const titleId = `${world}-title`;

  return (
    <section className={styles.world} aria-labelledby={titleId}>
      <header className={`${styles.heading} ${styles.catalogHeading}`}>
        <Link href="/" className={`page-back-link ${styles.catalogBack}`}>
          <span aria-hidden="true">←</span> Volver al inicio
        </Link>
        <h1 id={titleId} lang="en">{title}</h1>
      </header>
      {!units.length && <p role="status">Pronto habrá unidades disponibles.</p>}
      <SectionCards world={world} cards={units.map((unit) => ({
        ...unit,
        tone: getSectionTone(unit),
        href: world === "socialscienceworld" || unit.subsections.length || getUnitActivity(unit) ||
          worksheets.some(({ sectionId, path }) => sectionId === unit.id && isWorksheetPdf(path))
          ? `/unit/${unit.id}/` : "",
      }))} />
    </section>
  );
}

type SectionCard = Pick<CurriculumUnit, "id" | "title" | "language" | "description" | "image" | "number"> & {
  tone: ReturnType<typeof getSectionTone>;
  href: string;
};

function SectionCards({ world, cards }: {
  world: World;
  cards: SectionCard[];
}) {
  const isSocial = world === "socialscienceworld";
  const worldGrid = world === "scienceworld" ? styles.scienceGrid : isSocial ? socialStyles.grid : "";
  return (
    <div className={`${world === "englishworld" ? "english-unit-grid" : "science-unit-grid"} ${styles.grid} ${worldGrid}`}>
      {cards.map((unit) => (
        <article className={`home-tile ${styles.sectionTone} ${styles.unitCard} ${world === "englishworld" ? "" : scienceStyles.card}`} key={unit.id} data-playable={Boolean(unit.href)} data-section-tone={unit.tone}>
          <div className={styles.art}>
            {unit.image
              ? <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${unit.image}`} alt="" width={isSocial ? 512 : 330} height={isSocial ? 512 : 345} unoptimized />
              : <span className={scienceStyles.illustration} aria-hidden="true">📚</span>}
          </div>
          <div className={`home-tile-copy ${styles.copy} ${scienceStyles.copy}`}>
            <h2 id={`unit-${unit.id}`} className="home-tile-title" lang={unit.language}>
              {unit.number !== undefined && <><span className={styles.sectionNumber}>{unit.number}</span>{" "}</>}
              {unit.title}
            </h2>
            {unit.description && <p className="home-tile-description">{unit.description}</p>}
            {unit.href ? (
              <Link href={unit.href} className={`home-tile-button ${styles.button} ${styles.sectionLink}`}
                aria-describedby={`unit-${unit.id}`} lang={isSocial ? "es" : "en"}>
                {isSocial ? "Explorar sección" : "Explore this topic"} <span aria-hidden="true">→</span>
              </Link>
            ) : <span className={`home-tile-button is-muted ${styles.button}`}>Próximamente</span>}
          </div>
        </article>
      ))}
    </div>
  );
}

