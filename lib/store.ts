"use client";

import { create } from "zustand";
import type { Project } from "./projects";

export type View = "grid" | "projects";

type AppState = {
  view: View;
  setView: (view: View) => void;

  // Large view (project-scoped)
  open: boolean;
  project: Project | null;
  index: number; // index within project.slides
  seeAll: boolean;

  openViewer: (project: Project, index: number) => void;
  close: () => void;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  toggleSeeAll: () => void;
  setSeeAll: (v: boolean) => void;
};

export const useApp = create<AppState>((set, get) => ({
  view: "grid",
  setView: (view) => set({ view }),

  open: false,
  project: null,
  index: 0,
  seeAll: false,

  openViewer: (project, index) => set({ open: true, project, index, seeAll: false }),
  close: () => set({ open: false, seeAll: false }),
  next: () => {
    const { index, project } = get();
    if (project && index < project.slides.length - 1) set({ index: index + 1 });
  },
  prev: () => {
    const { index } = get();
    if (index > 0) set({ index: index - 1 });
  },
  goTo: (index) => set({ index, seeAll: false }),
  toggleSeeAll: () => set((s) => ({ seeAll: !s.seeAll })),
  setSeeAll: (v) => set({ seeAll: v }),
}));
