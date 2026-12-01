import React, { useState, useEffect } from 'react';
import { Smartphone, Download, Apple, Check, X, Share2, PlusSquare, ArrowRight, ExternalLink } from 'lucide-react';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({ isOpen, onClose }) => {
  const [activePlatform, setActivePlatform] = useState<'android' | 'ios'>('android');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstallable(false);
      }
      setDeferredPrompt(null);
    } else {
      alert("Tap your browser's menu (⋮) and tap 'Install App' or 'Add to Home screen'!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-400 text-white flex items-center justify-center text-xl shadow-lg shadow-orange-500/30">
              🏐
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Install BITVOLLEY on Your Phone</h3>
              <p className="text-xs text-slate-400">Available for both Android and iPhone (iOS)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Platform Toggle (Android vs iOS) */}
        <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800 my-5">
          <button
            onClick={() => setActivePlatform('android')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              activePlatform === 'android'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Android (APK / Install)</span>
          </button>

          <button
            onClick={() => setActivePlatform('ios')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              activePlatform === 'ios'
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Apple className="w-4 h-4" />
            <span>iPhone / iPad (iOS)</span>
          </button>
        </div>

        {/* Platform Content */}
        {activePlatform === 'android' ? (
          <div className="space-y-4">
            {/* Instant Web-App Installation */}
            <div className="p-4 bg-slate-950 border border-emerald-500/30 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                  <Check className="w-4 h-4" /> Method 1: Instant App Install (Fastest)
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                  Recommended
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Install directly from Chrome or your mobile browser. It creates an app icon on your home screen, removes the browser URL bar, and launches in fullscreen just like a native APK.
              </p>
              <button
                onClick={handleInstallClick}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition"
              >
                <Download className="w-4 h-4" />
                <span>Install BITVOLLEY on Android</span>
              </button>
              <p className="text-[11px] text-slate-400 text-center">
                Or in Chrome: tap the <strong>3 dots (⋮)</strong> $\rightarrow$ tap <strong>"Install App"</strong> or <strong>"Add to Home screen"</strong>.
              </p>
            </div>

            {/* Native APK Compilation */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-orange-400" /> Method 2: Build Standalone .APK File
              </span>
              <p className="text-xs text-slate-400 leading-relaxed">
                The project contains full <strong>Capacitor Android</strong> source files inside <code className="text-orange-400 font-mono text-[11px]">android/</code>:
              </p>
              <ol className="text-xs text-slate-300 list-decimal list-inside space-y-1 bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                <li>Run <code className="text-orange-300 font-mono text-[10px]">npm run cap:open</code> in your project terminal.</li>
                <li>It opens the project directly in <strong>Android Studio</strong>.</li>
                <li>Click <strong>Build $\rightarrow$ Build Bundle(s) / APK(s) $\rightarrow$ Build APK(s)</strong>.</li>
                <li>Get the compiled <code className="text-emerald-400 font-mono text-[10px]">app-debug.apk</code> to share with your players!</li>
              </ol>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* iOS Safari Home Screen App */}
            <div className="p-4 bg-slate-950 border border-sky-500/30 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5 uppercase tracking-wider">
                  <Apple className="w-4 h-4" /> Install on iPhone (No App Store Needed)
                </span>
                <span className="text-[10px] bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded-full font-bold">
                  Zero Cost
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Apple does not use APK files (iOS apps are installed via Safari or TestFlight). Follow these 3 simple steps on any iPhone or iPad:
              </p>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-3 p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-400 font-black flex items-center justify-center text-xs shrink-0">1</span>
                  <p className="text-slate-300">Open the app link in <strong>Safari</strong> on your iPhone.</p>
                </div>

                <div className="flex items-center gap-3 p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-400 font-black flex items-center justify-center text-xs shrink-0">2</span>
                  <p className="text-slate-300">
                    Tap the <strong>Share</strong> button at the bottom of Safari (<Share2 className="w-3.5 h-3.5 inline text-sky-400" /> box with arrow).
                  </p>
                </div>

                <div className="flex items-center gap-3 p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-400 font-black flex items-center justify-center text-xs shrink-0">3</span>
                  <p className="text-slate-300">
                    Scroll down and tap <strong>"Add to Home Screen"</strong> (<PlusSquare className="w-3.5 h-3.5 inline text-sky-400" />), then tap <strong>Add</strong>.
                  </p>
                </div>
              </div>

              <div className="p-2.5 bg-sky-950/40 border border-sky-800/40 rounded-xl text-[11px] text-sky-200">
                🎉 BITVOLLEY will appear as a standalone app on your iPhone home screen with the volleyball app icon, running completely full screen!
              </div>
            </div>

            {/* Native iOS IPA Info */}
            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-400">
              <span className="font-bold text-slate-300 block mb-1">Looking for an iOS .IPA for App Store?</span>
              <p className="leading-relaxed text-[11px]">
                Apple requires an Apple Mac with Xcode and an Apple Developer Account to compile native <code className="text-orange-400 font-mono">.ipa</code> files. With our included Capacitor setup, run <code className="text-orange-400 font-mono">npx cap add ios</code> on any Mac to generate the Xcode project!
              </p>
            </div>
          </div>
        )}

        <div className="mt-5 pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold rounded-xl transition"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
