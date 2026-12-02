import type { Meta, StoryObj } from '@storybook/svelte-vite';
import TrackChecklist from './TrackChecklist.svelte';
import type { TrackData } from '@/lib/graph';
import { studyState } from '@/lib/study-state.svelte';

const track: TrackData = {
  id: 'data-engineer',
  title: { pt: 'Engenharia de Dados', en: 'Data Engineering' },
  tiers: [
    {
      id: 'tier-101',
      code: '101',
      title: { pt: 'Fundamentos', en: 'Foundations' },
      modules: [
        {
          id: 'de-101-databases-1',
          title: { pt: 'Bancos de Dados', en: 'Databases' },
          summary: { pt: 'OLTP versus OLAP.', en: 'OLTP versus OLAP.' },
          notes: ['scd-type-2'],
        },
        {
          id: 'de-101-databases-2',
          title: { pt: 'Modelagem e SCD', en: 'Modelling and SCD' },
          summary: { pt: 'Dimensões e histórico.', en: 'Dimensions and history.' },
          notes: ['dbt-models'],
        },
      ],
    },
    {
      id: 'tier-201',
      code: '201',
      title: { pt: 'Aprofundamento', en: 'Deepening' },
      modules: [
        {
          id: 'de-201-pipelines-1',
          title: { pt: 'Pipelines de Dados', en: 'Data Pipelines' },
          summary: { pt: 'Orquestração e entrega.', en: 'Orchestration and delivery.' },
          notes: ['airflow-dag'],
        },
      ],
    },
  ],
};

/** Seeds the shared store with a done, an in-progress and a todo module. */
async function seed(): Promise<void> {
  studyState.reset();
  studyState.setStatus('de-101-databases-1', 'done');
  studyState.setStatus('de-101-databases-2', 'in_progress');
}

const meta = {
  title: 'Islands/TrackChecklist',
  component: TrackChecklist,
  args: {
    track,
    locale: 'pt' as const,
    activeNoteSlug: 'scd-type-2',
    studyCountsByNote: {
      'scd-type-2': { flashcards: 2, quiz: 1 },
      'dbt-models': { flashcards: 3, quiz: 0 },
      'airflow-dag': { flashcards: 0, quiz: 2 },
    },
  },
  loaders: [seed],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The checklist that rides beside a note: tiers collapse, each module is a real checkbox bound to the shared study store, and the row keeps the note link as the primary target.',
      },
    },
  },
} satisfies Meta<typeof TrackChecklist>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three modules across two tiers with mixed statuses. */
export const MixedStatuses: Story = {};
