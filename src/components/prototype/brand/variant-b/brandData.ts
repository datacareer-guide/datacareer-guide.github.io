export type TrackId = 'data-engineer' | 'analytics-engineer' | 'ai-ml';

export interface TrackSpec {
  id: TrackId;
  name: string;
  shortName: string;
  levelCount: string;
  moduleCount: string;
  focusModule: string;
  focusSummary: string;
  focus: { x: number; y: number };
  railPath: string;
  stops: readonly { x: number; y: number }[];
  labelY: number;
  ogHeadline: string;
  readmeSubtitle: string;
}

export const TRACKS: readonly TrackSpec[] = [
  {
    id: 'data-engineer',
    name: 'Engenharia de Dados',
    shortName: 'Engenharia',
    levelCount: '3 níveis',
    moduleCount: '6 módulos',
    focusModule: 'Modelagem de Dados e SCD',
    focusSummary: 'Exige SQL analítico, sustenta pipelines incrementais e prepara para engenharia em lote.',
    focus: { x: 240, y: 76 },
    railPath: 'M28 76 H360 L420 112 H592',
    stops: [
      { x: 28, y: 76 },
      { x: 150, y: 76 },
      { x: 360, y: 76 },
      { x: 592, y: 112 },
    ],
    labelY: 58,
    ogHeadline: 'Engenharia de Dados · Modelagem, SQL e pipelines em lote',
    readmeSubtitle: 'Trilha principal de ingestão, modelagem dimensional e operação de dados.',
  },
  {
    id: 'analytics-engineer',
    name: 'Analytics Engineering',
    shortName: 'Analytics',
    levelCount: '2 níveis',
    moduleCount: '4 módulos',
    focusModule: 'dbt Core & Testes de Contrato',
    focusSummary: 'Converte tabelas brutas em camadas semânticas com linhagem declarada e testes.',
    focus: { x: 280, y: 160 },
    railPath: 'M28 160 H280 L360 80',
    stops: [
      { x: 28, y: 160 },
      { x: 280, y: 160 },
    ],
    labelY: 142,
    ogHeadline: 'Analytics Engineering · dbt, contratos e modelagem analítica',
    readmeSubtitle: 'Trilha de transformação SQL, documentação viva e qualidade de tabelas.',
  },
  {
    id: 'ai-ml',
    name: 'IA & ML',
    shortName: 'IA & ML',
    levelCount: '3 níveis',
    moduleCount: '5 módulos',
    focusModule: 'Pipelines de Features & Inferência',
    focusSummary: 'Estabiliza entrega de atributos, avaliação reproduzível e serviço de modelos.',
    focus: { x: 260, y: 178 },
    railPath: 'M28 214 H200 L236 178 H420',
    stops: [
      { x: 28, y: 214 },
      { x: 120, y: 214 },
      { x: 420, y: 178 },
    ],
    labelY: 196,
    ogHeadline: 'IA & ML · Pipelines de features, avaliação e inferência',
    readmeSubtitle: 'Trilha de engenharia aplicada para preparo de dados, treino e operação.',
  },
] as const;

export interface PaletteRow {
  token: string;
  hex: string;
  role: string;
  ratio: string;
  level: string;
}

export const PALETTE_ROWS: readonly PaletteRow[] = [
  {
    token: '--bg',
    hex: '#f6f1e7',
    role: 'Papel base de leitura',
    ratio: '1.0:1',
    level: 'Base',
  },
  {
    token: '--surface',
    hex: '#efe7d8',
    role: 'Banda alternada por tom',
    ratio: '1.07:1',
    level: 'Tom',
  },
  {
    token: '--surface-muted',
    hex: '#e8dcc9',
    role: 'Superfície de apoio e barra de progresso',
    ratio: '1.18:1',
    level: 'Tom',
  },
  {
    token: '--ink',
    hex: '#17130f',
    role: 'Tinta principal para títulos e texto corrido',
    ratio: '16.4:1',
    level: 'AAA',
  },
  {
    token: '--ink-secondary',
    hex: '#4b4238',
    role: 'Texto de apoio e links secundários',
    ratio: '8.1:1',
    level: 'AAA',
  },
  {
    token: '--ink-muted',
    hex: '#685a4b',
    role: 'Legendas, contagens e metadados',
    ratio: '5.4:1',
    level: 'AA',
  },
  {
    token: '--accent',
    hex: '#a51c30',
    role: 'Ação única, trilha selecionada e parada ativa',
    ratio: '6.4:1',
    level: 'AA',
  },
  {
    token: '--accent-fg',
    hex: '#f6f1e7',
    role: 'Rótulo sobre botão ou parada carmim',
    ratio: '6.4:1',
    level: 'AA',
  },
] as const;

