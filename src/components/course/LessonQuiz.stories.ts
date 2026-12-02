import type { Meta, StoryObj } from '@storybook/svelte-vite';
import LessonQuiz from './LessonQuiz.svelte';

const quiz = [
  {
    id: 'q1',
    question: {
      pt: 'Um relatório de 18 meses por região roda no banco do checkout. Qual é o problema?',
      en: 'An 18-month report by region runs on the checkout database. What is the problem?',
    },
    options: [
      { id: 'a', text: { pt: 'O relatório é longo demais.', en: 'The report is too long.' } },
      {
        id: 'b',
        text: {
          pt: 'Ele compete por locks com as escritas do checkout.',
          en: 'It competes for locks with the checkout writes.',
        },
      },
      { id: 'c', text: { pt: 'Falta um índice na tabela de pedidos.', en: 'An index is missing.' } },
    ],
    answer: 'b',
    explanation: {
      pt: 'Leitura analítica longa segura recursos que a escrita precisa. Separar em um banco colunar resolve a disputa, não a lentidão.',
      en: 'Long analytical reads hold resources the writes need. Moving to a columnar store fixes the contention, not the slowness.',
    },
  },
  {
    id: 'q2',
    question: {
      pt: 'O que ACID garante por transação?',
      en: 'What does ACID guarantee per transaction?',
    },
    options: [
      { id: 'a', text: { pt: 'Atomicidade, consistência, isolamento, durabilidade.', en: 'Atomicity, consistency, isolation, durability.' } },
      { id: 'b', text: { pt: 'Que a consulta analítica será rápida.', en: 'That analytical queries will be fast.' } },
    ],
    answer: 'a',
    explanation: {
      pt: 'São quatro garantias por transação; nenhuma delas promete desempenho analítico.',
      en: 'Four guarantees per transaction; none of them promises analytical performance.',
    },
  },
];

const meta = {
  title: 'Course/LessonQuiz',
  component: LessonQuiz,
  args: { locale: 'pt' as const, quiz },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          "A lesson's only assessment: multiple choice, checked on demand, one explanation per question. Empty state renders nothing.",
      },
    },
  },
} satisfies Meta<typeof LessonQuiz>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two questions, nothing answered yet. */
export const Default: Story = {};

/** A lesson with no quiz yet renders nothing at all. */
export const Empty: Story = { args: { quiz: [] } };

/** A single question, which is the shortest useful quiz. */
export const SingleQuestion: Story = { args: { quiz: quiz.slice(0, 1) } };

export const English: Story = { args: { locale: 'en' } };
