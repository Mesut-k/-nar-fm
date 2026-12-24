import type {EqPreset, RadioStation, StationCategory} from '../types/radio';

export const EQ_PRESETS: EqPreset[] = [
  {id: 'flat', label: 'Düz', description: 'Doğal referans çıkış', bands: [0, 0, 0, 0, 0]},
  {id: 'bass', label: 'Bas', description: 'Güçlü alt frekans vurgusu', bands: [5, 3, 0, 1, 2]},
  {id: 'vocal', label: 'Vokal', description: 'Haber ve konuşma netliği', bands: [-2, 1, 4, 3, 0]},
  {id: 'drive', label: 'Sürüş', description: 'Yol gürültüsüne uygun denge', bands: [4, 2, -1, 3, 4]},
  {id: 'night', label: 'Gece', description: 'Yumuşak tiz, dengeli dinleme', bands: [2, 1, 0, -2, -3]},
];

export const STATION_CATEGORIES: StationCategory[] = [
  'Tümü',
  'Pop',
  'Türkçe',
  'Haber',
  'Halk',
  'Rock',
  'Karma',
  'Özel',
];

const KNOWN_FREQUENCIES: Array<{match: string; freq: number; city: string; pi: string; pty: string; category: Exclude<StationCategory, 'Tümü'>; ta?: boolean}> = [
  {match: 'trt radyo 1', freq: 95.6, city: 'Ankara', pi: '3201', pty: 'Kültür', category: 'Haber', ta: true},
  {match: 'trt fm', freq: 91.4, city: 'İstanbul', pi: '3202', pty: 'Karma', category: 'Karma', ta: true},
  {match: 'trt haber', freq: 88.8, city: 'Ankara', pi: '3203', pty: 'Haber', category: 'Haber', ta: true},
  {match: 'trt türkü', freq: 103.4, city: 'İstanbul', pi: '3207', pty: 'Halk', category: 'Halk'},
  {match: 'trt turku', freq: 103.4, city: 'İstanbul', pi: '3207', pty: 'Halk', category: 'Halk'},
  {match: 'trt nağme', freq: 101.6, city: 'İstanbul', pi: '3208', pty: 'Türkçe', category: 'Türkçe'},
  {match: 'trt nagme', freq: 101.6, city: 'İstanbul', pi: '3208', pty: 'Türkçe', category: 'Türkçe'},
  {match: 'trt 3', freq: 88.2, city: 'İstanbul', pi: '3204', pty: 'Klasik', category: 'Karma'},
  {match: 'power türk', freq: 99.8, city: 'İstanbul', pi: '3214', pty: 'Pop', category: 'Türkçe'},
  {match: 'powerturk', freq: 99.8, city: 'İstanbul', pi: '3214', pty: 'Pop', category: 'Türkçe'},
  {match: 'power fm', freq: 100.0, city: 'İstanbul', pi: '3210', pty: 'Pop', category: 'Pop'},
  {match: 'power love', freq: 99.4, city: 'İstanbul', pi: '3215', pty: 'Slow', category: 'Pop'},
  {match: 'kral pop', freq: 94.7, city: 'İstanbul', pi: '3220', pty: 'Pop', category: 'Türkçe'},
  {match: 'kral fm', freq: 92.0, city: 'İstanbul', pi: '3221', pty: 'Türkçe', category: 'Türkçe'},
  {match: 'alem fm', freq: 89.2, city: 'İstanbul', pi: '3230', pty: 'Pop', category: 'Türkçe', ta: true},
  {match: 'süper fm', freq: 90.8, city: 'İstanbul', pi: '3234', pty: 'Pop', category: 'Pop'},
  {match: 'super fm', freq: 90.8, city: 'İstanbul', pi: '3234', pty: 'Pop', category: 'Pop'},
  {match: 'metro fm', freq: 97.2, city: 'İstanbul', pi: '3238', pty: 'Pop', category: 'Pop'},
  {match: 'joy fm', freq: 100.6, city: 'İstanbul', pi: '3240', pty: 'Slow', category: 'Pop'},
  {match: 'joy türk', freq: 89.0, city: 'İstanbul', pi: '3241', pty: 'Slow', category: 'Türkçe'},
  {match: 'joyturk', freq: 89.0, city: 'İstanbul', pi: '3241', pty: 'Slow', category: 'Türkçe'},
  {match: 'best fm', freq: 98.4, city: 'İstanbul', pi: '3248', pty: 'Karma', category: 'Türkçe', ta: true},
  {match: 'fenomen', freq: 100.4, city: 'İstanbul', pi: '3250', pty: 'Pop', category: 'Pop'},
  {match: 'slow türk', freq: 95.3, city: 'İstanbul', pi: '3254', pty: 'Slow', category: 'Türkçe'},
  {match: 'slowturk', freq: 95.3, city: 'İstanbul', pi: '3254', pty: 'Slow', category: 'Türkçe'},
  {match: 'virgin', freq: 106.2, city: 'İstanbul', pi: '3260', pty: 'Pop', category: 'Pop'},
  {match: 'number one', freq: 102.4, city: 'İstanbul', pi: '3262', pty: 'Pop', category: 'Pop'},
  {match: 'number1', freq: 102.4, city: 'İstanbul', pi: '3262', pty: 'Pop', category: 'Pop'},
  {match: 'ntv radyo', freq: 102.8, city: 'İstanbul', pi: '3270', pty: 'Haber', category: 'Haber', ta: true},
  {match: 'a haber', freq: 90.2, city: 'İstanbul', pi: '3272', pty: 'Haber', category: 'Haber', ta: true},
  {match: 'baba radyo', freq: 105.6, city: 'İstanbul', pi: '3276', pty: 'Türkçe', category: 'Türkçe'},
  {match: 'turkuvaz', freq: 93.4, city: 'İstanbul', pi: '3280', pty: 'Türkçe', category: 'Türkçe'},
  {match: 'radyo d', freq: 104.0, city: 'İstanbul', pi: '3284', pty: 'Pop', category: 'Türkçe'},
  {match: 'show radyo', freq: 89.8, city: 'İstanbul', pi: '3288', pty: 'Pop', category: 'Türkçe'},
  {match: 'rock fm', freq: 94.5, city: 'İstanbul', pi: '3290', pty: 'Rock', category: 'Rock'},
  {match: 'radyo eksen', freq: 96.2, city: 'İstanbul', pi: '3292', pty: 'Rock', category: 'Rock'},
  {match: 'pal fm', freq: 99.2, city: 'İstanbul', pi: '3294', pty: 'Pop', category: 'Türkçe'},
  {match: 'pal nostalji', freq: 99.2, city: 'İstanbul', pi: '3295', pty: 'Nostalji', category: 'Türkçe'},
  {match: 'radyo 7', freq: 104.6, city: 'İstanbul', pi: '3298', pty: 'Karma', category: 'Türkçe'},
  {match: 'radyo sey', freq: 107.0, city: 'İstanbul', pi: '3302', pty: 'Halk', category: 'Halk'},
  {match: 'türkü', freq: 103.6, city: 'Ankara', pi: '3305', pty: 'Halk', category: 'Halk'},
];

