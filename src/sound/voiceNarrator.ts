/**
 * ChristFire: Omega Protocol - Natural Multilingual Studio Voice Engine
 * Powered by Gemini 3.8 Neural Studio TTS (/api/tts/speak) with 11-language support,
 * built-in localized scripture & persona phrases, client-side WAV caching,
 * and ranked high-fidelity regional SpeechSynthesis fallback.
 * © 2026 Vann Family Ventures LLC. In Lumine Veritas | May Jesus Reign.
 */

import type { LanguageCode } from '../i18n/translations';

export type VoicePersonaId = 'samantha' | 'peter' | 'herald' | 'oracle' | 'malice';

export interface VoicePersona {
  id: VoicePersonaId;
  name: string;
  title: string;
  role: string;
  avatar: string;
  neuralVoiceName: string;
  defaultPitch: number;
  defaultRate: number;
  genderPref: 'female' | 'male';
  resonanceType: 'holy' | 'thunder' | 'herald' | 'oracle' | 'dark';
  samplePhrase: string;
  description: string;
  color: string;
}

export const LANG_TO_BCP47: Record<LanguageCode, string> = {
  en: 'en-US',
  es: 'es-ES',
  pt: 'pt-BR',
  fr: 'fr-FR',
  de: 'de-DE',
  ko: 'ko-KR',
  ja: 'ja-JP',
  zh: 'zh-CN',
  hi: 'hi-IN',
  tl: 'fil-PH',
  ar: 'ar-SA',
};

export const VOICE_PERSONAS: Record<VoicePersonaId, VoicePersona> = {
  samantha: {
    id: 'samantha',
    name: 'Samantha Crowned',
    title: 'QUEEN OF LIGHT & WARDEN',
    role: 'Judges 5:21 • Heroic Lead',
    avatar: '👑',
    neuralVoiceName: 'Kore',
    defaultPitch: 1.02,
    defaultRate: 0.98,
    genderPref: 'female',
    resonanceType: 'holy',
    samplePhrase: 'Judges 5, verse 21. March on, my soul, with might! Let the shadows break before the light.',
    description: 'Warm, confident studio voice with fluent, natural cadence.',
    color: 'from-amber-400 to-yellow-300',
  },
  peter: {
    id: 'peter',
    name: 'Peter / Big Beastie',
    title: 'THUNDER APOSTLE',
    role: 'Philippians 4:13 • Faith Juggernaut',
    avatar: '⚡',
    neuralVoiceName: 'Fenrir',
    defaultPitch: 0.96,
    defaultRate: 0.95,
    genderPref: 'male',
    resonanceType: 'thunder',
    samplePhrase: 'Philippians 4, verse 13. I can do all things through Christ who strengthens me!',
    description: 'Deep, rich, grounded voice with calm authority and conviction.',
    color: 'from-cyan-400 to-blue-500',
  },
  herald: {
    id: 'herald',
    name: 'Vann Herald',
    title: 'HIGH PROPHETIC SCRIBE',
    role: 'In Lumine Veritas • Narrator',
    avatar: '📜',
    neuralVoiceName: 'Charon',
    defaultPitch: 0.97,
    defaultRate: 0.94,
    genderPref: 'male',
    resonanceType: 'herald',
    samplePhrase: 'In Lumine Veritas. May Jesus Reign forever across every darkened tower.',
    description: 'Stately cathedral storyteller with warm, resonant pacing.',
    color: 'from-yellow-400 to-amber-600',
  },
  oracle: {
    id: 'oracle',
    name: 'Cathedral Beacon',
    title: 'LUMINOUS COUNSELOR',
    role: 'John 1:5 • Serene Guidance',
    avatar: '✨',
    neuralVoiceName: 'Zephyr',
    defaultPitch: 1.03,
    defaultRate: 0.97,
    genderPref: 'female',
    resonanceType: 'oracle',
    samplePhrase: 'John 1, verse 5. The light shines in the darkness, and the darkness has not overcome it.',
    description: 'Clear, poised, tranquil voice for luminous scripture delivery.',
    color: 'from-fuchsia-400 to-purple-500',
  },
  malice: {
    id: 'malice',
    name: 'Commander Malice',
    title: 'SHADOW SYNDICATE',
    role: 'Gloom Core • Dramatic Villain',
    avatar: '🌑',
    neuralVoiceName: 'Puck',
    defaultPitch: 0.94,
    defaultRate: 0.93,
    genderPref: 'male',
    resonanceType: 'dark',
    samplePhrase: 'Your light flickers at the edge of the Blackout. Show me the strength of your faith!',
    description: 'Crisp, dramatic theatrical voice for boss encounters.',
    color: 'from-red-500 to-purple-800',
  },
};

/**
 * Instant zero-latency localized persona sample phrases in all 11 supported languages.
 */
