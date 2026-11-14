import { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import { Background } from "./components/Background";
import { PageHeader } from "./components/PageHeader";
import { Screen } from "./components/Screen";
import HomePage from "./pages/HomePage";
import CategoryPage from "./pages/CategoryPage";
import DetailPage from "./pages/DetailPage";
import QuizPage from "./pages/QuizPage";
import MemoryPage from "./pages/MemoryPage";
import PuzzlePage from "./pages/PuzzlePage";
import ParentPage from "./pages/ParentPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <Screen>
      <PageHeader title="Halaman tidak ada" emoji="🧐" back="/" />
      <p className="px-6 text-center text-ink-soft">
        Ups, halaman ini tidak ditemukan. Yuk kembali ke beranda!
      </p>
    </Screen>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <Background />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/learn/:categoryId" element={<CategoryPage />} />
          <Route path="/learn/:categoryId/:itemId" element={<DetailPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/memory" element={<MemoryPage />} />
          <Route path="/puzzle" element={<PuzzlePage />} />
          <Route path="/orang-tua" element={<ParentPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}