export function makePsName(name: string): string {
  const cleaned = name
    .replace(/radyo/gi, 'RDY')
    .replace(/[^a-zA-Z0-9ÇĞİÖŞÜçğıöşü\s-]/g, '')
    .trim()
    .toUpperCase();
  if (cleaned.length <= 8) return cleaned || 'CINAR FM';
  const compact = name.replace(/[^a-zA-Z0-9ÇĞİÖŞÜçğıöşü]/g, '').toUpperCase();
  return compact.slice(0, 8) || 'CINARFM';
}

export function computePiCode(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) & 0x0fff;
  }
  return `3${hash.toString(16).toUpperCase().padStart(3, '0')}`;
}

export function formatFrequency(freq: number): string {
  return freq.toFixed(1);
}

function classifyCategory(tags: string, name: string): {category: Exclude<StationCategory, 'Tümü'>; pty: string} {
  const hay = `${tags} ${name}`.toLowerCase();
  if (hay.includes('haber') || hay.includes('news') || hay.includes('talk') || hay.includes('spor') || hay.includes('sport')) {
    return {category: 'Haber', pty: 'Haber'};
  }
  if (hay.includes('rock') || hay.includes('metal') || hay.includes('indie') || hay.includes('alternative')) {
    return {category: 'Rock', pty: 'Rock'};
  }
  if (hay.includes('türkü') || hay.includes('turku') || hay.includes('folk') || hay.includes('halk') || hay.includes('arabesk')) {
    return {category: 'Halk', pty: 'Halk'};
  }
  if (hay.includes('türk') || hay.includes('turkish') || hay.includes('turkce') || hay.includes('slow') || hay.includes('nostalji')) {
    return {category: 'Türkçe', pty: 'Türkçe'};
  }
  if (hay.includes('pop') || hay.includes('hits') || hay.includes('dance') || hay.includes('top 40')) {
    return {category: 'Pop', pty: 'Pop'};
  }
  return {category: 'Karma', pty: 'Karma'};
}