const LOCALIZED_PERSONA_SAMPLES: Record<LanguageCode, Record<VoicePersonaId, string>> = {
  en: {
    samantha: VOICE_PERSONAS.samantha.samplePhrase,
    peter: VOICE_PERSONAS.peter.samplePhrase,
    herald: VOICE_PERSONAS.herald.samplePhrase,
    oracle: VOICE_PERSONAS.oracle.samplePhrase,
    malice: VOICE_PERSONAS.malice.samplePhrase,
  },
  es: {
    samantha: 'Jueces 5, versículo 21. ¡Marcha, alma mía, con poder! Que las sombras se rompan ante la luz.',
    peter: 'Filipenses 4, versículo 13. ¡Todo lo puedo en Cristo que me fortalece!',
    herald: 'En la luz está la verdad. Que Jesús reine para siempre sobre cada torre en tinieblas.',
    oracle: 'Juan 1, versículo 5. La luz resplandece en las tinieblas, y las tinieblas no prevalecieron contra ella.',
    malice: 'Tu luz parpadea al borde del apagón. ¡Muéstrame la fuerza de tu fe!',
  },
  pt: {
    samantha: 'Juízes 5, versículo 21. Marcha, ó minha alma, com força! Que as sombras se quebrem diante da luz.',
    peter: 'Filipenses 4, versículo 13. Tudo posso naquele que me fortalece!',
    herald: 'Na luz está a verdade. Que Jesus reine para sempre sobre toda torre sombria.',
    oracle: 'João 1, versículo 5. A luz resplandece nas trevas, e as trevas não a derrotaram.',
    malice: 'Sua luz vacila à beira do apagão. Mostre-me a força da sua fé!',
  },
  fr: {
    samantha: 'Juges 5, verset 21. Marche, mon âme, avec puissance ! Que les ombres se brisent devant la lumière.',
    peter: 'Philippiens 4, verset 13. Je puis tout par celui qui me fortifie !',
    herald: 'Dans la lumière est la vérité. Que Jésus règne à jamais sur chaque tour enténébrée.',
    oracle: 'Jean 1, verset 5. La lumière luit dans les ténèbres, et les ténèbres ne l’ont point reçue.',
    malice: 'Ta lumière vacille au bord du néant. Montre-moi la force de ta foi !',
  },
  de: {
    samantha: 'Richter 5, Vers 21. Schreite voran, meine Seele, mit Kraft! Mögen die Schatten vor dem Licht zerbrechen.',
    peter: 'Philipper 4, Vers 13. Ich vermag alles durch den, der mich mächtig macht!',
    herald: 'Im Licht liegt die Wahrheit. Möge Jesus für immer über jeden dunklen Turm regieren.',
    oracle: 'Johannes 1, Vers 5. Das Licht scheint in der Finsternis, und die Finsternis hat es nicht ergriffen.',
    malice: 'Dein Licht flackert am Rand der Dunkelheit. Zeige mir die Stärke deines Glaubens!',
  },
  ko: {
    samantha: '사사기 5장 21절. 내 영혼아, 힘차게 나아가라! 빛 앞에서 어둠이 무너지게 하라.',
    peter: '빌립보서 4장 13절. 내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라!',
    herald: '빛 가운데 진리가 있나니, 예수님께서 모든 어두운 탑 위에 영원히 다스리시기를.',
    oracle: '요한복음 1장 5절. 빛이 어둠에 비치되 어둠이 깨닫지 못하더라.',
    malice: '네 빛이 암흑의 끝에서 흔들리고 있다. 네 믿음의 힘을 보여 보아라!',
  },
  ja: {
    samantha: '士師記5章21節。わが魂よ、力強く進め！光の前で闇を打ち砕け。',
    peter: 'ピリピ人への手紙4章13節。私を強くしてくださる方によって、私はどんなことでもできる！',
    herald: '光の中に真理あり。すべての暗き塔の上に、主イエスが永遠に統べ治められますように。',
    oracle: 'ヨハネによる福音書1章5節。光は闇の中に輝いている。闇はこれに打ち勝たなかった。',
    malice: 'お前の光は暗黒の淵で揺らいでいる。その信仰の力を見せてみろ！',
  },
  zh: {
    samantha: '士师记5章21节。我的灵啊，应当努力前行！让黑暗在光明面前破碎。',
    peter: '腓立比书4章13节。我靠着那加给我力量的，凡事都能做！',
    herald: '光中见真理。愿主耶稣永远掌权于每一座黑暗之塔。',
    oracle: '约翰福音1章5节。光照在黑暗里，黑暗却不接受光。',
    malice: '你的光芒正在黑暗边缘颤抖。让我见识你信心的力量吧！',
  },
  hi: {
    samantha: 'न्यायियों 5, पद 21। हे मेरे प्राण, सामर्थ्य के साथ आगे बढ़! प्रकाश के सामने हर अंधकार टूट जाए।',
    peter: 'फिलिप्पियों 4, पद 13। जो मुझे सामर्थ्य देता है, उसमें मैं सब कुछ कर सकता हूँ!',
    herald: 'प्रकाश में ही सत्य है। प्रभु यीशु हर अंधेरे गढ़ पर सदा राज्य करें।',
    oracle: 'यूहन्ना 1, पद 5। ज्योति अंधकार में चमकती है, और अंधकार ने उसे ग्रहण न किया।',
    malice: 'तुम्हारा प्रकाश अंधकार के किनारे काँप रहा है। मुझे अपने विश्वास की शक्ति दिखाओ!',
  },
  tl: {
    samantha: 'Mga Hukom 5, talata 21. Humayo ka, kaluluwa ko, nang may lakas! Mababasag ang dilim sa harap ng liwanag.',
    peter: 'Filipos 4, talata 13. Lahat ng bagay ay magagawa ko sa pamamagitan ni Cristo na nagpapalakas sa akin!',
    herald: 'Sa liwanag ang katotohanan. Maghari nawa si Hesus magpakailanman sa bawat madilim na tore.',
    oracle: 'Juan 1, talata 5. Ang liwanag ay nagliliwanag sa kadiliman, at hindi ito nadaig ng kadiliman.',
    malice: 'Nanginginig na ang iyong liwanag sa bingit ng dilim. Ipakita mo ang lakas ng iyong pananampalataya!',
  },
  ar: {
    samantha: 'سفر القضاة 5، الآية 21. دوسي يا نفسي بعز! فلتنكسر الظلال أمام النور.',
    peter: 'فيلبي 4، الآية 13. أستطيع كل شيء في المسيح الذي يقويني!',
    herald: 'في النور تكمن الحقيقة. ليملك يسوع إلى الأبد على كل برج مظلم.',
    oracle: 'يوحنا 1، الآية 5. والنور يضيء في الظلمة، والظلمة لم تدركه.',
    malice: 'نورك يرتجف على حافة الظلام. أرني قوة إيمانك الآن!',
  },
};

