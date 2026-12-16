export type LanguageCode =
  | 'en'
  | 'es'
  | 'pt'
  | 'fr'
  | 'de'
  | 'ko'
  | 'ja'
  | 'zh'
  | 'hi'
  | 'tl'
  | 'ar';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  shortCode: string;
  flag: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', shortCode: 'EN', flag: '🇺🇸', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', shortCode: 'ES', flag: '🇪🇸', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', shortCode: 'PT', flag: '🇧🇷', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', shortCode: 'FR', flag: '🇫🇷', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', shortCode: 'DE', flag: '🇩🇪', dir: 'ltr' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', shortCode: 'KO', flag: '🇰🇷', dir: 'ltr' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', shortCode: 'JA', flag: '🇯🇵', dir: 'ltr' },
  { code: 'zh', nativeName: '简体中文', englishName: 'Chinese', shortCode: 'ZH', flag: '🇨🇳', dir: 'ltr' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', shortCode: 'HI', flag: '🇮🇳', dir: 'ltr' },
  { code: 'tl', nativeName: 'Tagalog', englishName: 'Filipino', shortCode: 'TL', flag: '🇵🇭', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', shortCode: 'AR', flag: '🇸🇦', dir: 'rtl' },
];

export interface TranslationStrings {
  // Navigation & Header
  navHome: string;
  navBattle: string;
  navHeroes: string;
  navShop: string;
  navPray: string;
  navDaily: string;
  rank: string;
  languageLabel: string;
  selectLanguage: string;

  // Home Hub
  fellowshipMastery: string;
  upgradeForge: string;
  launchBattle: string;
  endlessGauntlet: string;
  enterGauntlet: string;
  gauntletSubtitle: string;
  bestWave: string;
  campaignChapters: string;
  fightNow: string;
  comboCodex: string;
  treasuryBalance: string;

  // Battle Arena
  btnLaunch: string;
  btnDefend: string;
  btnRally: string;
  btnOverdrive: string;
  autoGuardOn: string;
  shieldParryOn: string;
  relicDraftTitle: string;
  relicSkip: string;
  victoryTitle: string;
  rematch: string;
  nextWave: string;
  spendUpgrades: string;
  doubleRewardAd: string;
  doubleRewardClaimed: string;

  // Shop & Monetization
  shopBannerTitle: string;
  balanceLabel: string;
  covenantPack: string;
  buyOpenPack: string;
  bundlesTitle: string;
  rewardedAdsTitle: string;
  watchAdEarn: string;
  adCooldown: string;
  adFreeActive: string;
  monetizationPlanTab: string;
  inventoryTitle: string;
  equipped: string;
  equip: string;

  // Settings
  settingsTitle: string;
  soundLabel: string;
  hapticsLabel: string;
  exportSave: string;
  importSave: string;
  privacyTitle: string;
  viewPrivacy: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: {
    navHome: 'Home',
    navBattle: 'Battle',
    navHeroes: 'Heroes',
    navShop: 'Shop',
    navPray: 'Pray',
    navDaily: 'Daily',
    rank: 'Rank',
    languageLabel: 'Language',
    selectLanguage: 'Select Language (11)',

    fellowshipMastery: 'Fellowship Mastery',
    upgradeForge: 'Upgrade Forge',
    launchBattle: 'Launch Battle',
    endlessGauntlet: 'Endless Omega Gauntlet',
    enterGauntlet: 'Enter Gauntlet',
    gauntletSubtitle: 'Infinite boss waves · Stack Sacred Relics · Scaling 💎 rewards',
    bestWave: 'Best Wave',
    campaignChapters: 'Campaign Chapters',
    fightNow: 'Fight Now',
    comboCodex: 'Scripture Combo Codex',
    treasuryBalance: 'Fellowship Treasury',

    btnLaunch: 'LAUNCH',
    btnDefend: 'DEFEND',
    btnRally: 'RALLY',
    btnOverdrive: 'OVERDRIVE',
    autoGuardOn: 'Auto-Guard',
    shieldParryOn: 'Shield Parry',
    relicDraftTitle: 'Sacred Relic Blessing',
    relicSkip: 'Skip',
    victoryTitle: 'VICTORY!',
    rematch: 'REMATCH',
    nextWave: 'NEXT GAUNTLET WAVE',
    spendUpgrades: 'SPEND FRAGMENTS IN UPGRADE FORGE',
    doubleRewardAd: 'WATCH AD → 2× VICTORY FRAGMENTS',
    doubleRewardClaimed: '2× VICTORY BONUS CLAIMED!',

    shopBannerTitle: 'MARKETPLACE & MONETIZATION HUB',
    balanceLabel: 'Balance',
    covenantPack: 'COVENANT PACK',
    buyOpenPack: 'BUY & OPEN PACK',
    bundlesTitle: 'FELLOWSHIP STORE & VIP',
    rewardedAdsTitle: 'GOOGLE & UNITY REWARDED ADS',
    watchAdEarn: 'WATCH AD → +150 FRAGMENTS',
    adCooldown: 'AD COOLDOWN',
    adFreeActive: 'AD-FREE VIP ACTIVE',
    monetizationPlanTab: 'Monetization & Ad SDK Plan',
    inventoryTitle: 'INVENTORY',
    equipped: 'EQUIPPED',
    equip: 'EQUIP',

    settingsTitle: 'SETTINGS & SAVE',
    soundLabel: 'SOUND',
    hapticsLabel: 'HAPTICS',
    exportSave: 'EXPORT SAVE (JSON)',
    importSave: 'IMPORT SAVE (JSON)',
    privacyTitle: 'PRIVACY + DATA DELETION',
    viewPrivacy: 'VIEW PRIVACY POLICY',
  },

  es: {
    navHome: 'Inicio',
    navBattle: 'Batalla',
    navHeroes: 'Héroes',
    navShop: 'Tienda',
    navPray: 'Orar',
    navDaily: 'Diario',
    rank: 'Rango',
    languageLabel: 'Idioma',
    selectLanguage: 'Elegir Idioma (11)',

    fellowshipMastery: 'Maestría de la Comunidad',
    upgradeForge: 'Forja de Mejoras',
    launchBattle: 'Iniciar Batalla',
    endlessGauntlet: 'Desafío Omega Infinito',
    enterGauntlet: 'Entrar al Desafío',
    gauntletSubtitle: 'Oleadas infinitas · Acumula Reliquias Sagradas · Recompensas 💎',
    bestWave: 'Mejor Oleada',
    campaignChapters: 'Capítulos de Campaña',
    fightNow: 'Pelear Ahora',
    comboCodex: 'Códice de Combos Bíblicos',
    treasuryBalance: 'Tesorería de la Comunidad',

    btnLaunch: 'LANZAR',
    btnDefend: 'DEFENDER',
    btnRally: 'IMPULSO',
    btnOverdrive: 'SOBRECARGA',
    autoGuardOn: 'Auto-Guardia',
    shieldParryOn: 'Escudo Activo',
    relicDraftTitle: 'Bendición de Reliquia Sagrada',
    relicSkip: 'Omitir',
    victoryTitle: '¡VICTORIA!',
    rematch: 'REVANCHA',
    nextWave: 'SIGUIENTE OLEADA',
    spendUpgrades: 'USAR FRAGMENTOS EN LA FORJA',
    doubleRewardAd: 'VER ANUNCIO → 2× FRAGMENTOS',
    doubleRewardClaimed: '¡BONO 2× RECLAMADO!',

    shopBannerTitle: 'TIENDA Y MONETIZACIÓN',
    balanceLabel: 'Saldo',
    covenantPack: 'PAQUETE DEL PACTO',
    buyOpenPack: 'COMPRAR Y ABRIR',
    bundlesTitle: 'PAQUETES VIP Y FRAGMENTOS',
    rewardedAdsTitle: 'ANUNCIOS GOOGLE Y UNITY',
    watchAdEarn: 'VER ANUNCIO → +150 FRAGMENTOS',
    adCooldown: 'ESPERA DE ANUNCIO',
    adFreeActive: 'VIP SIN ANUNCIOS ACTIVO',
    monetizationPlanTab: 'Plan de Monetización y SDK',
    inventoryTitle: 'INVENTARIO',
    equipped: 'EQUIPADO',
    equip: 'EQUIPAR',

    settingsTitle: 'AJUSTES Y GUARDADO',
    soundLabel: 'SONIDO',
    hapticsLabel: 'VIBRACIÓN',
    exportSave: 'EXPORTAR PARTIDA (JSON)',
    importSave: 'IMPORTAR PARTIDA (JSON)',
    privacyTitle: 'PRIVACIDAD Y BORRADO',
    viewPrivacy: 'VER POLÍTICA DE PRIVACIDAD',
  },

  pt: {
    navHome: 'Início',
    navBattle: 'Batalha',
    navHeroes: 'Heróis',
    navShop: 'Loja',
    navPray: 'Orar',
    navDaily: 'Diário',
    rank: 'Ranking',
    languageLabel: 'Idioma',
    selectLanguage: 'Escolher Idioma (11)',

    fellowshipMastery: 'Maestria da Irmandade',
    upgradeForge: 'Forja de Melhorias',
    launchBattle: 'Iniciar Batalha',
    endlessGauntlet: 'Desafio Ômega Infinito',
    enterGauntlet: 'Entrar no Desafio',
    gauntletSubtitle: 'Ondas infinitas · Acumule Relíquias Sagradas · Prêmios 💎',
    bestWave: 'Melhor Onda',
    campaignChapters: 'Capítulos da Campanha',
    fightNow: 'Lutar Agora',
    comboCodex: 'Códice de Combos Bíblicos',
    treasuryBalance: 'Tesouro da Irmandade',

    btnLaunch: 'LANÇAR',
    btnDefend: 'DEFENDER',
    btnRally: 'REAGRUPAR',
    btnOverdrive: 'SOBRECARGA',
    autoGuardOn: 'Auto-Guarda',
    shieldParryOn: 'Defesa Escudo',
    relicDraftTitle: 'Bênção de Relíquia Sagrada',
    relicSkip: 'Pular',
    victoryTitle: 'VITÓRIA!',
    rematch: 'REVANCHE',
    nextWave: 'PRÓXIMA ONDA',
    spendUpgrades: 'GASTAR FRAGMENTOS NA FORJA',
    doubleRewardAd: 'VER ANÚNCIO → 2× FRAGMENTOS',
    doubleRewardClaimed: 'BÔNUS 2× RESGATADO!',

    shopBannerTitle: 'LOJA E MONETIZAÇÃO',
    balanceLabel: 'Saldo',
    covenantPack: 'PACOTE DA ALIANÇA',
    buyOpenPack: 'COMPRAR E ABRIR',
    bundlesTitle: 'PACOTES VIP E FRAGMENTOS',
    rewardedAdsTitle: 'ANÚNCIOS GOOGLE E UNITY',
    watchAdEarn: 'VER ANÚNCIO → +150 FRAGMENTOS',
    adCooldown: 'ESPERA DO ANÚNCIO',
    adFreeActive: 'VIP SEM ANÚNCIOS ATIVO',
    monetizationPlanTab: 'Plano de Monetização e SDK',
    inventoryTitle: 'INVENTÁRIO',
    equipped: 'EQUIPADO',
    equip: 'EQUIPAR',

    settingsTitle: 'CONFIGURAÇÕES E SALVAR',
    soundLabel: 'SOM',
    hapticsLabel: 'VIBRAÇÃO',
    exportSave: 'EXPORTAR DADOS (JSON)',
    importSave: 'IMPORTAR DADOS (JSON)',
    privacyTitle: 'PRIVACIDADE E EXCLUSÃO',
    viewPrivacy: 'VER POLÍTICA DE PRIVACIDADE',
  },

  fr: {
    navHome: 'Accueil',
    navBattle: 'Combat',
    navHeroes: 'Héros',
    navShop: 'Boutique',
    navPray: 'Prier',
    navDaily: 'Quotidien',
    rank: 'Rang',
    languageLabel: 'Langue',
    selectLanguage: 'Choisir la Langue (11)',

    fellowshipMastery: 'Maîtrise de la Communauté',
    upgradeForge: 'Forge d’Améliorations',
    launchBattle: 'Lancer le Combat',
    endlessGauntlet: 'Défi Oméga Infini',
    enterGauntlet: 'Entrer dans le Défi',
    gauntletSubtitle: 'Vagues infinies · Cumulez des Reliques Sacrées · Récompenses 💎',
    bestWave: 'Meilleure Vague',
    campaignChapters: 'Chapitres de Campagne',
    fightNow: 'Combattre',
    comboCodex: 'Codex des Combos Bibliques',
    treasuryBalance: 'Trésorerie',

    btnLaunch: 'LANCER',
    btnDefend: 'DÉFENDRE',
    btnRally: 'RALLIER',
    btnOverdrive: 'SURCHARGE',
    autoGuardOn: 'Garde Auto',
    shieldParryOn: 'Parade Bouclier',
    relicDraftTitle: 'Bénédiction de Relique Sacrée',
    relicSkip: 'Passer',
    victoryTitle: 'VICTOIRE !',
    rematch: 'REVANCHE',
    nextWave: 'VAGUE SUIVANTE',
    spendUpgrades: 'AMÉLIORER DANS LA FORGE',
    doubleRewardAd: 'VOIR PUB → 2× FRAGMENTS',
    doubleRewardClaimed: 'BONUS 2× RÉCLAMÉ !',

    shopBannerTitle: 'BOUTIQUE & MONÉTISATION',
    balanceLabel: 'Solde',
    covenantPack: 'PACK D’ALLIANCE',
    buyOpenPack: 'ACHETER & OUVRIR',
    bundlesTitle: 'PACKS VIP & FRAGMENTS',
    rewardedAdsTitle: 'PUBS RÉCOMPENSÉES GOOGLE & UNITY',
    watchAdEarn: 'VOIR PUB → +150 FRAGMENTS',
    adCooldown: 'RECHARGE PUB',
    adFreeActive: 'VIP SANS PUB ACTIF',
    monetizationPlanTab: 'Plan de Monétisation & SDK',
    inventoryTitle: 'INVENTAIRE',
    equipped: 'ÉQUIPÉ',
    equip: 'ÉQUIPER',

    settingsTitle: 'PARAMÈTRES & SAUVEGARDE',
    soundLabel: 'SON',
    hapticsLabel: 'VIBRATIONS',
    exportSave: 'EXPORTER SAUVEGARDE (JSON)',
    importSave: 'IMPORTER SAUVEGARDE (JSON)',
    privacyTitle: 'CONFIDENTIALITÉ & SUPPRESSION',
    viewPrivacy: 'VOIR LA POLITIQUE',
  },

  de: {
    navHome: 'Start',
    navBattle: 'Kampf',
    navHeroes: 'Helden',
    navShop: 'Shop',
    navPray: 'Beten',
    navDaily: 'Täglich',
    rank: 'Rang',
    languageLabel: 'Sprache',
    selectLanguage: 'Sprache wählen (11)',

    fellowshipMastery: 'Gemeinschafts-Meisterschaft',
    upgradeForge: 'Upgrade-Schmiede',
    launchBattle: 'Kampf starten',
    endlessGauntlet: 'Endloser Omega-Spießrutenlauf',
    enterGauntlet: 'Starten',
    gauntletSubtitle: 'Endlose Boss-Wellen · Heilige Relikte stapeln · 💎 Belohnungen',
    bestWave: 'Beste Welle',
    campaignChapters: 'Kampagnenkapitel',
    fightNow: 'Jetzt kämpfen',
    comboCodex: 'Schrift-Kombo-Kodex',
    treasuryBalance: 'Schatzkammer',

    btnLaunch: 'STARTEN',
    btnDefend: 'SCHÜTZEN',
    btnRally: 'SAMMELN',
    btnOverdrive: 'OVERDRIVE',
    autoGuardOn: 'Auto-Schutz',
    shieldParryOn: 'Schild-Parade',
    relicDraftTitle: 'Segen der Heiligen Reliquie',
    relicSkip: 'Überspringen',
    victoryTitle: 'SIEG!',
    rematch: 'REVANCHE',
    nextWave: 'NÄCHSTE WELLE',
    spendUpgrades: 'FRAGMENTE IN SCHMIEDE NUTZEN',
    doubleRewardAd: 'WERBUNG ANSEHEN → 2× FRAGMENTE',
    doubleRewardClaimed: '2× SIEGESBONUS ERHALTEN!',

    shopBannerTitle: 'SHOP & MONETARISIERUNG',
    balanceLabel: 'Guthaben',
    covenantPack: 'BUNDES-PAKET',
    buyOpenPack: 'KAUFEN & ÖFFNEN',
    bundlesTitle: 'VIP-PAKETE & FRAGMENTE',
    rewardedAdsTitle: 'GOOGLE & UNITY REWARD-ADS',
    watchAdEarn: 'WERBUNG → +150 FRAGMENTE',
    adCooldown: 'WERBE-PAUSE',
    adFreeActive: 'WERBEFREI-VIP AKTIV',
    monetizationPlanTab: 'Monetarisierungs- & Ad-Plan',
    inventoryTitle: 'INVENTAR',
    equipped: 'AUSGERÜSTET',
    equip: 'AUSRÜSTEN',

    settingsTitle: 'EINSTELLUNGEN & SPEICHER',
    soundLabel: 'TON',
    hapticsLabel: 'HAPTIK',
    exportSave: 'SPEICHER EXPORTIEREN (JSON)',
    importSave: 'SPEICHER IMPORTIEREN (JSON)',
    privacyTitle: 'DATENSCHUTZ & LÖSCHUNG',
    viewPrivacy: 'DATENSCHUTZERKLÄRUNG',
  },

  ko: {
    navHome: '홈',
    navBattle: '전투',
    navHeroes: '영웅',
    navShop: '상점',
    navPray: '기도',
    navDaily: '출석',
    rank: '순위',
    languageLabel: '언어',
    selectLanguage: '언어 선택 (11)',

    fellowshipMastery: '펠로우십 숙련도',
    upgradeForge: '업그레이드 대장간',
    launchBattle: '전투 시작',
    endlessGauntlet: '무한 오메가 건틀릿',
    enterGauntlet: '건틀릿 도전',
    gauntletSubtitle: '무한 보스 웨이브 · 성유물 중첩 · 💎 보상 증가',
    bestWave: '최고 웨이브',
    campaignChapters: '캠페인 챕터',
    fightNow: '지금 전투',
    comboCodex: '말씀 시너지 도감',
    treasuryBalance: '펠로우십 금고',

    btnLaunch: '발동',
    btnDefend: '방어',
    btnRally: '결집',
    btnOverdrive: '오버드라이브',
    autoGuardOn: '자동 방어',
    shieldParryOn: '실드 패리',
    relicDraftTitle: '성유물 축복 선택',
    relicSkip: '건너뛰기',
    victoryTitle: '승리!',
    rematch: '재도전',
    nextWave: '다음 웨이브',
    spendUpgrades: '대장간에서 강화하기',
    doubleRewardAd: '광고 시청 → 승리 보상 2배',
    doubleRewardClaimed: '2배 승리 보상 수령 완료!',

    shopBannerTitle: '상점 및 수익화 허브',
    balanceLabel: '보유량',
    covenantPack: '언약 카드 팩',
    buyOpenPack: '구매 및 개봉',
    bundlesTitle: 'VIP 패스 및 번들',
    rewardedAdsTitle: 'GOOGLE & UNITY 보상형 광고',
    watchAdEarn: '광고 보기 → +150 파편',
    adCooldown: '광고 대기 시간',
    adFreeActive: '광고 제거 VIP 활성',
    monetizationPlanTab: '수익화 및 광고 SDK 플랜',
    inventoryTitle: '인벤토리',
    equipped: '장착됨',
    equip: '장착',

    settingsTitle: '설정 및 저장',
    soundLabel: '사운드',
    hapticsLabel: '진동',
    exportSave: '저장 데이터 내보내기 (JSON)',
    importSave: '저장 데이터 불러오기 (JSON)',
    privacyTitle: '개인정보 및 삭제',
    viewPrivacy: '개인정보 처리방침',
  },

  ja: {
    navHome: 'ホーム',
    navBattle: 'バトル',
    navHeroes: '英雄',
    navShop: 'ショップ',
    navPray: '祈り',
    navDaily: 'デイリー',
    rank: '順位',
    languageLabel: '言語',
    selectLanguage: '言語を選択 (11)',

    fellowshipMastery: 'フェローシップ熟練度',
    upgradeForge: '強化フォージ',
    launchBattle: 'バトル開始',
    endlessGauntlet: '無限オメガガントレット',
    enterGauntlet: '挑戦する',
    gauntletSubtitle: '無限ボスウェーブ・聖遺物スタック・💎報酬増加',
    bestWave: '最高ウェーブ',
    campaignChapters: 'キャンペーン章',
    fightNow: '今すぐ戦う',
    comboCodex: '聖句コンボ図鑑',
    treasuryBalance: 'フェローシップ宝庫',

    btnLaunch: '発動',
    btnDefend: '防御',
    btnRally: '鼓舞',
    btnOverdrive: 'オーバードライブ',
    autoGuardOn: 'オート防御',
    shieldParryOn: 'シールドパリィ',
    relicDraftTitle: '聖遺物の祝福を選択',
    relicSkip: 'スキップ',
    victoryTitle: '勝利！',
    rematch: '再戦',
    nextWave: '次のウェーブへ',
    spendUpgrades: 'フォージで強化する',
    doubleRewardAd: '広告視聴 → 勝利報酬2倍',
    doubleRewardClaimed: '2倍ボーナス獲得済み！',

    shopBannerTitle: 'ショップ＆収益化ハブ',
    balanceLabel: '残高',
    covenantPack: '契約パック',
    buyOpenPack: '購入して開封',
    bundlesTitle: 'VIPパス＆バンドル',
    rewardedAdsTitle: 'GOOGLE & UNITY リワード広告',
    watchAdEarn: '広告視聴 → +150 フラグメント',
    adCooldown: '広告クールダウン',
    adFreeActive: '広告非表示VIP有効',
    monetizationPlanTab: '収益化＆広告SDKプラン',
    inventoryTitle: 'インベントリ',
    equipped: '装備中',
    equip: '装備',

    settingsTitle: '設定＆セーブ',
    soundLabel: 'サウンド',
    hapticsLabel: '振動',
    exportSave: 'セーブ出力 (JSON)',
    importSave: 'セーブ読込 (JSON)',
    privacyTitle: 'プライバシーと削除',
    viewPrivacy: 'プライバシーポリシー',
  },

  zh: {
    navHome: '主页',
    navBattle: '战斗',
    navHeroes: '英雄',
    navShop: '商店',
    navPray: '祈祷',
    navDaily: '每日',
    rank: '排行',
    languageLabel: '语言',
    selectLanguage: '选择语言 (11)',

    fellowshipMastery: '团契精通等级',
    upgradeForge: '升级熔炉',
    launchBattle: '开始战斗',
    endlessGauntlet: '无尽欧米茄试炼',
    enterGauntlet: '进入试炼',
    gauntletSubtitle: '无限首领波次 · 叠加圣物祝福 · 💎 奖励递增',
    bestWave: '最高波次',
    campaignChapters: '战役章节',
    fightNow: '立即战斗',
    comboCodex: '经文连携图鉴',
    treasuryBalance: '团契宝库',

    btnLaunch: '释放',
    btnDefend: '防御',
    btnRally: '集结',
    btnOverdrive: '超载',
    autoGuardOn: '自动格挡',
    shieldParryOn: '圣盾弹反',
    relicDraftTitle: '圣物祝福三选一',
    relicSkip: '跳过',
    victoryTitle: '胜利！',
    rematch: '再战',
    nextWave: '下一波试炼',
    spendUpgrades: '前往升级熔炉强化',
    doubleRewardAd: '观看广告 → 双倍胜利碎片',
    doubleRewardClaimed: '双倍奖励已领取！',

    shopBannerTitle: '商店与商业化中心',
    balanceLabel: '余额',
    covenantPack: '圣约卡包',
    buyOpenPack: '购买并开启',
    bundlesTitle: 'VIP通行证与礼包',
    rewardedAdsTitle: 'GOOGLE & UNITY 激励广告',
    watchAdEarn: '看广告 → +150 碎片',
    adCooldown: '广告冷却中',
    adFreeActive: '免广告VIP已激活',
    monetizationPlanTab: '商业化与广告SDK方案',
    inventoryTitle: '卡牌库存',
    equipped: '已装备',
    equip: '装备',

    settingsTitle: '设置与存档',
    soundLabel: '音效',
    hapticsLabel: '触觉反馈',
    exportSave: '导出存档 (JSON)',
    importSave: '导入存档 (JSON)',
    privacyTitle: '隐私与数据清除',
    viewPrivacy: '查看隐私政策',
  },

  hi: {
    navHome: 'होम',
    navBattle: 'युद्ध',
    navHeroes: 'नायक',
    navShop: 'दुकान',
    navPray: 'प्रार्थना',
    navDaily: 'दैनिक',
    rank: 'रैंक',
    languageLabel: 'भाषा',
    selectLanguage: 'भाषा चुनें (11)',

    fellowshipMastery: 'फ़ेलोशिप महारत',
    upgradeForge: 'अपग्रेड फ़ोर्ज',
    launchBattle: 'युद्ध शुरू करें',
    endlessGauntlet: 'अनंत ओमेगा गौंटलेट',
    enterGauntlet: 'गौंटलेट खेलें',
    gauntletSubtitle: 'अनंत बॉस लहरें · पवित्र अवशेष · बढ़ते 💎 इनाम',
    bestWave: 'सर्वश्रेष्ठ लहर',
    campaignChapters: 'अभियान अध्याय',
    fightNow: 'अभी लड़ें',
    comboCodex: 'वचन कॉम्बो गाइड',
    treasuryBalance: 'फ़ेलोशिप कोष',

    btnLaunch: 'प्रहार',
    btnDefend: 'रक्षा',
    btnRally: 'रैली',
    btnOverdrive: 'ओवरड्राइव',
    autoGuardOn: 'ऑटो-गार्ड',
    shieldParryOn: 'शील्ड पैरी',
    relicDraftTitle: 'पवित्र अवशेष आशीर्वाद',
    relicSkip: 'छोड़ें',
    victoryTitle: 'विजय!',
    rematch: 'फिर से खेलें',
    nextWave: 'अगली लहर',
    spendUpgrades: 'फ़ोर्ज में अपग्रेड करें',
    doubleRewardAd: 'विज्ञापन देखें → 2× विजय इनाम',
    doubleRewardClaimed: '2× बोनस प्राप्त हुआ!',

    shopBannerTitle: 'मार्केटप्लेस और मोनेटाइज़ेशन',
    balanceLabel: 'बैलेंस',
    covenantPack: 'कोवेनेंट पैक',
    buyOpenPack: 'खरीदें और खोलें',
    bundlesTitle: 'VIP पास और बंडल',
    rewardedAdsTitle: 'GOOGLE और UNITY रिवॉर्ड विज्ञापन',
    watchAdEarn: 'विज्ञापन देखें → +150 फ्रैगमेंट्स',
    adCooldown: 'विज्ञापन प्रतीक्षा',
    adFreeActive: 'विज्ञापन-मुक्त VIP सक्रिय',
    monetizationPlanTab: 'मोनेटाइज़ेशन और SDK योजना',
    inventoryTitle: 'इन्वेंटरी',
    equipped: 'सुसज्जित',
    equip: 'चुनें',

    settingsTitle: 'सेटिंग्स और सेव',
    soundLabel: 'ध्वनि',
    hapticsLabel: 'कंपन',
    exportSave: 'सेव एक्सपोर्ट (JSON)',
    importSave: 'सेव इम्पोर्ट (JSON)',
    privacyTitle: 'गोपनीयता और डेटा हटाएँ',
    viewPrivacy: 'गोपनीयता नीति देखें',
  },

  tl: {
    navHome: 'Tahanan',
    navBattle: 'Laban',
    navHeroes: 'Bayani',
    navShop: 'Tindahan',
    navPray: 'Dasal',
    navDaily: 'Araw-araw',
    rank: 'Ranggo',
    languageLabel: 'Wika',
    selectLanguage: 'Piliin ang Wika (11)',

    fellowshipMastery: 'Kasanayan ng Samahan',
    upgradeForge: 'Pandayan ng Upgrade',
    launchBattle: 'Simulan ang Laban',
    endlessGauntlet: 'Walang-Hanggang Omega Gauntlet',
    enterGauntlet: 'Pumasok sa Gauntlet',
    gauntletSubtitle: 'Walang katapusang boss · Mag-ipon ng Sacred Relics · 💎 Gantimpala',
    bestWave: 'Pinakamataas na Wave',
    campaignChapters: 'Mga Kabanata ng Kampanya',
    fightNow: 'Lumaban Ngayon',
    comboCodex: 'Gabay sa Scripture Combo',
    treasuryBalance: 'Kaban ng Samahan',

    btnLaunch: 'ITIRA',
    btnDefend: 'DEPENSA',
    btnRally: 'RALLY',
    btnOverdrive: 'OVERDRIVE',
    autoGuardOn: 'Auto-Guard',
    shieldParryOn: 'Shield Parry',
    relicDraftTitle: 'Basbas ng Sagradong Relikya',
    relicSkip: 'Laktawan',
    victoryTitle: 'TAGUMPAY!',
    rematch: 'LABAN ULIT',
    nextWave: 'SUSUNOD NA WAVE',
    spendUpgrades: 'GAMITIN SA UPGRADE FORGE',
    doubleRewardAd: 'MANOOD NG AD → 2× GANTIMPALA',
    doubleRewardClaimed: 'NAKUHA NA ANG 2× BONUS!',

    shopBannerTitle: 'TINDAHAN AT MONETIZATION HUB',
    balanceLabel: 'Balanse',
    covenantPack: 'COVENANT PACK',
    buyOpenPack: 'BUMILI AT BUKSAN',
    bundlesTitle: 'VIP PASS AT MGA BUNDLE',
    rewardedAdsTitle: 'GOOGLE AT UNITY REWARDED ADS',
    watchAdEarn: 'MANOOD NG AD → +150 FRAGMENTS',
    adCooldown: 'MAGHINTAY SA AD',
    adFreeActive: 'WALANG-AD VIP AKTIBO',
    monetizationPlanTab: 'Planong Monetization at Ad SDK',
    inventoryTitle: 'IMBENTARYO',
    equipped: 'NAKASUOT',
    equip: 'ISUOT',

    settingsTitle: 'MGA SETTING AT SAVE',
    soundLabel: 'TUNOG',
    hapticsLabel: 'VIBRATION',
    exportSave: 'I-EXPORT ANG SAVE (JSON)',
    importSave: 'I-IMPORT ANG SAVE (JSON)',
    privacyTitle: 'PRIBASIYA AT PAGBURA',
    viewPrivacy: 'TINGNAN ANG PRIVACY POLICY',
  },

  ar: {
    navHome: 'الرئيسية',
    navBattle: 'المعركة',
    navHeroes: 'الأبطال',
    navShop: 'المتجر',
    navPray: 'الصلاة',
    navDaily: 'اليومي',
    rank: 'التصنيف',
    languageLabel: 'اللغة',
    selectLanguage: 'اختر اللغة (11)',

    fellowshipMastery: 'إتقان الزمالة',
    upgradeForge: 'مسبك الترقيات',
    launchBattle: 'ابدأ المعركة',
    endlessGauntlet: 'تحدي أوميغا اللانهائي',
    enterGauntlet: 'ادخل التحدي',
    gauntletSubtitle: 'موجات زعماء لا تنتهي · اجمع الآثار المقدسة · مكافآت 💎',
    bestWave: 'أفضل موجة',
    campaignChapters: 'فصول الحملة',
    fightNow: 'قاتل الآن',
    comboCodex: 'دليل سلاسل الآيات',
    treasuryBalance: 'خزينة الزمالة',

    btnLaunch: 'إطلاق',
    btnDefend: 'دفاع',
    btnRally: 'حشد',
    btnOverdrive: 'الطاقة القصوى',
    autoGuardOn: 'حماية تلقائية',
    shieldParryOn: 'صد الدرع',
    relicDraftTitle: 'بركة الأثر المقدس',
    relicSkip: 'تخطي',
    victoryTitle: 'انتصار!',
    rematch: 'إعادة',
    nextWave: 'الموجة التالية',
    spendUpgrades: 'ترقية في المسبك',
    doubleRewardAd: 'شاهد إعلان ← مضاعفة المكافأة ×2',
    doubleRewardClaimed: 'تم استلام مكافأة ×2!',

    shopBannerTitle: 'المتجر ومركز تحقيق الدخل',
    balanceLabel: 'الرصيد',
    covenantPack: 'حزمة العهد',
    buyOpenPack: 'شراء وفتح',
    bundlesTitle: 'حزم VIP والشظايا',
    rewardedAdsTitle: 'إعلانات Google و Unity المكافئة',
    watchAdEarn: 'شاهد إعلان ← +150 شظية',
    adCooldown: 'انتظار الإعلان',
    adFreeActive: 'وضع VIP بدون إعلانات نشط',
    monetizationPlanTab: 'خطة تحقيق الدخل و SDK',
    inventoryTitle: 'المخزون',
    equipped: 'مجهز',
    equip: 'تجهيز',

    settingsTitle: 'الإعدادات والحفظ',
    soundLabel: 'الصوت',
    hapticsLabel: 'الاهتزاز',
    exportSave: 'تصدير الحفظ (JSON)',
    importSave: 'استيراد الحفظ (JSON)',
    privacyTitle: 'الخصوصية وحذف البيانات',
    viewPrivacy: 'عرض سياسة الخصوصية',
  },
};
