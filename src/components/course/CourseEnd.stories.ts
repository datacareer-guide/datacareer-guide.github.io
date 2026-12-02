import type { Meta, StoryObj } from '@storybook/svelte-vite';
import CourseEnd from './CourseEnd.svelte';

const baseArgs = {
  locale: 'pt' as const,
  data: {
    courseTitle: 'Bancos de Dados',
    lessonCount: 3,
    project: {
      title: 'Dimensão histórica de clientes',
      scenario:
        'O time de vendas relata que o relatório de 2024 mostra clientes no segmento errado. A causa é uma dimensão sobrescrita a cada carga. Modele dim_customers em SCD tipo 2 e mostre que a consulta pela data do pedido devolve o segmento certo.',
      deliverable:
        'Um repositório com o DDL, a carga incremental e duas consultas: a da data do evento e a da versão atual.',
      criteria: [
        'Duas cargas seguidas do mesmo arquivo não criam versão duplicada.',
        'A consulta pela data do pedido devolve exatamente uma linha por cliente.',
        'A versão aberta usa valid_to nulo e é_current verdadeiro.',
      ],
    },
    certs: [
      { code: 'DEA-C01', title: 'AWS Certified Data Engineer — Associate', href: '#' },
      { code: 'PDE', title: 'Google Cloud Professional Data Engineer', href: '#' },
    ],
    nextCourse: { title: 'Pipelines de Dados', href: '#' },
    trackHref: '#',
    trackTitle: 'Engenharia de Dados',
  },
};

const meta = {
  title: 'Course/CourseEnd',
  component: CourseEnd,
  args: baseArgs,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'How a course ends: the deliverable, its scenario and the checks that say the work is right. No seal, no recap. The live page shows the empty state until the owner writes the project.',
      },
    },
  },
} satisfies Meta<typeof CourseEnd>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A course with a full project: scenario, deliverable, three criteria. */
export const Default: Story = {};

/** The state every seeded course is in today: no project written yet. */
export const NoProject: Story = {
  args: { data: { ...baseArgs.data, project: null } },
};

/** Only the scenario, no criteria: still readable, but weaker. */
export const NoCriteria: Story = {
  args: {
    data: {
      ...baseArgs.data,
      project: { ...baseArgs.data.project, deliverable: '', criteria: [] },
    },
  },
};

/** Last course of a track: the way out is the track, not a next course. */
export const LastCourse: Story = {
  args: { data: { ...baseArgs.data, nextCourse: null } },
};

export const English: Story = {
  args: {
    locale: 'en',
    data: {
      ...baseArgs.data,
      courseTitle: 'Databases',
      project: {
        title: 'Historical customer dimension',
        scenario:
          'Sales reports that the 2024 report shows customers in the wrong segment, because the dimension is overwritten on every load. Model dim_customers as SCD type 2 and show that the query by order date returns the right segment.',
        deliverable: 'A repository with the DDL, the incremental load and two queries.',
        criteria: [
          'Two loads of the same file create no duplicate version.',
          'The query by order date returns one row per customer.',
        ],
      },
      nextCourse: { title: 'Data Pipelines', href: '#' },
      trackTitle: 'Data Engineering',
    },
  },
};
