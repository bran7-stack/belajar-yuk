import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { CategoryId } from "../types";
import { setAudioMuted, setNarrationVoice } from "./audio";
import type { NarrationVoice } from "./audio";

const STORAGE_KEY = "belajar-yuk-v1";

interface VisitedMap {
  huruf: string[];
  angka: string[];
  warna: string[];
  hewan: string[];
}

interface PersistedState {
  muted: boolean;
  voice: NarrationVoice;
  visited: VisitedMap;
  stars: number;
  memoryBest: Record<string, number>;
  puzzlesSolved: string[];
}

function emptyVisited(): VisitedMap {
  return { huruf: [], angka: [], warna: [], hewan: [] };
}

function defaultState(): PersistedState {
  return {
    muted: false,
    voice: "gadis",
    visited: emptyVisited(),
    stars: 0,
    memoryBest: {},
    puzzlesSolved: [],
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      muted: Boolean(parsed.muted),
      voice: parsed.voice === "ardi" ? "ardi" : "gadis",
      visited: { ...emptyVisited(), ...(parsed.visited ?? {}) },
      stars: typeof parsed.stars === "number" ? parsed.stars : 0,
      memoryBest: parsed.memoryBest ?? {},
      puzzlesSolved: Array.isArray(parsed.puzzlesSolved) ? parsed.puzzlesSolved : [],
    };
  } catch {
    return defaultState();
  }
}

interface AppContextValue extends PersistedState {
  toggleMuted: () => void;
  setVoice: (voice: NarrationVoice) => void;
  markVisited: (category: CategoryId, id: string) => boolean;
  addStars: (amount: number) => void;
  visitedCount: (category: CategoryId) => number;
  saveMemoryBest: (key: string, moves: number) => void;
  markPuzzleSolved: (id: string) => void;
  resetProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState);
  const visitedRef = useRef(state.visited);
  visitedRef.current = state.visited;
  const mutedRef = useRef(state.muted);
  mutedRef.current = state.muted;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* penyimpanan penuh — abaikan */
    }
  }, [state]);

  useEffect(() => {
    setAudioMuted(state.muted);
  }, [state.muted]);

  useEffect(() => {
    setNarrationVoice(state.voice);
  }, [state.voice]);

  const toggleMuted = useCallback(() => {
    const next = !mutedRef.current;
    setAudioMuted(next);
    setState((previous) => ({ ...previous, muted: next }));
  }, []);

  const setVoice = useCallback((nextVoice: NarrationVoice) => {
    setNarrationVoice(nextVoice);
    setState((previous) => ({ ...previous, voice: nextVoice }));
  }, []);

  const markVisited = useCallback((category: CategoryId, id: string) => {
    if (visitedRef.current[category].includes(id)) return false;
    visitedRef.current = {
      ...visitedRef.current,
      [category]: [...visitedRef.current[category], id],
    };
    setState((previous) => {
      if (previous.visited[category].includes(id)) return previous;
      return {
        ...previous,
        stars: previous.stars + 1,
        visited: {
          ...previous.visited,
          [category]: [...previous.visited[category], id],
        },
      };
    });
    return true;
  }, []);

  const addStars = useCallback((amount: number) => {
    setState((previous) => ({ ...previous, stars: previous.stars + amount }));
  }, []);

  const visitedCount = useCallback(
    (category: CategoryId) => state.visited[category].length,
    [state.visited],
  );

  const saveMemoryBest = useCallback((key: string, moves: number) => {
    setState((previous) => {
      const current = previous.memoryBest[key];
      if (current !== undefined && current <= moves) return previous;
      return {
        ...previous,
        memoryBest: { ...previous.memoryBest, [key]: moves },
      };
    });
  }, []);

  const markPuzzleSolved = useCallback((id: string) => {
    setState((previous) => {
      if (previous.puzzlesSolved.includes(id)) return previous;
      return { ...previous, puzzlesSolved: [...previous.puzzlesSolved, id] };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setState((previous) => ({
      ...defaultState(),
      muted: previous.muted,
      voice: previous.voice,
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        ...state,
        toggleMuted,
        setVoice,
        markVisited,
        addStars,
        visitedCount,
        saveMemoryBest,
        markPuzzleSolved,
        resetProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp harus dipakai di dalam AppProvider");
  return context;
}
