import type { Meta, StoryObj } from '@storybook/svelte-vite';
import LessonSidebar from './LessonSidebar.svelte';
import type { SidebarLesson } from './LessonSidebar.svelte';

const lessons: SidebarLesson[] = [
  {
    slug: 'de-101-databases-1',
    title: 'OLTP versus OLAP',
    href: '/lessons/de-101-databases-1',
    minutes: 25,
  },
  {
    slug: 'de-101-databases-2',
    title: 'Normalizar ou desnormalizar',
    href: '/lessons/de-101-databases-2',
    minutes: 25,
  },
  {
    slug: 'de-101-databases-3',
    title: 'Colunar, compressão e por que existe pipeline',
    href: '/lessons/de-101-databases-3',
    minutes: 20,
  },
];

const longLessons: SidebarLesson[] = [
  {
    slug: 'x-1',
    title: 'Ler o plano de execução de uma consulta com três joins e uma agregação',
    href: '/lessons/x-1',
    minutes: 145,
  },
  {
    slug: 'x-2',
    title: 'Partições, clustering e o custo por byte lido no BigQuery',
    href: '/lessons/x-2',
    minutes: 35,
  },
];

const baseArgs = {
  locale: 'pt' as const,
  trackTitle: 'Engenharia de Dados',
  trackHref: '/tracks/data-engineer',
  courseTitle: 'Bancos de Dados',
  courseCode: '101',
  lessons,
  currentSlug: 'de-101-databases-1',
  previousCourse: null,
  nextCourse: { title: 'Pipelines de Dados', href: '/lessons/de-101-pipelines-1' },
  courseEndHref: '/lessons/de-101-databases-3#dcg-course-end',
  courseEndLabel: 'Uma dimensão histórica de clientes',
};

const meta = {
  title: 'Course/LessonSidebar',
  component: LessonSidebar,
  args: baseArgs,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'One course at a time: course name, lesson position, progress bar, that course’s lessons with a checkbox each, and the way to the neighbouring course. Under 64rem it collapses to a drawer.',
      },
    },
  },
} satisfies Meta<typeof LessonSidebar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing finished yet: the state a new reader sees. */
export const Default: Story = {};

/** Partway through: one lesson done, the bar and the count move. */
export const InProgress: Story = { args: { doneSlugs: ['de-101-databases-1'] } };

/** Every lesson done: the bar is full and the finished titles step back. */
export const Complete: Story = {
  args: { doneSlugs: ['de-101-databases-1', 'de-101-databases-2', 'de-101-databases-3'] },
};

/** On the last lesson: the next course is the only neighbour offered. */
export const LastLesson: Story = {
  args: { currentSlug: 'de-101-databases-3', doneSlugs: ['de-101-databases-1', 'de-101-databases-2'] },
  parameters: { docs: { description: { story: 'Current lesson is the last one in the course.' } } },
};

/** A one-lesson course, the empty-ish edge of the layout. */
export const SingleLesson: Story = {
  args: { courseTitle: 'História e Contexto', lessons: lessons.slice(0, 1), currentSlug: 'de-101-databases-1' },
};

/** Titles long enough to wrap; minutes in the hundreds. */
export const LongTitles: Story = {
  args: { courseTitle: 'SQL Avançado e Performance', lessons: longLessons, currentSlug: 'x-1', doneSlugs: ['x-2'] },
};

/** Both neighbours present, which is the middle of a track. */
export const BothNeighbours: Story = {
  args: {
    currentSlug: 'de-101-databases-2',
    previousCourse: { title: 'História e Contexto', href: '/lessons/de-101-history-1' },
    nextCourse: { title: 'Pipelines de Dados', href: '/lessons/de-101-pipelines-1' },
  },
};

/** English strings, same layout. */
export const English: Story = {
  args: {
    locale: 'en',
    trackTitle: 'Data Engineering',
    courseTitle: 'Databases',
    currentSlug: 'de-101-databases-2',
    doneSlugs: ['de-101-databases-1'],
  },
};
