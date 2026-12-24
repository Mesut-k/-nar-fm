import {ChevronLeft, ChevronRight, SkipBack, SkipForward} from 'lucide-react';
import type {RadioStation} from '../types/radio';

interface FmDialSliderProps {
  tunedFrequency: number;
  stations: RadioStation[];
  onTuneFrequency: (freq: number) => void;
  onStepFrequency: (delta: number) => void;
  onSeekStation: (direction: 'prev' | 'next') => void;
}

const MIN_FREQ = 87.5;
const MAX_FREQ = 108.0;
const MAJOR_TICKS = [88, 92, 96, 100, 104, 108];

export function FmDialSlider({
  tunedFrequency,
  stations,
  onTuneFrequency,
  onStepFrequency,
  onSeekStation,
}: FmDialSliderProps) {
  const ratio = ((tunedFrequency - MIN_FREQ) / (MAX_FREQ - MIN_FREQ)) * 100;

  return (
    <div className="space-y-3">
      {/* Analog-digital FM band scale */}
      <div className="relative rounded-xl bg-[#0f1115] px-3 pt-4 pb-2.5 border border-white/6">
        <div className="relative h-8">
          {/* Minor tick grid */}
          <div className="flex h-3.5 items-end justify-between">
            {Array.from({length: 41}).map((_, idx) => {
              const isMajor = idx % 8 === 0;
              const isMid = idx % 4 === 0;
              return (
                <span
                  key={idx}
                  className={
                    isMajor
                      ? 'h-3.5 w-[1.5px] bg-white/45'
                      : isMid
                        ? 'h-2.5 w-px bg-white/25'
                        : 'h-1.5 w-px bg-white/12'
                  }
                />
              );
            })}
          </div>

          {/* Station signal notches along the FM band */}
          {stations.map((station) => {
            const pos = ((station.frequency - MIN_FREQ) / (MAX_FREQ - MIN_FREQ)) * 100;
            if (pos < 0 || pos > 100) return null;
            return (
              <span
                key={station.id}
                title={`${station.name} (${station.frequency.toFixed(1)} MHz)`}
                className="pointer-events-none absolute top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-amber-400/55"
                style={{left: `${pos}%`}}
              />
            );
          })}

          {/* Active needle indicator */}
          <div
            className="pointer-events-none absolute -top-1 bottom-1 w-[2px] -translate-x-1/2 rounded-full bg-amber-400 transition-[left] duration-150 ease-out"
            style={{left: `${Math.min(100, Math.max(0, ratio))}%`}}
          />

          {/* Interactive accessible range slider overlaid cleanly */}
          <input
            type="range"
            min={MIN_FREQ}
            max={MAX_FREQ}
            step={0.1}
            value={tunedFrequency}
            onChange={(e) => onTuneFrequency(parseFloat(e.target.value))}
            aria-label="FM Frekans Kadranı"
            className="tuner-range absolute inset-0 h-full w-full opacity-0"
          />
        </div>

        {/* Major frequency scale numerals */}
        <div className="mt-1 flex items-center justify-between font-mono-tabular text-[11px] text-white/45">
          {MAJOR_TICKS.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      </div>

      {/* Seek & fine-tuning step controls */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => onSeekStation('prev')}
          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#21252d] px-2 text-xs font-medium text-white/90 transition-colors hover:bg-[#2a2f3a] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
          aria-label="Önceki istasyonu tara"
        >
          <SkipBack className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <span>Tara</span>
        </button>

        <button
          type="button"
          onClick={() => onStepFrequency(-0.1)}
          className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-[#21252d] px-2 font-mono-tabular text-xs font-medium text-white/85 transition-colors hover:bg-[#2a2f3a] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
          aria-label="Frekansı 0.1 MHz düşür"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>0.1</span>
        </button>

        <button
          type="button"
          onClick={() => onStepFrequency(0.1)}
          className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-[#21252d] px-2 font-mono-tabular text-xs font-medium text-white/85 transition-colors hover:bg-[#2a2f3a] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
          aria-label="Frekansı 0.1 MHz artır"
        >
          <span>0.1</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onSeekStation('next')}
          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#21252d] px-2 text-xs font-medium text-white/90 transition-colors hover:bg-[#2a2f3a] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
          aria-label="Sonraki istasyonu tara"
        >
          <span>Tara</span>
          <SkipForward className="h-4 w-4 text-amber-400" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
