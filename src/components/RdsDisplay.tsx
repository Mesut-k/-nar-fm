import {useEffect, useState} from 'react';
import {VolumeX, Radio, AlertCircle} from 'lucide-react';
import type {EqPreset, RadioStation, RdsSettings, StreamStatus} from '../types/radio';
import {formatFrequency} from '../data/stations';

interface RdsDisplayProps {
  station: RadioStation;
  tunedFrequency: number;
  status: StreamStatus;
  errorMessage: string | null;
  volume: number;
  muted: boolean;
  rdsSettings: RdsSettings;
  eqPreset: EqPreset;
  sleepRemainingSec: number | null;
}

const SPECTRUM_COUNT = 24;

function formatClock(date: Date): string {
  return date.toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'});
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function RdsDisplay({
  station,
  tunedFrequency,
  status,
  errorMessage,
  volume,
  muted,
  rdsSettings,
  eqPreset,
  sleepRemainingSec,
}: RdsDisplayProps) {
  const [clock, setClock] = useState(() => formatClock(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatClock(new Date())), 15000);
    return () => window.clearInterval(id);
  }, []);

  const isMatched = Math.abs(tunedFrequency - station.frequency) < 0.05;
  const isPlaying = status === 'playing';
  const isBuffering = status === 'buffering';
  const effectiveStereo = station.isStereo && !rdsSettings.monoMode;

  const statusLabel =
    status === 'playing'
      ? 'YAYINDA'
      : status === 'buffering'
        ? 'BAĞLANIYOR'
        : status === 'error'
          ? 'YAYIN YOK'
          : 'HAZIR';

  const rdsMessage =
    status === 'error' && errorMessage
      ? errorMessage
      : isMatched
        ? station.radioText
        : `FM ${formatFrequency(tunedFrequency)} MHz · İstasyon aramak için tarama tuşlarını kullanın`;

  const gainScale = (bandIdx: number) => {
    const band = eqPreset.bands[bandIdx] ?? 0;
    return 0.78 + (band + 6) / 18;
  };

  return (
    <div className="oled-screen relative overflow-hidden rounded-2xl p-4 sm:p-6">
      {/* Top RDS status row — crisp unboxed typographic flags */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3 text-[11px] font-mono-tabular tracking-wider">
        <div className="flex items-center gap-3">
          <span className={rdsSettings.afEnabled ? 'font-semibold text-amber-400' : 'text-white/25'}>AF</span>
          <span
            className={
              rdsSettings.taEnabled && station.trafficAnnouncement
                ? 'font-semibold text-amber-400'
                : rdsSettings.taEnabled
                  ? 'text-amber-400/55'
                  : 'text-white/25'
            }
          >
            TA
          </span>
          <span className={station.trafficAnnouncement ? 'font-semibold text-amber-400' : 'text-white/25'}>TP</span>
          <span className="font-semibold text-amber-400">{effectiveStereo ? 'ST' : 'MONO'}</span>
          <span className="text-amber-400/80">RDS</span>
        </div>

        <div className="flex items-center gap-3 text-white/60">
          {sleepRemainingSec !== null && (
            <span className="text-amber-300">UYKU {formatTimer(sleepRemainingSec)}</span>
          )}
          {muted && (
            <span className="inline-flex items-center gap-1 text-amber-300">
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              SESSİZ
            </span>
          )}
          <span className="text-white/50">CT {clock}</span>
        </div>
      </div>

      {/* Main Frequency & RDS PS Readout */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-amber-300/80">
            <Radio className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-mono-tabular tracking-wider">{statusLabel}</span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span className="truncate text-white/60">
              {station.pty} · {station.city}
            </span>
          </div>

          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono-tabular text-5xl font-bold leading-none tracking-tight text-amber-400 sm:text-6xl">
              {formatFrequency(tunedFrequency)}
            </span>
            <span className="font-mono-tabular text-sm font-medium text-amber-400/65 sm:text-base">MHz</span>
          </div>
        </div>

        {/* PS (8-char station identifier) & PI code */}
        <div className="sm:text-right">
          <div className="font-mono-tabular text-lg font-semibold tracking-[0.14em] text-[#f3f4f6] sm:text-xl">
            {isMatched ? station.psName : 'FM TARAMA'}
          </div>
          <div className="mt-0.5 font-mono-tabular text-[11px] text-white/45">
            PI {station.piCode} · {station.bitrate} kbps · FM
          </div>
        </div>
      </div>

      {/* RDS RadioText scrolling marquee */}
      <div className="mt-4 overflow-hidden border-t border-white/8 pt-3">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm">
          <span className="shrink-0 font-mono-tabular text-[10px] font-semibold tracking-wider text-amber-400/75">
            RT
          </span>
          <div className="min-w-0 flex-1 overflow-hidden">
            {status === 'error' ? (
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{rdsMessage}</span>
              </span>
            ) : rdsSettings.rtScrollEnabled && (isPlaying || isBuffering) ? (
              <div className="rds-marquee-track text-white/80">
                <span className="pr-12">{rdsMessage}</span>
                <span className="pr-12" aria-hidden="true">
                  {rdsMessage}
                </span>
              </div>
            ) : (
              <span className="block truncate text-white/75">{rdsMessage}</span>
            )}
          </div>
        </div>
      </div>

      {/* OLED Signal & EQ Level Meter */}
      <div className="mt-4 flex h-10 items-end gap-[3px]" aria-hidden="true">
        {Array.from({length: SPECTRUM_COUNT}).map((_, i) => {
          const bandIndex = Math.min(4, Math.floor((i / SPECTRUM_COUNT) * 5));
          const shape = Math.sin(((i + 0.5) / SPECTRUM_COUNT) * Math.PI);
          const volFactor = muted ? 0.08 : Math.max(0.22, volume);
          const baseHeight = isPlaying
            ? Math.max(18, Math.min(100, Math.round((28 + shape * 68) * gainScale(bandIndex) * volFactor)))
            : isBuffering
              ? 18 + Math.round(shape * 22)
              : 10;
          const dur = `${0.52 + ((i * 17) % 9) * 0.08}s`;
          const delay = `${((i * 13) % 10) * 0.06}s`;

          return (
            <div
              key={i}
              className={`flex-1 rounded-sm transition-opacity duration-200 ${
                isPlaying
                  ? i >= SPECTRUM_COUNT - 4
                    ? 'spectrum-bar-active bg-amber-300/85'
                    : 'spectrum-bar-active bg-amber-500/80'
                  : isBuffering
                    ? 'bg-amber-500/35'
                    : 'bg-white/10'
              }`}
              style={
                {
                  height: `${baseHeight}%`,
                  '--bar-dur': dur,
                  '--bar-delay': delay,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
    </div>
  );
}
