import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Radio,
  ListMusic,
  Star,
  SlidersHorizontal,
  Loader2,
  SkipBack,
  SkipForward,
  WifiOff,
} from 'lucide-react';
import type {
  AppTab,
  EqPresetId,
  RadioStation,
  RdsSettings,
  StreamStatus,
} from './types/radio';
import {
  CURATED_STATIONS,
  EQ_PRESETS,
  fetchLiveTurkishStations,
  formatFrequency,
} from './data/stations';
import {useLocalStorage} from './hooks/useLocalStorage';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {RdsDisplay} from './components/RdsDisplay';
import {FmDialSlider} from './components/FmDialSlider';
import {PresetBank} from './components/PresetBank';
import {StationList} from './components/StationList';
import {ToolsPanel} from './components/ToolsDrawer';
import {PWAInstallButton} from './components/PWAInstallButton';

const INITIAL_STATIONS = CURATED_STATIONS.filter((s) => !/\.m3u8(\?|$)/i.test(s.streamUrl));

const DEFAULT_PRESETS: Array<string | null> = [
  INITIAL_STATIONS[0]?.id ?? null,
  INITIAL_STATIONS[1]?.id ?? null,
  INITIAL_STATIONS[2]?.id ?? null,
  INITIAL_STATIONS[3]?.id ?? null,
  INITIAL_STATIONS[4]?.id ?? null,
  INITIAL_STATIONS[5]?.id ?? null,
];

const DEFAULT_RDS_SETTINGS: RdsSettings = {
  afEnabled: true,
  taEnabled: true,
  rtScrollEnabled: true,
  monoMode: false,
  autoPlayLast: false,
};

