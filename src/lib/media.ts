// Helpers de mídia (fotos e vídeos) da página do imóvel.

import type { Imovel } from '@/types';

export type MediaItem =
  | { kind: 'image'; src: string }
  | {
      kind: 'video';
      src: string;
      embedSrc?: string;
      platform: 'youtube' | 'vimeo' | 'instagram' | 'file' | 'url';
    };

export function ensureUrlProtocol(raw: string): string {
  const value = raw.trim();
  if (!value) return value;
  if (/^https?:\/\//i.test(value) || value.startsWith('/')) return value;
  return `https://${value}`;
}

function parseHost(rawUrl: string): { url: URL; host: string } | null {
  try {
    const url = new URL(ensureUrlProtocol(rawUrl));
    return { url, host: url.hostname.replace(/^www\./, '').toLowerCase() };
  } catch {
    return null;
  }
}

export function getYouTubeId(rawUrl: string): string | null {
  const parsed = parseHost(rawUrl);
  if (!parsed) return null;
  const { url, host } = parsed;

  if (host === 'youtu.be') {
    return url.pathname.split('/').filter(Boolean)[0] || null;
  }

  if (host === 'youtube.com' || host === 'm.youtube.com') {
    const v = url.searchParams.get('v');
    if (v) return v;
    const parts = url.pathname.split('/').filter(Boolean);
    if (['embed', 'shorts', 'live'].includes(parts[0]) && parts[1]) return parts[1];
  }

  return null;
}

export function getVimeoId(rawUrl: string): string | null {
  const parsed = parseHost(rawUrl);
  if (!parsed) return null;
  const { url, host } = parsed;
  const parts = url.pathname.split('/').filter(Boolean);

  if (host === 'vimeo.com') {
    return parts[0] && /^\d+$/.test(parts[0]) ? parts[0] : null;
  }

  if (host === 'player.vimeo.com' && parts[0] === 'video' && parts[1] && /^\d+$/.test(parts[1])) {
    return parts[1];
  }

  return null;
}

export function getInstagramEmbedUrl(rawUrl: string): string | null {
  const parsed = parseHost(rawUrl);
  if (!parsed) return null;
  const { url, host } = parsed;
  if (host !== 'instagram.com' && host !== 'instagr.am') return null;

  const parts = url.pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;

  const contentType = parts[0].toLowerCase();
  const shortcode = parts[1];
  if (!['reel', 'p', 'tv'].includes(contentType) || !shortcode) return null;

  return `https://www.instagram.com/${contentType}/${shortcode}/embed`;
}

export function isDirectVideoUrl(rawUrl: string): boolean {
  try {
    const url = new URL(ensureUrlProtocol(rawUrl), 'http://localhost');
    return /\.(mp4|webm|ogg|mov|m4v)$/i.test(url.pathname);
  } catch {
    return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(rawUrl);
  }
}

export function toVideoMedia(url: string): MediaItem {
  const clean = url.trim();

  const ytId = getYouTubeId(clean);
  if (ytId) {
    return {
      kind: 'video',
      src: clean,
      embedSrc: `https://www.youtube.com/embed/${encodeURIComponent(ytId)}?rel=0&modestbranding=1`,
      platform: 'youtube',
    };
  }

  const vimeoId = getVimeoId(clean);
  if (vimeoId) {
    return { kind: 'video', src: clean, embedSrc: `https://player.vimeo.com/video/${vimeoId}`, platform: 'vimeo' };
  }

  const instagramEmbedUrl = getInstagramEmbedUrl(clean);
  if (instagramEmbedUrl) {
    return { kind: 'video', src: clean, embedSrc: instagramEmbedUrl, platform: 'instagram' };
  }

  if (isDirectVideoUrl(clean)) {
    return { kind: 'video', src: clean, platform: 'file' };
  }

  return { kind: 'video', src: clean, platform: 'url' };
}

/** Fotos primeiro, depois vídeos; ignora entradas vazias. */
export function buildMediaItems(imovel: Pick<Imovel, 'images' | 'videos'>): MediaItem[] {
  return [
    ...imovel.images.filter((u) => u.trim() !== '').map((src) => ({ kind: 'image' as const, src })),
    ...(imovel.videos ?? []).filter((u) => u.trim() !== '').map(toVideoMedia),
  ];
}
