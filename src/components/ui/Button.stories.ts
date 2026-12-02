import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { createRawSnippet } from 'svelte';
import Button from './Button.svelte';

/** A one-line snippet: the story supplies the visible label as raw HTML. */
const text = (s: string) =>
  createRawSnippet(() => ({
    render: () => `<span>${s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`,
  }));

const closeGlyph = createRawSnippet(() => ({
  render: () =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
}));

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: text('Salvar') },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'One button, four visual weights and three hit-target presets. It renders an `<a>` when `href` is set and a `<button>` otherwise, and never smaller than the 40px hit target (44px on coarse pointers).',
      },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The default: primary weight, medium size. */
export const Primary: Story = {};

/** Text weight, underline as the affordance. */
export const Secondary: Story = { args: { variant: 'secondary' } };

/** A bordered, quiet action. */
export const Outline: Story = { args: { variant: 'outline' } };

/** The least weight: no border, muted text. */
export const Ghost: Story = { args: { variant: 'ghost' } };

/** The small preset, for dense rows. */
export const Small: Story = { args: { size: 'sm' } };

/** Disabled: pointer events off and opacity down. */
export const Disabled: Story = { args: { disabled: true } };

/** With `href` the same props render an anchor instead of a button. */
export const AsAnchor: Story = {
  args: { href: '/courses/de-101-databases', children: text('Ir para o curso') },
};

/** Icon-only: `size="icon"` plus an accessible `label`. */
export const IconOnly: Story = {
  args: { size: 'icon', label: 'Fechar', children: closeGlyph },
};
