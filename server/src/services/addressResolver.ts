import { sitesStore } from '../store/sitesStore';

const ADDRESS_MARKER_PATTERNS = [
  /г\.\s*[\wёЁа-яА-Я-]+/,
  /ул\.\s*[\wёЁа-яА-Я0-9\-\s]+/,
  /мкр\.?\s*[\wёЁа-яА-Я0-9\-\s]+/,
  /пр-т\s*[\wёЁа-яА-Я0-9\-\s]+/,
  /проспект\s*[\wёЁа-яА-Я0-9\-\s]+/,
  /пер\.\s*[\wёЁа-яА-Я0-9\-\s]+/,
  /переулок\s*[\wёЁа-яА-Я0-9\-\s]+/,
];

function findSiteAddress(haystack: string): string | null {
  const lower = haystack.toLowerCase();
  const sites = sitesStore.get();
  for (const site of sites) {
    if (site.code && lower.includes(site.code.toLowerCase())) {
      return site.address;
    }
  }
  return null;
}

function findMarkerAddress(text: string): string | null {
  const matches: string[] = [];
  for (const pattern of ADDRESS_MARKER_PATTERNS) {
    const match = text.match(pattern);
    if (match) matches.push(match[0].trim());
  }
  return matches.length > 0 ? matches.join(', ') : null;
}

/**
 * Resolves an address for a record whose address is currently empty.
 * Priority: site-code substring match in name+code, then regex marker fallback.
 * Must only be called when the incoming address is already empty/falsy —
 * that is what guarantees a manually-entered address is never overwritten.
 */
export function resolveAddress(name: string, code: string): string {
  const haystack = `${name} ${code}`;
  const siteAddress = findSiteAddress(haystack);
  if (siteAddress) return siteAddress;

  const markerAddress = findMarkerAddress(name);
  if (markerAddress) return markerAddress;

  return '';
}
