import React, { useEffect } from 'react';
import { AD_MEDIATION_CONFIG } from '../services/adMediation';

interface LobbyAdBannerProps {
  lightPassActive: boolean;
  onUpgradeVip: () => void;
}

/**
 * Adaptive Lobby Banner (never shown during 1v1 combat or when Light Pass is active).
 * Strictly renders ONLY when a live, verified publisher AdSense/AdMob slot is configured —
 * never displays simulated "Ad Slot" placeholders or misleading upgrade prompts.
 */
export const LobbyAdBanner: React.FC<LobbyAdBannerProps> = ({ lightPassActive }) => {
  const hasLiveBanner = Boolean(
    AD_MEDIATION_CONFIG.googleAdSenseClientId && AD_MEDIATION_CONFIG.googleBannerSlot
  );

  useEffect(() => {
    if (!lightPassActive && hasLiveBanner) {
      try {
        const w = window as unknown as { adsbygoogle?: unknown[] };
        w.adsbygoogle = w.adsbygoogle || [];
        w.adsbygoogle.push({});
      } catch {
        // ignore adsbygoogle push errors when ad script is blocked
      }
    }
  }, [lightPassActive, hasLiveBanner]);

  if (lightPassActive || !hasLiveBanner) return null;

  return (
    <div className="bg-[#0b122b] border border-slate-800 rounded-2xl px-4 py-2.5 flex items-center justify-center">
      <ins
        className="adsbygoogle block w-full min-h-[56px]"
        data-ad-client={AD_MEDIATION_CONFIG.googleAdSenseClientId}
        data-ad-slot={AD_MEDIATION_CONFIG.googleBannerSlot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
};
