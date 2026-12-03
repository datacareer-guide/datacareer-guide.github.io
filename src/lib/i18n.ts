/**
 * Locale routing and UI string dictionary.
 *
 * PT-BR is the default locale and is served without a path prefix; EN lives
 * under `/en/`. Everything here is pure and framework-free so it can be
 * imported from `astro.config.mjs`, server routes, and Svelte islands alike.
 */

export type Locale = 'pt' | 'en';

export const LOCALES = ['pt', 'en'] as const;

export const DEFAULT_LOCALE: Locale = 'pt';

const LOCALE_PREFIX = /^\/(pt|en)(?=\/|$)/;

function asAbsolutePath(pathname: string): string {
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

/** `/en/tracks/x` -> `/tracks/x`, `/en/` -> `/`, `/en` -> `/`. */
export function stripLocalePrefix(pathname: string): string {
  const path = asAbsolutePath(pathname);
  const match = LOCALE_PREFIX.exec(path);
  if (!match) return path;
  const rest = path.slice(match[0].length);
  if (rest === '') return '/';
  return rest.startsWith('/') ? rest : `/${rest}`;
}

/** `/en/...` -> `en`, anything else -> the default locale. */
export function getLocaleFromPath(pathname: string): Locale {
  const match = LOCALE_PREFIX.exec(asAbsolutePath(pathname));
  return match ? (match[1] as Locale) : DEFAULT_LOCALE;
}

/**
 * `/tracks/data-engineer` <-> `/en/tracks/data-engineer`, `/` <-> `/en/`.
 * The function is idempotent: localizing an already localized path returns it.
 */
export function getLocalizedPath(pathname: string, targetLocale: Locale): string {
  const unprefixed = stripLocalePrefix(pathname);
  if (targetLocale === DEFAULT_LOCALE) return unprefixed;
  return unprefixed === '/' ? '/en/' : `/en${unprefixed}`;
}

/** Pick the requested translation, falling back to PT when it is missing. */
export function pickLocalized(text: { pt: string; en: string }, locale: Locale): string {
  const value = text[locale];
  return value === undefined || value === '' ? text.pt : value;
}

const pt = {
  'nav.home': 'Início',
  'nav.tracks': 'Trilhas',
  'nav.certifications': 'Certificações',
  'nav.notes': 'Notas',
  'nav.flashcards': 'Flashcards',
  'nav.menu': 'Menu',
  'nav.close': 'Fechar',
  'nav.skipToContent': 'Pular para o conteúdo',
  'nav.preview': 'Prévia',
  'nav.previewNote': 'Site em construção: o conteúdo entra aos poucos.',

  'theme.label': 'Tema',
  'theme.light': 'Claro',
  'theme.dark': 'Escuro',
  'theme.sepia': 'Sépia',
  'theme.nord': 'Nord',
  'theme.system': 'Sistema',
  'theme.toggle': 'Modo escuro',

  'search.open': 'Buscar',
  'search.placeholder': 'Buscar notas, trilhas e certificações',
  'search.shortcut': '⌘K',
  'search.empty': 'Digite para buscar.',
  'search.devHint': 'A busca fica disponível no build de produção (Pagefind).',
  'search.loading': 'Carregando índice…',
  'search.noResults': 'Nenhum resultado.',
  'search.results': 'Resultados',
  'search.close': 'Fechar busca',

  'progress.title': 'Progresso',
  'progress.todo': 'A fazer',
  'progress.inProgress': 'Em andamento',
  'progress.done': 'Concluído',
  'progress.label': 'Progresso',
  'progress.of': 'de',
  'progress.export': 'Exportar progresso',
  'progress.import': 'Importar progresso',
  'progress.reset': 'Zerar progresso',
  'progress.resetConfirm': 'Zerar todo o progresso salvo neste navegador?',
  'progress.exported': 'Snapshot do progresso copiado.',
  'progress.importError': 'Arquivo inválido: não foi possível importar o progresso.',
  'progress.githubSyncNotice':
    'O progresso fica neste navegador. Nada é enviado.',

  'workspace.title': 'Explorar',
  'workspace.viewMap': 'Ver mapa',
  'workspace.localGraph': 'Grafo local',
  'workspace.backlinks': 'Backlinks',
  'workspace.usedIn': 'Usado em',
  'workspace.editOnGitHub': 'Editar no GitHub',
  'workspace.officialDocs': 'Documentação oficial',
  'workspace.outgoingLinks': 'Links de saída',
  'workspace.relatedNotes': 'Notas relacionadas',
  'workspace.inTracks': 'Trilhas',
  'workspace.inCertifications': 'Certificações',
  'workspace.noneYet': 'Nada por aqui ainda.',

  'study.note': 'Nota',
  'study.flashcards': 'Flashcards',
  'study.quiz': 'Quiz',
  'study.flipCard': 'Virar carta',
  'study.checkAnswer': 'Conferir resposta',
  'study.next': 'Próxima',
  'study.previous': 'Anterior',
  'study.score': 'Pontuação',
  'study.correct': 'Correto',
  'study.incorrect': 'Incorreto',
  'study.showAnswer': 'Ver resposta',
  'study.cardOf': 'de',
  'study.empty': 'Ainda não há material de estudo para este item.',

  'translation.fallbackTitle': 'Tradução pendente',
  'translation.fallbackNotice': 'Esta página ainda não foi traduzida para o inglês.',
  'translation.cta': 'Ajude a traduzir no GitHub',

  'consent.title': 'Cookies e medição de uso',
  'consent.description':
    'Usamos cookies apenas para entender quais conteúdos ajudam quem estuda conosco. Escolha o que deseja permitir.',
  'consent.acceptAll': 'Aceitar tudo',
  'consent.rejectNonEssential': 'Só o necessário',
  'consent.settings': 'Preferências',
  'consent.save': 'Salvar preferências',
  'consent.necessary': 'Necessário',
  'consent.necessaryAlways': 'Sempre ativo',
  'consent.analytics': 'Analytics',
  'consent.targeting': 'Personalização',
  'consent.privacyLink': 'Sobre privacidade',

  'waitlist.closed':
    'A lista abre assim que a confirmação por e-mail estiver pronta. Até lá, o campo fica desligado em vez de guardar um endereço que ninguém confirmou.',
  'waitlist.email': 'E-mail',
  'waitlist.placeholder': 'voce@exemplo.com',
  'waitlist.submit': 'Entrar na lista de espera',
  'waitlist.submitting': 'Enviando…',
  'waitlist.success': 'Você entrou na lista. Avisaremos quando abrirmos.',
  'waitlist.invalid': 'Digite um e-mail válido, como voce@exemplo.com.',
  'waitlist.error': 'Não conseguimos enviar agora. Tente de novo em instantes.',
  'waitlist.notConfigured':
    'A lista de espera ainda não está aberta: ainda não a ligamos a um serviço de envio. Enquanto isso, você pode conhecer as trilhas ou acompanhar o repositório.',
  'waitlist.readTracks': 'Conhecer as trilhas',
  'waitlist.followRepo': 'Acompanhar o repositório',

  'auth.signIn': 'Entrar',
  'auth.signOut': 'Sair',
  'auth.development': 'Identidade de desenvolvimento',

  'footer.license': 'Licença',
  'footer.contribute': 'Contribuir',
  'footer.github': 'GitHub',
  'footer.builtWith': 'Feito com Astro e Svelte',
  'footer.rights': 'Projeto aberto da comunidade de dados',
  'footer.note': 'Conteúdo versionado no Git; correções são bem-vindas.',
  'footer.links': 'Links',
} as const;

export type TranslationKey = keyof typeof pt;

const en: Record<TranslationKey, string> = {
  'nav.home': 'Home',
  'nav.tracks': 'Tracks',
  'nav.certifications': 'Certifications',
  'nav.notes': 'Notes',
  'nav.flashcards': 'Flashcards',
  'nav.menu': 'Menu',
  'nav.close': 'Close',
  'nav.skipToContent': 'Skip to content',
  'nav.preview': 'Preview',
  'nav.previewNote': 'Site under construction: content arrives in pieces.',

  'theme.label': 'Theme',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'theme.sepia': 'Sepia',
  'theme.nord': 'Nord',
  'theme.system': 'System',
  'theme.toggle': 'Dark mode',

  'search.open': 'Search',
  'search.placeholder': 'Search notes, tracks and certifications',
  'search.shortcut': '⌘K',
  'search.empty': 'Start typing to search.',
  'search.devHint': 'Search is available in the production build (Pagefind).',
  'search.loading': 'Loading index…',
  'search.noResults': 'No results.',
  'search.results': 'Results',
  'search.close': 'Close search',

  'progress.title': 'Progress',
  'progress.todo': 'Todo',
  'progress.inProgress': 'In Progress',
  'progress.done': 'Done',
  'progress.label': 'Progress',
  'progress.of': 'of',
  'progress.export': 'Export progress',
  'progress.import': 'Import progress',
  'progress.reset': 'Reset progress',
  'progress.resetConfirm': 'Reset all progress saved in this browser?',
  'progress.exported': 'Progress snapshot copied.',
  'progress.importError': 'Invalid file: progress could not be imported.',
  'progress.githubSyncNotice':
    'Progress lives in this browser. Nothing is sent.',

  'workspace.title': 'Explore',
  'workspace.viewMap': 'View Map',
  'workspace.localGraph': 'Local Graph',
  'workspace.backlinks': 'Backlinks',
  'workspace.usedIn': 'Used in',
  'workspace.editOnGitHub': 'Edit on GitHub',
  'workspace.officialDocs': 'Official Docs',
  'workspace.outgoingLinks': 'Outgoing links',
  'workspace.relatedNotes': 'Related notes',
  'workspace.inTracks': 'Tracks',
  'workspace.inCertifications': 'Certifications',
  'workspace.noneYet': 'Nothing here yet.',

  'study.note': 'Note',
  'study.flashcards': 'Flashcards',
  'study.quiz': 'Quiz',
  'study.flipCard': 'Flip card',
  'study.checkAnswer': 'Check answer',
  'study.next': 'Next',
  'study.previous': 'Previous',
  'study.score': 'Score',
  'study.correct': 'Correct',
  'study.incorrect': 'Incorrect',
  'study.showAnswer': 'Show answer',
  'study.cardOf': 'of',
  'study.empty': 'No study material for this item yet.',

  'translation.fallbackTitle': 'Translation pending',
  'translation.fallbackNotice': 'This page has not been translated to English yet.',
  'translation.cta': 'Help translate on GitHub',

  'consent.title': 'Cookies and usage measurement',
  'consent.description':
    'We use cookies only to understand which content helps the people studying with us. Pick what you allow.',
  'consent.acceptAll': 'Accept all',
  'consent.rejectNonEssential': 'Necessary only',
  'consent.settings': 'Settings',
  'consent.save': 'Save preferences',
  'consent.necessary': 'Necessary',
  'consent.necessaryAlways': 'Always on',
  'consent.analytics': 'Analytics',
  'consent.targeting': 'Personalization',
  'consent.privacyLink': 'About privacy',

  'waitlist.closed':
    'The list opens once e-mail confirmation exists. Until then the field stays off rather than storing an address nobody confirmed.',
  'waitlist.email': 'Email',
  'waitlist.placeholder': 'you@example.com',
  'waitlist.submit': 'Join the waitlist',
  'waitlist.submitting': 'Sending…',
  'waitlist.success': "You're on the list. We'll write when it opens.",
  'waitlist.invalid': 'Enter a valid email, like you@example.com.',
  'waitlist.error': "We couldn't send that right now. Try again in a moment.",
  'waitlist.notConfigured':
    "The waitlist is not open yet: we haven't connected it to a delivery service. In the meantime, read the tracks or follow the repository.",
  'waitlist.readTracks': 'Read the tracks',
  'waitlist.followRepo': 'Follow the repository',

  'auth.signIn': 'Sign in',
  'auth.signOut': 'Sign out',
  'auth.development': 'Development identity',

  'footer.license': 'License',
  'footer.contribute': 'Contribute',
  'footer.github': 'GitHub',
  'footer.builtWith': 'Built with Astro and Svelte',
  'footer.rights': 'Open project from the data community',
  'footer.note': 'Content is versioned in Git; fixes are welcome.',
  'footer.links': 'Links',
};

const dictionaries: Record<Locale, Record<TranslationKey, string>> = { pt, en };

/** Typed UI string lookup. Missing EN strings fall back to PT. */
export function t(locale: Locale, key: TranslationKey): string {
  const value = dictionaries[locale][key];
  return value === undefined || value === '' ? dictionaries[DEFAULT_LOCALE][key] : value;
}

export function isTranslationKey(key: string): key is TranslationKey {
  return key in dictionaries[DEFAULT_LOCALE];
}

/* ------------------------------------------------------------------- brand
 * Name, descriptor and the two title patterns from DESIGN.md §0. The name is
 * never translated, pluralised or given an article; only the descriptor changes
 * language. Home uses the long form, every other page uses page-first, brand-
 * second.
 */

/** `Linhagem, carreira em dados` / `Linhagem, data careers` — the signature. */
export function brandSignature(locale: Locale): string {
  return locale === 'en' ? 'Linhagem, data careers' : 'Linhagem, carreira em dados';
}

/**
 * `<Page> · Linhagem` — page first, brand second, and short.
 *
 * The full signature does not fit: 30 of its characters pushed 53 pages past the
 * 60 a result snippet shows. The name alone identifies the site; the descriptor
 * lives in the home title and in `og:site_name`.
 */
export function documentTitle(page: string, locale: Locale): string {
  const brand = 'Linhagem';
  const full = `${page} · ${brand}`;
  if (full.length <= 60) return full;
  // Leave room for the suffix, cut the page on a word boundary.
  const room = 60 - brand.length - 3;
  const cut = page.slice(0, room);
  const lastSpace = cut.lastIndexOf(' ');
  return `${lastSpace > 20 ? cut.slice(0, lastSpace) : cut} · ${brand}`;
}

/** Home long form: `Linhagem — guia de carreira em dados` (descriptor translated in EN). */
export function homeTitle(locale: Locale): string {
  return locale === 'en' ? 'Linhagem — guide to data careers' : 'Linhagem — guia de carreira em dados';
}
