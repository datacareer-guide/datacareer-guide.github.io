import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { createRawSnippet } from 'svelte';
import Dialog from './Dialog.svelte';

const body = createRawSnippet(
  () => ({
    render: () =>
      '<p>O progresso fica só neste navegador — nada é enviado para o servidor.</p>',
  }),
);

const trigger = createRawSnippet(
  () => ({ render: () => '<button type="button">Abrir diálogo</button>' }),
);

const meta = {
  title: 'UI/Dialog',
  component: Dialog,
  args: {
    title: 'Progresso',
    description: 'Seu progresso de estudo, exportável como JSON.',
    children: body,
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A modal built on bits-ui: focus trap, Escape dismissal, scroll lock, `aria-modal` and focus return all come for free. Omit `trigger` to drive `open` yourself.',
      },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Open, with a title, a description and a body. */
export const Open: Story = { args: { open: true } };

/** Closed: only the trigger is visible until it is pressed. */
export const Closed: Story = { args: { open: false, trigger } };

/** Open with no description: title and body only. */
export const NoDescription: Story = {
  args: { open: true, description: undefined },
};
