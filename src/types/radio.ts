export type AppTab = 'tuner' | 'stations' | 'favorites' | 'settings';

export type StationCategory =
  | 'Tümü'
  | 'Pop'
  | 'Haber'
  | 'Türkçe'
  | 'Halk'
  | 'Rock'
  | 'Karma'
  | 'Özel';

export type StreamStatus = 'idle' | 'buffering' | 'playing' | 'error';

export type EqPresetId = 'flat' | 'bass' | 'vocal' | 'drive' | 'night';

export interface RadioStation {
  id: string;
  name: string;
  psName: string; // 8-char RDS Program Service label
  radioText: string; // RDS RT scrolling message
  frequency: number; // FM MHz (87.5 - 108.0)
  piCode: string; // 4-char RDS hex identifier (e.g. "3201")
  pty: string; // RDS Program Type (e.g. "Pop", "Haber")
  category: Exclude<StationCategory, 'Tümü'>;
  city: string;
  bitrate: number; // kbps
  streamUrl: string;
  fallbackUrl?: string;
  homepage?: string;
  isCustom?: boolean;
  isStereo: boolean;
  trafficAnnouncement?: boolean;
}

export interface RdsSettings {
  afEnabled: boolean; // Auto Frequency
  taEnabled: boolean; // Traffic Announcement preference
  rtScrollEnabled: boolean; // RadioText scrolling marquee
  monoMode: boolean; // Force Mono indicator/preference
  autoPlayLast: boolean; // Auto-load last tuned station
}

export interface EqPreset {
  id: EqPresetId;
  label: string;
  description: string;
  bands: [number, number, number, number, number]; // 60Hz, 230Hz, 910Hz, 3.6kHz, 14kHz (-6 to +6)
}
