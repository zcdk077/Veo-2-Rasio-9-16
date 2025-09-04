import { AspectRatio, Duration, VideoQuality } from './types';

export const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: '9:16', label: '9:16 (Potret)' },
  { value: '16:9', label: '16:9 (Lanskap)' },
];

export const DURATIONS: { value: Duration; label: string }[] = [
  { value: 5, label: '5 detik' },
  { value: 6, label: '6 detik' },
  { value: 7, label: '7 detik' },
  { value: 8, label: '8 detik' },
  { value: 10, label: '10 detik' },
  { value: 15, label: '15 detik' },
  { value: 20, label: '20 detik' },
];

export const VIDEO_QUALITIES: { value: VideoQuality; label: string }[] = [
  { value: '480p', label: '480p (SD)' },
  { value: '720p', label: '720p (HD)' },
  { value: '1080p', label: '1080p (Full HD)' },
];

export const LOADING_MESSAGES: string[] = [
    "Mempersiapkan kanvas digital...",
    "Mengumpulkan piksel untuk dianimasikan...",
    "Mengajari AI tentang prompt Anda...",
    "Video sedang dirender, ini bisa memakan waktu beberapa menit...",
    "Memberikan sentuhan akhir...",
    "Hampir selesai, harap tunggu..."
];
