import type { Meta, StoryObj } from '@storybook/svelte-vite';
import Quiz from './Quiz.svelte';

const quiz = [
  {
    id: 'q1',
    type: 'single' as const,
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
    answers: ['b'],
    explanation: {
      pt: 'Leitura analítica longa segura recursos que a escrita precisa. Separar em um banco colunar resolve a disputa, não a lentidão.',
      en: 'Long analytical reads hold resources the writes need. A columnar store fixes the contention, not the slowness.',
    },
    links: [
      { label: 'Curso: Bancos de Dados', href: '/courses/de-101-databases' },
      { label: 'Nota: Bancos OLTP e OLAP', href: '/notes/databases-oltp-olap' },
      {
        label: 'BigQuery storage overview',
        href: 'https://cloud.google.com/bigquery/docs/storage_overview',
        external: true,
      },
    ],
  },
  {
    id: 'q2',
    type: 'multiple' as const,
    question: {
      pt: 'Quais garantias o ACID dá por transação?',
      en: 'Which guarantees does ACID give per transaction?',
    },
    options: [
      { id: 'a', text: { pt: 'Atomicidade', en: 'Atomicity' } },
      { id: 'b', text: { pt: 'Durabilidade', en: 'Durability' } },
      { id: 'c', text: { pt: 'Desempenho analítico', en: 'Analytical performance' } },
    ],
    answers: ['a', 'b'],
    explanation: {
      pt: 'Atomicidade e durabilidade são duas das quatro. Desempenho analítico não é garantia de transação.',
      en: 'Atomicity and durability are two of the four. Analytical performance is not a transactional guarantee.',
    },
  },
];

const examQuiz = [
  { ...quiz[0], domainId: 'd1' },
  { ...quiz[1], domainId: 'd2' },
];

const examDomains = [
  { id: 'd1', title: { pt: 'Projetar sistemas', en: 'Designing systems' } },
  { id: 'd2', title: { pt: 'Armazenar os dados', en: 'Storing the data' } },
];

const meta = {
  title: 'Course/Quiz',
  component: Quiz,
  args: { locale: 'pt' as const, quiz: { retake: true, questions: quiz } },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Answer, go next, no feedback between questions. The score appears at the end, with a separate review of every question and its explanation. Single and multiple answer questions share the flow.',
      },
    },
  },
} satisfies Meta<typeof Quiz>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The introduction: how many questions, how the answers arrive. */
export const Intro: Story = {};

/** Mid-quiz, nothing picked yet. */
export const Answering: Story = { args: { initialPhase: 'answering' } };

/** A multiple-answer question: checkboxes, not radios. */
export const MultipleChoice: Story = {
  args: { initialPhase: 'answering', initialIndex: 1 },
};

/** The score, with the review behind a separate action. */
export const Result: Story = {
  args: { initialPhase: 'result', initialPicked: { q1: ['b'], q2: ['a'] } },
};

/** Review: every question, the right answers and the explanation. */
export const Review: Story = {
  args: {
    initialPhase: 'review',
    initialPicked: { q1: ['a'], q2: ['a', 'b'] },
    initialIndex: 1,
  },
};

/** English, same flow. */
export const English: Story = {
  args: { locale: 'en', initialPhase: 'result', initialPicked: { q1: ['b'], q2: ['a', 'b'] } },
};

/** A timed run, as a simulado uses it: the clock sits beside the position. */
export const Timed: Story = {
  args: { initialPhase: 'answering', timeLimitMinutes: 15 },
};

/** Author set retake: false — the retake action does not exist. */
export const NoRetake: Story = {
  args: {
    quiz: { retake: false, questions: quiz },
    initialPhase: 'result',
    initialPicked: { q1: ['b'], q2: ['a'] },
  },
};

/** A simulado result: the total, the verdict and a per-domain breakdown. */
export const ExamResultPass: Story = {
  args: {
    quiz: { retake: false, questions: examQuiz },
    exam: { domains: examDomains, passScore: 50 },
    initialPhase: 'result',
    initialPicked: { q1: ['b'], q2: ['a', 'b'] },
  },
};

/** A simulado whose vendor publishes no cut score: no verdict line. */
export const ExamResultUnknown: Story = {
  args: {
    quiz: { retake: false, questions: examQuiz },
    exam: { domains: examDomains },
    initialPhase: 'result',
    initialPicked: { q1: ['a'], q2: ['a'] },
  },
};
