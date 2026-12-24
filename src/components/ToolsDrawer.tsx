import {useState} from 'react';
import {Download, Moon, SlidersHorizontal, Radio, Smartphone, Check} from 'lucide-react';
import type {EqPresetId, RdsSettings} from '../types/radio';
import {EQ_PRESETS} from '../data/stations';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface ToolsPanelProps {
  rdsSettings: RdsSettings;
  eqPresetId: EqPresetId;
  sleepRemainingSec: number | null;
  onUpdateRdsSettings: (patch: Partial<RdsSettings>) => void;
  onSelectEqPreset: (id: EqPresetId) => void;
  onSetSleepTimer: (minutes: number | null) => void;
}

const SLEEP_OPTIONS: Array<{label: string; minutes: number | null}> = [
  {label: 'Kapalı', minutes: null},
  {label: '15 dk', minutes: 15},
  {label: '30 dk', minutes: 30},
  {label: '45 dk', minutes: 45},
  {label: '60 dk', minutes: 60},
  {label: '90 dk', minutes: 90},
];

const BAND_LABELS = ['60 Hz', '230 Hz', '910 Hz', '3.6 kHz', '14 kHz'];

export function ToolsPanel({
  rdsSettings,
  eqPresetId,
  sleepRemainingSec,
  onUpdateRdsSettings,
  onSelectEqPreset,
  onSetSleepTimer,
}: ToolsPanelProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [bannerError, setBannerError] = useState(false);

  const activeEq = EQ_PRESETS.find((e) => e.id === eqPresetId) ?? EQ_PRESETS[0];

  const toggles: Array<{key: keyof RdsSettings; title: string; subtitle: string}> = [
    {
      key: 'afEnabled',
      title: 'AF Otomatik Frekans',
      subtitle: 'RDS ekranında alternatif frekans takibini etkin gösterir.',
    },
    {
      key: 'taEnabled',
      title: 'TA Trafik Duyurusu',
      subtitle: 'Trafik bilgisi destekleyen istasyonlarda TA uyarısını vurgular.',
    },
    {
      key: 'rtScrollEnabled',
      title: 'RDS Kayan Yazı (RT)',
      subtitle: 'Yayın bilgisini OLED ekranda kayan yazı olarak gösterir.',
    },
    {
      key: 'monoMode',
      title: 'Mono Gösterge Modu',
      subtitle: 'Klasik tek kanal radyo görünümü ve alıcı ayarı.',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Install / Android APK-like PWA card */}
      <section className="receiver-surface overflow-hidden rounded-2xl">
        <div className="relative h-40 w-full bg-[#14171d]">
          {!bannerError ? (
            <img
              src="/src/assets/images/tuner_studio_banner_1798090329862.jpg"
              alt="Klasik FM RDS radyo alıcı paneli"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1b1f27] to-[#0f1115]">
              <Radio className="h-12 w-12 text-amber-500/40" aria-hidden="true" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#181b21] via-[#181b21]/65 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <h2 className="font-display text-lg font-semibold text-white">Telefona Uygulama Olarak Kur</h2>
            <p className="mt-0.5 text-xs text-white/75">
              Android ve iPhone ana ekranına ekleyerek tam ekran uygulama gibi kullanın.
            </p>
          </div>
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          {isInstalled ? (
            <div className="flex items-center gap-2 text-sm text-amber-300">
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Çınar FM cihazınıza kurulu ve tam ekran çalışıyor.</span>
            </div>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={install}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-sm font-semibold text-[#111317] transition-colors hover:bg-amber-400 active:scale-[0.98]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Ana Ekrana Kur (APK Gibi)</span>
            </button>
          ) : (
            <div className="flex items-start gap-3 text-xs leading-relaxed text-white/75">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <div>
                {isIOS ? (
                  <p>
                    Safari alt çubuğundaki <strong className="text-white">Paylaş</strong> simgesine dokunun ve{' '}
                    <strong className="text-white">Ana Ekrana Ekle</strong> seçeneğini seçin.
                  </p>
                ) : (
                  <p>
                    Android Chrome menüsünden (sağ üst üç nokta){' '}
                    <strong className="text-white">Uygulamayı Yükle</strong> veya{' '}
                    <strong className="text-white">Ana Ekrana Ekle</strong> seçeneğini kullanarak cihazınıza kurabilirsiniz.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Equalizer Profile */}
      <section className="receiver-surface rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-white">Ses Profili (EQ)</h3>
          </div>
          <span className="text-xs text-white/50">{activeEq.description}</span>
        </div>

        <div className="mt-3 grid grid-cols-5 gap-1.5">
          {EQ_PRESETS.map((preset) => {
            const active = preset.id === eqPresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectEqPreset(preset.id)}
                className={`min-h-[40px] rounded-xl px-1 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  active
                    ? 'bg-amber-500 text-[#111317] font-semibold'
                    : 'bg-[#21252d] text-white/75 hover:bg-[#2a2f3a] hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Visual 5-band response curve */}
        <div className="mt-4 grid grid-cols-5 gap-3 rounded-xl bg-[#101216] px-3 py-3 border border-white/6">
          {activeEq.bands.map((db, idx) => {
            const pct = Math.round(((db + 6) / 12) * 100);
            return (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <span className="font-mono-tabular text-[10px] text-amber-300/85">
                  {db > 0 ? `+${db}` : db}
                </span>
                <div className="relative flex h-16 w-2.5 items-end overflow-hidden rounded-full bg-white/10">
                  <div
                    className="w-full rounded-full bg-amber-400 transition-all duration-200"
                    style={{height: `${Math.max(12, pct)}%`}}
                  />
                </div>
                <span className="font-mono-tabular text-[10px] text-white/45">{BAND_LABELS[idx]}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sleep Timer */}
      <section className="receiver-surface rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Moon className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-white">Uyku Zamanlayıcısı</h3>
          </div>
          {sleepRemainingSec !== null && (
            <span className="font-mono-tabular text-xs font-medium text-amber-300">
              {Math.floor(sleepRemainingSec / 60)}:{String(sleepRemainingSec % 60).padStart(2, '0')} kaldı
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {SLEEP_OPTIONS.map((opt) => {
            const isOff = opt.minutes === null && sleepRemainingSec === null;
            const isSelected =
              opt.minutes !== null &&
              sleepRemainingSec !== null &&
              Math.ceil(sleepRemainingSec / 60) === opt.minutes;

            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => onSetSleepTimer(opt.minutes)}
                className={`min-h-[42px] rounded-xl px-2 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  isOff || isSelected
                    ? 'bg-amber-500/18 text-amber-300 border border-amber-400/45'
                    : 'bg-[#21252d] text-white/75 border border-transparent hover:bg-[#2a2f3a] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* RDS Preferences */}
      <section className="receiver-surface rounded-2xl p-4 sm:p-5">
        <h3 className="font-display text-base font-semibold text-white">RDS ve Alıcı Ayarları</h3>
        <div className="mt-3 divide-y divide-white/6">
          {toggles.map((item) => {
            const checked = Boolean(rdsSettings[item.key]);
            return (
              <div key={item.key} className="flex min-h-[58px] items-center justify-between gap-4 py-2.5">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-white">{item.title}</div>
                  <div className="text-xs text-white/45">{item.subtitle}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() => onUpdateRdsSettings({[item.key]: !checked})}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    checked ? 'bg-amber-500' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-[#111317] transition-transform duration-150 ${
                      checked ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
