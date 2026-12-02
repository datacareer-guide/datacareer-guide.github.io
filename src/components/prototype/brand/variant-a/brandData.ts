import type { PlateFocus, PlateRail } from '@/components/ds/Plate.svelte';

export interface SwatchItem {
  token: string;
  name: string;
  hex: string;
  textHex: string;
  contrastLabel: string;
  role: string;
}

export const BRAND_SWATCHES: readonly SwatchItem[] = [
  {
    token: '--bg',
    name: 'Papel',
    hex: '#f6f1e7',
    textHex: '#17130f',
    contrastLabel: 'Base 16,4:1 com tinta',
    role: 'Fundo principal de leitura',
  },
  {
    token: '--surface',
    name: 'Superfície',
    hex: '#efe7d8',
    textHex: '#17130f',
    contrastLabel: '14,9:1 com tinta',
    role: 'Degrau tonal para blocos e pranchas',
  },
  {
    token: '--surface-muted',
    name: 'Superfície atenuada',
    hex: '#e8dcc9',
    textHex: '#17130f',
    contrastLabel: '13,5:1 com tinta',
    role: 'Trilho de progresso e células inativas',
  },
  {
    token: '--ink',
    name: 'Tinta',
    hex: '#17130f',
    textHex: '#f6f1e7',
    contrastLabel: '16,4:1 sobre papel',
    role: 'Títulos, texto corrido e corpo do selo',
  },
  {
    token: '--ink-secondary',
    name: 'Tinta secundária',
    hex: '#4b4238',
    textHex: '#f6f1e7',
    contrastLabel: '8,1:1 sobre papel',
    role: 'Notas de apoio e links de rodapé',
  },
  {
    token: '--ink-muted',
    name: 'Tinta atenuada',
    hex: '#685a4b',
    textHex: '#f6f1e7',
    contrastLabel: '5,4:1 sobre papel · 4,9:1 superfície',
    role: 'Metadados, legendas e contagens',
  },
  {
    token: '--accent',
    name: 'Vinho editorial',
    hex: '#a51c30',
    textHex: '#f6f1e7',
    contrastLabel: '6,4:1 com texto papel',
    role: 'Ação primária, parada ativa e barra do selo',
  },
  {
    token: '--border',
    name: 'Traço de prancha',
    hex: '#cfc0a8',
    textHex: '#17130f',
    contrastLabel: 'Uso restrito a trilhos SVG',
    role: 'Eixos e paradas da prancha esquemática',
  },
] as const;

export interface TypeSpecimenItem {
  step: string;
  spec: string;
  face: string;
  sample: string;
  kind: 'display' | 'head' | 'lead' | 'body' | 'small';
}

export const TYPE_SPECIMENS: readonly TypeSpecimenItem[] = [
  {
    step: 'Display',
    spec: 'clamp(44px, 6.4vw, 76px) · 0,98 · -0,02em',
    face: 'Iowan Old Style / Palatino',
    sample: 'Manual aberto',
    kind: 'display',
  },
  {
    step: 'Head',
    spec: 'clamp(28px, 3.4vw, 40px) · 1,10',
    face: 'Iowan Old Style / Palatino',
    sample: 'Fundamentos de modelagem relacional',
    kind: 'head',
  },
  {
    step: 'Lead',
    spec: 'clamp(18px, 1.6vw, 21px) · 1,45',
    face: 'Jost 400',
    sample: 'Três trilhas sequenciais com pré-requisitos explícitos, notas ligadas e simulado de certificação.',
    kind: 'lead',
  },
  {
    step: 'Body',
    spec: '16px · 1,55 · máximo 62ch',
    face: 'Jost 400',
    sample: 'Cada módulo reúne lições curtas, projeto de fechamento e exercícios revisados para estudo autônomo sem cadastro nem telemetria.',
    kind: 'body',
  },
  {
    step: 'Small',
    spec: '13px · 1,40 · tabular-nums',
    face: 'Jost 400 / 500',
    sample: '17 cursos · 42 notas ligadas · contraste WCAG AA 6,4:1',
    kind: 'small',
  },
] as const;

export interface DoDontItem {
  title: string;
  doCopy: string;
  dontCopy: string;
  kind: 'corners' | 'typeface' | 'clearspace' | 'contrast';
}

export const DO_DONT_ITEMS: readonly DoDontItem[] = [
  {
    title: 'Geometria e cantos do selo',
    doCopy: 'Manter o quadrado reto de canto vivo e a barra carmim na base do colofão.',
    dontCopy: 'Arredondar cantos (rx 7) ou converter em distintivo de aplicativo.',
    kind: 'corners',
  },
  {
    title: 'Tipografia da assinatura',
    doCopy: 'Combinar o selo geométrico DCG ao nome Data Career Guide em serifa editorial.',
    dontCopy: 'Compor a marca principal em fonte monoespaçada ou tudo em caixa alta espaçada.',
    kind: 'typeface',
  },
  {
    title: 'Reserva e proporção',
    doCopy: 'Preservar margem mínima igual à altura da barra carmim em todos os lados.',
    dontCopy: 'Encostar o texto no selo, achatar a altura ou girar o conjunto.',
    kind: 'clearspace',
  },
  {
    title: 'Superfície e contraste',
    doCopy: 'Alternar entre papel, tinta ou vinho com borda limpa e sem efeitos.',
    dontCopy: 'Aplicar sombra difusa, degradê de fundo ou contorno fino em caixa.',
    kind: 'contrast',
  },
] as const;