/**
 * Instant offline/zero-latency translations for core battle scripture & victory lines across all 11 languages.
 */
const CORE_SCRIPTURE_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, string>>> = {
  'Philippians 4:13': {
    es: 'Filipenses 4, versículo 13. ¡Todo lo puedo en Cristo que me fortalece!',
    pt: 'Filipenses 4, versículo 13. Tudo posso naquele que me fortalece!',
    fr: 'Philippiens 4, verset 13. Je puis tout par celui qui me fortifie !',
    de: 'Philipper 4, Vers 13. Ich vermag alles durch den, der mich mächtig macht!',
    ko: '빌립보서 4장 13절. 내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라!',
    ja: 'ピリピ4章13節。私を強くしてくださる方によって、私は何でもできる！',
    zh: '腓立比书4章13节。我靠着那加给我力量的，凡事都能做！',
    hi: 'फिलिप्पियों 4, पद 13। जो मुझे सामर्थ्य देता है, उसमें मैं सब कुछ कर सकता हूँ!',
    tl: 'Filipos 4, talata 13. Lahat ng bagay ay magagawa ko sa pamamagitan ni Cristo!',
    ar: 'فيلبي 4، الآية 13. أستطيع كل شيء في المسيح الذي يقويني!',
  },
  'Judges 5:21': {
    es: 'Jueces 5, versículo 21. ¡Marcha, alma mía, con poder!',
    pt: 'Juízes 5, versículo 21. Marcha, ó minha alma, com força!',
    fr: 'Juges 5, verset 21. Marche, mon âme, avec puissance !',
    de: 'Richter 5, Vers 21. Schreite voran, meine Seele, mit Kraft!',
    ko: '사사기 5장 21절. 내 영혼아, 힘차게 나아가라!',
    ja: '士師記5章21節。わが魂よ、力強く進め！',
    zh: '士师记5章21节。我的灵啊，应当努力前行！',
    hi: 'न्यायियों 5, पद 21। हे मेरे प्राण, सामर्थ्य के साथ आगे बढ़!',
    tl: 'Mga Hukom 5, talata 21. Humayo ka, kaluluwa ko, nang may lakas!',
    ar: 'القضاة 5، الآية 21. دوسي يا نفسي بعز!',
  },
  'Psalm 91:4': {
    es: 'Salmo 91, versículo 4. Su fidelidad será tu escudo y baluarte.',
    pt: 'Salmo 91, versículo 4. A sua fidelidade será o teu escudo e broquel.',
    fr: 'Psaume 91, verset 4. Sa fidélité est un bouclier et une cuirasse.',
    de: 'Psalm 91, Vers 4. Seine Wahrheit ist Schirm und Schild.',
    ko: '시편 91편 4절. 그의 진실함은 방패와 손방패가 되시나니.',
    ja: '詩篇91篇4節。主のまことは大盾であり、とりでである。',
    zh: '诗篇91篇4节。他的诚实是大小的盾牌。',
    hi: 'भजन संहिता 91, पद 4। उसकी सच्चाई तेरे लिये ढाल और झिलम ठहरेगी।',
    tl: 'Awit 91, talata 4. Ang Kanyang katapatan ang iyong kalasag at tanggulan.',
    ar: 'مزمور 91، الآية 4. ترس ومجن حقه.',
  },
  'Ephesians 6:16': {
    es: 'Efesios 6, versículo 16. Tomad el escudo de la fe para apagar los dardos de fuego.',
    pt: 'Efésios 6, versículo 16. Tomai o escudo da fé para apagar todos os dardos inflamados.',
    fr: 'Éphésiens 6, verset 16. Prenez le bouclier de la foi pour éteindre tous les traits enflammés.',
    de: 'Epheser 6, Vers 16. Ergreift den Schild des Glaubens gegen alle feurigen Pfeile.',
    ko: '에베소서 6장 16절. 믿음의 방패를 가지고 악한 자의 모든 불화살을 소멸하라.',
    ja: 'エペソ6章16節。信仰の大盾を取り、火矢をことごとく消しなさい。',
    zh: '以弗所书6章16节。拿着信德当作藤牌，灭尽恶者一切的火箭。',
    hi: 'इफिसियों 6, पद 16। विश्वास की ढाल लेकर सारे जलते हुए तीरों को बुझा दो।',
    tl: 'Efeso 6, talata 16. Hawakan ang kalasag ng pananampalataya laban sa nag-aapoy na palaso.',
    ar: 'أفسس 6، الآية 16. احملوا ترس الإيمان لتطفئوا جميع سهام الشرير الملتهبة.',
  },
  'Ephesians 6:17': {
    es: 'Espada del Espíritu. Efesios 6, versículo 17. ¡La palabra de Dios atraviesa las sombras!',
    pt: 'Espada do Espírito. Efésios 6, versículo 17. A palavra de Deus perfura as trevas!',
    fr: 'Épée de l’Esprit. Éphésiens 6, verset 17. La parole de Dieu transperce les ténèbres !',
    de: 'Schwert des Geistes. Epheser 6, Vers 17. Das Wort Gottes durchdringt die Dunkelheit!',
    ko: '성령의 검! 에베소서 6장 17절. 하나님의 말씀으로 어둠을 가르라!',
    ja: '御霊の剣！エペソ6章17節。神の言葉が闇を貫く！',
    zh: '圣灵的宝剑！以弗所书6章17节。神的话语刺破黑暗！',
    hi: 'आत्मा की तलवार! इफिसियों 6, पद 17। परमेश्वर का वचन अंधकार को चीर देता है!',
    tl: 'Espada ng Espiritu! Efeso 6, talata 17. Tumagos ang salita ng Diyos sa dilim!',
    ar: 'سيف الروح! أفسس 6، الآية 17. كلمة الله تخترق الظلام!',
  },
  'Joshua 6:20': {
    es: 'Trompeta de Jericó. Josué 6, versículo 20. ¡Derriba los muros del enemigo!',
    pt: 'Trombeta de Jericó. Josué 6, versículo 20. Derrube as muralhas do inimigo!',
    fr: 'Trompette de Jéricho. Josué 6, verset 20. Fais tomber les murailles de l’ennemi !',
    de: 'Posaune von Jericho. Josua 6, Vers 20. Brich die Mauern des Feindes!',
    ko: '여리고의 나팔! 여호수아 6장 20절. 적의 성벽을 무너뜨려라!',
    ja: 'エリコの角笛！ヨシュア記6章20節。敵の城壁を打ち崩せ！',
    zh: '耶利哥的号角！约书亚记6章20节。击碎敌人的城墙！',
    hi: 'यरीहो का नरसिंगा! यहोशू 6, पद 20। शत्रु की दीवारों को गिरा दो!',
    tl: 'Trumpeta ng Jerico! Josue 6, talata 20. Gibain ang mga pader ng kaaway!',
    ar: 'بوق أريحا! يشوع 6، الآية 20. اهدم أسوار العدو!',
  },
  '1 Samuel 17:49': {
    es: 'Honda de David. Primera de Samuel 17, versículo 49. ¡Un golpe certero de fe!',
    pt: 'Funda de Davi. Primeiro Samuel 17, versículo 49. Um golpe certeiro de fé!',
    fr: 'Fronde de David. Premier livre de Samuel 17, verset 49. Un coup décisif de foi !',
    de: 'Schleuder Davids. Erster Samuel 17, Vers 49. Ein gezielter Schlag des Glaubens!',
    ko: '다윗의 물매! 사무엘상 17장 49절. 믿음의 일격!',
    ja: 'ダビデの石投げ！サムエル記上17章49節。信仰の必中の一撃！',
    zh: '大卫的机弦！撒母耳记上17章49节。信心的精准一击！',
    hi: 'दाऊद का गोफन! पहला शमूएल 17, पद 49। विश्वास का सटीक प्रहार!',
    tl: 'Tirador ni David! Unang Samuel 17, talata 49. Tumpak na hampas ng pananampalataya!',
    ar: 'مقلاع داود! صموئيل الأول 17، الآية 49. ضربة إيمان دقيقة!',
  },
  'Exodus 14:21': {
    es: 'Vara del Mar Rojo. Éxodo 14, versículo 21. ¡Las aguas se abren y la victoria avanza!',
    pt: 'Cajado do Mar Vermelho. Êxodo 14, versículo 21. As águas se abrem diante da fé!',
    fr: 'Bâton de la Mer Rouge. Exode 14, verset 21. Les eaux se partagent devant la foi !',
    de: 'Stab des Roten Meeres. Zweiter Mose 14, Vers 21. Die Fluten teilen sich vor dem Glauben!',
    ko: '홍해의 지팡이! 출애굽기 14장 21절. 믿음 앞에 바다가 갈라진다!',
    ja: '紅海の杖！出エジプト記14章21節。信仰の前に海が分かれる！',
    zh: '红海之杖！出埃及记14章21节。信心面前海水必分开！',
    hi: 'लाल समुद्र की लाठी! निर्गमन 14, पद 21। विश्वास के आगे समुद्र दो भाग हो जाता है!',
    tl: 'Tungkod ng Dagat na Pula! Exodo 14, talata 21. Nahati ang dagat sa pananampalataya!',
    ar: 'عصا البحر الأحمر! الخروج 14، الآية 21. تنشق المياه أمام الإيمان!',
  },
  '2 Kings 2:11': {
    es: 'Carro de Fuego. Segunda de Reyes 2, versículo 11. ¡Llamas celestiales consumen la oscuridad!',
    pt: 'Carruagem de Fogo. Segundo Reis 2, versículo 11. Chamas celestiais consomem as trevas!',
    fr: 'Char de Feu. Deuxième livre des Rois 2, verset 11. Les flammes célestes consument l’ombre !',
    de: 'Feuerwagen. Zweiter Könige 2, Vers 11. Himmlisches Feuer verzehrt die Finsternis!',
    ko: '불병거! 열왕기하 2장 11절. 하늘의 불꽃이 어둠을 삼킨다!',
    ja: '火の戦車！列王記下2章11節。天の炎が闇を焼き尽くす！',
    zh: '火车火马！列王纪下2章11节。天火吞灭一切黑暗！',
    hi: 'अग्नि का रथ! दूसरा राजा 2, पद 11। स्वर्गीय अग्नि अंधकार को भस्म कर देती है!',
    tl: 'Karwahe ng Apoy! Ikalawang Hari 2, talata 11. Nilalamon ng apoy ng langit ang dilim!',
    ar: 'مركبة النار! الملوك الثاني 2، الآية 11. نيران السماء تلتهم الظلام!',
  },
  'Mark 3:17': {
    es: 'Marcos 3, versículo 17. ¡Hijos del Trueno, desatad el relámpago celestial!',
    pt: 'Marcos 3, versículo 17. Filhos do Trovão, liberem o relâmpago celestial!',
    fr: 'Marc 3, verset 17. Fils du Tonnerre, déchaînez la foudre céleste !',
    de: 'Markus 3, Vers 17. Söhne des Donners, entfesselt himmlische Blitze!',
    ko: '마가복음 3장 17절. 우레의 아들들이여, 하늘의 번개를 내려라!',
    ja: 'マルコ3章17節。雷の子らよ、天の稲妻を放て！',
    zh: '马可福音3章17节。雷子降临，释放天雷！',
    hi: 'मरकुस 3, पद 17। गर्जन के पुत्रो, स्वर्गीय बिजली गिराओ!',
    tl: 'Marcos 3, talata 17. Mga Anak ng Kulog, pakawalan ang kidlat ng langit!',
    ar: 'مرقس 3، الآية 17. يا ابني الرعد، أطلقا برق السماء!',
  },
  'Acts 16:26': {
    es: 'Hechos 16, versículo 26. ¡Se estremecen los cimientos y se rompen todas las cadenas!',
    pt: 'Atos 16, versículo 26. Os alicerces tremem e todas as cadeias se quebram!',
    fr: 'Actes 16, verset 26. Les fondements tremblent et toutes les chaînes se brisent !',
    de: 'Apostelgeschichte 16, Vers 26. Die Grundfesten beben und alle Ketten zerbrechen!',
    ko: '사도행전 16장 26절. 옥터가 움직이고 모든 결박이 풀리노라!',
    ja: '使徒の働き16章26節。土台が揺れ動き、すべての鎖が解かれる！',
    zh: '使徒行传16章26节。地基震动，一切锁链都松开了！',
    hi: 'प्रेरितों 16, पद 26। नींव हिल उठी और सब की बेड़ियाँ खुल गईं!',
    tl: 'Mga Gawa 16, talata 26. Nayanig ang pundasyon at nakalag ang lahat ng tanikala!',
    ar: 'أعمال الرسل 16، الآية 26. تزعزعت الأساسات وانفكت جميع القيود!',
  },
  'Isaiah 60:1': {
    es: 'Isaías 60, versículo 1. ¡Levántate y resplandece, porque ha llegado tu luz!',
    pt: 'Isaías 60, versículo 1. Levanta-te e resplandece, porque chegou a tua luz!',
    fr: 'Ésaïe 60, verset 1. Lève-toi, sois éclairée, car ta lumière arrive !',
    de: 'Jesaja 60, Vers 1. Mache dich auf, werde licht, denn dein Licht kommt!',
    ko: '이사야 60장 1절. 일어나라 빛을 발하라 이는 네 빛이 이르렀음이니라!',
    ja: 'イザヤ書60章1節。起きよ、光を放て。あなたの光が来たからである！',
    zh: '以赛亚书60章1节。兴起发光，因为你的光已经来到！',
    hi: 'यशायाह 60, पद 1। उठ, प्रकाशमान हो, क्योंकि तेरा प्रकाश आ गया है!',
    tl: 'Isaias 60, talata 1. Bumangon ka at magliwanag, sapagkat dumating na ang iyong liwanag!',
    ar: 'إشعياء 60، الآية 1. قومي استنيري لأنه قد جاء نورك!',
  },
  'Victory achieved!': {
    es: '¡Victoria lograda! En la luz está la verdad. ¡Que Jesús reine!',
    pt: 'Vitória conquistada! Na luz está a verdade. Que Jesus reine!',
    fr: 'Victoire remportée ! Dans la lumière est la vérité. Que Jésus règne !',
    de: 'Sieg errungen! Im Licht liegt die Wahrheit. Möge Jesus regieren!',
    ko: '승리를 거두었습니다! 빛 가운데 진리가 있나니, 예수님께서 다스리시기를!',
    ja: '勝利を収めました！光の中に真理あり。主イエスが統べ治められますように！',
    zh: '大获全胜！光中见真理，愿主耶稣掌权！',
    hi: 'विजय प्राप्त हुई! प्रकाश में सत्य है। प्रभु यीशु राज्य करें!',
    tl: 'Nakamit ang tagumpay! Sa liwanag ang katotohanan. Maghari si Hesus!',
    ar: 'تحقق النصر! في النور الحقيقة. ليملك يسوع!',
  },
};

