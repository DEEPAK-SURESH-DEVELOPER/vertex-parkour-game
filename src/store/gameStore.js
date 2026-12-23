import { create } from "zustand";

export const useGameStore = create((set) => ({
  screen: "home",
  quality: "high",
  setScreen: (screen) => set({ screen }),
  setQuality: (quality) => set({ quality }),
}));
