import React, { useState } from 'react';
import { ClientProfile, AIPostVariationResponse } from '../types';
import { Sparkles, Image as ImageIcon, Video, CheckSquare, MessageSquare, AlertTriangle, FileText, Send, Calendar, Clock, Loader2, RefreshCw, Layers, Plus, ExternalLink, HelpCircle } from 'lucide-react';
import { PRESET_IMAGES } from '../data/mockData';

interface PostComposerProps {
  client: ClientProfile;
  onPublishNow: (postData: {
    title: string;
    caption: string;
    mediaUrl: string;
    thumbnailUrl?: string;
    mediaType: 'image' | 'video' | 'news' | 'text';
    platforms: string[];
    scheduledTime?: string;
  }) => void;
}

export default function PostComposer({ client, onPublishNow }: PostComposerProps) {
  // Broad metadata state
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'news' | 'text'>('image');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['instagram', 'youtube']);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTone, setAiTone] = useState('enthusiastic');
  const [showPresets, setShowPresets] = useState(false);

  // Per-platform variations state
  const [variations, setVariations] = useState<AIPostVariationResponse | null>(null);
  const [useCustomVariations, setUseCustomVariations] = useState(false);

  // Single vs simultaneous broadcast toggle
  const [broadcastScope, setBroadcastScope] = useState<'simultaneous' | 'single'>('simultaneous');

  // For scheduling options
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');

  const activeConnectedPlatforms = client.platforms.filter((p) => p.isConnected);

  // Sync platforms selection: toggle platform check
  const handleTogglePlatform = (platId: string) => {
    if (broadcastScope === 'single') {
      setSelectedPlatforms([platId]);
    } else {
      setSelectedPlatforms((prev) =>
        prev.includes(platId) ? prev.filter((p) => p !== platId) : [...prev, platId]
      );
    }
  };

  const handleScopeToggle = (scope: 'simultaneous' | 'single') => {
    setBroadcastScope(scope);
    if (scope === 'single') {
      // Pick first connected platform if available
      const firstConnected = client.platforms.find(p => p.isConnected);
      if (firstConnected) {
        setSelectedPlatforms([firstConnected.id]);
      }
    }
  };

  // Preset Selection helper
  const handleSelectPreset = (url: string, type: 'image' | 'video' | 'news' | 'text') => {
    setMediaUrl(url);
    if (type === 'video') {
      // automatically generate a demo thumbnail
      setThumbnailUrl('https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80');
    }
    setShowPresets(false);
  };

  // Call the server-side Gemini API route we created in server.ts
  const handleAiRefine = async () => {
    if (!caption && !aiPrompt) return;

    setIsAiGenerating(true);
    try {
      const resp = await fetch('/api/generate-captions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt || caption,
          tone: aiTone,
          mediaType: mediaType,
          brandIndustry: client.industry,
          brandName: client.name,
        }),
      });

      if (!resp.ok) {
        throw new Error('Server returned error status');
      }

      const data: AIPostVariationResponse = await resp.json();
      setVariations(data);
      // Automatically preselect the instagram caption as core text
      setCaption(data.instagram);
      setUseCustomVariations(true);
    } catch (err) {
      console.error('Failed to query Gemini:', err);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handlePublishClick = () => {
    if (!caption.trim()) return;
    if (selectedPlatforms.length === 0) return;

    onPublishNow({
      title: title || 'New Campaign Release',
      caption,
      mediaUrl,
      thumbnailUrl: mediaType === 'video' ? (thumbnailUrl || mediaUrl) : undefined,
      mediaType,
      platforms: selectedPlatforms,
      scheduledTime: isScheduling ? scheduledDate : undefined,
    });
  };

  // Character limit status rules
  const charCount = caption.length;
  const isXOverLimit = charCount > 280;

  return (
    <div id="post-composer-workspace" className="bg-slate-900 rounded-2xl border border-slate-800 p-5 md:p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 className="text-sm uppercase font-bold tracking-wider text-indigo-400 flex items-center gap-1.5 leading-none">
          <Layers className="w-4.5 h-4.5 text-indigo-400" />
          Campaign Channel Publisher
        </h3>
        <span className="text-[10px] text-slate-400 font-mono">
          Unified Outbox
        </span>
      </div>

      {/* Broadcast Mode Selection (Single vs Simultaneous) */}
      <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-200">Upload Target Scope</label>
          <span className="text-[10px] text-slate-500 font-normal">Choose whether to publish to a single platform or broadcast automatically.</span>
        </div>
        <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => handleScopeToggle('simultaneous')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition select-none cursor-pointer ${
              broadcastScope === 'simultaneous' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Omnichannel Broadcast
          </button>
          <button
            type="button"
            onClick={() => handleScopeToggle('single')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition select-none cursor-pointer ${
              broadcastScope === 'single' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Single Platform
          </button>
        </div>
      </div>

      {/* Select Active Target Platforms */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-300">
          Target Channels: <span className="text-slate-400 font-normal">
            {broadcastScope === 'single' ? '(Select exactly one network to upload)' : '(Select multiple networks to publish simultaneously)'}
          </span>
        </label>
        <div className="flex flex-wrap gap-2">
          {client.platforms.map((plat) => {
            const isChecked = selectedPlatforms.includes(plat.id);
            const canSelect = plat.isConnected;

            return (
              <button
                key={plat.id}
                type="button"
                disabled={!canSelect}
                onClick={() => handleTogglePlatform(plat.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition select-none ${
                  !canSelect
                    ? 'bg-slate-950/40 border border-slate-850 text-slate-600 cursor-not-allowed font-normal'
                    : isChecked
                    ? 'bg-indigo-600 border border-indigo-501 text-white shadow'
                    : 'bg-slate-950/80 border border-slate-800 hover:bg-slate-800 text-slate-300 cursor-pointer'
                }`}
                title={!canSelect ? `${plat.name} is unconnected under Profile Channels` : `Publish to ${plat.name}`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-mono leading-none ${
                    isChecked ? 'bg-white text-indigo-600' : 'bg-slate-800 text-slate-450'
                  }`}
                >
                  {isChecked ? '✓' : ''}
                </div>
                <span className="capitalize">{plat.id === 'twitter' ? 'X / Twitter' : plat.id}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* COMPOSER INPUT METADATA PANEL */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-4">
        {/* Title Input */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1">
            Campaign Title <span className="text-slate-505 text-indigo-400/90 font-mono">(Private reference/Article heading)</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Early Summer Pizza Launch - Truffle Prosciutto Return"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-205 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Caption Area */}
        <div className="space-y-1 relative">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-300">
              Plain Text Description / Post Body
            </label>
            <span className={`text-[9px] font-mono font-medium px-2 py-0.5 rounded ${isXOverLimit ? 'bg-red-500/10 text-red-400' : 'bg-slate-900 text-slate-400'}`}>
              Count: {charCount} chars {selectedPlatforms.includes('twitter') && isXOverLimit && '⚠️ (Exceeds X limit 280)'}
            </span>
          </div>

          <textarea
            rows={4}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={`e.g. We are thrilled to introduce a premium collection of new drops, available from today at prachar24.com! Order now...`}
            className="w-full p-3.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500 transition leading-relaxed font-sans"
          />

          {selectedPlatforms.includes('twitter') && isXOverLimit && (
            <div className="p-2 bg-red-600/10 border border-red-500/20 rounded-lg text-[10px] text-red-450 text-red-300 flex items-center gap-1.5 leading-tight">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
              X / Twitter limits texts to 280 chars. Press 'Generate Platform Variations' below to compress or refine!
            </div>
          )}
        </div>

        {/* Thumbnail URL for reels / videos */}
        {mediaType === 'video' && (
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Video Cover Thumbnail Image <span className="text-slate-500 font-normal">(Required for Youtube/Reels static covers)</span>
            </label>
            <input
              type="text"
              placeholder="Paste explicit .jpg / .png thumbnail cover URL..."
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-250 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
            <p className="text-[9px] text-slate-500 mt-1">If blank, our simulator defaults to the main media URL or safe placeholders.</p>
          </div>
        )}
      </div>

      {/* GEMINI AI ASSISTANT PANEL */}
      <div className="bg-slate-950/85 rounded-xl p-4 border border-indigo-900/30 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4.5 h-4.5 text-indigo-400 animate-pulse" />
            <h4 className="text-xs font-black tracking-wider text-indigo-300 uppercase leading-none font-sans">
              AI Copilot Integration (Gemini-3.5-Flash)
            </h4>
          </div>
          <span className="text-[8px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono uppercase">
            Secured server tunnel
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-mono">
              Refinement Prompt / Formatting Instructions
            </label>
            <input
              type="text"
              placeholder="e.g. Turn it into a reels pitch with hashtags, or concise app notification"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-mono">Tone style</label>
            <select
              value={aiTone}
              onChange={(e) => setAiTone(e.target.value)}
              className="w-full px-2 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 text-xs focus:outline-none text-left"
            >
              <option value="enthusiastic">🎉 Hype & Energetic</option>
              <option value="professional">💼 Professional Corporate</option>
              <option value="humorous">🎭 Witty & Friendly</option>
              <option value="direct">🎯 Direct & Minimal</option>
              <option value="elegant">✨ Luxury & Aesthetic</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            disabled={isAiGenerating}
            onClick={handleAiRefine}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer select-none"
          >
            {isAiGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Gemini is composing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate Platform Variations</span>
              </>
            )}
          </button>
        </div>

        {/* VARIATIONS SPLIT WRITER BOX */}
        {useCustomVariations && variations && (
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 mt-2 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1">
                💡 Omniscribe Feed Variations Ready
              </span>
              <button
                type="button"
                onClick={() => setUseCustomVariations(false)}
                className="text-[10px] text-slate-500 hover:text-slate-300 font-semibold"
              >
                Reset to Core Text
              </button>
            </div>

            <p className="text-[10px] text-slate-400">
              Gemini converted raw copy for your active industry ({client.industry})! Click a platform tag to inject its exact variation:
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1.5">
              <button
                type="button"
                onClick={() => setCaption(variations.instagram)}
                className="px-2.5 py-1 text-[10px] bg-pink-650/20 text-pink-300 border border-pink-500/20 rounded hover:bg-pink-600/30"
              >
                📸 Instagram Feed
              </button>
              <button
                type="button"
                onClick={() => setCaption(variations.youtube)}
                className="px-2.5 py-1 text-[10px] bg-red-650/20 text-red-300 border border-red-500/25 rounded hover:bg-red-600/35"
              >
                🎥 YouTube Short
              </button>
              <button
                type="button"
                onClick={() => setCaption(variations.twitter)}
                className="px-2.5 py-1 text-[10px] bg-sky-600/15 border border-sky-505/30 text-sky-400 rounded hover:bg-sky-600/20"
              >
                🐦 Twitter Short
              </button>
              <button
                type="button"
                onClick={() => setCaption(variations.linkedin)}
                className="px-2.5 py-1 text-[10px] bg-blue-600/15 border border-blue-500/30 text-blue-400 rounded hover:bg-blue-600/20"
              >
                💼 LinkedIn Corporate
              </button>
              <button
                type="button"
                onClick={() => setCaption(variations.facebook)}
                className="px-2.5 py-1 text-[10px] bg-blue-700/15 border border-blue-600/30 text-blue-300 rounded hover:bg-blue-700/20"
              >
                👥 Facebook Story
              </button>
              <button
                type="button"
                onClick={() => setCaption(variations.website)}
                className="px-2.5 py-1 text-[10px] bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 text-indigo-300 rounded"
              >
                🌐 Web Feed Page
              </button>
              <button
                type="button"
                onClick={() => setCaption(variations.app)}
                className="px-2.5 py-1 text-[10px] bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 rounded"
              >
                📱 Mobile Push
              </button>
            </div>

            {variations.suggestedHashtags?.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-1 border-t border-slate-800 mt-1">
                <span className="text-[9px] font-mono text-slate-500 mr-1 mt-0.5">Quick Tags:</span>
                {variations.suggestedHashtags.slice(0, 5).map((tag, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCaption((prev) => `${prev} #${tag}`)}
                    className="text-[9px] bg-slate-950 text-slate-350 px-1.5 py-0.5 rounded hover:text-white transition"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MEDIA ATTACHMENT SECTION */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-300">Campaign Media Attachments & Formats</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* MediaType Selectors */}
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap gap-1 bg-slate-950 p-1.5 rounded-xl border border-slate-850">
              {(['image', 'video', 'news', 'text'] as const).map((type) => {
                const isActive = mediaType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setMediaType(type)}
                    className={`flex-1 py-1.5 px-2 text-[10px] rounded font-bold transition flex items-center justify-center gap-1 capitalize cursor-pointer select-none shrink-0 ${
                      isActive ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-450 hover:text-slate-205 hover:text-white'
                    }`}
                  >
                    {type === 'image' && <ImageIcon className="w-3 h-3 text-pink-400" />}
                    {type === 'video' && <Video className="w-3 h-3 text-red-400" />}
                    {type === 'news' && <FileText className="w-3 h-3 text-indigo-400" />}
                    {type === 'text' && <MessageSquare className="w-3 h-3 text-sky-400" />}
                    {type}
                  </button>
                );
              })}
            </div>

            {mediaType !== 'text' && (
              <button
                type="button"
                onClick={() => setShowPresets(!showPresets)}
                className="py-1.5 px-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-305 text-slate-400 text-[10px] font-mono tracking-wide rounded-lg transition text-center cursor-pointer select-none"
              >
                Browse Demo Image Presets
              </button>
            )}
          </div>

          {/* Media URL Input box if media selected */}
          {mediaType !== 'text' && (
            <div className="md:col-span-2">
              <input
                type="text"
                placeholder="Paste external secure media asset URL (PNG, JPG, MP4)..."
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-xs focus:outline-none focus:border-indigo-505 h-9"
              />
              <p className="text-[9px] text-slate-500 mt-1">
                Enter any direct direct link or load standard presets above. Supabase asset sync compiles dynamically.
              </p>
            </div>
          )}
        </div>

        {/* Preset selections drawer */}
        {showPresets && (
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
            {PRESET_IMAGES.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectPreset(img.url, mediaType)}
                className="group relative h-16 rounded-lg overflow-hidden border border-slate-800 hover:border-indigo-505 transition cursor-pointer text-left focus:outline-none"
              >
                <img
                  src={img.url}
                  alt={img.label}
                  className="w-full h-full object-cover opacity-70 group-hover:opacity-95 transition"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-1 left-1.5 right-1.5 text-[8px] bg-black/75 px-1 py-0.5 rounded text-white truncate font-sans block leading-tight">
                  {img.label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SCHEDULING OPTIONS */}
      <div className="pt-3.5 border-t border-slate-800/60 leading-none">
        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isScheduling}
            onChange={(e) => setIsScheduling(e.target.checked)}
            className="rounded border-slate-700 bg-slate-105 bg-slate-950 text-indigo-600 focus:ring-0 focus:ring-offset-0 w-4 h-4 cursor-pointer"
          />
          <span className="text-xs font-bold text-slate-300">Schedule this digital campaign announcement for a future slot</span>
        </label>

        {isScheduling && (
          <div className="flex items-center gap-2 mt-3 p-3 bg-slate-950 rounded-xl border border-slate-850 max-w-sm">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <input
              type="datetime-local"
              required
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="bg-transparent text-xs text-slate-200 border-none outline-none focus:ring-0 w-full font-mono cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* FINAL ACTION TRIGGER */}
      <div className="pt-3 flex justify-end">
        <button
          type="button"
          id="btn-publish-all-channels"
          disabled={!caption.trim() || selectedPlatforms.length === 0}
          onClick={handlePublishClick}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 hover:scale-[1.01] active:translate-y-0.5 disabled:bg-slate-800 disabled:text-slate-500 disabled:scale-100 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-lg transition-all duration-150 flex items-center gap-2 cursor-pointer uppercase tracking-wider"
        >
          {isScheduling ? (
            <>
              <Clock className="w-4 h-4" />
              <span>Schedule Campaign to Pipeline</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Publish & Deploy Channels Live</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
