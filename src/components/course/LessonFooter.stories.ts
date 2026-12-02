import type { Meta, StoryObj } from '@storybook/svelte-vite';
import LessonFooter from './LessonFooter.svelte';

const meta = {
  title: 'Course/LessonFooter',
  component: LessonFooter,
  args: {
    lessonKey: 'demo-module-1',
    quizHref: '/lessons/demo-module-1/quiz',
    nextHref: '/lessons/demo-module-2',
    nextTitle: 'Chave de negócio e MERGE',
    previousHref: null,
    endHref: '/courses/demo-module',
    links: [
      { label: 'MIT License', href: 'https://github.com/datacareer-guide/datacareer-guide.github.io/blob/main/LICENSE', external: true },
      { label: 'Contribuir', href: '/contributing' },
      { label: 'Privacidade', href: '/privacy' },
    ],
    locale: 'pt' as const,
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The one fixed control on a lesson: it points at the quiz until the quiz is answered, then becomes the way to the next lesson, with the result one click away.',
      },
    },
  },
} satisfies Meta<typeof LessonFooter>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Before the quiz: the only action is to answer it. */
export const BeforeQuiz: Story = { args: { initialDone: false } };

/** After the quiz: the result and the next lesson. */
export const AfterQuiz: Story = { args: { initialDone: true } };

/** A lesson with no quiz has nothing to finish. */
export const NoQuiz: Story = { args: { quizHref: null, initialDone: false } };

/** The quiz step itself: no forward action until every question is answered. */
export const QuizStep: Story = {
  args: { variant: 'quiz', quizHref: null, initialDone: false, previousHref: '/lessons/demo-module-1' },
};

/** The quiz step after finishing it. */
export const QuizStepDone: Story = {
  args: { variant: 'quiz', quizHref: null, initialDone: true, previousHref: '/lessons/demo-module-1' },
};

/** The last lesson of a course: the way out is the end of the course. */
export const LastLesson: Story = {
  args: { initialDone: true, nextHref: null, nextTitle: null },
};

export const English: Story = { args: { locale: 'en', initialDone: true } };
