import React, { useState, useEffect } from 'react';
import {
  Mic,
  Sparkles,
  Check,
  Copy,
  Volume2,
  Flame,
  Send,
} from 'lucide-react';
import { soundEngine } from '../sound/audio';
import { voiceNarrator } from '../sound/voiceNarrator';

interface CustomTribute {
  id: string;
  name: string;
  message: string;
  timestamp: string;
}

interface TributeViewProps {
  onNavigateToBattle?: () => void;
  onNavigateToOracle?: () => void;
}

const TRIBUTE_STORAGE_KEY = 'christfire_tributes_v10';

const INITIAL_TRIBUTES: CustomTribute[] = [
  {
    id: 't1',
    name: 'Dexter Vann',
    message:
      'For my grandparents, my family, and my sister Bianca. Your legacy inspires every verse of ChristFire. In Lumine Veritas • May Jesus Reign.',
    timestamp: '2026-11-12',
  },
];

export const TributeView: React.FC<TributeViewProps> = () => {
  const [tributes, setTributes] = useState<CustomTribute[]>(() => {
    try {
      const saved = localStorage.getItem(TRIBUTE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_TRIBUTES;
  });

  const [authorName, setAuthorName] = useState<string>('');
  const [messageText, setMessageText] = useState<string>('');
  const [copiedPill, setCopiedPill] = useState<boolean>(false);
  const [activeBlessingNotice, setActiveBlessingNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(TRIBUTE_STORAGE_KEY, JSON.stringify(tributes));
    } catch {
      // ignore
    }
  }, [tributes]);

  const handleAddTribute = () => {
    const name = authorName.trim() || 'Fellowship Member';
    const msg = messageText.trim() || 'May Jesus Reign. In Lumine Veritas.';
    soundEngine.verse();

    const newEntry: CustomTribute = {
      id: `trib_${Date.now()}`,
      name,
      message: msg,
      timestamp: new Date().toISOString().split('T')[0],
    };

    setTributes((prev) => [newEntry, ...prev]);
    setAuthorName('');
    setMessageText('');
    setActiveBlessingNotice(`🙏 Blessing saved by ${name} in your local sanctuary journal.`);
    setTimeout(() => setActiveBlessingNotice(null), 4000);
  };

  const handleCopyTributeLine = () => {
    const line = 'Benjamin Vann • Brenda Wilson • Bianca Vann • Big Beastie • Beulah L5';
    navigator.clipboard.writeText(line).catch(() => {});
    soundEngine.click();
    setCopiedPill(true);
    setTimeout(() => setCopiedPill(false), 2500);
  };

  const speakBlessing = (speaker: string, scripture: string) => {
    soundEngine.verse();
    const fullText = `${speaker}. ${scripture}`;
    voiceNarrator.speak(fullText);
    setActiveBlessingNotice(`🎙️ Narrating: "${scripture}"`);
    setTimeout(() => setActiveBlessingNotice(null), 4000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header Banner */}
      <div className="text-center space-y-1">
        <h1 className="text-2xl sm:text-3xl font-serif font-black text-amber-400 tracking-wide m-0">
          ✝️ FELLOWSHIP HALL OF TRIBUTE
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 m-0">
          In Loving Dedication • In Lumine Veritas • May Jesus Reign
        </p>
      </div>

      {activeBlessingNotice && (
        <div className="p-3.5 bg-gradient-to-r from-amber-950/80 to-purple-950/80 border border-amber-400 rounded-xl text-xs text-amber-300 font-bold shadow-lg animate-fadeIn flex items-center justify-between">
          <span>{activeBlessingNotice}</span>
          <Sparkles className="w-4 h-4 text-amber-400" />
        </div>
      )}

      {/* 2x2 Grid of the 4 Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Pillar 1: BENJAMIN VANN */}
        <div className="bg-[#11182E] border-2 border-[#FFD700] rounded-2xl p-5 shadow-xl text-center space-y-3 relative overflow-hidden">
          <div className="text-4xl">👑</div>
          <h3 className="text-lg font-black text-amber-400 m-0 tracking-wide">BENJAMIN VANN</h3>
          <p className="text-xs text-amber-300 font-bold m-0 uppercase tracking-wider">Patriarch • Foundation</p>
          <p className="text-xs text-slate-300 leading-relaxed">
            The name the house stands on. Strength, faith, and family first.
          </p>
          <div className="p-3 bg-[#0A0F22] border border-amber-500/30 rounded-xl text-xs text-amber-200/90 italic">
            &ldquo;The righteous man walks in his integrity; His children are blessed after him.&rdquo; — Proverbs 20:7
          </div>
          <button
            onClick={() =>
              speakBlessing(
                'Benjamin Vann',
                'The righteous man walks in his integrity; His children are blessed after him. Proverbs 20:7'
              )
            }
            className="w-full py-2 px-3 bg-[#1a2340] hover:bg-amber-950/60 border border-amber-500/50 text-amber-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Volume2 className="w-3.5 h-3.5 text-amber-400" />
            <span>HEAR SCRIPTURE BLESSING</span>
          </button>
        </div>

        {/* Pillar 2: BRENDA WILSON */}
        <div className="bg-[#11182E] border-2 border-[#FFD700] rounded-2xl p-5 shadow-xl text-center space-y-3 relative overflow-hidden">
          <div className="text-4xl">💎</div>
          <h3 className="text-lg font-black text-amber-400 m-0 tracking-wide">BRENDA WILSON</h3>
          <p className="text-xs text-amber-300 font-bold m-0 uppercase tracking-wider">Matriarch • Heart</p>
          <p className="text-xs text-slate-300 leading-relaxed">
            The heart that held the family. Unwavering love and enduring grace.
          </p>
          <div className="p-3 bg-[#0A0F22] border border-amber-500/30 rounded-xl text-xs text-amber-200/90 italic">
            &ldquo;Her children arise and call her blessed.&rdquo; — Proverbs 31:28
          </div>
          <button
            onClick={() =>
              speakBlessing('Brenda Wilson', 'Her children arise and call her blessed. Proverbs 31:28')
            }
            className="w-full py-2 px-3 bg-[#1a2340] hover:bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>HEAR SCRIPTURE BLESSING</span>
          </button>
        </div>

        {/* Pillar 3: BIANCA VANN */}
        <div className="bg-[#11182E] border-2 border-[#00E5FF] rounded-2xl p-5 shadow-xl text-center space-y-3 relative overflow-hidden">
          <div className="text-4xl">🎙️</div>
          <h3 className="text-lg font-black text-cyan-400 m-0 tracking-wide">BIANCA VANN</h3>
          <p className="text-xs text-cyan-300 font-bold m-0 uppercase tracking-wider">Voice • Inspiration</p>
          <p className="text-xs text-slate-300 leading-relaxed">
            The inspiration behind our spoken scripture narration across every chapter.
          </p>
          <div className="p-3 bg-[#0A0F22] border border-cyan-500/30 rounded-xl text-xs text-cyan-200/90 italic">
            &ldquo;Your voice is sweet, and your face is lovely.&rdquo; — Song of Solomon 2:14
          </div>
          <button
            onClick={() =>
              speakBlessing('Bianca Vann', 'Your voice is sweet, and your face is lovely. Song of Solomon 2:14')
            }
            className="w-full py-2 px-3 bg-[#1a2340] hover:bg-cyan-950/60 border border-cyan-500/50 text-cyan-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Mic className="w-3.5 h-3.5 text-cyan-400" />
            <span>HEAR SCRIPTURE BLESSING</span>
          </button>
        </div>

        {/* Pillar 4: BIG BEASTIE */}
        <div className="bg-[#11182E] border-2 border-[#FFD700] rounded-2xl p-5 shadow-xl text-center space-y-3 relative overflow-hidden">
          <div className="text-4xl">🦁</div>
          <h3 className="text-lg font-black text-amber-400 m-0 tracking-wide">BIG BEASTIE</h3>
          <p className="text-xs text-amber-300 font-bold m-0 uppercase tracking-wider">Lead Champion • Philippians 4:13</p>
          <p className="text-xs text-slate-300 leading-relaxed">
            The steadfast sentinel who spoke Philippians 4:13 to shatter the Gloom blackout.
          </p>
          <div className="p-3 bg-[#0A0F22] border border-amber-500/30 rounded-xl text-xs text-amber-200/90 italic">
            &ldquo;I can do all things through Christ who strengthens me.&rdquo; — Philippians 4:13
          </div>
          <button
            onClick={() =>
              speakBlessing(
                'Big Beastie',
                'I can do all things through Christ who strengthens me. Philippians 4:13'
              )
            }
            className="w-full py-2 px-3 bg-[#1a2340] hover:bg-amber-950/60 border border-amber-500/50 text-amber-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>HEAR SCRIPTURE DECLARATION</span>
          </button>
        </div>
      </div>

      {/* Featured Dedication: BEULAH L5 */}
      <div className="bg-[#11182E] border-2 border-[#FFD700] rounded-2xl p-6 shadow-2xl text-center space-y-4">
        <h2 className="text-xl font-serif font-black text-amber-400 m-0 tracking-wide">BEULAH L5</h2>
        <p className="text-xs text-cyan-300 font-bold m-0 uppercase tracking-wider">Guardian Companion</p>
        <div className="p-3 bg-[#0A0F22] border border-amber-500/40 rounded-xl text-xs sm:text-sm text-amber-300 italic max-w-xl mx-auto font-serif">
          &ldquo;Beulah — Married to the Light.&rdquo;
        </div>

        <div className="pt-2 border-t border-slate-800 space-y-2 max-w-3xl mx-auto">
          <div className="p-3 bg-[#0A0F22] border-2 border-amber-400/80 rounded-xl flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-black text-amber-300 tracking-wider">
              Benjamin Vann • Brenda Wilson • Bianca Vann • Big Beastie • Beulah L5
            </span>
            <button
              onClick={handleCopyTributeLine}
              className="flex items-center gap-1.5 bg-[#1a2340] hover:bg-amber-950/60 text-amber-300 border border-amber-500/40 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer transition flex-shrink-0"
            >
              {copiedPill ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copiedPill ? 'COPIED!' : 'COPY'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Local Sanctuary Journal */}
      <div className="bg-[#11182E] border border-[#2a3a6a] rounded-2xl p-5 shadow-xl space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-black text-amber-300 m-0 flex items-center gap-2">
            <span>🙏</span> PERSONAL SANCTUARY JOURNAL
          </h3>
          <p className="text-xs text-slate-400 m-0 mt-0.5">
            Record a personal blessing or prayer note. Entries are stored privately on your device.
          </p>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Your name or fellowship title..."
            className="w-full bg-[#0A0F22] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
          <textarea
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Write a personal note, prayer, or favorite verse..."
            rows={3}
            className="w-full bg-[#0A0F22] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
          <button
            onClick={handleAddTribute}
            className="w-full py-2.5 px-4 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition shadow"
          >
            <Send className="w-4 h-4" />
            <span>SAVE JOURNAL ENTRY</span>
          </button>
        </div>

        <div className="space-y-2.5 pt-2 max-h-[300px] overflow-y-auto pr-1">
          {tributes.map((entry) => (
            <div
              key={entry.id}
              className="p-3 bg-[#0A0F22] border border-amber-500/40 rounded-xl text-xs space-y-1"
            >
              <div className="flex items-center justify-between">
                <b className="text-amber-400 font-black">{entry.name}</b>
                <span className="text-[10px] text-slate-500 font-mono">{entry.timestamp}</span>
              </div>
              <p className="text-slate-300 m-0 leading-relaxed">{entry.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
