import type { Meta, StoryObj } from '@storybook/svelte-vite';
import WaitlistForm from './WaitlistForm.svelte';

const meta = {
  title: 'Waitlist/WaitlistForm',
  component: WaitlistForm,
  args: { locale: 'pt' as const },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The waitlist form: one email field and one submit, five states. The endpoint is read from PUBLIC_WAITLIST_ENDPOINT (via @/lib/waitlist); when it is empty the form shows "not configured" instead of posting. `initialState` exists for Storybook and tests to force a state.',
      },
    },
  },
} satisfies Meta<typeof WaitlistForm>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The form as a reader first sees it, before typing. */
export const Idle: Story = { args: { initialState: 'idle' } };

/** A submission is in flight: the button reads Sending… and is disabled. */
export const Submitting: Story = { args: { initialState: 'submitting' } };

/** The address was accepted: the status carries the success message. */
export const Success: Story = { args: { initialState: 'success' } };

/** The request failed: the status carries the error message. */
export const Error: Story = { args: { initialState: 'error' } };

/** No endpoint is configured: the form says the list is not open yet. */
export const NotConfigured: Story = { args: { initialState: 'not-configured' } };
