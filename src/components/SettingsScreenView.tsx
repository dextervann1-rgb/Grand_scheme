import React, { useRef, useState } from 'react';
import { GameState } from '../types';
import { Download, Upload, Trash2, ShieldCheck, Volume2, Smartphone, FileText, CloudUpload, CloudDownload, Music, BookOpen } from 'lucide-react';
import { soundEngine } from '../sound/audio';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageMenu } from './LanguageMenu';
import { PWAInstallButton } from './PWAInstallButton';
import { syncCloudSaveUpload, syncCloudSaveDownload, deleteCloudPlayerData } from '../christfire';

interface SettingsScreenViewProps {
  state: GameState;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleHaptics: () => void;
  onOpenQuickGuide: () => void;
  onImportState: (newState: GameState) => void;
  onDeleteAllData: () => void;
  onOpenPrivacyModal: () => void;
}

export const SettingsScreenView: React.FC<SettingsScreenViewProps> = ({
  state,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  onToggleHaptics,
  onOpenQuickGuide,
  onImportState,
  onDeleteAllData,
  onOpenPrivacyModal,
}) => {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [cloudBusy, setCloudBusy] = useState<boolean>(false);
  const [deleteInput, setDeleteInput] = useState<string>('');
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);

  const playerId = state.playerId || 'CF-OMEGA';

  const handleExportSave = () => {
    soundEngine.click();
    const payload = {
      ...state,
      version: '10.6',
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `christfire_save_${playerId}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setSaveMsg(`✅ Save exported (christfire_save_${playerId}.json)! Keep this file safe.`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid JSON structure');
        }
        onImportState({
          ...state,
          ...parsed,
          screen: 'settings',
        });
        soundEngine.victory();
        setSaveMsg('✅ Save imported and restored cleanly!');
      } catch {
        soundEngine.hurt();
        setSaveMsg('❌ Invalid save file. Please choose a valid ChristFire JSON export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCloudUpload = async () => {
    setCloudBusy(true);
    soundEngine.click();
    const res = await syncCloudSaveUpload(playerId, state);
    setCloudBusy(false);
    if (res.ok) {
      soundEngine.victory();
      setSaveMsg(`☁️ Cloud Save synced (${new Date(res.savedAt || Date.now()).toLocaleTimeString()}) for ${playerId}.`);
    } else {
      soundEngine.hurt();
      setSaveMsg(`⚠️ ${res.error || 'Cloud sync failed.'}`);
    }
  };

  const handleCloudRestore = async () => {
    setCloudBusy(true);
    soundEngine.click();
    const res = await syncCloudSaveDownload(playerId);
    setCloudBusy(false);
    if (res.ok && res.snapshot) {
      onImportState({
        ...state,
        ...res.snapshot,
        screen: 'settings',
      });
      soundEngine.victory();
      setSaveMsg(`☁️ Cloud Save restored cleanly for ${playerId}!`);
    } else {
      soundEngine.hurt();
      setSaveMsg(`⚠️ ${res.error || 'No cloud save found for this Player ID yet.'}`);
    }
  };

  const handleDelete = async () => {
    if (deleteInput.trim() !== 'DELETE') {
      soundEngine.hurt();
      setDeleteMsg('⚠️ Type DELETE in all caps above to confirm.');
      return;
    }
    soundEngine.shatter();
    await deleteCloudPlayerData(playerId);
    onDeleteAllData();
    setDeleteInput('');
    setDeleteMsg('✅ All local & cloud save records erased cleanly. Email privacy@christfire.game for inquiries.');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-6">
      {/* 11-Language Global Translation Selector */}
      <div className="bg-[#11182E] border border-cyan-500/40 rounded-2xl p-5 shadow-xl">
        <LanguageMenu variant="panel" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* Card 1: Audio, Haptics, Save Backup & Dex Mode */}
      <div className="bg-[#11182E] border border-[#2a3a6a] rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-lg font-black text-cyan-300 m-0">⚙️ {t('settingsTitle')}</h3>
          <span className="text-[11px] font-mono bg-[#0A0F22] border border-cyan-500/40 px-2.5 py-0.5 rounded-full text-cyan-300">
            Player ID: <b>{playerId}</b>
          </span>
        </div>

        {/* Toggles Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            onClick={onToggleSound}
            className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
              state.sound
                ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-300'
                : 'bg-[#0A0F22] border-slate-700 text-slate-400'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-black">
              <Volume2 size={14} />
              <span>{t('soundLabel')}</span>
            </div>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${state.sound ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
              {state.sound ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            onClick={onToggleMusic}
            className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
              musicEnabled && state.sound
                ? 'bg-cyan-950/40 border-cyan-500/60 text-cyan-300'
                : 'bg-[#0A0F22] border-slate-700 text-slate-400'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-black">
              <Music size={14} />
              <span>Music</span>
            </div>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${musicEnabled && state.sound ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
              {musicEnabled && state.sound ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            onClick={onToggleHaptics}
            className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
              state.haptics !== false
                ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-300'
                : 'bg-[#0A0F22] border-slate-700 text-slate-400'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-black">
              <Smartphone size={14} />
              <span>{t('hapticsLabel')}</span>
            </div>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${state.haptics !== false ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
              {state.haptics !== false ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {/* Install App & Quick Combat Guide Row */}
        <div className="flex flex-wrap items-center gap-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onOpenQuickGuide}
            className="px-3 py-2 rounded-xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/50 text-amber-200 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
          >
            <BookOpen size={14} />
            <span>Combat Quick Guide</span>
          </button>
        </div>

        {/* Save Info */}
        <div className="bg-[#0A0F22] border border-cyan-500/30 rounded-xl p-3 text-xs text-slate-300 leading-relaxed">
          <p className="m-0">
            <b className="text-cyan-300">Auto-Save Active:</b> Your cards, fragments, and campaign progress are automatically saved on this device. Export a JSON backup anytime to transfer your progress.
          </p>
          {state.savedAt && (
            <p className="text-[10px] text-slate-400 font-mono mt-1 mb-0">
              Last saved: {new Date(state.savedAt).toLocaleString()}
            </p>
          )}
        </div>

        {/* Export / Import Buttons */}
        <div className="space-y-2">
          <button
            onClick={handleExportSave}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow cursor-pointer transition"
          >
            <Download size={14} />
            <span>💾 {t('exportSave')}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 px-4 bg-[#1a2340] hover:bg-[#232f54] border border-slate-600 text-white font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Upload size={14} />
            <span>📂 {t('importSave')}</span>
          </button>

          {/* Server Cloud Save Sync (Omega Protocol PART 3) */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              disabled={cloudBusy}
              onClick={handleCloudUpload}
              className="py-2.5 px-3 bg-[#0f1f3d] hover:bg-[#172d58] border border-cyan-400/50 text-cyan-200 font-black rounded-xl text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50"
            >
              <CloudUpload size={14} />
              <span>Cloud Upload</span>
            </button>
            <button
              type="button"
              disabled={cloudBusy}
              onClick={handleCloudRestore}
              className="py-2.5 px-3 bg-[#1a1638] hover:bg-[#251f4f] border border-purple-400/50 text-purple-200 font-black rounded-xl text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50"
            >
              <CloudDownload size={14} />
              <span>Cloud Restore</span>
            </button>
          </div>

          {saveMsg && (
            <p className="text-xs font-bold text-emerald-300 bg-[#0A0F22] border border-emerald-500/40 rounded-lg p-2.5 m-0">
              {saveMsg}
            </p>
          )}
        </div>

      </div>

      {/* Card 2: Privacy & Data Deletion */}
      <div className="bg-[#11182E] border border-[#2a3a6a] rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-black text-white m-0">🔒 {t('privacyTitle')}</h3>
          </div>

          <div className="bg-[#0A0F22] border border-slate-800 rounded-xl p-3 text-xs text-slate-300 space-y-1.5 leading-relaxed">
            <p className="m-0">
              Privacy Contact: <b className="text-cyan-300">privacy@christfire.game</b>
            </p>
            <p className="m-0">
              Age Rating: <b className="text-amber-300">Age 13+ Teen</b> • No public chat, no stranger messaging, family-safe ad filtering enabled.
            </p>
            <p className="m-0 text-slate-400 text-[11px]">
              Type <b className="text-white">DELETE</b> below to erase all local game progress, cards, and streak data immediately.
            </p>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              placeholder="Type DELETE"
              className="w-full bg-[#0A0F22] border border-slate-600 focus:border-red-500 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none"
            />
            <button
              onClick={handleDelete}
              className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow cursor-pointer transition"
            >
              <Trash2 size={14} />
              <span>🗑️ DELETE ALL MY DATA</span>
            </button>
            {deleteMsg && (
              <p className="text-xs font-bold text-red-300 bg-red-950/40 border border-red-500/40 rounded-lg p-2.5 m-0">
                {deleteMsg}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={onOpenPrivacyModal}
          className="w-full py-2.5 px-4 bg-[#1a2340] hover:bg-[#232f54] border border-slate-600 text-cyan-300 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition"
        >
          <FileText size={14} />
          <span>📄 {t('viewPrivacy')}</span>
        </button>
      </div>
      </div>
    </div>
  );
};
