import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const PwaInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isAppleDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isAppleDevice);

    const isDismissed = localStorage.getItem('jec_erp_pwa_dismissed');
    if (isDismissed) {
      setDismissed(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      (window as any).__pwaInstallPrompt = e;
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else if (isIOS) {
      setShowIosGuide(true);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('jec_erp_pwa_dismissed', 'true');
  };

  if (isInstalled || dismissed || (!deferredPrompt && !isIOS)) {
    return null;
  }

  return (
    <>
      <aside
        aria-label="Install Jaya Engineering College"
        className="fixed bottom-3 inset-x-3 sm:bottom-4 sm:right-4 sm:left-auto sm:max-w-md z-50"
      >
        <div className="bg-[#15362B] text-[#FAF7F0] p-3.5 sm:p-4 rounded-2xl shadow-2xl border border-[#2C5B4B] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 overflow-hidden">
            <img
              src="/jec-logo.jpg"
              alt="Jaya Engineering College"
              className="w-10 h-10 rounded-full object-contain bg-white p-0.5 flex-shrink-0 border border-[#E5DFD0]"
            />
            <div className="overflow-hidden">
              <h4 className="font-serif-display text-xs font-bold text-[#FAF7F0] truncate">
                Jaya Engineering College
              </h4>
              <p className="text-[11px] text-[#B8CBBF] truncate">
                Install app for quick access
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={handleInstallClick}
              className="px-3 py-1.5 bg-[#E5A93C] hover:bg-[#D69A2D] text-[#1B2A23] font-bold text-xs rounded-xl transition flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
            <button
              onClick={handleDismiss}
              className="p-1.5 text-[#9CB3A8] hover:text-white rounded-lg hover:bg-[#1E4336] transition"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {showIosGuide && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-[#FAF7F0] border border-[#E5DFD0] rounded-2xl p-5 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5DFD0] pb-3">
              <h3 className="font-serif-display text-sm font-bold text-[#1B2A23] flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#1A5E48]" />
                <span>Install Jaya Engineering College</span>
              </h3>
              <button
                onClick={() => setShowIosGuide(false)}
                className="text-[#647068] hover:text-[#1B2A23]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-2.5 text-xs text-[#1B2A23] font-medium">
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#DCF0E6] text-[#1A5E48] flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Tap the <strong className="text-[#1A5E48]">Share</strong> icon{' '}
                  <Share className="w-3.5 h-3.5 inline mx-0.5" /> in Safari.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#DCF0E6] text-[#1A5E48] flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Select <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#DCF0E6] text-[#1A5E48] flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  Tap <strong className="text-[#1A5E48]">Add</strong> at the top right.
                </span>
              </li>
            </ol>

            <button
              onClick={() => setShowIosGuide(false)}
              className="w-full py-2 bg-[#1A5E48] hover:bg-[#134A38] text-white rounded-xl text-xs font-semibold"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
