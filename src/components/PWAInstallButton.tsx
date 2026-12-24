import {useState} from 'react';
import {Download, X, Smartphone} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 text-xs font-semibold text-[#111317] transition-colors hover:bg-amber-400 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Uygulamayı Kur</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-sm rounded-t-3xl border border-white/10 bg-[#181b21] p-5 sm:rounded-2xl sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-amber-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-white">Cihaza Kur</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-white/60 hover:bg-white/8 hover:text-white"
                aria-label="Kapat"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-white/80">
              {isIOS ? (
                <>
                  <p>1. Safari alt çubuğundaki <strong className="text-white">Paylaş</strong> simgesine dokunun.</p>
                  <p>2. Listeden <strong className="text-white">Ana Ekrana Ekle</strong> seçeneğini seçin.</p>
                  <p>3. Sağ üstteki <strong className="text-white">Ekle</strong> tuşuna basarak kurulumu tamamlayın.</p>
                </>
              ) : (
                <>
                  <p>1. Android Chrome tarayıcısında sağ üstteki <strong className="text-white">üç nokta</strong> menüsünü açın.</p>
                  <p>2. <strong className="text-white">Uygulamayı yükle</strong> veya <strong className="text-white">Ana ekrana ekle</strong> seçeneğine dokunun.</p>
                  <p>3. Onayladığınızda Çınar FM ana ekranınıza uygulama simgesiyle eklenir.</p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-amber-500 text-sm font-semibold text-[#111317] hover:bg-amber-400"
            >
              Tamam
            </button>
          </div>
        </div>
      )}
    </>
  );
}