export default function App() {
  const isOnline = useOnlineStatus();

  const [liveStations, setLiveStations] = useState<RadioStation[]>(INITIAL_STATIONS);
  const [isLoadingLive, setIsLoadingLive] = useState(false);

  const [customStations, setCustomStations] = useLocalStorage<RadioStation[]>('rds_custom_stations', []);
  const [favorites, setFavorites] = useLocalStorage<string[]>('rds_favorites', [
    INITIAL_STATIONS[0]?.id ?? '',
    INITIAL_STATIONS[2]?.id ?? '',
  ].filter(Boolean));
  const [presets, setPresets] = useLocalStorage<Array<string | null>>('rds_presets', DEFAULT_PRESETS);
  const [lastStationId, setLastStationId] = useLocalStorage<string>(
    'rds_last_station',
    INITIAL_STATIONS[0]?.id ?? '',
  );
  const [volume, setVolume] = useLocalStorage<number>('rds_volume', 0.8);
  const [rdsSettings, setRdsSettings] = useLocalStorage<RdsSettings>('rds_settings', DEFAULT_RDS_SETTINGS);
  const [eqPresetId, setEqPresetId] = useLocalStorage<EqPresetId>('rds_eq_preset', 'drive');

  const [activeTab, setActiveTab] = useState<AppTab>('tuner');
  const [desktopSideTab, setDesktopSideTab] = useState<'stations' | 'favorites' | 'settings'>('stations');
  const [muted, setMuted] = useState(false);
  const [saveMode, setSaveMode] = useState(false);
  const [status, setStatus] = useState<StreamStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const triedFallbackRef = useRef(false);
  const shouldPlayRef = useRef(false);
  const toastTimeoutRef = useRef<number | null>(null);

  const allStations = useMemo(() => {
    const merged = [...customStations, ...liveStations];
    return merged.sort((a, b) => a.frequency - b.frequency);
  }, [customStations, liveStations]);

  const activeStation = useMemo(() => {
    return (
      allStations.find((s) => s.id === lastStationId) ??
      allStations[0] ??
      INITIAL_STATIONS[0]
    );
  }, [allStations, lastStationId]);

  const [tunedFrequency, setTunedFrequency] = useState<number>(activeStation.frequency);

  const activeEqPreset = useMemo(
    () => EQ_PRESETS.find((e) => e.id === eqPresetId) ?? EQ_PRESETS[0],
    [eqPresetId],
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const loadLiveDirectory = useCallback(async (notify = false) => {
    setIsLoadingLive(true);
    const fetched = await fetchLiveTurkishStations();
    setLiveStations(fetched);
    setIsLoadingLive(false);
    if (notify) {
      showToast(`${fetched.length} canlı istasyon güncellendi`);
    }
  }, [showToast]);

  useEffect(() => {
    loadLiveDirectory(false);
  }, [loadLiveDirectory]);

  // Keep tunedFrequency synced when switching stations
  useEffect(() => {
    setTunedFrequency(activeStation.frequency);
  }, [activeStation.frequency, activeStation.id]);

  // Sync audio volume / mute
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : Math.max(0, Math.min(1, volume));
    }
  }, [volume, muted]);

  const stopPlayback = useCallback(() => {
    shouldPlayRef.current = false;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }
    setStatus('idle');
    setErrorMessage(null);
  }, []);

  const playStation = useCallback(
    (station: RadioStation, useFallback = false) => {
      const audio = audioRef.current;
      if (!audio) return;

      const streamUrl = useFallback && station.fallbackUrl ? station.fallbackUrl : station.streamUrl;
      triedFallbackRef.current = useFallback;
      shouldPlayRef.current = true;

      setStatus('buffering');
      setErrorMessage(null);

      try {
        audio.src = streamUrl;
        audio.load();
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            if (!shouldPlayRef.current) return;
            if (!useFallback && station.fallbackUrl) {
              playStation(station, true);
              return;
            }
            if (err && err.name === 'AbortError') return;
            setStatus('error');
            setErrorMessage('Yayın bağlantısı kurulamadı. Başka bir frekans deneyin.');
          });
        }
      } catch {
        setStatus('error');
        setErrorMessage('Bu yayın şu an açılamıyor.');
      }
    },
    [],
  );

  const handleTogglePlay = useCallback(() => {
    if (status === 'playing' || status === 'buffering') {
      stopPlayback();
    } else {
      playStation(activeStation, false);
    }
  }, [status, stopPlayback, playStation, activeStation]);

  const handleSelectStation = useCallback(
    (station: RadioStation) => {
      setLastStationId(station.id);
      setTunedFrequency(station.frequency);
      setSaveMode(false);
      playStation(station, false);
    },
    [setLastStationId, playStation],
  );

  const handleSeekStation = useCallback(
    (direction: 'prev' | 'next') => {
      if (allStations.length === 0) return;
      const idx = allStations.findIndex((s) => s.id === activeStation.id);
      const nextIdx =
        direction === 'next'
          ? (idx + 1) % allStations.length
          : (idx - 1 + allStations.length) % allStations.length;
      handleSelectStation(allStations[nextIdx]);
    },
    [allStations, activeStation.id, handleSelectStation],
  );

  const handleTuneFrequency = useCallback(
    (freq: number) => {
      const clamped = Number(Math.max(87.5, Math.min(108.0, freq)).toFixed(1));
      setTunedFrequency(clamped);

      // Snap onto station if within 0.08 MHz
      const match = allStations.find((s) => Math.abs(s.frequency - clamped) <= 0.08);
      if (match && match.id !== activeStation.id) {
        setLastStationId(match.id);
        if (shouldPlayRef.current) {
          playStation(match, false);
        }
      }
    },
    [allStations, activeStation.id, setLastStationId, playStation],
  );

  const handleStepFrequency = useCallback(
    (delta: number) => {
      handleTuneFrequency(tunedFrequency + delta);
    },
    [handleTuneFrequency, tunedFrequency],
  );

  const handleSelectPreset = useCallback(
    (slotIndex: number) => {
      if (saveMode) {
        setPresets((prev) => {
          const next = [...prev];
          next[slotIndex] = activeStation.id;
          return next;
        });
        setSaveMode(false);
        showToast(`${activeStation.name} → P${slotIndex + 1} hafızaya kaydedildi`);
        return;
      }

      const targetId = presets[slotIndex];
      if (!targetId) {
        setPresets((prev) => {
          const next = [...prev];
          next[slotIndex] = activeStation.id;
          return next;
        });
        showToast(`${activeStation.name} → P${slotIndex + 1} slotuna atandı`);
        return;
      }

      const found = allStations.find((s) => s.id === targetId);
      if (found) {
        handleSelectStation(found);
      } else {
        showToast(`P${slotIndex + 1} boş veya artık erişilemiyor`);
      }
    },
    [saveMode, activeStation, presets, allStations, setPresets, handleSelectStation, showToast],
  );

  const handleToggleFavorite = useCallback(
    (stationId: string) => {
      setFavorites((prev) =>
        prev.includes(stationId) ? prev.filter((id) => id !== stationId) : [...prev, stationId],
      );
    },
    [setFavorites],
  );

  const handleAddCustomStation = useCallback(
    (station: RadioStation) => {
      setCustomStations((prev) => [station, ...prev]);
      handleSelectStation(station);
      showToast(`${station.name} eklendi ve açıldı`);
    },
    [setCustomStations, handleSelectStation, showToast],
  );

  const handleDeleteCustomStation = useCallback(
    (stationId: string) => {
      setCustomStations((prev) => prev.filter((s) => s.id !== stationId));
      setFavorites((prev) => prev.filter((id) => id !== stationId));
      setPresets((prev) => prev.map((id) => (id === stationId ? null : id)));
      showToast('Özel istasyon silindi');
    },
    [setCustomStations, setFavorites, setPresets, showToast],
  );

  const handleUpdateRdsSettings = useCallback(
    (patch: Partial<RdsSettings>) => {
      setRdsSettings((prev) => ({...prev, ...patch}));
    },
    [setRdsSettings],
  );

  const handleSetSleepTimer = useCallback(
    (minutes: number | null) => {
      if (minutes === null) {
        setSleepRemainingSec(null);
        showToast('Uyku zamanlayıcısı kapatıldı');
      } else {
        setSleepRemainingSec(minutes * 60);
        showToast(`Radyo ${minutes} dakika sonra kapanacak`);
      }
    },
    [showToast],
  );

  // Sleep timer countdown
  useEffect(() => {
    if (sleepRemainingSec === null) return;
    const id = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          stopPlayback();
          showToast('Uyku zamanlayıcısı tamamlandı, yayın durduruldu');
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleepRemainingSec, stopPlayback, showToast]);

  // Android / Lock screen / Bluetooth Media Session API
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${activeStation.name}`,
        artist: `${formatFrequency(activeStation.frequency)} MHz · ${activeStation.pty}`,
        album: 'Çınar FM',
        artwork: [
          {src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png'},
          {src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png'},
        ],
      });
      navigator.mediaSession.setActionHandler('play', () => playStation(activeStation, false));
      navigator.mediaSession.setActionHandler('pause', () => stopPlayback());
      navigator.mediaSession.setActionHandler('previoustrack', () => handleSeekStation('prev'));
      navigator.mediaSession.setActionHandler('nexttrack', () => handleSeekStation('next'));
    } catch {
      // Some webviews restrict mediaSession
    }
  }, [activeStation, playStation, stopPlayback, handleSeekStation]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleStepFrequency(0.1);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleStepFrequency(-0.1);
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, handleStepFrequency]);

  const handleAudioError = () => {
    if (!shouldPlayRef.current) return;
    if (!triedFallbackRef.current && activeStation.fallbackUrl) {
      playStation(activeStation, true);
      return;
    }
    setStatus('error');
    setErrorMessage('Yayın kaynağı yanıt vermiyor. Tara ile sonraki istasyona geçin.');
  };

  const isFavActive = favorites.includes(activeStation.id);

  const navToDesktopOrMobile = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab !== 'tuner') {
      setDesktopSideTab(tab);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#111317] text-[#e8eaed]">
      {/* Hidden native live radio audio engine */}
      <audio
        ref={audioRef}
        preload="none"
        playsInline
        onPlaying={() => {
          setStatus('playing');
          setErrorMessage(null);
        }}
        onWaiting={() => {
          if (shouldPlayRef.current) setStatus('buffering');
        }}
        onPause={() => {
          if (!shouldPlayRef.current) setStatus('idle');
        }}
        onError={handleAudioError}
      />

      {/* Top Navigation Bar (Strict 3-zone contract) */}
      <header className="sticky top-0 z-30 h-[54px] border-b border-white/8 bg-[#111317]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#tuner"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('tuner');
            }}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Çınar FM
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/65" aria-label="Ana menü">
            <button
              type="button"
              onClick={() => navToDesktopOrMobile('tuner')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                activeTab === 'tuner' ? 'text-amber-400' : ''
              }`}
            >
              Radyo
            </button>
            <button
              type="button"
              onClick={() => navToDesktopOrMobile('stations')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                desktopSideTab === 'stations' ? 'text-amber-400' : ''
              }`}
            >
              İstasyonlar
            </button>
            <button
              type="button"
              onClick={() => navToDesktopOrMobile('favorites')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                desktopSideTab === 'favorites' ? 'text-amber-400' : ''
              }`}
            >
              Favoriler
            </button>
            <button
              type="button"
              onClick={() => navToDesktopOrMobile('settings')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                desktopSideTab === 'settings' ? 'text-amber-400' : ''
              }`}
            >
              Ayarlar
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-24 sm:px-6 lg:py-8 lg:pb-10">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Primary Column — RDS Tuner Head Unit */}
          <section
            id="tuner"
            className={`lg:col-span-7 ${activeTab === 'tuner' ? 'block' : 'hidden lg:block'}`}
          >
            <div className="receiver-surface space-y-5 rounded-3xl p-4 sm:p-6">
              {/* OLED RDS Readout */}
              <RdsDisplay
                station={activeStation}
                tunedFrequency={tunedFrequency}
                status={status}
                errorMessage={errorMessage}
                volume={volume}
                muted={muted}
                rdsSettings={rdsSettings}
                eqPreset={activeEqPreset}
                sleepRemainingSec={sleepRemainingSec}
              />

              {/* Analog-Digital FM Dial */}
              <FmDialSlider
                tunedFrequency={tunedFrequency}
                stations={allStations}
                onTuneFrequency={handleTuneFrequency}
                onStepFrequency={handleStepFrequency}
                onSeekStation={handleSeekStation}
              />

              {/* Transport & Volume Row */}
              <div className="flex flex-col gap-4 border-y border-white/8 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center justify-center gap-3 sm:justify-start">
                  <button
                    type="button"
                    onClick={() => handleSeekStation('prev')}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-[#21252d] text-white/85 transition-colors hover:bg-[#2a2f3a] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-amber-400"
                    aria-label="Önceki istasyon"
                  >
                    <SkipBack className="h-5 w-5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500 text-[#111317] transition-transform hover:bg-amber-400 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-amber-300"
                    aria-label={status === 'playing' || status === 'buffering' ? 'Duraklat' : 'Oynat'}
                  >
                    {status === 'buffering' ? (
                      <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
                    ) : status === 'playing' ? (
                      <Pause className="h-7 w-7 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="ml-0.5 h-7 w-7 fill-current" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSeekStation('next')}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-[#21252d] text-white/85 transition-colors hover:bg-[#2a2f3a] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-amber-400"
                    aria-label="Sonraki istasyon"
                  >
                    <SkipForward className="h-5 w-5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(activeStation.id)}
                    className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      isFavActive
                        ? 'border-amber-400/50 bg-amber-500/15 text-amber-400'
                        : 'border-white/8 bg-[#21252d] text-white/60 hover:text-white'
                    }`}
                    aria-label={isFavActive ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                  >
                    <Star className={`h-5 w-5 ${isFavActive ? 'fill-current' : ''}`} aria-hidden="true" />
                  </button>
                </div>

                {/* Volume control */}
                <div className="flex flex-1 items-center gap-3 sm:max-w-[230px]">
                  <button
                    type="button"
                    onClick={() => setMuted((prev) => !prev)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#21252d] text-white/80 hover:bg-[#2a2f3a] hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
                    aria-label={muted ? 'Sesi aç' : 'Sessize al'}
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setVolume(val);
                      if (val > 0 && muted) setMuted(false);
                    }}
                    aria-label="Ses düzeyi"
                    className="tuner-range flex-1"
                  />
                  <span className="w-8 text-right font-mono-tabular text-xs text-white/55">
                    {muted ? '0' : Math.round(volume * 100)}
                  </span>
                </div>
              </div>

              {/* 6-slot Hardware Preset Bank */}
              <PresetBank
                presets={presets}
                stations={allStations}
                activeStationId={activeStation.id}
                saveMode={saveMode}
                onToggleSaveMode={() => setSaveMode((prev) => !prev)}
                onSelectPreset={handleSelectPreset}
              />

              {/* Quick Audio & Station Summary Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-white/50">
                <div className="flex items-center gap-2">
                  <span>EQ: {activeEqPreset.label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{rdsSettings.monoMode ? 'Mono' : 'Stereo'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{allStations.length} kanal hazır</span>
                </div>
                <span className="hidden sm:inline font-mono-tabular text-[11px] text-white/35">
                  Space: Oynat · ←/→: Frekans · M: Sessiz
                </span>
              </div>
            </div>
          </section>

          {/* Right Secondary Column — Desktop Tabs / Mobile View Pages */}
          <aside className="lg:col-span-5">
            {/* Desktop side switcher */}
            <div className="mb-3 hidden grid-cols-3 gap-1 rounded-xl bg-[#181b21] p-1 border border-white/8 lg:grid">
              {(
                [
                  {id: 'stations', label: 'İstasyonlar'},
                  {id: 'favorites', label: `Favoriler (${favorites.length})`},
                  {id: 'settings', label: 'Ayarlar'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDesktopSideTab(tab.id)}
                  className={`min-h-[36px] rounded-lg px-2 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    desktopSideTab === tab.id
                      ? 'bg-[#252a34] text-amber-300'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className={activeTab === 'stations' || desktopSideTab === 'stations' ? '' : 'hidden'}>
              <div className={`${activeTab === 'stations' ? 'block' : 'hidden'} ${desktopSideTab === 'stations' ? 'lg:block' : 'lg:hidden'}`}>
                <StationList
                  stations={allStations}
                  activeStationId={activeStation.id}
                  status={status}
                  favorites={favorites}
                  presets={presets}
                  isLoadingLive={isLoadingLive}
                  onSelectStation={handleSelectStation}
                  onToggleFavorite={handleToggleFavorite}
                  onRefreshLive={() => loadLiveDirectory(true)}
                  onAddCustomStation={handleAddCustomStation}
                  onDeleteCustomStation={handleDeleteCustomStation}
                />
              </div>
            </div>

            <div className={`${activeTab === 'favorites' ? 'block' : 'hidden'} ${desktopSideTab === 'favorites' ? 'lg:block' : 'lg:hidden'}`}>
              <StationList
                stations={allStations}
                activeStationId={activeStation.id}
                status={status}
                favorites={favorites}
                presets={presets}
                isLoadingLive={isLoadingLive}
                onlyFavorites
                onSelectStation={handleSelectStation}
                onToggleFavorite={handleToggleFavorite}
                onRefreshLive={() => loadLiveDirectory(true)}
                onAddCustomStation={handleAddCustomStation}
                onDeleteCustomStation={handleDeleteCustomStation}
              />
            </div>

            <div className={`${activeTab === 'settings' ? 'block' : 'hidden'} ${desktopSideTab === 'settings' ? 'lg:block' : 'lg:hidden'}`}>
              <ToolsPanel
                rdsSettings={rdsSettings}
                eqPresetId={eqPresetId}
                sleepRemainingSec={sleepRemainingSec}
                onUpdateRdsSettings={handleUpdateRdsSettings}
                onSelectEqPreset={setEqPresetId}
                onSetSleepTimer={handleSetSleepTimer}
              />
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation (58px + safe area) */}
      <nav
        aria-label="Mobil alt menü"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/8 bg-[#14171c]/95 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="grid h-[58px] grid-cols-4 items-center">
          {(
            [
              {id: 'tuner', label: 'Radyo', Icon: Radio},
              {id: 'stations', label: 'İstasyonlar', Icon: ListMusic},
              {id: 'favorites', label: 'Favoriler', Icon: Star},
              {id: 'settings', label: 'Ayarlar', Icon: SlidersHorizontal},
            ] as const
          ).map(({id, label, Icon}) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navToDesktopOrMobile(id)}
                className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  active ? 'text-amber-400' : 'text-white/50 hover:text-white/85'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="text-[10px] font-medium tracking-tight">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Offline indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-[#111317] lg:bottom-6">
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Çevrimdışı — Canlı yayın için internet gerekir</span>
        </div>
      )}

      {/* Action feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-amber-400/35 bg-[#1b1f27] px-4 py-2 text-xs font-medium text-amber-200 whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
