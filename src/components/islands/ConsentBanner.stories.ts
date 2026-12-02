import type { Meta, StoryObj } from '@storybook/svelte-vite';
import ConsentBanner from './ConsentBanner.svelte';

const meta = {
  title: 'Islands/ConsentBanner',
  component: ConsentBanner,
  args: { locale: 'pt' as const, initialUndecided: true },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Consent Mode v2 surface. Nothing loads before the visitor decides: the inline head script denies every category, this island stores the choice, pushes the consent update, and only then injects GTM.',
      },
    },
  },
} satisfies Meta<typeof ConsentBanner>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The banner as it first appears, before any choice is stored. */
export const FirstAppearance: Story = {};

/** English copy. */
export const English: Story = { args: { locale: 'en' } };
