export type BrandVariantKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface BrandVariantMeta {
  key: BrandVariantKey;
  name: string;
  territory: string;
  brandName: string;
  domain: string;
}

export const BRAND_VARIANTS: readonly BrandVariantMeta[] = [
  {
    key: 'A',
    name: 'Colofão Editorial',
    territory: 'Direção B · Manual',
    brandName: 'Data Career Guide',
    domain: 'datacareer.guide',
  },
  {
    key: 'B',
    name: 'Prancha Esquemática',
    territory: 'Direção B · Manual',
    brandName: 'Data Career Guide',
    domain: 'datacareer.guide',
  },
  {
    key: 'C',
    name: 'Bitola',
    territory: 'Território Aberto · Engenharia Moderna',
    brandName: 'Bitola',
    domain: 'bitola.guide',
  },
  {
    key: 'D',
    name: 'Linhagem',
    territory: 'Território Aberto · Editorial Autoral',
    brandName: 'Linhagem',
    domain: 'linhagem.guide',
  },
  {
    key: 'E',
    name: 'Linhagem em prancha',
    territory: 'Síntese B + D · Manual',
    brandName: 'Linhagem',
    domain: 'linhagem.guide',
  },
] as const;

export function parseBrandVariant(search: string): BrandVariantKey {
  const raw = new URLSearchParams(search).get('variant')?.trim().toUpperCase();
  if (raw === 'A' || raw === 'B' || raw === 'C' || raw === 'D' || raw === 'E') {
    return raw;
  }
  return 'A';
}
