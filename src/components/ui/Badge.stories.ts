import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { createRawSnippet } from 'svelte';
import Badge from './Badge.svelte';

/** A one-line snippet: the story supplies the visible label as raw HTML. */
const text = (s: string) =>
  createRawSnippet(() => ({
    render: () => `<span>${s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`,
  }));

const meta = {
  title: 'UI/Badge',
  component: Badge,
  args: { children: text('Rascunho') },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A badge is a label, not a control. Every variant pairs colour with text (and, for status, a glyph the caller supplies inside the snippet), and renders an `<a>` when `href` is set.',
      },
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The neutral default. */
export const Default: Story = {};

/** Accent, for the thing the page is about. */
export const Accent: Story = { args: { variant: 'accent', children: text('101') } };

/** A finished status. */
export const Done: Story = {
  args: { variant: 'done', children: createRawSnippet(() => ({ render: () => `<span><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg> Concluído</span>` })) },
};

/** In progress. */
export const Progress: Story = { args: { variant: 'progress', children: text('Em andamento') } };

/** A branch callout. */
export const Branch: Story = { args: { variant: 'branch', children: text('⑂ Analytics') } };

/** A certification code. */
export const Cert: Story = { args: { variant: 'cert', children: text('DEA-C01') } };

/** With `href` the badge becomes a link. */
export const AsLink: Story = {
  args: { variant: 'accent', href: '/tracks/data-engineer', children: text('Engenharia de Dados') },
};
