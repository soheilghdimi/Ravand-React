import { create } from "zustand";
interface UiState {
  assistantPrompt: string;
  setAssistantPrompt: (value: string) => void;
}
export const useUiStore = create<UiState>((set) => ({
  assistantPrompt: "",
  setAssistantPrompt: (assistantPrompt) => set({ assistantPrompt }),
}));