export interface VoiceRow {
  context: string;
  before: string;
  after: string;
}

export const VOICE_ROWS: readonly VoiceRow[] = [
  {
    context: 'Título de entrada (PT)',
    before: 'Desbloqueie sua carreira em dados com nossa plataforma completa.',
    after: 'Trilhas de engenharia, análise e ciência de dados em formato de manual.',
  },
  {
    context: 'Ação principal (PT)',
    before: 'Começar agora ->',
    after: 'Abrir trilha de engenharia',
  },
  {
    context: 'Estado vazio (PT)',
    before: 'Ops! Ainda não temos nada aqui, volte em breve!',
    after: 'Sem nota ligada',
  },
  {
    context: 'Descrição de trilha (EN)',
    before: 'Become a top data engineer in 12 weeks with our bootcamp track!',
    after: '17 sequential courses from relational modeling to distributed pipelines.',
  },
  {
    context: 'Aviso honesto de produto (EN)',
    before: 'Sync your progress in the cloud across all devices.',
    after: 'Progress stays in your browser; export JSON when switching machines.',
  },
] as const;

export const SCHEMATIC_RAILS: PlateRail[] = [
  {
    id: 'eng',
    label: 'Engenharia de Dados · 101–301',
    path: 'M 28 58 H 240 L 278 96 H 592',
    stops: [
      { x: 90, y: 58 },
      { x: 170, y: 58 },
      { x: 340, y: 96 },
      { x: 460, y: 96 },
      { x: 560, y: 96 },
    ],
  },
  {
    id: 'ana',
    label: 'Análise e BI · 101–201',
    path: 'M 28 148 H 360 L 398 186 H 592',
    stops: [
      { x: 90, y: 148 },
      { x: 210, y: 148 },
      { x: 320, y: 148 },
      { x: 460, y: 186 },
      { x: 560, y: 186 },
    ],
  },
  {
    id: 'sci',
    label: 'Fundamentos comuns',
    path: 'M 28 214 H 592',
    stops: [
      { x: 130, y: 214 },
      { x: 270, y: 214 },
      { x: 410, y: 214 },
    ],
  },
];

export const SCHEMATIC_FOCUS: PlateFocus = {
  x: 340,
  y: 96,
  label: '201 · Modelagem dimensional',
};

export const DESIGN_MD_AMENDMENT = `## Marca

### Selo e wordmark

- **Wordmark primário:** \`Data Career Guide\` composto em \`Iowan Old Style\`, \`Palatino Linotype\` ou \`Georgia\` (peso regular, \`letter-spacing: -0.015em\`), sem caixa alta forçada e sem fonte monoespaçada.
- **Selo tipográfico \`DCG\`:** quadrado reto (\`rx="0"\`, grade \`64×64\`) dividido em campo superior de tinta (\`#17130f\`, 48 unidades) com monograma geométrico-editorial \`DCG\` em papel (\`#f6f1e7\`), fenda de corte de 4 unidades e barra de colofão inferior em vinho (\`#a51c30\`, 12 unidades). Substitui o antigo \`public/favicon.svg\` azul-marinho (\`#0f172a\`, \`rx="7"\`, \`DC\`).
- **Tamanho mínimo e reserva:** \`16×16 px\` para o selo isolado (favicon); \`140 px\` de largura mínima para o lockup horizontal (selo + wordmark). Reserva mínima equivalente à altura da barra inferior (\`12/64\` do lado do selo) nos quatro lados.

### Polaridades autorizadas

| Polaridade | Fundo | Campo do selo | Monograma | Barra de colofão |
| --- | --- | --- | --- | --- |
| Papel (padrão) | \`#f6f1e7\` | \`#17130f\` | \`#f6f1e7\` | \`#a51c30\` |
| Tinta (reverso) | \`#17130f\` | \`#f6f1e7\` | \`#17130f\` | \`#a51c30\` |
| Vinho (capa) | \`#a51c30\` | \`#f6f1e7\` | \`#17130f\` | \`#17130f\` |
| Impressão P&B | \`#ffffff\` | \`#17130f\` | \`#ffffff\` | \`#17130f\` |

### Regras de aplicação

- No \`TopNav\`, o wordmark em serifa pode ser acompanhado pelo selo de \`16×16 px\` alinhado à linha de base, preservando barra limpa sem borda, desfoque ou pílula.
- No avatar do GitHub e nos cartões sociais (\`1200×630\`), o selo mantém cantos vivos dentro da área segura para suportar recorte circular sem mutilar os glifos \`DCG\`.
- Proibido aplicar sombra de repouso, gradiente, arredondamento de canto ou substituir a assinatura por fonte monoespaçada.`;
