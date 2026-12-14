import type { Metadata } from "next";
import { QuizStepper } from "@/components/QuizStepper";
import { QUESTIONS } from "@/config/questions";

export const metadata: Metadata = { title: "Quiz" };

export default function QuizPage() {
  return (
    <main className="flex flex-1 flex-col">
      <QuizStepper questions={QUESTIONS} />
    </main>
  );
}
