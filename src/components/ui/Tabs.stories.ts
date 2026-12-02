import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { createRawSnippet } from 'svelte';
import Tabs from './Tabs.svelte';

const panel = createRawSnippet(
  () => ({
    render: () =>
      '<p>Conteúdo do painel ativo. O mesmo snippet renderiza qualquer aba selecionada.</p>',
  }),
);

const meta = {
  title: 'UI/Tabs',
  component: Tabs,
  args: {
    items: [
      { value: 'note', label: 'Nota' },
      { value: 'flashcards', label: 'Flashcards', count: 2 },
    ],
    children: panel,
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Two panels keyed to a bound value: the first item is the default. Each trigger can carry a right-aligned tabular count.',
      },
    },
  },
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two panels, the first active. */
export const Default: Story = {};

/** The second panel active, driven by `value`. */
export const SecondActive: Story = { args: { value: 'flashcards' } };
