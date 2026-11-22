import { create } from 'zustand';

type TMedicalNoteDraft = { text: string; version: number };

interface IMedicalNoteDrafts {
  drafts: Partial<Record<string, TMedicalNoteDraft>>;
  setDraft: (id: string, draft: TMedicalNoteDraft) => void;
  clearDraft: (id: string) => void;
}

export const useMedicalNoteDrafts = create<IMedicalNoteDrafts>((set) => ({
  drafts: {},
  setDraft: (id, draft) =>
    set((state) => ({ drafts: { ...state.drafts, [id]: draft } })),
  clearDraft: (id) =>
    set((state) => {
      const { [id]: _draft, ...drafts } = state.drafts;
      return { drafts };
    }),
}));
