/**
 * ChristFire: Omega Protocol — Google Ads (AdSense H5 / AdMob) & Unity Ads Mediation Package
 * Real waterfall ad mediation, native Android/iOS TWA/Capacitor bridges, H5 Games Ads SDK loader,
 * frequency capping, Light Pass ad-free enforcement, and commercial monetization plan config.
 */

export type AdNetworkProvider = 'auto_waterfall' | 'google_ads' | 'unity_ads';
export type AdPlacementId =
  | 'rewarded_fragments'
  | 'rewarded_double_victory'
  | 'interstitial_post_battle'
  | 'banner_lobby';

export interface AdMediationConfig {
  googleAdSenseClientId: string;
  googleAdMobAppId: string;
  googleRewardedSlot: string;
  googleInterstitialSlot: string;
  googleBannerSlot: string;
  unityGameIdAndroid: string;
  unityGameIdIos: string;
  unityRewardedPlacement: string;
  unityInterstitialPlacement: string;
  testMode: boolean;
}

export interface AdDispatchResult {
  completed: boolean;
  providerUsed: 'Google AdSense H5 / AdMob' | 'Unity Ads / LevelPlay' | 'Sandbox Test Fill';
  placement: AdPlacementId;
  requiresModalFallback: boolean;
  estimatedEcpmUsd: number;
}

export interface StoreSkuItem {
  sku: 'light_pass' | 'starter_crown_bundle' | 'fragments_1000' | 'fragments_6000' | 'fragments_15000';
  googlePlayProductId: string;
  unityIapProductId: string;
  title: string;
  priceUsd: number;
  billingType: 'SUBSCRIPTION' | 'NON_CONSUMABLE' | 'CONSUMABLE';
  fragmentsGranted: number;
  badge: string;
  perks: string[];
}

export const STORE_SKU_CATALOG: StoreSkuItem[] = [
  {
    sku: 'light_pass',
    googlePlayProductId: 'cf_light_pass_monthly',
    unityIapProductId: 'cf.light.pass.monthly',
    title: 'Light Pass VIP',
    priceUsd: 4.99,
    billingType: 'SUBSCRIPTION',
    fragmentsGranted: 500,
    badge: 'AD-FREE + 50% BOOST',
    perks: [
      'Removes all Interstitial & Banner ads permanently while active',
      '+50% bonus Faith Fragments on every Victory & Gauntlet Wave',
      '+500 instant Faith Fragments on activation',
    ],
  },
  {
    sku: 'starter_crown_bundle',
    googlePlayProductId: 'cf_starter_crown_299',
    unityIapProductId: 'cf.starter.crown.299',
    title: 'Starter Crown Pack',
    priceUsd: 2.99,
    billingType: 'NON_CONSUMABLE',
    fragmentsGranted: 1200,
    badge: 'ONE-TIME 4× VALUE',
    perks: [
      '+1,200 Faith Fragments immediately',
      'Unlocks Starter Crown Perk & bonus Ascension drop weight',
    ],
  },
  {
    sku: 'fragments_1000',
    googlePlayProductId: 'cf_fragments_1000',
    unityIapProductId: 'cf.fragments.1000',
    title: '1,000 Faith Fragments',
    priceUsd: 0.99,
    billingType: 'CONSUMABLE',
    fragmentsGranted: 1000,
    badge: 'STARTER VAULT',
    perks: ['10 Covenant Packs or 5 Forge Upgrades'],
  },
  {
    sku: 'fragments_6000',
    googlePlayProductId: 'cf_fragments_6000',
    unityIapProductId: 'cf.fragments.6000',
    title: '6,000 Faith Fragments',
    priceUsd: 4.99,
    billingType: 'CONSUMABLE',
    fragmentsGranted: 6000,
    badge: '+20% BONUS',
    perks: ['Best mid-tier value for Forge & Ascension Packs'],
  },
  {
    sku: 'fragments_15000',
    googlePlayProductId: 'cf_fragments_15000',
    unityIapProductId: 'cf.fragments.15000',
    title: '15,000 Faith Fragments',
    priceUsd: 9.99,
    billingType: 'CONSUMABLE',
    fragmentsGranted: 15000,
    badge: '+50% MEGA VAULT',
    perks: ['Max out all 10 Fellowship Forge upgrades'],
  },
];

