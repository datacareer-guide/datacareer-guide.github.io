import '../src/styles/global.css';
import type { Preview } from '@storybook/svelte-vite';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    backgrounds: { disable: true },
    controls: { expanded: true },
  },
};

export default preview;
