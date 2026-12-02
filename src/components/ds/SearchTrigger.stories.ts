import type { Meta, StoryObj } from '@storybook/svelte-vite';
import SearchTrigger from './SearchTrigger.svelte';

const meta = {
  title: 'Manual/SearchTrigger',
  component: SearchTrigger,
  args: { label: 'Buscar', shortcut: 'Control+K' },
} satisfies Meta<typeof SearchTrigger>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const English: StoryObj<typeof meta> = { args: { label: 'Search' } };
