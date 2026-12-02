import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { createRawSnippet } from 'svelte';
import NoteStudyTabs from './NoteStudyTabs.svelte';
import type { StudyFlashcard, StudyQuiz } from '@/lib/graph';

const flashcards: StudyFlashcard[] = [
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

const quiz: StudyQuiz = {
  retake: true,
  questions: [
    {
      id: 'q1',
      type: 'single',
      question: {
        pt: 'Qual banco compete por locks com escritas?',
        en: 'Which database competes for locks with writes?',
      },
      options: [
        { id: 'a', text: { pt: 'Um banco colunar separado', en: 'A separate columnar store' } },
        { id: 'b', text: { pt: 'O banco do checkout', en: 'The checkout database' } },
      ],
      answers: ['b'],
      explanation: {
        pt: 'O banco transacional do checkout disputa locks com relatórios longos.',
        en: 'The transactional checkout database competes with long reports.',
      },
    },
    {
      id: 'q2',
      type: 'multiple',
      question: {
        pt: 'Quais são garantias do ACID?',
        en: 'Which are ACID guarantees?',
      },
      options: [
        { id: 'a', text: { pt: 'Atomicidade', en: 'Atomicity' } },
        { id: 'b', text: { pt: 'Durabilidade', en: 'Durability' } },
        { id: 'c', text: { pt: 'Performance analítica', en: 'Analytical performance' } },
      ],
      answers: ['a', 'b'],
      explanation: {
        pt: 'Atomicidade e durabilidade são duas das quatro.',
        en: 'Atomicity and durability are two of the four.',
      },
    },
  ],
};

const note = createRawSnippet(
  () => ({
    render: () =>
      '<p>Conteúdo da nota, renderizado pelo Astro e mantido montado ao trocar de aba.</p>',
  }),
);

const meta = {
  title: 'Islands/NoteStudyTabs',
  component: NoteStudyTabs,
  args: { locale: 'pt' as const, flashcards, quiz, children: note },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Note / Flashcards / Quiz tabs for a note page. The note panel is server-rendered slot content that stays mounted and is only hidden, so focus inside the prose survives every tab switch.',
      },
    },
  },
} satisfies Meta<typeof NoteStudyTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The note tab, with its server-rendered children. */
export const Note: Story = {};

/** The flashcards tab: two cards, front/back and difficulty. */
export const Flashcards: Story = { args: { initialTab: 'flashcards' } };

/** The quiz tab: two questions behind the Quiz flow. */
export const Quiz: Story = { args: { initialTab: 'quiz' } };

/** A certification page: no note panel, the flashcards tab leads. */
export const NoNote: Story = { args: { showNote: false } };
