import type { Meta, StoryObj } from '@storybook/svelte-vite';
import TrackAtlasInteractive from './TrackAtlasInteractive.svelte';
import type { TrackData } from '@/lib/graph';
import { studyState } from '@/lib/study-state.svelte';

const track: TrackData = {
  id: 'data-engineer',
  title: { pt: 'Engenharia de Dados', en: 'Data Engineering' },
  subtitle: {
    pt: 'Do banco transacional ao pipeline orquestrado.',
    en: 'From the transactional database to the orchestrated pipeline.',
  },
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
          requires: ['de-101-databases-1'],
        },
      ],
    },
  ],
};

/** Seeds the shared store: one done, one in-progress (selected), one todo. */
async function seed(): Promise<void> {
  studyState.reset();
  studyState.setStatus('de-101-databases-1', 'done');
  studyState.setStatus('de-101-databases-2', 'in_progress');
}

const meta = {
  title: 'Islands/TrackAtlasInteractive',
  component: TrackAtlasInteractive,
  args: {
    track,
    locale: 'pt' as const,
    noteTitles: {
      'scd-type-2': 'Dimensões SCD Tipo 2',
      'dbt-models': 'Modelos dbt',
      'airflow-dag': 'DAGs no Airflow',
    },
    relatedCertsMeta: [
      { id: 'gcp-pde', code: 'PDE', title: 'Google Cloud Professional Data Engineer', provider: 'gcp' },
    ],
  },
  loaders: [seed],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Zoom 1 of the track atlas: tier columns, module nodes, prerequisite curves and branch callouts. Every state is a glyph plus a word, never colour alone.',
      },
    },
  },
} satisfies Meta<typeof TrackAtlasInteractive>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two tiers, three modules, with the middle module selected (in progress). */
export const SmallTrack: Story = {};
