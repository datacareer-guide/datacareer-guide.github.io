import type { Meta, StoryObj } from '@storybook/svelte-vite';
import ProjectCheck from './ProjectCheck.svelte';

const meta = {
  title: 'Course/ProjectCheck',
  component: ProjectCheck,
  args: { courseId: 'de-101-databases', locale: 'pt' as const },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          "The reader's own record that a course project was delivered. It lives in the shared study store, so it exports with everything else. The site never claims to verify it.",
      },
    },
  },
} satisfies Meta<typeof ProjectCheck>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Untouched. */
export const Default: Story = {};

/** English copy. */
export const English: Story = { args: { locale: 'en' } };
