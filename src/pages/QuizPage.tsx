import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CATEGORIES } from "../data/categories";
import { getItem } from "../data/items";
import type { CategoryId, LearnItem, QuizQuestion } from "../types";
import { useApp } from "../lib/app-state";
import { sfx, speak, stopSpeaking } from "../lib/audio";
import { buildQuizQuestions } from "../lib/quiz";
import { Screen } from "../components/Screen";
import { PageHeader } from "../components/PageHeader";
import { Confetti } from "../components/Confetti";

type QuizChoice = CategoryId | "campur";
type Phase = "pick" | "play" | "done";

function optionLabel(item: LearnItem): string {
  switch (item.kind) {
    case "letter":
      return `Huruf ${item.upper}`;
    case "number":
      return `Angka ${item.value}`;
    case "color":
      return `Warna ${item.name}`;
    case "animal":
      return item.name;
  }
}

function OptionFace({ item }: { item: LearnItem }) {
  switch (item.kind) {
    case "letter":
      return <span className="text-5xl font-bold text-[#FF5A6E]">{item.upper}</span>;
    case "number":
      return <span className="text-5xl font-bold text-[#4D7CFF]">{item.value}</span>;
    case "color":
      return (
        <span
          className="h-16 w-16 rounded-2xl shadow-inner ring-2 ring-white"
          style={{
            backgroundColor: item.hex,
            boxShadow: "inset 0 0 0 1px rgba(59,46,88,0.08)",
          }}
        />
      );
    case "animal":
      return <span className="text-6xl">{item.emoji}</span>;
  }
}

