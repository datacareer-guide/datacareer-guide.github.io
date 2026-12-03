import type { Meta, StoryObj } from '@storybook/svelte-vite';
import LocalGraph from './LocalGraph.svelte';
import type { LocalGraphData } from '@/lib/graph';

const center = {
  id: 'pt/scd-type-2',
  slug: 'scd-type-2',
  locale: 'pt' as const,
  title: 'Dimensões SCD Tipo 2',
  kind: 'center' as const,
  href: '/notes/scd-type-2',
  x: 0,
  y: 0,
};

const data: LocalGraphData = {
  slug: 'scd-type-2',
  locale: 'pt',
  center,
  nodes: [
    {
      id: 'pt/dbt-models',
      slug: 'dbt-models',
      locale: 'pt',
      title: 'Modelos dbt',
      kind: 'outgoing',
      href: '/notes/dbt-models',
      x: 230,
      y: -70,
    },
    {
      id: 'pt/slowly-changing',
      slug: 'slowly-changing',
      locale: 'pt',
      title: 'Slowly Changing Dimensions',
      kind: 'incoming',
      href: '/notes/slowly-changing',
      x: -230,
      y: -60,
    },
    {
      id: 'track:data-engineer',
      slug: 'data-engineer',
      locale: 'pt',
      title: 'Engenharia de Dados',
      kind: 'track',
      href: '/tracks/data-engineer',
      x: 180,
      y: 110,
    },
    {
      id: 'cert:gcp-pde',
      slug: 'gcp-pde',
      locale: 'pt',
      title: 'GCP Professional Data Engineer',
      kind: 'cert',
      href: '/certifications/gcp-pde',
      x: -190,
      y: 120,
    },
  ],
  edges: [
    { id: 'e1', source: 'pt/scd-type-2', target: 'pt/dbt-models', direction: 'outgoing' },
    { id: 'e2', source: 'pt/slowly-changing', target: 'pt/scd-type-2', direction: 'incoming' },
    { id: 'e3', source: 'pt/scd-type-2', target: 'track:data-engineer', direction: 'reference' },
    { id: 'e4', source: 'pt/scd-type-2', target: 'cert:gcp-pde', direction: 'reference' },
  ],
  isEmpty: false,
};

const emptyData: LocalGraphData = {
  slug: 'scd-type-2',
  locale: 'pt',
  center,
  nodes: [],
  edges: [],
  isEmpty: true,
};

const meta = {
  title: 'Islands/LocalGraph',
  component: LocalGraph,
  args: { data, locale: 'pt' as const },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The radius-1 ego network for one note: a dot per node, a curve per edge, the label beside the dot. Edges are SVG; nodes are real anchors, so keyboard and screen-reader users get normal links.',
      },
    },
  },
} satisfies Meta<typeof LocalGraph>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A populated network: the center, outgoing, incoming, a track and a certification. */
export const Populated: Story = {};

/** A note with no neighbours yet. */
export const Empty: Story = { args: { data: emptyData } };
