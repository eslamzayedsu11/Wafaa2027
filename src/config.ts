export const CONFIG = {
  SONG_URL:
    'https://res.cloudinary.com/rvouwmze/video/upload/v1797630752/mahmoud_el_esseily_kol_sana_wadi_degla_mhmwd_laasyly_kl_sn_wdy_d.m4a',
  SONG_VOLUME: 55,
  NEW_YEAR_AT: '2027-01-01T00:00:00+02:00',
  TOGETHER_SINCE: '',
  WHATSAPP_NUMBER: '',
} as const;

export const asset = (path: string): string => `${import.meta.env.BASE_URL}${path}`;

export interface PhotoConfig {
  src: string;
  pos: string;
  fit?: 'cover' | 'contain';
  bg?: string;
}

export const PHOTOS: Record<
  'hero' | 'letter' | 'feature' | 't1' | 't2' | 't3' | 't4' | 't5' | 't6' | 't7',
  PhotoConfig
> = {
  hero: { src: 'photos/photo-01.jpg', pos: '50% 34%' },
  letter: { src: 'photos/photo-01.jpg', pos: '50% 32%' },
  feature: { src: 'photos/photo-02.jpg', pos: '50% 38%' },
  t1: { src: 'photos/photo-03.jpg', pos: '50% 22%' },
  t2: { src: 'photos/photo-04.jpg', pos: '50% 36%' },
  t3: { src: 'photos/photo-05.jpg', pos: '50% 22%' },
  t4: { src: 'photos/photo-06.jpg', pos: '50% 32%' },
  t5: { src: 'photos/photo-07.jpg', pos: '50% 50%', fit: 'contain', bg: '#f4f6f9' },
  t6: { src: 'photos/photo-08.jpg', pos: '50% 18%' },
  t7: { src: 'photos/photo-09.jpg', pos: '50% 26%' },
};

export type PhotoKey = keyof typeof PHOTOS;
export type GalleryPhotoKey = Exclude<PhotoKey, 'hero'>;

export const GALLERY_ORDER: readonly GalleryPhotoKey[] = [
  'letter',
  'feature',
  't1',
  't2',
  't3',
  't4',
  't5',
  't6',
  't7',
] as const;

export function parseYouTubeId(urlOrId: string): string {
  const raw = urlOrId.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  const match = raw.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/,
  );
  return match?.[1] ?? 'wNut8QshEx0';
}