export default function QuizPage() {
  const { addStars } = useApp();
  const [phase, setPhase] = useState<Phase>("pick");
  const [choice, setChoice] = useState<QuizChoice>("campur");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [correctId, setCorrectId] = useState<string | null>(null);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [earned, setEarned] = useState(0);
  const [fireKey, setFireKey] = useState(0);
  const answeredRef = useRef(false);
  const advanceRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (advanceRef.current !== null) window.clearTimeout(advanceRef.current);
    if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
    advanceRef.current = null;
    wrongTimerRef.current = null;
  };

  useEffect(
    () => () => {
      clearTimers();
      stopSpeaking();
    },
    [],
  );

  useEffect(() => {
    if (phase !== "play") return;
    const question = questions[index];
    if (!question) return;
    const timer = window.setTimeout(() => speak(question.speech), 320);
    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
    };
  }, [phase, index, questions]);

  useEffect(() => {
    if (phase !== "done") return;
    sfx.win();
    const timer = window.setTimeout(() => {
      speak(earned > 0 ? `Hebat! Kamu mendapat ${earned} bintang.` : "Hebat! Kamu sudah mencoba.");
    }, 350);
    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
    };
  }, [phase, earned]);

  const startQuiz = (nextChoice: QuizChoice) => {
    clearTimers();
    stopSpeaking();
    answeredRef.current = false;
    setChoice(nextChoice);
    setQuestions(buildQuizQuestions(nextChoice, 8));
    setIndex(0);
    setCorrectId(null);
    setWrongId(null);
    setEarned(0);
    setFireKey(0);
    setPhase("play");
    sfx.pop();
  };

  const handleAnswer = (optionId: string) => {
    const question = questions[index];
    if (!question || answeredRef.current) return;

    if (optionId === question.targetId) {
      answeredRef.current = true;
      setCorrectId(optionId);
      setEarned((value) => value + 1);
      addStars(1);
      setFireKey((value) => value + 1);
      sfx.correct();
      const isLast = index === questions.length - 1;
      advanceRef.current = window.setTimeout(() => {
        if (isLast) {
          setPhase("done");
          return;
        }
        setIndex((value) => value + 1);
        setCorrectId(null);
        setWrongId(null);
        answeredRef.current = false;
      }, 950);
    } else {
      setWrongId(optionId);
      sfx.wrong();
      if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = window.setTimeout(() => setWrongId(null), 500);
    }
  };

  if (phase === "pick") {
    return (
      <Screen>
        <PageHeader title="Kuis Tebak" emoji="🧠" back="/" />
        <div className="px-5 text-center">
          <span className="inline-block animate-float text-6xl">🧠</span>
          <h2 className="mt-2 text-2xl font-bold text-ink">Pilih kategori kuis</h2>
          <p className="mt-1 text-sm font-medium text-ink-soft">
            Dengarkan pertanyaannya, lalu ketuk jawaban yang benar.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 px-4">
          {CATEGORIES.map((category) => (
            <motion.button
              key={category.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => startQuiz(category.id)}
              className={`flex flex-col items-center gap-1 rounded-[28px] bg-linear-to-br ${category.gradient} p-4 text-white shadow-[0_7px_0_rgba(59,46,88,0.14)]`}
            >
              <span className="text-4xl">{category.emoji}</span>
              <span className="text-lg font-bold">{category.title}</span>
            </motion.button>
          ))}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => startQuiz("campur")}
            className="col-span-2 flex items-center justify-center gap-3 rounded-[28px] bg-linear-to-r from-[#8B5CF6] via-[#6D4AE0] to-[#4D96FF] p-4 text-lg font-bold text-white shadow-[0_7px_0_rgba(59,46,88,0.16)]"
          >
            <span className="text-3xl">🎲</span> Campur Semua
          </motion.button>
        </div>
      </Screen>
    );
  }

  if (phase === "done") {
    return (
      <Screen>
        <PageHeader title="Kuis Selesai" emoji="🏆" back="/" />
        <div className="px-4">
          <div className="rounded-[36px] bg-white p-6 text-center shadow-[0_10px_0_rgba(59,46,88,0.07)]">
            <motion.div
              initial={{ scale: 0.6, rotate: -8 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 14 }}
              className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-amber-100 text-6xl"
            >
              🏆
            </motion.div>
            <h2 className="mt-4 text-3xl font-bold text-ink">Hebat sekali!</h2>
            <p className="mt-1 text-sm font-medium text-ink-soft">
              Kamu menjawab benar {earned} dari {questions.length} soal.
            </p>
            <div className="mt-3 flex justify-center gap-1 text-3xl">
              {questions.map((question, starIndex) => (
                <span
                  key={question.id}
                  className={starIndex < earned ? "" : "opacity-20 grayscale"}
                >
                  ⭐
                </span>
              ))}
            </div>
            <p className="mt-2 text-sm font-bold text-amber-600">
              +{earned} bintang untukmu!
            </p>

            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => startQuiz(choice)}
                className="rounded-2xl bg-linear-to-r from-[#8B5CF6] to-[#6D4AE0] px-4 py-3.5 text-lg font-bold text-white shadow-[0_5px_0_rgba(59,46,88,0.18)] active:translate-y-0.5 active:shadow-none"
              >
                🔁 Main Lagi
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhase("pick");
                  sfx.tap();
                }}
                className="rounded-2xl bg-white px-4 py-3 text-base font-bold text-ink shadow-[0_4px_0_rgba(59,46,88,0.1)] ring-2 ring-ink/5 active:translate-y-0.5 active:shadow-none"
              >
                Pilih Kategori Lain
              </button>
              <Link
                to="/"
                className="rounded-2xl px-4 py-2 text-sm font-bold text-ink-soft"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
        <Confetti fireKey={1} big />
      </Screen>
    );
  }

  const question = questions[index];

  return (
    <Screen>
      <PageHeader title="Kuis Tebak" emoji="🧠" back="/" />

      {question ? (
        <div className="px-4">
          <div className="flex items-center justify-between">
            <span
              data-testid="quiz-progress"
              className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-ink-soft"
            >
              Soal {index + 1} dari {questions.length}
            </span>
            <button
              type="button"
              onClick={() => speak(question.speech)}
              className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-ink-soft shadow-sm active:scale-95"
            >
              🔊 Ulangi
            </button>
          </div>

          <div className="mt-3 rounded-[28px] bg-white/90 p-4 text-center shadow-sm">
            <p className="text-2xl font-bold leading-snug text-ink">{question.prompt}</p>
            <div className="mt-3 flex justify-center gap-1.5">
              {questions.map((item, dotIndex) => (
                <span
                  key={item.id}
                  className={`h-2.5 w-2.5 rounded-full transition-all ${
                    dotIndex < index
                      ? "bg-[#8B5CF6]"
                      : dotIndex === index
                        ? "w-5 bg-[#FF9F43]"
                        : "bg-ink/15"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {question.optionIds.map((optionId) => {
              const option = getItem(question.category, optionId);
              if (!option) return null;
              const isCorrect = correctId === optionId;
              const isWrong = wrongId === optionId;
              return (
                <motion.button
                  key={optionId}
                  type="button"
                  data-testid="quiz-option"
                  data-item-id={optionId}
                  aria-label={optionLabel(option)}
                  whileTap={answeredRef.current ? undefined : { scale: 0.94 }}
                  onClick={() => handleAnswer(optionId)}
                  className={`relative grid aspect-square place-items-center rounded-[28px] bg-white shadow-[0_6px_0_rgba(59,46,88,0.1)] transition ${
                    isCorrect ? "bg-emerald-50 ring-4 ring-emerald-400" : ""
                  } ${isWrong ? "animate-shake bg-red-50 ring-4 ring-red-300" : ""}`}
                >
                  <OptionFace item={option} />
                  {isCorrect ? (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute right-3 top-3 text-2xl"
                    >
                      ⭐
                    </motion.span>
                  ) : null}
                </motion.button>
              );
            })}
          </div>

          <p className="mt-4 text-center text-xs font-medium text-ink-soft">
            Ketuk jawaban yang kamu pilih.
          </p>
        </div>
      ) : null}

      <Confetti fireKey={fireKey} />
    </Screen>
  );
}