export const CURATED_STATIONS: RadioStation[] = [
  {
    id: 'trt-fm',
    name: 'TRT FM',
    psName: 'TRT FM',
    radioText: 'TRT FM — Türkiye’nin Sesi · Canlı FM Yayın · Kesintisiz Müzik ve Haber',
    frequency: 91.4,
    piCode: '3202',
    pty: 'Karma',
    category: 'Karma',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://radio-trtfm.live.trt.com.tr/master.m3u8',
    fallbackUrl: 'https://n10101m.mediatriple.net/trtfm',
    isStereo: true,
    trafficAnnouncement: true,
  },
  {
    id: 'powerturk',
    name: 'PowerTürk FM',
    psName: 'POWERTRK',
    radioText: 'PowerTürk 99.8 — Önce Müzik · En Sevilen Türkçe Pop Şarkılar',
    frequency: 99.8,
    piCode: '3214',
    pty: 'Pop',
    category: 'Türkçe',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://live.powerapp.com.tr/powerturk/mpeg/icecast.audio',
    fallbackUrl: 'https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio',
    isStereo: true,
  },
  {
    id: 'power-fm',
    name: 'Power FM',
    psName: 'POWER FM',
    radioText: 'Power FM 100.0 — Global Hits · Canlı Stereo Yayın',
    frequency: 100.0,
    piCode: '3210',
    pty: 'Pop',
    category: 'Pop',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://live.powerapp.com.tr/powerfm/mpeg/icecast.audio',
    isStereo: true,
  },
  {
    id: 'kral-pop',
    name: 'Kral Pop',
    psName: 'KRAL POP',
    radioText: 'Kral Pop 94.7 — Türkçe Pop’un Kalbi Burada Atıyor',
    frequency: 94.7,
    piCode: '3220',
    pty: 'Pop',
    category: 'Türkçe',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://dygedge2.radyotvonline.net/kralpop/playlist.m3u8',
    fallbackUrl: 'https://ssldyg.radyotvonline.com/smil/smil:kralpop.smil/playlist.m3u8',
    isStereo: true,
  },
  {
    id: 'alem-fm',
    name: 'Alem FM',
    psName: 'ALEM FM',
    radioText: 'Alem FM 89.2 — Türkiye’nin En Keyifli Radyosu · Canlı Yayın',
    frequency: 89.2,
    piCode: '3230',
    pty: 'Pop',
    category: 'Türkçe',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://turkmedya.radyotvonline.net/alemfmaac',
    isStereo: true,
    trafficAnnouncement: true,
  },
  {
    id: 'super-fm',
    name: 'Süper FM',
    psName: 'SUPER FM',
    radioText: 'Süper FM 90.8 — En Hit Türkçe Müzikler Kesintisiz Yayında',
    frequency: 90.8,
    piCode: '3234',
    pty: 'Pop',
    category: 'Pop',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://playerservices.streamtheworld.com/api/livestream-redirect/SUPER_FM128AAC.aac',
    isStereo: true,
  },
  {
    id: 'metro-fm',
    name: 'Metro FM',
    psName: 'METRO FM',
    radioText: 'Metro FM 97.2 — Dünya Listelerinin Zirvesindeki Hit Şarkılar',
    frequency: 97.2,
    piCode: '3238',
    pty: 'Pop',
    category: 'Pop',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://playerservices.streamtheworld.com/api/livestream-redirect/METRO_FM128AAC.aac',
    isStereo: true,
  },
  {
    id: 'joyturk',
    name: 'JoyTürk',
    psName: 'JOYTURK',
    radioText: 'JoyTürk 89.0 — Türkçe Slow ve Akustik Müzik Kuşağı',
    frequency: 89.0,
    piCode: '3241',
    pty: 'Slow',
    category: 'Türkçe',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK128AAC.aac',
    isStereo: true,
  },
  {
    id: 'joy-fm',
    name: 'Joy FM',
    psName: 'JOY FM',
    radioText: 'Joy FM 100.6 — Dünya’nın En Güzel Şarkıları · Stereo Yayın',
    frequency: 100.6,
    piCode: '3240',
    pty: 'Slow',
    category: 'Pop',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_FM128AAC.aac',
    isStereo: true,
  },
  {
    id: 'virgin-radio',
    name: 'Virgin Radio TR',
    psName: 'VIRGIN',
    radioText: 'Virgin Radio Türkiye 106.2 — Canlı Yayın · Yabancı Hit Müzik',
    frequency: 106.2,
    piCode: '3260',
    pty: 'Pop',
    category: 'Pop',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://playerservices.streamtheworld.com/api/livestream-redirect/VIRGIN_RADIO128AAC.aac',
    isStereo: true,
  },
  {
    id: 'fenomen',
    name: 'Radyo Fenomen',
    psName: 'FENOMEN',
    radioText: 'Radyo Fenomen 100.4 — Maksimum Hit Müzik · Kesintisiz Yayın',
    frequency: 100.4,
    piCode: '3250',
    pty: 'Pop',
    category: 'Pop',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://live.radyofenomen.com/fenomen/128/icecast.audio',
    isStereo: true,
  },
  {
    id: 'slowturk',
    name: 'Slow Türk',
    psName: 'SLOWTURK',
    radioText: 'Slow Türk 95.3 — Aşkın Frekansı · 24 Saat Türkçe Slow',
    frequency: 95.3,
    piCode: '3254',
    pty: 'Slow',
    category: 'Türkçe',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://radyo.duhnet.tv/ak_dtvh_slowturk',
    isStereo: true,
  },
  {
    id: 'best-fm',
    name: 'Best FM',
    psName: 'BEST FM',
    radioText: 'Best FM 98.4 — Güncel Haber, Trafik ve Popüler Türkçe Müzik',
    frequency: 98.4,
    piCode: '3248',
    pty: 'Karma',
    category: 'Türkçe',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://bestfm.radyotvonline.net/bestfmaac',
    isStereo: true,
    trafficAnnouncement: true,
  },
  {
    id: 'ntv-radyo',
    name: 'NTV Radyo',
    psName: 'NTV RDY',
    radioText: 'NTV Radyo 102.8 — Dakikalar İçinde Güncel Haberler ve Gündem',
    frequency: 102.8,
    piCode: '3270',
    pty: 'Haber',
    category: 'Haber',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://dygedge2.radyotvonline.net/ntvradyo/playlist.m3u8',
    isStereo: true,
    trafficAnnouncement: true,
  },
  {
    id: 'radyo-eksen',
    name: 'Radyo Eksen',
    psName: 'EKSEN',
    radioText: 'Radyo Eksen 96.2 — Alternatif, Indie ve Rock Müzik',
    frequency: 96.2,
    piCode: '3292',
    pty: 'Rock',
    category: 'Rock',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://eksen.radyotvonline.net/eksen',
    isStereo: true,
  },
  {
    id: 'radyo-turkuvaz',
    name: 'Radyo Turkuvaz',
    psName: 'TURKUVAZ',
    radioText: 'Radyo Turkuvaz 93.4 — En Sevilen Türkçe Şarkılar Bir Arada',
    frequency: 93.4,
    piCode: '3280',
    pty: 'Türkçe',
    category: 'Türkçe',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://trkvz-radyolar.ercdn.net/radyoturkuvaz/playlist.m3u8',
    isStereo: true,
  },
  {
    id: 'trt-turku',
    name: 'TRT Türkü',
    psName: 'TRTTURKU',
    radioText: 'TRT Türkü 103.4 — Anadolu’nun Ezgileri ve Halk Müziği Arşivi',
    frequency: 103.4,
    piCode: '3207',
    pty: 'Halk',
    category: 'Halk',
    city: 'Ankara',
    bitrate: 128,
    streamUrl: 'https://radio-trtturku.live.trt.com.tr/master.m3u8',
    isStereo: true,
  },
  {
    id: 'radyo-d',
    name: 'Radyo D',
    psName: 'RADYO D',
    radioText: 'Radyo D 104.0 — Hayatın Sesi · Türkçe Pop ve Eğlence',
    frequency: 104.0,
    piCode: '3284',
    pty: 'Pop',
    category: 'Türkçe',
    city: 'İstanbul',
    bitrate: 128,
    streamUrl: 'https://radyo.duhnet.tv/ak_dtvh_radyod',
    isStereo: true,
  },
];