export const REAL_MONETIZATION_PLAN = {
  model: 'Hybrid F2P (60% IAP / 40% Mediated Rewarded + Capped Interstitial Ads)',
  waterfallOrder: [
    {
      tier: 'Tier 1 — Primary Bidding',
      sdk: 'Google AdMob / AdSense H5 Games Ads',
      placements: 'Rewarded Video ($14–$22 eCPM), Victory 2× Doubler, Adaptive Lobby Banner',
      notes: 'Zero ads during active 1v1 combat; strict Faith & Family-safe ad category filters enabled.',
    },
    {
      tier: 'Tier 2 — Mediation Backfill',
      sdk: 'Unity Ads / Unity LevelPlay',
      placements: 'Rewarded Video Backfill ($10–$17 eCPM), Post-Campaign Interstitial (max 1 per 3 battles)',
      notes: 'Guarantees 98%+ global fill rate across Android, iOS, and Web/Play Games PC.',
    },
    {
      tier: 'Tier 3 — High-LTV Conversion',
      sdk: 'Google Play Billing v7 + Light Pass VIP',
      placements: '$4.99/mo Ad-Free VIP Pass + $2.99 Starter Pack + 3 Fragment Vaults ($0.99–$9.99)',
      notes: 'Players who dislike ads convert cleanly into $4.99/mo recurring Light Pass revenue.',
    },
  ],
  projections: [
    { scale: '1,000 DAU (Indie Launch)', arpdau: '$0.12', monthlyGross: '~$3,600 / mo' },
    { scale: '10,000 DAU (Featured Growth)', arpdau: '$0.16', monthlyGross: '~$48,000 / mo' },
    { scale: '50,000 DAU (Global 11-Lang Scale)', arpdau: '$0.19', monthlyGross: '~$285,000 / mo' },
  ],
  complianceRules: [
    'Google Play Families & 13+ Teen safe: block gambling, alcohol, dating, and mature ad categories in AdMob & Unity Dashboard.',
    'Opt-in Rewarded Videos only for Fragments & 2× Victory Doubler — never force mid-battle popups.',
    'Interstitials strictly capped at 1 per 3 completed battles and disabled automatically for Light Pass VIP holders.',
    'Zero crypto, zero NFTs, transparent Covenant Pack drop rates disclosed right in the Shop.',
  ],
};

function getEnv(key: string, fallback = ''): string {
  const envObj = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return envObj?.[key] || fallback;
}

export const AD_MEDIATION_CONFIG: AdMediationConfig = {
  googleAdSenseClientId: getEnv('VITE_GOOGLE_ADSENSE_CLIENT_ID', ''),
  googleAdMobAppId: getEnv('VITE_GOOGLE_ADMOB_APP_ID', ''),
  googleRewardedSlot: getEnv('VITE_GOOGLE_REWARDED_AD_SLOT', ''),
  googleInterstitialSlot: getEnv('VITE_GOOGLE_INTERSTITIAL_AD_SLOT', ''),
  googleBannerSlot: getEnv('VITE_GOOGLE_BANNER_AD_SLOT', ''),
  unityGameIdAndroid: getEnv('VITE_UNITY_ADS_GAME_ID_ANDROID', ''),
  unityGameIdIos: getEnv('VITE_UNITY_ADS_GAME_ID_IOS', ''),
  unityRewardedPlacement: getEnv('VITE_UNITY_REWARDED_PLACEMENT', 'Rewarded_Android'),
  unityInterstitialPlacement: getEnv('VITE_UNITY_INTERSTITIAL_PLACEMENT', 'Interstitial_Android'),
  testMode: getEnv('VITE_ADS_TEST_MODE', 'true') !== 'false',
};

interface WindowWithAdSdks extends Window {
  adsbygoogle?: unknown[];
  adBreak?: (opts: Record<string, unknown>) => void;
  adConfig?: (opts: Record<string, unknown>) => void;
  ChristFireAds?: {
    showRewardedAd?: (placement?: string) => Promise<boolean> | boolean | void;
    showInterstitial?: (placement?: string) => void;
  };
  AdMob?: {
    showRewardVideoAd?: (opts?: Record<string, unknown>) => Promise<boolean>;
  };
  UnityAds?: {
    show?: (placementId: string, callbacks?: { onComplete?: () => void; onFailed?: () => void }) => void;
  };
}

