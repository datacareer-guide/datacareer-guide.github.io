import type { Meta, StoryObj } from '@storybook/svelte-vite';
import ComingSoon from './ComingSoon.svelte';

const meta = {
  title: 'Manual/ComingSoon',
  component: ComingSoon,
  args: { label: 'Lição' },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The skeleton marker. Every gap in the site uses it so an unfinished slot reads the same way everywhere.',
      },
    },
  },
} satisfies Meta<typeof ComingSoon>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Quiet, the default for a missing slot in a list. */
export const Default: Story = {};

/** With the practical detail. */
export const WithNote: Story = {
  args: { label: 'Projeto', note: 'O cenário, a entrega e o critério entram quando o curso for escrito.' },
};

/** Accent, for the one gap the page is built around. */
export const Accent: Story = {
  args: { label: 'Resultado do módulo', tone: 'accent' },
};
