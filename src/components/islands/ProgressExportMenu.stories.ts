import type { Meta, StoryObj } from '@storybook/svelte-vite';
import ProgressExportMenu from './ProgressExportMenu.svelte';
import { studyState } from '@/lib/study-state.svelte';

/** Seeds the shared store so the panel's numbers and snapshot are not empty. */
async function seed(): Promise<void> {
  studyState.reset();
  studyState.setStatus('de-101-databases-1', 'done');
  studyState.setStatus('de-101-databases-2', 'in_progress');
  studyState.setStatus('de-101-databases-3', 'done');
}

const meta = {
  title: 'Islands/ProgressExportMenu',
  component: ProgressExportMenu,
  args: { locale: 'pt' as const },
  loaders: [seed],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Local progress: inspect, export, import, reset. Everything lives in this browser until the GitHub-backed store lands, and the panel says so instead of implying a sync that does not exist.',
      },
    },
  },
} satisfies Meta<typeof ProgressExportMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The collapsed trigger. */
export const Trigger: Story = {};

/** The open panel, showing the summary and a non-empty snapshot. */
export const OpenPanel: Story = { args: { initialOpen: true } };

/** English copy. */
export const English: Story = { args: { locale: 'en', initialOpen: true } };
