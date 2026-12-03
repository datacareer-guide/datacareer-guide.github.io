import type { Meta, StoryObj } from '@storybook/svelte-vite';
import ProgressBar from './ProgressBar.svelte';

const meta = {
  title: 'UI/ProgressBar',
  component: ProgressBar,
  args: { value: 50 },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A progress bar clamped into `0..max`. When `label` is omitted the caller must supply the accessible name; `showValue` adds the `value / max` readout beside the bar.',
      },
    },
  },
} satisfies Meta<typeof ProgressBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Empty: 0 of 100. */
export const Empty: Story = { args: { value: 0 } };

/** Halfway. */
export const Half: Story = {};

/** Full. */
export const Full: Story = { args: { value: 100 } };

/** The labelled form: an accessible name plus the readout. */
export const Labelled: Story = { args: { value: 3, max: 4, label: 'Progresso', showValue: true } };

/** Done tone: the same bar in the finished colour. */
export const DoneTone: Story = { args: { value: 4, max: 4, tone: 'done', label: 'Progresso', showValue: true } };
