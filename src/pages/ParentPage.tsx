import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CATEGORIES } from "../data/categories";
import { puzzles } from "../data/puzzles";
import { useApp } from "../lib/app-state";
import { setNarrationVoice, sfx, speak } from "../lib/audio";
import { VOICE_PREVIEW } from "../lib/narration";
import type { NarrationVoice } from "../lib/audio";
import { Screen } from "../components/Screen";
import { PageHeader } from "../components/PageHeader";

const VOICE_OPTIONS: { id: NarrationVoice; label: string; hint: string; emoji: string }[] = [
  { id: "gadis", label: "Perempuan", hint: "Suara lembut", emoji: "👩" },
  { id: "ardi", label: "Laki-laki", hint: "Suara hangat", emoji: "👨" },
];

export default function ParentPage() {
  const {
    muted,
    toggleMuted,
    voice,
    setVoice,
    stars,
    visitedCount,
    resetProgress,
    memoryBest,
    puzzlesSolved,
  } = useApp();
  const [confirming, setConfirming] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleToggleMute = () => {
    toggleMuted();
    if (muted) sfx.pop();
  };

  return (
    <Screen>
      <PageHeader title="Untuk Orang Tua" emoji="👨‍👩‍👧" back="/" />

      <div className="space-y-4 px-4 pb-8">
        <section className="rounded-3xl bg-white p-4 shadow-[0_6px_0_rgba(59,46,88,0.06)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-ink">Suara aplikasi</h2>
              <p className="text-xs font-medium text-ink-soft">
                Narasi dan efek suara untuk anak.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!muted}
              aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
              onClick={handleToggleMute}
              className={`relative h-9 w-16 shrink-0 rounded-full transition ${
                muted ? "bg-ink/20" : "bg-[#58C27D]"
              }`}
            >
              <span
                className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${
                  muted ? "left-1" : "left-8"
                }`}
              />
            </button>
          </div>
          <p className="mt-2 text-[11px] font-medium leading-relaxed text-ink-soft/80">
            Narasi memakai rekaman suara bawaan aplikasi, jadi tetap jalan tanpa
            internet. Suara perangkat hanya dipakai sebagai cadangan.
          </p>
        </section>

        <section className="rounded-3xl bg-white p-4 shadow-[0_6px_0_rgba(59,46,88,0.06)]">
          <h2 className="text-base font-bold text-ink">Suara narator</h2>
          <p className="text-xs font-medium text-ink-soft">
            Pilih suara yang dibacakan untuk anak.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {VOICE_OPTIONS.map((option) => {
              const active = voice === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setVoice(option.id);
                    /* Efek state berjalan setelah render, jadi set langsung agar
                       contoh suara memakai pilihan yang baru. */
                    setNarrationVoice(option.id);
                    speak(VOICE_PREVIEW[option.id]);
                  }}
                  className={`rounded-2xl px-3 py-3 text-center ring-2 transition ${
                    active
                      ? "bg-violet-50 ring-[#8B5CF6]"
                      : "bg-cream ring-transparent active:scale-[0.99]"
                  }`}
                >
                  <span className="text-2xl" aria-hidden>
                    {option.emoji}
                  </span>
                  <span className="mt-1 block text-sm font-bold text-ink">
                    {option.label}
                  </span>
                  <span className="block text-[11px] font-semibold text-ink-soft">
                    {option.hint}
                  </span>
                  <span className="mt-1 block text-[11px] font-bold text-[#8B5CF6]">
                    {active ? "✓ Dipakai" : "Coba suara"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-4 shadow-[0_6px_0_rgba(59,46,88,0.06)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Progres belajar</h2>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
              ⭐ {stars} bintang
            </span>
          </div>

          <div className="space-y-3">
            {CATEGORIES.map((category) => {
              const learned = visitedCount(category.id);
              const percent = category.count > 0 ? (learned / category.count) * 100 : 0;
              return (
                <div key={category.id} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-cream text-xl">
                    {category.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-ink">{category.title}</span>
                      <span className="text-ink-soft">
                        {learned}/{category.count}
                      </span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-ink/10">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${percent}%`,
                          backgroundColor: category.accent,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-cream p-3 text-center">
              <p className="text-lg font-bold text-ink">
                {Object.keys(memoryBest).length}
              </p>
              <p className="text-[11px] font-semibold text-ink-soft">Rekor memory</p>
            </div>
            <div className="rounded-2xl bg-cream p-3 text-center">
              <p className="text-lg font-bold text-ink">
                {puzzlesSolved.length}/{puzzles.length}
              </p>
              <p className="text-[11px] font-semibold text-ink-soft">Puzzle selesai</p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-4 shadow-[0_6px_0_rgba(59,46,88,0.06)]">
          <h2 className="text-base font-bold text-ink">Tentang aplikasi</h2>
          <p className="mt-1 text-xs font-medium leading-relaxed text-ink-soft">
            <strong className="text-ink">Belajar Yuk!</strong> membantu anak TK mengenal
            huruf, angka, warna, dan hewan lewat suara dan permainan. Progres hanya
            tersimpan di perangkat ini.
          </p>
          <p className="mt-2 text-[11px] font-semibold text-ink-soft/80">Versi 1.0.0</p>
          <p className="mt-1 text-[11px] font-semibold text-ink-soft/80">
            © KKN INSTIKI 2026 - Desa Kelusa
          </p>
        </section>

        <section className="rounded-3xl bg-white p-4 shadow-[0_6px_0_rgba(59,46,88,0.06)]">
          <h2 className="text-base font-bold text-ink">Reset progres</h2>
          <p className="mt-1 text-xs font-medium text-ink-soft">
            Hapus semua stiker, bintang, dan rekor di perangkat ini.
          </p>
          {resetDone ? (
            <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
              ✅ Progres sudah direset.
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setResetDone(false);
              setConfirming(true);
              sfx.tap();
            }}
            className="mt-3 w-full rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-500 ring-2 ring-red-100 active:scale-[0.99]"
          >
            Hapus semua progres
          </button>
        </section>

        <p className="px-4 text-center text-[11px] font-medium leading-relaxed text-ink-soft/70">
          Tips: buka menu browser lalu pilih “Tambahkan ke layar utama” agar aplikasi
          bisa dibuka seperti aplikasi biasa dan tetap jalan tanpa internet.
        </p>

        <Link
          to="/"
          onClick={() => sfx.tap()}
          className="block rounded-2xl bg-white px-4 py-3 text-center text-sm font-bold text-ink-soft shadow-[0_4px_0_rgba(59,46,88,0.08)] active:translate-y-0.5 active:shadow-none"
        >
          ← Kembali ke Beranda
        </Link>
      </div>

      <AnimatePresence>
        {confirming ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirming(false)}
            className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/40 p-4 backdrop-blur-sm sm:items-center"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-sm rounded-[32px] bg-white p-5 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-ink">Hapus semua progres?</h2>
              <p className="mt-2 text-sm font-medium text-ink-soft">
                Semua stiker, bintang, dan rekor akan hilang. Tindakan ini tidak bisa
                dibatalkan.
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-ink shadow ring-2 ring-ink/10 active:scale-[0.99]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setConfirming(false);
                    setResetDone(true);
                    sfx.wrong();
                  }}
                  className="flex-1 rounded-2xl bg-red-500 px-4 py-3 text-sm font-bold text-white shadow-[0_4px_0_#B91C1C] active:translate-y-0.5 active:shadow-none"
                >
                  Ya, hapus
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Screen>
  );
}
