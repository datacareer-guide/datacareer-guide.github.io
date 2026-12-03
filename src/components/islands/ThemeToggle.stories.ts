import type { Meta, StoryObj } from '@storybook/svelte-vite';
import ThemeToggle from './ThemeToggle.svelte';

const meta = {
  title: 'Islands/ThemeToggle',
  component: ThemeToggle,
  args: { locale: 'pt' as const },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The light/dark control. One button — `aria-pressed` carries the dark state, the accessible name is the same in both locales, and the icon shows the current palette (sun on paper, moon on ink). The OS default is what a reader gets before they touch it.',
      },
    },
  },
} satisfies Meta<typeof ThemeToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Light, the OS default before anything is touched: sun, not pressed. */
export const Light: Story = { args: { initialTheme: 'light' } };

/** Dark, after the toggle is pressed: moon, pressed. */
export const Dark: Story = { args: { initialTheme: 'dark' } };

/** English accessible name. */
export const English: Story = { args: { locale: 'en', initialTheme: 'dark' } };