const VERSE_WORD_BY_LANG: Record<LanguageCode, { single: string; range: (a: string, b: string) => string }> = {
  en: { single: 'verse', range: (a, b) => `verses ${a} through ${b}` },
  es: { single: 'versículo', range: (a, b) => `versículos ${a} al ${b}` },
  pt: { single: 'versículo', range: (a, b) => `versículos ${a} a ${b}` },
  fr: { single: 'verset', range: (a, b) => `versets ${a} à ${b}` },
  de: { single: 'Vers', range: (a, b) => `Verse ${a} bis ${b}` },
  ko: { single: '절', range: (a, b) => `${a}절에서 ${b}절` },
  ja: { single: '節', range: (a, b) => `${a}節から${b}節` },
  zh: { single: '节', range: (a, b) => `${a}到${b}节` },
  hi: { single: 'पद', range: (a, b) => `पद ${a} से ${b}` },
  tl: { single: 'talata', range: (a, b) => `talata ${a} hanggang ${b}` },
  ar: { single: 'الآية', range: (a, b) => `الآيات ${a} إلى ${b}` },
};

/**
 * Formats scripture references and symbols into smooth, natural spoken phrasing
 * tailored to the active user language.
 */
export function formatNaturalScriptureSpeech(text: string, lang: LanguageCode = 'en'): string {
  const vw = VERSE_WORD_BY_LANG[lang] || VERSE_WORD_BY_LANG.en;

  let formatted = text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}⚡🔥👑🛡️💥⚔️✨📜🙏💎🎯🏆🃏🌿🪨🌋🦁🎺]/gu, ' ')
    .replace(/(\b\d+):(\d+)(?:-(\d+))?/g, (_, ch, v1, v2) => {
      if (lang === 'ko') return v2 ? `${ch}장 ${vw.range(v1, v2)}` : `${ch}장 ${v1}절`;
      if (lang === 'ja') return v2 ? `${ch}章${vw.range(v1, v2)}` : `${ch}章${v1}節`;
      if (lang === 'zh') return v2 ? `${ch}章${vw.range(v1, v2)}` : `${ch}章${v1}节`;
      return v2 ? `${ch}, ${vw.range(v1, v2)}` : `${ch}, ${vw.single} ${v1}`;
    });

  if (lang === 'en') {
    formatted = formatted
      .replace(/\b1\s+(John|Corinthians|Thessalonians|Timothy|Peter|Kings|Samuel|Chronicles)\b/gi, 'First $1')
      .replace(/\b2\s+(John|Corinthians|Thessalonians|Timothy|Peter|Kings|Samuel|Chronicles)\b/gi, 'Second $1');
  }

  return formatted
    .replace(/[—–|]+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchBuiltInTranslation(rawText: string, lang: LanguageCode): string | null {
  if (lang === 'en') return null;
  for (const [key, map] of Object.entries(CORE_SCRIPTURE_TRANSLATIONS)) {
    if (rawText.includes(key) && map[lang]) {
      return map[lang]!;
    }
  }
  return null;
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

interface NeuralFetchResult {
  blobUrl: string | null;
  spokenText: string;
}

class VoiceNarratorEngine {
  private enabled: boolean = true;
  private currentPersonaId: VoicePersonaId = 'samantha';
  private currentLang: LanguageCode = 'en';
  private pitchOffset: number = 0;
  private rateOffset: number = 0;
  private volume: number = 0.94;
  private audioCtx: AudioContext | null = null;
  private currentAudio: HTMLAudioElement | null = null;
  private activeSpeakId: number = 0;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private audioBlobCache: Map<string, NeuralFetchResult> = new Map();
  private inflightFetches: Map<string, Promise<NeuralFetchResult>> = new Map();
  private neuralAvailable: boolean = true;
  private neuralCooldownUntil: number = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initSpeech();
      try {
        const savedLang = localStorage.getItem('christfire_lang_v1') as LanguageCode | null;
        if (savedLang && savedLang in LANG_TO_BCP47) {
          this.currentLang = savedLang;
        }
      } catch {
        // ignore
      }
    }
  }

  private initSpeech() {
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        this.cachedVoices = window.speechSynthesis.getVoices();
      };
      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }

  public setLanguage(code: LanguageCode) {
    if (code in LANG_TO_BCP47 && this.currentLang !== code) {
      this.currentLang = code;
      // Stop any stale speech from previous language immediately
      this.stop();
    }
  }

  public getLanguage(): LanguageCode {
    return this.currentLang;
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  /**
   * Gentle, warm cathedral shimmer under the voice without competing with clarity.
   */
  private playResonance(type: 'holy' | 'thunder' | 'herald' | 'oracle' | 'dark') {
    try {
      const ctx = this.getAudioContext();
      if (!ctx || !this.enabled) return;

      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0008, now);
      masterGain.gain.exponentialRampToValueAtTime(0.032 * this.volume, now + 0.09);
      masterGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.95);
      masterGain.connect(ctx.destination);

      if (type === 'holy' || type === 'oracle') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, now);
        osc2.frequency.setValueAtTime(783.99, now);
        osc1.connect(masterGain);
        osc2.connect(masterGain);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.95);
        osc2.stop(now + 0.95);
      } else if (type === 'thunder' || type === 'dark') {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(68, now + 0.8);
        osc.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.85);
      } else {
        [261.63, 392.0].forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          osc.connect(masterGain);
          osc.start(now);
          osc.stop(now + 0.95);
        });
      }
    } catch {
      // Ignore WebAudio restrictions
    }
  }

  private async fetchNeuralAudio(
    cleanText: string,
    personaId: VoicePersonaId,
    lang: LanguageCode,
    alreadyLocalized: boolean
  ): Promise<NeuralFetchResult> {
    const key = `${lang}::${personaId}::${cleanText}`;
    const existing = this.audioBlobCache.get(key);
    if (existing) return existing;

    if (Date.now() < this.neuralCooldownUntil && alreadyLocalized) {
      return { blobUrl: null, spokenText: cleanText };
    }

    const inflight = this.inflightFetches.get(key);
    if (inflight) return inflight;

    const requestPromise = (async (): Promise<NeuralFetchResult> => {
      try {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 7500);
        const res = await fetch('/api/tts/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: cleanText,
            persona: personaId,
            lang,
            alreadyLocalized,
          }),
          signal: controller.signal,
        });
        window.clearTimeout(timeoutId);

        if (!res.ok) {
          if (res.status === 429 || res.status === 503) {
            this.neuralAvailable = false;
            this.neuralCooldownUntil = Date.now() + 15 * 60 * 1000;
          }
          return { blobUrl: null, spokenText: cleanText };
        }

        const data = await res.json();
        const resolvedText =
          typeof data?.spokenText === 'string' && data.spokenText.trim()
            ? data.spokenText.trim()
            : cleanText;

        if (data?.quotaExhausted || data?.fallback === 'browser_speech' || !data?.audioBase64) {
          if (data?.quotaExhausted) {
            this.neuralAvailable = false;
            this.neuralCooldownUntil = Date.now() + 15 * 60 * 1000;
          }
          const fallbackResult: NeuralFetchResult = { blobUrl: null, spokenText: resolvedText };
          // Cache translated spokenText so subsequent fallback calls are instant
          if (resolvedText !== cleanText) {
            this.audioBlobCache.set(key, fallbackResult);
          }
          return fallbackResult;
        }

        const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
        const result: NeuralFetchResult = { blobUrl, spokenText: resolvedText };
        this.audioBlobCache.set(key, result);
        this.neuralAvailable = true;
        return result;
      } catch {
        return { blobUrl: null, spokenText: cleanText };
      } finally {
        this.inflightFetches.delete(key);
      }
    })();

    this.inflightFetches.set(key, requestPromise);
    return requestPromise;
  }

  public prewarmVerses(_rawTexts: string[], _persona?: VoicePersonaId) {
    // On-demand synthesis + local caching preserves daily neural TTS quotas
  }

  /**
   * Ranks available system/cloud voices strictly for the user's selected language,
   * heavily preferring natural neural voices (Google, Microsoft Online Natural, Apple Siri/Enhanced)
   * and matching the persona's vocal timbre.
   */
  private pickBestBrowserVoice(persona: VoicePersona, lang: LanguageCode): SpeechSynthesisVoice | null {
    if ((!this.cachedVoices || this.cachedVoices.length === 0) && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.cachedVoices = window.speechSynthesis.getVoices();
    }
    if (!this.cachedVoices || this.cachedVoices.length === 0) return null;

    const targetBcp47 = LANG_TO_BCP47[lang].toLowerCase();
    const targetPrefix = lang === 'tl' ? ['fil', 'tl'] : [lang.toLowerCase()];

    // Filter to voices matching the selected language
    const langMatches = this.cachedVoices.filter((v) => {
      const vl = (v.lang || '').toLowerCase();
      return targetPrefix.some((p) => vl === p || vl.startsWith(`${p}-`) || vl.startsWith(`${p}_`));
    });

    if (langMatches.length === 0) {
      return null;
    }

    const scoreVoice = (v: SpeechSynthesisVoice): number => {
      let score = 0;
      const name = v.name.toLowerCase();
      const vl = (v.lang || '').toLowerCase().replace('_', '-');

      if (vl === targetBcp47) score += 25;
      else score += 12;

      // Strongly prefer Natural/Neural/Google/Siri/Enhanced voices
      if (/natural|neural|online/i.test(name)) score += 60;
      if (/google/i.test(name)) score += 45;
      if (/siri|enhanced|premium|wavenet|studio/i.test(name)) score += 42;
      if (/aria|jenny|ava|samantha|monica|paulina|luciana|amélie|thomas|anna|yuna|kyoko|tingting|xiaoxiao|lekha|swara|blessica|maged|hoda/i.test(name)) {
        score += 28;
      }

      // Penalize harsh legacy synthetic voices
      if (/espeak|compact|festival|mbrola|eloquence/i.test(name)) score -= 50;

      // Match persona gender preference
      const soundsFemale = /female|woman|aria|jenny|ava|samantha|victoria|karen|zira|sonia|monica|paulina|helena|luciana|francisca|amélie|denise|katja|hedda|yuna|sunhi|kyoko|nanami|tingting|xiaoxiao|lekha|swara|blessica|salma|hoda/i.test(name);
      const soundsMale = /male|man|guy|davis|andrew|daniel|alex|arthur|ryan|christopher|jorge|alvaro|antonio|henri|conrad|stefan|inJoon|keita|yunxi|madhur|angelo|maged|hamed/i.test(name);
      if (persona.genderPref === 'female' && soundsFemale) score += 18;
      if (persona.genderPref === 'male' && soundsMale) score += 18;

      if (!v.localService) score += 8; // Cloud neural voices generally sound smoother
      return score;
    };

    const sorted = [...langMatches].sort((a, b) => scoreVoice(b) - scoreVoice(a));
    return sorted[0] || null;
  }

  private speakBrowserFallback(
    cleanText: string,
    persona: VoicePersona,
    lang: LanguageCode,
    onEnd?: () => void
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const targetBcp47 = LANG_TO_BCP47[lang] || 'en-US';
    utterance.lang = targetBcp47;

    const bestVoice = this.pickBestBrowserVoice(persona, lang);
    if (bestVoice) {
      utterance.voice = bestVoice;
      utterance.lang = bestVoice.lang || targetBcp47;
    }

    // Tight natural human prosody envelope so fallback speech never sounds cartoonish or robotic
    utterance.pitch = Math.max(0.92, Math.min(1.08, persona.defaultPitch + this.pitchOffset * 0.2));
    utterance.rate = Math.max(0.86, Math.min(1.14, persona.defaultRate + this.rateOffset));
    utterance.volume = this.volume;

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  }

  /**
   * Narrate a scripture or line aloud in the user's selected language using Gemini Neural Studio TTS,
   * automatically translating & falling back to the best native regional voice if offline or quota-paused.
   */
  public speak(
    text: string,
    options?: {
      persona?: VoicePersonaId;
      lang?: LanguageCode;
      alreadyLocalized?: boolean;
      cancelCurrent?: boolean;
      onEnd?: () => void;
    }
  ) {
    if (!this.enabled || typeof window === 'undefined') {
      return;
    }

    const activeLang: LanguageCode = options?.lang || this.currentLang || 'en';
    const builtInLocalized = options?.alreadyLocalized
      ? null
      : matchBuiltInTranslation(text, activeLang);
    const sourceText = builtInLocalized || text;
    const isAlreadyLocalized = Boolean(options?.alreadyLocalized || builtInLocalized || activeLang === 'en');
    const cleanText = formatNaturalScriptureSpeech(sourceText, activeLang);
    if (!cleanText) return;

    const personaId = options?.persona || this.currentPersonaId;
    const persona = VOICE_PERSONAS[personaId] || VOICE_PERSONAS.samantha;

    if (options?.cancelCurrent !== false) {
      this.stop();
    }

    const mySpeakId = ++this.activeSpeakId;
    this.playResonance(persona.resonanceType);

    // If neural TTS is paused AND we already have localized text, play immediately via native voice
    if (!this.neuralAvailable && Date.now() < this.neuralCooldownUntil && isAlreadyLocalized) {
      this.speakBrowserFallback(cleanText, persona, activeLang, options?.onEnd);
      return;
    }

    this.fetchNeuralAudio(cleanText, personaId, activeLang, isAlreadyLocalized).then((result) => {
      if (mySpeakId !== this.activeSpeakId || !this.enabled) return;

      if (!result.blobUrl) {
        const finalFallbackText = formatNaturalScriptureSpeech(result.spokenText || cleanText, activeLang);
        this.speakBrowserFallback(finalFallbackText, persona, activeLang, options?.onEnd);
        return;
      }

      try {
        const audio = new Audio(result.blobUrl);
        audio.volume = this.volume;
        audio.playbackRate = Math.max(0.85, Math.min(1.2, 1.0 + this.rateOffset));
        this.currentAudio = audio;
        audio.onended = () => {
          if (this.currentAudio === audio) this.currentAudio = null;
          options?.onEnd?.();
        };
        audio.onerror = () => {
          if (this.currentAudio === audio) this.currentAudio = null;
          this.speakBrowserFallback(result.spokenText || cleanText, persona, activeLang, options?.onEnd);
        };
        audio.play().catch(() => {
          this.speakBrowserFallback(result.spokenText || cleanText, persona, activeLang, options?.onEnd);
        });
      } catch {
        this.speakBrowserFallback(result.spokenText || cleanText, persona, activeLang, options?.onEnd);
      }
    });
  }

  public previewPersona(personaId: VoicePersonaId, langOverride?: LanguageCode) {
    const persona = VOICE_PERSONAS[personaId];
    if (!persona) return;
    const lang = langOverride || this.currentLang || 'en';
    const localizedPhrase =
      LOCALIZED_PERSONA_SAMPLES[lang]?.[personaId] || persona.samplePhrase;
    this.speak(localizedPhrase, {
      persona: personaId,
      lang,
      alreadyLocalized: true,
      cancelCurrent: true,
    });
  }

  public stop() {
    this.activeSpeakId++;
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) this.stop();
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isNeuralStudioActive(): boolean {
    return this.neuralAvailable;
  }

  public setPersona(id: VoicePersonaId) {
    if (VOICE_PERSONAS[id]) {
      this.currentPersonaId = id;
    }
  }

  public getPersona(): VoicePersonaId {
    return this.currentPersonaId;
  }

  public setPitchOffset(val: number) {
    this.pitchOffset = Math.max(-0.4, Math.min(0.4, val));
  }

  public getPitchOffset(): number {
    return this.pitchOffset;
  }

  public setRateOffset(val: number) {
    this.rateOffset = Math.max(-0.25, Math.min(0.25, val));
  }

  public getRateOffset(): number {
    return this.rateOffset;
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
  }

  public getVolume(): number {
    return this.volume;
  }
}

export const voiceNarrator = new VoiceNarratorEngine();
