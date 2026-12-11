"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { World } from "@/features/curriculum/catalog";
import type { VocabularyItem } from "../englishworld/sports/vocabulary";

export type ExamWord = VocabularyItem & { id: string; world: World; topic: string };

const ExamPractice = createContext<ReturnType<typeof useExamSelection> | null>(null);

function useExamSelection(entries: ExamWord[]) {
  const [subject, setSubject] = useState<World | null>(null);
  const [selected, setSelected] = useState<ExamWord[]>([]);
  return { entries, subject, setSubject, selected, setSelected };
}

export function ExamPracticeProvider({ entries, children }: { entries: ExamWord[]; children: ReactNode }) {
  return <ExamPractice.Provider value={useExamSelection(entries)}>{children}</ExamPractice.Provider>;
}

export function useExamPractice() {
  const practice = useContext(ExamPractice);
  if (!practice) throw new Error("Exam practice requires a selection provider");
  return practice;
}
