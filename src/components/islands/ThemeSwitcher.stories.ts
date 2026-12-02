import type { Meta, StoryObj } from '@storybook/svelte-vite';
import ThemeSwitcher from './ThemeSwitcher.svelte';

const meta = {
  title: 'Islands/ThemeSwitcher',
  component: ThemeSwitcher,
  args: { locale: 'pt' as const },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Four explicit themes — light, dark, sepia, nord — never a silent system flip. On wide viewports the four buttons sit as a row; under 640px they collapse into a trigger that opens the same list as a dropdown.',
      },
    },
  },
} satisfies Meta<typeof ThemeSwitcher>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The four-palette row as it renders on desktop, light selected. */
export const Palettes: Story = {};

/** The mobile trigger with its list open (`initialExpanded`). Visible below 640px. */
export const OpenList: Story = { args: { initialExpanded: true } };

/** English labels. */
export const English: Story = { args: { locale: 'en' } };
