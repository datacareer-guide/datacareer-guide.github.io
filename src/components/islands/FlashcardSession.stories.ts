import type { Meta, StoryObj } from '@storybook/svelte-vite';
import FlashcardSession from './FlashcardSession.svelte';
import type { StudyFlashcard } from '@/lib/graph';

const cards: StudyFlashcard[] = [
  {
    id: 'f1',
    front: { pt: 'O que o ACID garante por transação?', en: 'What does ACID guarantee per transaction?' },
    back: {
      pt: 'Atomicidade, consistência, isolamento e durabilidade.',
      en: 'Atomicity, consistency, isolation and durability.',
    },
    difficulty: 'medium',
  },
  {
    id: 'f2',
    front: { pt: 'O que é uma dimensão SCD tipo 2?', en: 'What is a type 2 SCD?' },
    back: {
      pt: 'Uma dimensão que preserva o histórico criando uma nova linha por mudança.',
      en: 'A dimension that keeps history by adding a new row per change.',
    },
    difficulty: 'hard',
  },
];

const meta = {
  title: 'Islands/FlashcardSession',
  component: FlashcardSession,
  args: {
    studyId: 'scd-type-2',
    cards,
    locale: 'pt' as const,
    deckHref: '/flashcards',
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'One-pass flashcard study session. Reveal the back (Space/Enter or click), judge it (1 = Sabia, 2 = Revisar), then move on. Verdicts are written to the study store under `card:<studyId>:<cardId>`.',
      },
    },
  },
} satisfies Meta<typeof FlashcardSession>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Mid-session: the first card's front, waiting for a reveal. */
export const MidSession: Story = {};

/** Finished: every card answered, the summary with both verdict counts. */
export const Finished: Story = {
  args: {
    initialVerdicts: { f1: 'sabia', f2: 'revisar' },
  },
};