interface RadioBrowserStation {
  stationuuid: string;
  name: string;
  url_resolved: string;
  url: string;
  homepage: string;
  tags: string;
  state: string;
  bitrate: number;
  codec: string;
}

const API_MIRRORS = [
  'https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/TR?hidebroken=true&order=clickcount&reverse=true&limit=70',
  'https://nl1.api.radio-browser.info/json/stations/bycountrycodeexact/TR?hidebroken=true&order=clickcount&reverse=true&limit=70',
];

export async function fetchLiveTurkishStations(): Promise<RadioStation[]> {
  let raw: RadioBrowserStation[] | null = null;

  for (const endpoint of API_MIRRORS) {
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 5500);
      const response = await fetch(endpoint, {signal: controller.signal});
      window.clearTimeout(timeout);
      if (response.ok) {
        const json = (await response.json()) as RadioBrowserStation[];
        if (Array.isArray(json) && json.length > 0) {
          raw = json;
          break;
        }
      }
    } catch {
      // Try next mirror silently
    }
  }

  if (!raw) {
    return CURATED_STATIONS;
  }

  const usedNames = new Set<string>();
  const usedFreqs = new Set<string>();
  const results: RadioStation[] = [];

  // Keep curated stations first only if no matching live entry exists
  const directCandidates = raw.filter((item) => {
    const stream = (item.url_resolved || item.url || '').trim();
    if (!stream.startsWith('https://')) return false;
    // Prefer direct MP3/AAC/OGG icecast streams over HLS m3u8 (which Chromium audio tags cannot natively play without hls.js)
    if (/\.m3u8(\?|$)/i.test(stream)) return false;
    return item.name && item.name.trim().length > 1;
  });

  // Sort: prioritize known FM stations and MP3/AAC streams with good bitrate
  const pickNextFreq = (seed: string): number => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = (hash * 33 + seed.charCodeAt(i)) % 198;
    for (let step = 0; step < 200; step++) {
      const candidate = Number((87.6 + ((hash + step) % 200) * 0.1).toFixed(1));
      const key = candidate.toFixed(1);
      if (!usedFreqs.has(key)) {
        usedFreqs.add(key);
        return candidate;
      }
    }
    return 107.9;
  };

  for (const item of directCandidates) {
    const name = item.name.replace(/\s+/g, ' ').trim();
    const norm = name.toLowerCase();
    if (usedNames.has(norm)) continue;
    if (results.length >= 42) break;

    const streamUrl = (item.url_resolved || item.url).trim();
    const known = KNOWN_FREQUENCIES.find((k) => norm.includes(k.match));
    const classified = classifyCategory(item.tags || '', name);

    let freq = known && !usedFreqs.has(known.freq.toFixed(1)) ? known.freq : pickNextFreq(name);
    usedFreqs.add(freq.toFixed(1));
    usedNames.add(norm);

    const city = known?.city || (item.state ? item.state.trim() : 'Türkiye');
    const bitrate = item.bitrate && item.bitrate >= 32 ? item.bitrate : 128;
    const pty = known?.pty || classified.pty;
    const category = known?.category || classified.category;

    results.push({
      id: item.stationuuid,
      name,
      psName: makePsName(name),
      radioText: `${name} · ${formatFrequency(freq)} MHz · ${pty} · ${city} · Canlı Stereo Yayın`,
      frequency: freq,
      piCode: known?.pi || computePiCode(name),
      pty,
      category,
      city,
      bitrate,
      streamUrl,
      homepage: item.homepage || undefined,
      isStereo: bitrate >= 64,
      trafficAnnouncement: known?.ta,
    });
  }

  // Merge any essential curated direct-audio stations not already present
  for (const curated of CURATED_STATIONS) {
    if (/\.m3u8(\?|$)/i.test(curated.streamUrl)) continue;
    const norm = curated.name.toLowerCase();
    const exists = results.some((r) => r.name.toLowerCase().includes(norm.split(' ')[0]) && r.category === curated.category);
    if (!exists && !usedFreqs.has(curated.frequency.toFixed(1))) {
      usedFreqs.add(curated.frequency.toFixed(1));
      results.push(curated);
    }
  }

  return results.length > 0
    ? results.sort((a, b) => a.frequency - b.frequency)
    : CURATED_STATIONS.filter((s) => !/\.m3u8(\?|$)/i.test(s.streamUrl));
}
