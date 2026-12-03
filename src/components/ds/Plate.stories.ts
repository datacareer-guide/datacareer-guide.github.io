import type { Meta, StoryObj } from '@storybook/svelte-vite';
import Plate from './Plate.svelte';
import type { PlateRail } from './Plate.svelte';

const rails: PlateRail[] = [
  {
    id: 'data-engineer',
    label: 'Engenharia de Dados',
    path: 'M28 76 H360 L420 112 H592',
    stops: [
      { x: 28, y: 76 },
      { x: 150, y: 76 },
      { x: 360, y: 76 },
      { x: 592, y: 112 },
    ],
  },
  {
    id: 'analytics-engineer',
    label: 'Analytics Engineering',
    path: 'M28 160 H280 L360 76',
    stops: [
      { x: 28, y: 160 },
      { x: 280, y: 160 },
    ],
  },
  {
    id: 'ai-ml',
    label: 'Engenharia de AI/ML',
    path: 'M28 214 H200 L260 178 H420',
    stops: [
      { x: 28, y: 214 },
      { x: 120, y: 214 },
      { x: 420, y: 178 },
    ],
  },
];

const meta = {
  title: 'Manual/Plate',
  component: Plate,
  args: {
    rails,
    focus: { x: 240, y: 76, label: 'Modelagem de Dados e SCD' },
    caption:
      'Três trilhas, três níveis. Cada nó é um módulo; cada trecho, um pré-requisito declarado no arquivo da trilha.',
    label: 'Trilhas e pré-requisitos',
  },
} satisfies Meta<typeof Plate>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const NoFocus: StoryObj<typeof meta> = { args: { focus: null } };
export const SingleRail: StoryObj<typeof meta> = {
  args: { rails: rails.slice(0, 1), focus: { x: 150, y: 76, label: 'Bancos de Dados' } },
};
