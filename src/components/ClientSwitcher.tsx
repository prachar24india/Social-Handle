import React, { useState } from 'react';
import { ClientProfile, SocialPlatformConfig } from '../types';
import { Plus, Check, Settings, ShieldCheck, HelpCircle, RefreshCw, Trash2, Phone, User, Landmark, ShieldAlert, KeyRound, Lock, AlertCircle, Chrome, Facebook, Instagram, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ClientSwitcherProps {
  clients: ClientProfile[];
  activeClientId: string;
  onSelectClient: (clientId: string) => void;
  onAddClient: (newClient: ClientProfile) => void;
  onRemoveClient: (clientId: string) => void;
  onUpdateClientPlatforms: (clientId: string, platforms: SocialPlatformConfig[]) => void;
}

export default function ClientSwitcher({
  clients,
  activeClientId,
  onSelectClient,
  onAddClient,
  onRemoveClient,
  onUpdateClientPlatforms,
}: ClientSwitcherProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Platform Login/Connection flow state
  const [activePlatformToConnect, setActivePlatformToConnect] = useState<SocialPlatformConfig | null>(null);
  const [connectStep, setConnectStep] = useState<'options' | 'credentials' | 'success'>('options');
  const [platformLoginId, setPlatformLoginId] = useState('');
  const [platformPassword, setPlatformPassword] = useState('');
  const [connectLoading, setConnectLoading] = useState(false);
  const [connectError, setConnectError] = useState('');

  // New Client Form State
  const [newBrandName, setNewBrandName] = useState('');
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newIndustry, setNewIndustry] = useState('Marketing');
  const [newLogo, setNewLogo] = useState('💼');
  const [selectedColor, setSelectedColor] = useState('indigo');

  // List of theme options
  const THEME_OPTIONS = [
    { value: 'indigo', bg: 'bg-indigo-600', text: 'text-indigo-600' },
    { value: 'emerald', bg: 'bg-emerald-600', text: 'text-emerald-600' },
    { value: 'red', bg: 'bg-red-600', text: 'text-red-600' },
    { value: 'blue', bg: 'bg-blue-600', text: 'text-blue-600' },
    { value: 'amber', bg: 'bg-amber-500', text: 'text-amber-500' },
    { value: 'fuchsia', bg: 'bg-fuchsia-600', text: 'text-fuchsia-600' },
  ];

  const EMOJI_OPTIONS = ['🍕', '⚡', '🌐', '💼', '☕', '👟', '💍', '🚗', '🏫', '🌱', '📈', '🎬'];

  const activeClient = clients.find((c) => c.id === activeClientId) || clients[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;

    const newId = `client-${Date.now()}`;
    const newClient: ClientProfile = {
      id: newId,
      name: newBrandName,
      contactName: newContactName || 'Staff Representative',
      contactPhone: newContactPhone || '+91 99999 88888',
      logo: newLogo,
      industry: newIndustry,
      colorTheme: selectedColor,
      leadsCount: Math.floor(Math.random() * 32), // random starting leads
      status: 'active',
      platforms: [
        { id: 'instagram', name: 'Instagram', handle: `@${newBrandName.toLowerCase().replace(/\s+/g, '')}`, isConnected: true, followers: 1200 },
        { id: 'youtube', name: 'YouTube Shorts', handle: `${newBrandName} Channel`, isConnected: true, followers: 800 },
        { id: 'facebook', name: 'Facebook', handle: `${newBrandName} Page`, isConnected: true, followers: 2300 },
        { id: 'twitter', name: 'X / Twitter', handle: `@${newBrandName.toLowerCase().replace(/\s+/g, '')}_x`, isConnected: true, followers: 500 },
        { id: 'linkedin', name: 'LinkedIn', handle: `${newBrandName} Corporate`, isConnected: false, followers: 140 },
        { id: 'website', name: 'Brand Website', handle: `${newBrandName.toLowerCase().replace(/\s+/g, '')}.com`, isConnected: true, followers: 15000 },
        { id: 'app', name: 'Mobile App Feed', handle: `${newBrandName} iOS/Android`, isConnected: false, followers: 0 }
      ],
    };

    onAddClient(newClient);
    setIsAdding(false);
    // Reset Form
    setNewBrandName('');
    setNewContactName('');
    setNewContactPhone('');
    setNewIndustry('Marketing');
    setNewLogo('💼');
    setSelectedColor('indigo');
  };

  const handleTogglePlatform = (platformId: string) => {
    const targetPlatObj = activeClient.platforms.find(p => p.id === platformId);
    if (targetPlatObj && !targetPlatObj.isConnected) {
      // Show login pop-up gate for this platform
      setActivePlatformToConnect(targetPlatObj);
      setConnectStep('options');
      setPlatformLoginId('');
      setPlatformPassword('');
      setConnectError('');
      setConnectLoading(false);
    } else {
      // Disconnect immediately
      const updatedPlatforms = activeClient.platforms.map((plat) => {
        if (plat.id === platformId) {
          return {
            ...plat,
            isConnected: false,
          };
        }
        return plat;
      });
      onUpdateClientPlatforms(activeClient.id, updatedPlatforms);
    }
  };

  const handleCredentialsConnectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!platformLoginId.trim() || !platformPassword) {
      setConnectError('Please fill in both credential fields to verify.');
      return;
    }
    setConnectError('');
    setConnectLoading(true);
    
    setTimeout(() => {
      setConnectLoading(false);
      setConnectStep('success');
      setTimeout(() => {
        const updatedPlatforms = activeClient.platforms.map((plat) => {
          if (plat.id === activePlatformToConnect?.id) {
            return {
              ...plat,
              isConnected: true,
            };
          }
          return plat;
        });
        onUpdateClientPlatforms(activeClient.id, updatedPlatforms);
        setActivePlatformToConnect(null);
      }, 750);
    }, 1100);
  };

  const handleOAuthConnectTrigger = (platform: 'google' | 'facebook' | 'instagram') => {
    setConnectError('');
    setConnectLoading(true);
    
    setTimeout(() => {
      setConnectLoading(false);
      setConnectStep('success');
      setTimeout(() => {
        const updatedPlatforms = activeClient.platforms.map((plat) => {
          if (plat.id === activePlatformToConnect?.id) {
            return {
              ...plat,
              isConnected: true,
            };
          }
          return plat;
        });
        onUpdateClientPlatforms(activeClient.id, updatedPlatforms);
        setActivePlatformToConnect(null);
      }, 750);
    }, 950);
  };

  return (
    <div id="client-switcher-panel" className="bg-slate-900 border-b border-slate-800 p-4 md:px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Active Selector Block */}
        <div className="flex items-center gap-3">
          <div className="relative group">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-xl transition-all duration-300 border border-slate-700/50 bg-slate-800`}>
              {activeClient.logo}
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border border-slate-900 text-[9px] text-white flex items-center justify-center font-bold">
                ✓
              </span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">Active Brand Profile</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-indigo-950/80 border border-indigo-900/40 text-indigo-305 text-indigo-300 font-medium">
                {activeClient.industry}
              </span>
            </div>
            <h2 className="text-lg font-black text-slate-100 flex items-center gap-2">
              {activeClient.name}
            </h2>
          </div>
        </div>

        {/* Action Buttons & Switcher List */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Swapper pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {clients.map((client) => {
              const isActive = client.id === activeClientId;
              return (
                <button
                  key={client.id}
                  id={`btn-select-client-${client.id}`}
                  onClick={() => onSelectClient(client.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 shrink-0 ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/50 shadow-sm'
                      : 'bg-slate-800/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  <span>{client.logo}</span>
                  <span className="truncate max-w-[80px]">{client.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Create Client trigger */}
          <button
            id="btn-add-client-trigger"
            onClick={() => setIsAdding(!isAdding)}
            className="p-2 px-3 bg-slate-805 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer transition select-none"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Add Client CRM</span>
          </button>

          {/* Connected Handles Switcher Button */}
          <button
            id="btn-settings-trigger"
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 px-3 border rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition cursor-pointer select-none ${
              showSettings
                ? 'bg-indigo-600/25 text-indigo-400 border-indigo-550 border-indigo-500'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
          >
            <Settings className={`w-4 h-4 ${showSettings ? 'animate-spin' : ''}`} />
            <span>Manage Handles</span>
          </button>

          {/* Delete active Client */}
          {clients.length > 1 && (
            <button
              onClick={() => {
                if (window.confirm(`⚠️ Are you sure you want to delete client "${activeClient.name}" from your active CRM accounts panel?`)) {
                  onRemoveClient(activeClient.id);
                }
              }}
              className="p-2 bg-red-650/10 hover:bg-red-600 hover:text-white border border-red-500/20 text-red-400 rounded-xl transition"
              title="Delete Active Client Account"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-4xl mx-auto mt-4 p-5 bg-slate-950 rounded-2xl border border-indigo-900/30 shadow-2xl relative z-10 space-y-4"
          >
            <div className="border-b border-slate-850 pb-2">
              <h3 className="text-xs uppercase font-extrabold tracking-widest text-indigo-300 flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-indigo-400" />
                Add Client CRM Profile — (Parchar24 Node Registry)
              </h3>
              <p className="text-[10px] text-slate-400 mt-1">Submit new corporate accounts. Simulated schema registers channels, phone metrics, and database buckets automatically.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Brand name */}
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Company / Brand Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Clothing Brand"
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Contact Name */}
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Contact Person Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Contact Phone */}
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Phone Number (CRM)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +91 94250 XXXXX"
                    value={newContactPhone}
                    onChange={(e) => setNewContactPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Industry */}
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Industry Sectors</label>
                  <input
                    type="text"
                    placeholder="e.g. Real Estate, Hotel"
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {/* Emoji Select */}
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1.5">Corporate Brand Icon Representative</label>
                  <div className="flex flex-wrap gap-2">
                    {EMOJI_OPTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setNewLogo(emoji)}
                        className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition border ${
                          newLogo === emoji
                            ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-md'
                            : 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-350 hover:text-white'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color selects */}
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1.5">Dashboard Theme Color</label>
                  <div className="flex items-center gap-3 py-2">
                    {THEME_OPTIONS.map((theme) => (
                      <button
                        key={theme.value}
                        type="button"
                        onClick={() => setSelectedColor(theme.value)}
                        className={`w-7 h-7 rounded-full ${theme.bg} ring-offset-2 ring-offset-slate-950 transition ${
                          selectedColor === theme.value ? 'ring-2 ring-white scale-110' : 'opacity-65 hover:opacity-100 hover:scale-105'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Save CRM Account Info
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-4xl mx-auto mt-4 p-5 bg-slate-950 rounded-2xl border border-slate-800 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between mb-2 border-b border-slate-850 pb-2">
              <div>
                <h3 className="text-xs uppercase font-extrabold tracking-widest text-indigo-300 flex items-center gap-1.5 leading-none">
                  <ShieldCheck className="w-4.5 h-4.5 text-indigo-400" />
                  Active Marketing Channels Configuration
                </h3>
                <p className="text-[10px] text-slate-400 mt-1.5">
                  Connected platforms for brand profile <span className="font-semibold text-slate-200">{activeClient.name}</span>. Disconnecting excludes them from broadcaster.
                </p>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="text-xs text-slate-400 hover:text-white transition px-2.5 py-1 underline font-semibold cursor-pointer"
              >
                Close Settings
              </button>
            </div>

            {/* Channels listing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {activeClient.platforms.map((plat) => {
                return (
                  <div
                    key={plat.id}
                    className={`p-3 rounded-xl border flex flex-col justify-between transition gap-2 ${
                      plat.isConnected
                        ? 'bg-slate-900/80 border-indigo-500/40 shadow-md'
                        : 'bg-slate-900/10 border-slate-850 opacity-40 hover:opacity-80'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-[10px] text-white bg-slate-800`}
                      >
                        {plat.name[0]}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-200 leading-tight">{plat.name}</p>
                        <p className="text-[9px] text-slate-500 font-mono truncate max-w-[100px]">{plat.handle}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTogglePlatform(plat.id)}
                      className={`w-full py-1.5 rounded-lg text-[9px] font-bold transition flex items-center justify-center gap-0.5 ${
                        plat.isConnected
                          ? 'bg-emerald-600/15 text-emerald-400 hover:bg-emerald-600/25'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
                      }`}
                    >
                      {plat.isConnected ? (
                        <>
                          <Check className="w-3 h-3" />
                          Broadcasting
                        </>
                      ) : (
                        '+ Connect Handle'
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PLATFORM LOGIN / CONNECTION ATTACHMENT MODAL */}
      <AnimatePresence>
        {activePlatformToConnect && (
          <div id="platform-auth-gate" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-805 rounded-3xl shadow-2xl p-6 w-full max-w-md space-y-5 text-left relative overflow-hidden"
            >
              {/* Top border decor */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-400 via-pink-500 to-indigo-500" />
              
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] bg-slate-950 font-mono text-indigo-300 font-bold px-2 py-0.5 rounded border border-slate-850 uppercase">
                    Platform Credential Checkway
                  </span>
                  <h3 className="text-base font-black text-slate-100 mt-2 flex items-center gap-2 capitalize">
                    🤝 Connect to {activePlatformToConnect.name === 'twitter' ? 'X / Twitter' : activePlatformToConnect.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePlatformToConnect(null)}
                  className="text-slate-400 hover:text-white font-bold p-1 transition cursor-pointer text-sm"
                >
                  ✕
                </button>
              </div>

              {connectStep === 'success' ? (
                <div className="py-6 text-center space-y-3 animate-fade-in">
                  <div className="w-12 h-12 bg-emerald-500/15 border border-emerald-500/40 rounded-full flex items-center justify-center text-emerald-400 mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-black text-emerald-400">Handle Linked Successfully!</p>
                  <p className="text-[10px] text-slate-400 font-mono">Status: broadcasting channel synced</p>
                </div>
              ) : connectStep === 'credentials' ? (
                <form onSubmit={handleCredentialsConnectSubmit} className="space-y-4">
                  {connectError && (
                    <div className="p-2.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center gap-1.5 leading-snug">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{connectError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5 font-mono">
                      Username / Email / Mobile No
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder={`Enter your ${activePlatformToConnect.name} handle address...`}
                        value={platformLoginId}
                        onChange={(e) => setPlatformLoginId(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-205 text-slate-200 text-xs focus:outline-none focus:border-indigo-550"
                      />
                      <User className="absolute left-3 top-3.5 w-3.5 h-3.5 text-slate-500" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5 font-mono">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={platformPassword}
                        onChange={(e) => setPlatformPassword(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-205 text-slate-200 text-xs focus:outline-none focus:border-indigo-550"
                      />
                      <KeyRound className="absolute left-3 top-3.5 w-3.5 h-3.5 text-slate-500" />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setConnectStep('options')}
                      className="px-3.5 py-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={connectLoading}
                      className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition flex items-center gap-1 cursor-pointer select-none"
                    >
                      {connectLoading ? (
                        <div className="w-3 h-3 border border-white/20 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Verify & Link</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3.5">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Social Handle requires authorization to read stats and cross-share creatives on behalf of your <span className="font-semibold text-slate-250">{activeClient.name}</span> profile.
                  </p>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setConnectStep('credentials')}
                      className="w-full p-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-xl text-left flex items-center justify-between text-slate-200 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-indigo-400" />
                        <div className="text-left">
                          <p className="text-xs font-bold leading-tight">Verify via Credentials</p>
                          <p className="text-[10px] text-slate-500 font-normal">Use standard username, phone, or email password</p>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOAuthConnectTrigger('google')}
                      className="w-full p-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-xl text-left flex items-center justify-between text-slate-200 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Chrome className="w-4 h-4 text-red-500" />
                        <div className="text-left">
                          <p className="text-xs font-bold leading-tight">Continue with Google</p>
                          <p className="text-[10px] text-slate-500 font-normal">Authenticate automatically with linked Google Accounts</p>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOAuthConnectTrigger('facebook')}
                      className="w-full p-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-xl text-left flex items-center justify-between text-slate-200 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        {activePlatformToConnect.id === 'instagram' ? (
                          <Instagram className="w-4 h-4 text-pink-500" />
                        ) : (
                          <Facebook className="w-4 h-4 text-blue-500" />
                        )}
                        <div className="text-left">
                          <p className="text-xs font-bold leading-tight">Platform SDK Sync</p>
                          <p className="text-[10px] text-slate-500 font-normal">Continue with Instagram / Facebook verification link</p>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
