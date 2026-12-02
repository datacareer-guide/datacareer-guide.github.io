import type { Meta, StoryObj } from '@storybook/svelte-vite';
import SearchDialog from './SearchDialog.svelte';

const meta = {
  title: 'Islands/SearchDialog',
  component: SearchDialog,
  args: { locale: 'pt' as const },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The Pagefind search dialog. The index is loaded lazily on first open; in Storybook there is no `/pagefind/pagefind.js`, so the open state shows the “available in the production build” hint with an empty query.',
      },
    },
  },
} satisfies Meta<typeof SearchDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The collapsed trigger. */
export const Trigger: Story = {};

/** The open dialog with an empty query (the index is unavailable in Storybook). */
export const OpenEmptyQuery: Story = { args: { initialOpen: true } };

/** English copy. */
export const English: Story = { args: { locale: 'en', initialOpen: true } };