export interface TypeSpecimen {
  step: string;
  spec: string;
  family: 'serif' | 'sans';
  sample: string;
  sizeClass: string;
}

export const TYPE_SPECIMENS: readonly TypeSpecimen[] = [
  {
    step: 'Display',
    spec: 'clamp(44px, 6.4vw, 76px) · 0.98 · -0.02em',
    family: 'serif',
    sample: 'Guia de dados',
    sizeClass: 'spec-display',
  },
  {
    step: 'Head',
    spec: 'clamp(28px, 3.4vw, 40px) · 1.10 · -0.015em',
    family: 'serif',
    sample: 'Trilhas e notas',
    sizeClass: 'spec-head',
  },
  {
    step: 'Lead',
    spec: 'clamp(18px, 1.6vw, 21px) · 1.45',
    family: 'sans',
    sample: 'Uma sentença objetiva define o escopo logo abaixo do título.',
    sizeClass: 'spec-lead',
  },
  {
    step: 'Body',
    spec: '16px · 1.55 · medida máxima 62ch',
    family: 'sans',
    sample: 'Texto corrido em tinta plena #17130f, sem cinza lavado nem rótulos monoespaçados.',
    sizeClass: 'spec-body',
  },
  {
    step: 'Small',
    spec: '13px · 1.40 · tabular-nums',
    family: 'sans',
    sample: '6 módulos · 16.4:1 WCAG AAA · #a51c30 · 45°',
    sizeClass: 'spec-small',
  },
] as const;

export interface VoiceComparison {
  surface: string;
  before: string;
  after: string;
}

export const VOICE_COMPARISONS: readonly VoiceComparison[] = [
  {
    surface: 'Marca e cabeçalho',
    before: 'Quadrado azul-marinho #0f172a com letras DC em mono + ponto decorativo.',
    after: 'Símbolo esquemático de dois trilhos e diagonal de 45° + wordmark em serifa.',
  },
  {
    surface: 'Descrição de trilha',
    before: 'Desbloqueie sua jornada em dados com uma plataforma completa e intuitiva.',
    after: 'Engenharia de Dados: 6 módulos sequenciais de SQL, modelagem e operação em lote.',
  },
  {
    surface: 'Chamada de ação',
    before: 'Começar agora · Saiba mais · Explorar catálogo completo',
    after: 'Abrir trilha · Ver pré-requisitos · Copiar emenda',
  },
  {
    surface: 'Escopo honesto',
    before: 'Sincronize seu progresso na nuvem e acompanhe conquistas na comunidade.',
    after: 'Site estático sem login: progresso salvo no navegador e exportável em JSON.',
  },
] as const;

export const DESIGN_MD_AMENDMENT = `## Marca

- **Símbolo gráfico:** emblema puro sem letras, destilado diretamente da placa de pré-requisitos (\`Plate.svelte\`): dois trilhos horizontais paralelos conectados por uma diagonal exata de 45° e uma única parada preenchida em \`--accent\` (\`#a51c30\`).
- **Composição de lockup:** símbolo à esquerda seguido pelo wordmark \`Data Career Guide\` em \`'Iowan Old Style', 'Palatino Linotype', Georgia, serif\`, alinhado pela linha de base. Nunca usar o monograma antigo \`DC\` sobre \`#0f172a\`.
- **Reserva e redução:** área de respiro mínima igual a 25% da largura do símbolo em todos os lados; tamanho mínimo digital de \`16 × 16 px\` (\`6 mm\` impresso).
- **Variações oficiais:** versão principal sobre \`--bg\` (\`#f6f1e7\`), versão invertida sobre \`--ink\` (\`#17130f\`) mantendo a parada em \`#a51c30\`, e versões monocromáticas em 1 tinta para impressão e recorte.
- **Diferenciação de trilhas no kit:** o mesmo esquema de trilhos recebe o destaque em \`#a51c30\` na trilha selecionada para cartões OG (\`1200 × 630\`), banners de README e favicons, sem introduzir novas cores de destaque.
- **Uso proibido:** nunca inserir letras dentro do símbolo, substituir dobras de 45° por curvas arbitrárias, aplicar gradientes ou sombras em repouso, nem usar fonte monoespaçada em rótulos de marca.`;