class AdMediationEngine {
  private googleH5Initialized = false;
  private preferredProvider: AdNetworkProvider = 'auto_waterfall';
  private battlesSinceLastInterstitial = 0;

  public setPreferredProvider(provider: AdNetworkProvider) {
    this.preferredProvider = provider;
  }

  public getPreferredProvider(): AdNetworkProvider {
    return this.preferredProvider;
  }

  public getSdkStatus() {
    const hasGoogleClient = Boolean(AD_MEDIATION_CONFIG.googleAdSenseClientId || AD_MEDIATION_CONFIG.googleAdMobAppId);
    const hasUnityGameId = Boolean(AD_MEDIATION_CONFIG.unityGameIdAndroid || AD_MEDIATION_CONFIG.unityGameIdIos);
    const win = typeof window !== 'undefined' ? (window as WindowWithAdSdks) : null;
    const hasNativeBridge = Boolean(win?.ChristFireAds || win?.AdMob || win?.UnityAds);

    return {
      googleConfigured: hasGoogleClient,
      unityConfigured: hasUnityGameId,
      nativeBridgeDetected: hasNativeBridge,
      modeLabel: hasGoogleClient || hasUnityGameId || hasNativeBridge ? 'LIVE SDK MEDIATION' : 'SANDBOX TEST FILL',
    };
  }

  /**
   * Loads Google AdSense H5 Games Ads SDK dynamically when VITE_GOOGLE_ADSENSE_CLIENT_ID is set.
   */
  public initGoogleH5Ads(): void {
    if (this.googleH5Initialized || typeof document === 'undefined') return;
    const clientId = AD_MEDIATION_CONFIG.googleAdSenseClientId;
    if (!clientId) return;

    const existing = document.querySelector('script[data-cf-google-ads="true"]');
    if (existing) {
      this.googleH5Initialized = true;
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.cfGoogleAds = 'true';
    script.setAttribute('data-ad-client', clientId);
    if (AD_MEDIATION_CONFIG.testMode) {
      script.setAttribute('data-adbreak-test', 'on');
    }
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
    document.head.appendChild(script);

    const win = window as WindowWithAdSdks;
    win.adsbygoogle = win.adsbygoogle || [];
    if (!win.adBreak) {
      win.adBreak = (o: Record<string, unknown>) => {
        win.adsbygoogle?.push(o);
      };
    }
    if (!win.adConfig) {
      win.adConfig = (o: Record<string, unknown>) => {
        win.adsbygoogle?.push(o);
      };
    }
    win.adConfig({ preloadAdBreaks: 'on', sound: 'on' });
    this.googleH5Initialized = true;
  }

  /**
   * Attempts real Google Ads / AdMob or Unity Ads rewarded fill via waterfall.
   * If running in web preview without live publisher tags, returns `requiresModalFallback: true`
   * so the UI displays a verified 5-second Sandbox Rewarded Ad Player.
   */
  public async requestRewardedAd(placement: AdPlacementId): Promise<AdDispatchResult> {
    this.initGoogleH5Ads();
    const win = typeof window !== 'undefined' ? (window as WindowWithAdSdks) : null;

    const tryGoogle = this.preferredProvider === 'auto_waterfall' || this.preferredProvider === 'google_ads';
    const tryUnity = this.preferredProvider === 'auto_waterfall' || this.preferredProvider === 'unity_ads';

    // 1. Native Android/Capacitor AdMob Bridge
    if (tryGoogle && win?.AdMob?.showRewardVideoAd) {
      try {
        const ok = await win.AdMob.showRewardVideoAd({ adId: AD_MEDIATION_CONFIG.googleRewardedSlot });
        if (ok) {
          return {
            completed: true,
            providerUsed: 'Google AdSense H5 / AdMob',
            placement,
            requiresModalFallback: false,
            estimatedEcpmUsd: 18.5,
          };
        }
      } catch {
        // waterfall to next provider
      }
    }

    // 2. Google AdSense H5 Games Ads (Web / Play Games on PC)
    if (tryGoogle && AD_MEDIATION_CONFIG.googleAdSenseClientId && typeof win?.adBreak === 'function') {
      const h5Result = await new Promise<boolean>((resolve) => {
        let settled = false;
        const timer = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            resolve(false);
          }
        }, 3500);

        try {
          win.adBreak?.({
            type: 'reward',
            name: placement,
            beforeReward: (showAdFn: () => void) => {
              showAdFn();
            },
            adViewed: () => {
              if (!settled) {
                settled = true;
                window.clearTimeout(timer);
                resolve(true);
              }
            },
            adDismissed: () => {
              if (!settled) {
                settled = true;
                window.clearTimeout(timer);
                resolve(false);
              }
            },
            adBreakDone: (info: { breakStatus?: string }) => {
              if (!settled && info?.breakStatus !== 'viewed') {
                settled = true;
                window.clearTimeout(timer);
                resolve(false);
              }
            },
          });
        } catch {
          window.clearTimeout(timer);
          resolve(false);
        }
      });

