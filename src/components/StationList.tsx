import {useMemo, useState} from 'react';
import {Search, Star, Plus, RefreshCw, Play, Trash2, X, Radio} from 'lucide-react';
import type {RadioStation, StationCategory, StreamStatus} from '../types/radio';
import {STATION_CATEGORIES, formatFrequency, makePsName, computePiCode} from '../data/stations';

interface StationListProps {
  stations: RadioStation[];
  activeStationId: string;
  status: StreamStatus;
  favorites: string[];
  presets: Array<string | null>;
  isLoadingLive: boolean;
  onlyFavorites?: boolean;
  onSelectStation: (station: RadioStation) => void;
  onToggleFavorite: (stationId: string) => void;
  onRefreshLive: () => void;
  onAddCustomStation: (station: RadioStation) => void;
  onDeleteCustomStation: (stationId: string) => void;
}

export function StationList({
  stations,
  activeStationId,
  status,
  favorites,
  presets,
  isLoadingLive,
  onlyFavorites = false,
  onSelectStation,
  onToggleFavorite,
  onRefreshLive,
  onAddCustomStation,
  onDeleteCustomStation,
}: StationListProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<StationCategory>('Tümü');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add custom stream form state
  const [customName, setCustomName] = useState('');
  const [customFreq, setCustomFreq] = useState('107.5');
  const [customUrl, setCustomUrl] = useState('');
  const [customCity, setCustomCity] = useState('Özel');
  const [customCategory, setCustomCategory] = useState<Exclude<StationCategory, 'Tümü'>>('Özel');
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stations.filter((s) => {
      if (onlyFavorites && !favorites.includes(s.id)) return false;
      if (!onlyFavorites && selectedCategory !== 'Tümü') {
        if (selectedCategory === 'Özel' ? !s.isCustom : s.category !== selectedCategory) return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.pty.toLowerCase().includes(q) ||
        formatFrequency(s.frequency).includes(q)
      );
    });
  }, [stations, favorites, onlyFavorites, selectedCategory, query]);

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customName.trim();
    const trimmedUrl = customUrl.trim();
    const parsedFreq = parseFloat(customFreq.replace(',', '.'));

    if (!trimmedName) {
      setFormError('İstasyon adı girin.');
      return;
    }
    if (!trimmedUrl.startsWith('https://')) {
      setFormError('Güvenli oynatma için HTTPS ile başlayan bir yayın bağlantısı girin.');
      return;
    }
    if (Number.isNaN(parsedFreq) || parsedFreq < 87.5 || parsedFreq > 108.0) {
      setFormError('Frekans 87.5 ile 108.0 MHz arasında olmalıdır.');
      return;
    }

    const newStation: RadioStation = {
      id: `custom-${Date.now()}`,
      name: trimmedName,
      psName: makePsName(trimmedName),
      radioText: `${trimmedName} · ${formatFrequency(parsedFreq)} MHz · Özel Canlı Yayın`,
      frequency: Number(parsedFreq.toFixed(1)),
      piCode: computePiCode(trimmedName),
      pty: customCategory === 'Özel' ? 'Özel' : customCategory,
      category: customCategory,
      city: customCity.trim() || 'Özel',
      bitrate: 128,
      streamUrl: trimmedUrl,
      isCustom: true,
      isStereo: true,
    };

    onAddCustomStation(newStation);
    setCustomName('');
    setCustomUrl('');
    setCustomFreq('107.5');
    setFormError(null);
    setShowAddModal(false);
  };

  return (
    <section className="receiver-surface flex h-full flex-col rounded-2xl p-4 sm:p-5">
      {/* Header row */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold tracking-tight text-white">
            {onlyFavorites ? 'Favori İstasyonlar' : 'İstasyon Listesi'}
          </h2>
          <p className="text-xs text-white/50 font-mono-tabular">
            {filtered.length} istasyon listeleniyor
          </p>
        </div>

        {!onlyFavorites && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefreshLive}
              disabled={isLoadingLive}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#21252d] text-white/80 transition-colors hover:bg-[#2a2f3a] hover:text-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-amber-400"
              title="Canlı listeyi yenile"
              aria-label="Canlı istasyon listesini yenile"
            >
              <RefreshCw className={`h-4 w-4 ${isLoadingLive ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setShowAddModal(true);
              }}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-500 px-3 text-xs font-semibold text-[#111317] transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Ekle</span>
            </button>
          </div>
        )}
      </div>

      {/* Search bar */}
      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="İstasyon, şehir veya frekans ara..."
          className="h-11 w-full rounded-xl border border-white/8 bg-[#101216] pl-10 pr-3 text-sm text-white placeholder:text-white/35 focus:border-amber-400/60 focus:outline-none"
        />
      </div>

      {/* Segmented category filter bar */}
      {!onlyFavorites && (
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {STATION_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  active
                    ? 'bg-amber-500/18 text-amber-300 border border-amber-400/40'
                    : 'bg-white/5 text-white/65 border border-transparent hover:bg-white/10 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Station rows */}
      <div className="mt-3 flex-1 divide-y divide-white/6 overflow-y-auto pr-1 lg:max-h-[540px]">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Radio className="h-8 w-8 text-white/20" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-white/75">
              {onlyFavorites ? 'Henüz favori istasyon eklenmedi' : 'Eşleşen istasyon bulunamadı'}
            </p>
            <p className="mt-1 max-w-xs text-xs text-white/45">
              {onlyFavorites
                ? 'İstasyon listesindeki yıldız simgesine dokunarak hızlı erişime ekleyebilirsiniz.'
                : 'Arama kelimesini değiştirin veya kendi canlı yayın bağlantınızı ekleyin.'}
            </p>
          </div>
        ) : (
          filtered.map((station) => {
            const isActive = station.id === activeStationId;
            const isFav = favorites.includes(station.id);
            const presetIndex = presets.findIndex((p) => p === station.id);

            return (
              <div
                key={station.id}
                className={`group flex min-h-[62px] items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors ${
                  isActive ? 'bg-amber-500/8' : 'hover:bg-white/4'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectStation(station)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-amber-400 rounded-lg py-1"
                >
                  <div
                    className={`flex h-10 w-14 shrink-0 items-center justify-center rounded-lg font-mono-tabular text-sm font-semibold ${
                      isActive ? 'bg-amber-500 text-[#111317]' : 'bg-[#21252d] text-amber-300'
                    }`}
                  >
                    {formatFrequency(station.frequency)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`truncate text-sm font-semibold ${isActive ? 'text-amber-300' : 'text-white'}`}>
                        {station.name}
                      </span>
                      {presetIndex !== -1 && (
                        <span className="font-mono-tabular text-[10px] text-amber-400/80 shrink-0">
                          P{presetIndex + 1}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-white/50">
                      <span>{station.pty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{station.city}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{station.bitrate} kbps</span>
                      {isActive && status === 'playing' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                            Çalıyor
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </button>

                <div className="flex items-center shrink-0">
                  {station.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomStation(station.id)}
                      className="flex min-h-[44px] min-w-[40px] items-center justify-center rounded-lg text-white/40 transition-colors hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-amber-400"
                      aria-label={`${station.name} istasyonunu sil`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(station.id)}
                    className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      isFav ? 'text-amber-400' : 'text-white/30 hover:text-white/75'
                    }`}
                    aria-label={isFav ? `${station.name} favorilerden çıkar` : `${station.name} favorilere ekle`}
                  >
                    <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Custom stream add modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl border border-white/10 bg-[#181b21] p-5 sm:rounded-2xl sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-white">Özel İstasyon Ekle</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-white/60 hover:bg-white/8 hover:text-white"
                aria-label="Kapat"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmitCustom} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-white/70" htmlFor="custom-name">
                  İstasyon Adı
                </label>
                <input
                  id="custom-name"
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Örn. Şehir FM"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#101216] px-3 text-sm text-white placeholder:text-white/30 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-white/70" htmlFor="custom-url">
                  Yayın Bağlantısı (HTTPS)
                </label>
                <input
                  id="custom-url"
                  type="url"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://ornek.com/stream.mp3"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#101216] px-3 text-sm font-mono-tabular text-white placeholder:text-white/30 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-white/70" htmlFor="custom-freq">
                    FM Frekans (MHz)
                  </label>
                  <input
                    id="custom-freq"
                    type="number"
                    step="0.1"
                    min="87.5"
                    max="108.0"
                    value={customFreq}
                    onChange={(e) => setCustomFreq(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#101216] px-3 text-sm font-mono-tabular text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-white/70" htmlFor="custom-city">
                    Şehir / Etiket
                  </label>
                  <input
                    id="custom-city"
                    type="text"
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    placeholder="İstanbul"
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#101216] px-3 text-sm text-white placeholder:text-white/30 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-white/70" htmlFor="custom-cat">
                  Tür (PTY)
                </label>
                <select
                  id="custom-cat"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as Exclude<StationCategory, 'Tümü'>)}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#101216] px-3 text-sm text-white focus:border-amber-400 focus:outline-none"
                >
                  {STATION_CATEGORIES.filter((c) => c !== 'Tümü').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {formError && <p className="text-xs text-amber-300">{formError}</p>}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[44px] flex-1 rounded-xl bg-white/8 text-sm font-medium text-white/80 hover:bg-white/12"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] flex-1 rounded-xl bg-amber-500 text-sm font-semibold text-[#111317] hover:bg-amber-400"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
