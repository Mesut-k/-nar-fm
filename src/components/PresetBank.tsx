import {Bookmark} from 'lucide-react';
import type {RadioStation} from '../types/radio';
import {formatFrequency} from '../data/stations';

interface PresetBankProps {
  presets: Array<string | null>;
  stations: RadioStation[];
  activeStationId: string;
  saveMode: boolean;
  onToggleSaveMode: () => void;
  onSelectPreset: (slotIndex: number) => void;
}

export function PresetBank({
  presets,
  stations,
  activeStationId,
  saveMode,
  onToggleSaveMode,
  onSelectPreset,
}: PresetBankProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-white/60">Hafıza Kanalları</span>
        <button
          type="button"
          onClick={onToggleSaveMode}
          className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 ${
            saveMode
              ? 'bg-amber-500 text-[#111317]'
              : 'bg-white/6 text-white/75 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{saveMode ? 'Kayıt slotu seç' : 'Hafızaya kaydet'}</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {presets.map((stationId, idx) => {
          const station = stationId ? stations.find((s) => s.id === stationId) : undefined;
          const isCurrent = !!station && station.id === activeStationId;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectPreset(idx)}
              className={`flex min-h-[56px] flex-col items-start justify-between rounded-xl px-2.5 py-2 text-left transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-amber-400 ${
                saveMode
                  ? 'border border-amber-400/60 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                  : isCurrent
                    ? 'border border-amber-400/50 bg-[#252830] text-white'
                    : 'border border-white/6 bg-[#20242c] text-white/80 hover:border-white/15 hover:bg-[#262b35]'
              }`}
            >
              <div className="flex w-full items-center justify-between font-mono-tabular text-[10px]">
                <span className={isCurrent || saveMode ? 'font-semibold text-amber-400' : 'text-white/40'}>
                  P{idx + 1}
                </span>
                {station && (
                  <span className="text-white/55">{formatFrequency(station.frequency)}</span>
                )}
              </div>
              <span className="w-full truncate font-mono-tabular text-[11px] font-medium tracking-wide">
                {saveMode ? 'Kaydet' : station ? station.psName : 'Boş'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