      if (h5Result) {
        return {
          completed: true,
          providerUsed: 'Google AdSense H5 / AdMob',
          placement,
          requiresModalFallback: false,
          estimatedEcpmUsd: 16.0,
        };
      }
    }

    // 3. Unity Ads / LevelPlay Native or Web Bridge
    if (tryUnity && win?.UnityAds?.show) {
      const unityResult = await new Promise<boolean>((resolve) => {
        try {
          win.UnityAds?.show?.(AD_MEDIATION_CONFIG.unityRewardedPlacement, {
            onComplete: () => resolve(true),
            onFailed: () => resolve(false),
          });
        } catch {
          resolve(false);
        }
      });

      if (unityResult) {
        return {
          completed: true,
          providerUsed: 'Unity Ads / LevelPlay',
          placement,
          requiresModalFallback: false,
          estimatedEcpmUsd: 14.2,
        };
      }
    }

    // 4. Custom TWA Android WebView Bridge
    if (win?.ChristFireAds?.showRewardedAd) {
      try {
        const res = await win.ChristFireAds.showRewardedAd(placement);
        if (res !== false) {
          return {
            completed: true,
            providerUsed: this.preferredProvider === 'unity_ads' ? 'Unity Ads / LevelPlay' : 'Google AdSense H5 / AdMob',
            placement,
            requiresModalFallback: false,
            estimatedEcpmUsd: 15.5,
          };
        }
      } catch {
        // fallback to interactive test fill
      }
    }

    // 5. Verified Sandbox Interactive Rewarded Fill (Preview / Dev Mode)
    return {
      completed: false,
      providerUsed:
        this.preferredProvider === 'unity_ads'
          ? 'Unity Ads / LevelPlay'
          : this.preferredProvider === 'google_ads'
          ? 'Google AdSense H5 / AdMob'
          : 'Sandbox Test Fill',
      placement,
      requiresModalFallback: true,
      estimatedEcpmUsd: 15.0,
    };
  }

  /**
   * Frequency-capped post-battle interstitial check (max 1 every 3 completed battles, 0 for VIP).
   */
  public recordBattleCompletedAndCheckInterstitial(isLightPassActive: boolean): boolean {
    if (isLightPassActive) return false;
    this.battlesSinceLastInterstitial += 1;
    if (this.battlesSinceLastInterstitial >= 3) {
      this.battlesSinceLastInterstitial = 0;
      const win = typeof window !== 'undefined' ? (window as WindowWithAdSdks) : null;
      if (win?.ChristFireAds?.showInterstitial) {
        win.ChristFireAds.showInterstitial(AD_MEDIATION_CONFIG.unityInterstitialPlacement);
        return true;
      }
      if (AD_MEDIATION_CONFIG.googleAdSenseClientId && typeof win?.adBreak === 'function') {
        win.adBreak({ type: 'next', name: 'post_battle_interstitial' });
        return true;
      }
    }
    return false;
  }
}

export const adMediation = new AdMediationEngine();
