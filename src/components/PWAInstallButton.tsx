import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 text-slate-950 font-black flex items-center gap-1.5 shadow transition cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'px-2 py-1 text-[11px]' : 'px-3.5 py-2 text-xs uppercase tracking-wider'
        }`}
        title="Install ChristFire: Omega Protocol on your device"
      >
        <Download size={13} />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-400/50 text-cyan-300 font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
            compact ? 'px-2 py-1 text-[11px]' : 'px-3.5 py-2 text-xs'
          }`}
        >
          <Download size={13} />
          <span>Install App</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#0e1633] border border-amber-400/60 p-5 shadow-2xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-serif font-black text-amber-300 m-0">
                  Install on iPhone or iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Close install instructions"
                >
                  <X size={16} />
                </button>
              </div>
              <ol className="text-xs text-slate-200 space-y-2 pl-4 m-0 list-decimal leading-relaxed">
                <li>
                  Tap the <strong className="text-amber-300">Share</strong> button in your Safari toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-cyan-300">Add to Home Screen</strong>.
                </li>
                <li>
                  Launch <strong className="text-white">ChristFire</strong> fullscreen offline anytime.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer transition"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#0e1633] border border-amber-400/70 px-3 py-2 text-xs font-mono font-bold text-amber-300 shadow-2xl"
    >
      <WifiOff size={14} className="text-amber-400 shrink-0" />
      <span>Offline Mode · Local progress saved automatically</span>
    </div>
  );
};
