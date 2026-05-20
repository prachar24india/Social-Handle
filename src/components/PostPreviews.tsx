import React, { useState } from 'react';
import { ClientProfile } from '../types';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, MessageSquare, Twitter, Linkedin, Facebook, Eye, Share2, CornerUpRight, RotateCcw, Youtube, Globe, Smartphone, FileText, Sparkles, Image as ImageIcon } from 'lucide-react';

interface PostPreviewsProps {
  client: ClientProfile;
  title: string;
  caption: string; // Used as description
  mediaUrl?: string; // Main image/video URL
  thumbnailUrl?: string; // Video thumbnail URL
  mediaType: 'image' | 'video' | 'news' | 'text';
  selectedPlatforms: string[];
}

export default function PostPreviews({
  client,
  title,
  caption,
  mediaUrl,
  thumbnailUrl,
  mediaType,
  selectedPlatforms,
}: PostPreviewsProps) {
  const [activePreviewTab, setActivePreviewTab] = useState<'instagram' | 'youtube' | 'twitter' | 'linkedin' | 'facebook' | 'website' | 'app'>('instagram');

  const defaultMedia = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80';
  const displayMedia = mediaUrl || defaultMedia;
  const displayThumbnail = thumbnailUrl || displayMedia;

  const getPlatformHandle = (platId: string) => {
    const found = client.platforms.find((p) => p.id === platId);
    return found ? found.handle : `@${client.name.toLowerCase().replace(/\s+/g, '')}`;
  };

  return (
    <div id="post-view-previews" className="bg-slate-900 rounded-2xl border border-slate-800 p-4 md:p-6 overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div>
          <h3 className="text-xs uppercase font-bold tracking-widest text-indigo-400 flex items-center gap-1.5 leading-none">
            <Eye className="w-4.5 h-4.5" />
            OMNI PREVIEW SIMULATOR
          </h3>
          <p className="text-[10px] text-slate-400 mt-1.5">
            Realtime campaign mockup rendering across your connected digital networks.
          </p>
        </div>

        {/* Selected platform counts */}
        <span className="text-[10px] font-mono bg-slate-950 px-2 py-0.5 border border-slate-800 text-indigo-300 rounded">
          Active: {selectedPlatforms.length} / 7
        </span>
      </div>

      {/* Target Platforms selection tiles */}
      <div className="flex gap-1.5 p-1 bg-slate-950/80 rounded-xl border border-slate-800 overflow-x-auto mb-5 scrollbar-none">
        {(['instagram', 'youtube', 'facebook', 'linkedin', 'twitter', 'website', 'app'] as const).map((plat) => {
          const isActive = activePreviewTab === plat;
          const isSelectedTarget = selectedPlatforms.includes(plat);
          return (
            <button
              key={plat}
              type="button"
              id={`tab-preview-${plat}`}
              onClick={() => setActivePreviewTab(plat)}
              className={`px-3 py-2 rounded-lg text-xs font-bold capitalize transition flex items-center gap-1.5 cursor-pointer select-none shrink-0 border ${
                isActive
                  ? 'bg-indigo-600/10 text-indigo-200 border-indigo-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border-transparent'
              }`}
            >
              <div className={`w-1.5 h-1.5 rounded-full ${isSelectedTarget ? 'bg-emerald-400 animate-pulse' : 'bg-slate-700'}`} />
              <span className="text-[11px]">{plat === 'twitter' ? 'X / Twitter' : plat}</span>
            </button>
          );
        })}
      </div>

      {/* PREVIEW CONTAINER WINDOW */}
      <div className="bg-slate-950 rounded-2xl p-4 border border-slate-850 min-h-[380px] flex items-center justify-center">
        <div className="w-full max-w-sm">

          {/* INSTAGRAM PREVIEW */}
          {activePreviewTab === 'instagram' && (
            <div className="bg-white text-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-200">
              <div className="flex items-center justify-between p-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-slate-100 border border-indigo-100 flex items-center justify-center font-bold text-xs">
                    {client.logo}
                  </div>
                  <div>
                    <p className="text-xs font-bold font-sans tracking-tight leading-none text-slate-900">
                      {client.name.replace(/\s+/g, '').toLowerCase() || 'brand'}
                    </p>
                    <p className="text-[9px] text-gray-500">Sponsored</p>
                  </div>
                </div>
                <MoreHorizontal className="w-4 h-4 text-gray-500" />
              </div>

              {/* Feed Content Asset */}
              <div className="bg-slate-100">
                {mediaType === 'text' && !mediaUrl ? (
                  <div className="p-10 text-center text-xs text-gray-400 bg-slate-50 italic">Text post preview (No media attached)</div>
                ) : mediaType === 'video' ? (
                  <div className="relative aspect-[9/16] max-h-[300px] overflow-hidden flex items-center justify-center bg-black">
                    <img
                      src={displayThumbnail}
                      alt="reel-ig"
                      className="w-full h-full object-cover opacity-85"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/20" />
                    <div className="absolute bottom-2.5 left-3 bg-red-600 text-white rounded text-[8px] font-bold px-1.5 py-0.5 tracking-wider uppercase">
                      REEL COVER PREVIEW
                    </div>
                  </div>
                ) : (
                  <img
                    src={displayMedia}
                    alt="ig-feed-asset"
                    className="w-full aspect-video sm:aspect-square object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>

              {/* Footer */}
              <div className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3 text-slate-800">
                    <Heart className="w-4 h-4 hover:text-red-500 transition cursor-pointer" />
                    <MessageSquare className="w-4 h-4 cursor-pointer" />
                    <Send className="w-4 h-4 cursor-pointer" />
                  </div>
                  <Bookmark className="w-4 h-4 cursor-pointer text-slate-800" />
                </div>

                <p className="text-[10px] font-bold mb-1 text-slate-900">248 organic views</p>

                {/* Title and Caption Block */}
                <div className="text-[11px] leading-relaxed text-slate-800 whitespace-pre-wrap font-sans">
                  <span className="font-bold mr-1.5 text-slate-900 select-none">
                    {client.name.replace(/\s+/g, '').toLowerCase() || 'brand'}
                  </span>
                  {title && <span className="block font-extrabold text-indigo-700 underline text-[11px] mb-1">{title}</span>}
                  {caption || 'Enter your descriptive post caption or use Gemini AI composer to compile platform-specific variations.'}
                </div>
              </div>
            </div>
          )}

          {/* YOUTUBE SHORTS / VIDEO PREVIEW */}
          {activePreviewTab === 'youtube' && (
            <div className="bg-slate-900 text-slate-100 rounded-2xl overflow-hidden shadow-xl border border-slate-800">
              {/* Cover thumbnail frame */}
              <div className="relative aspect-video bg-black overflow-hidden group">
                <img
                  src={displayThumbnail}
                  alt="youtube-thumbnail"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2 left-2 bg-red-650 bg-red-600 font-bold font-mono text-[9px] px-2 py-0.5 rounded text-white tracking-widest flex items-center gap-1">
                  <Youtube className="w-3.5 h-3.5 fill-red-600" /> SHORTS
                </div>
                <div className="absolute right-2 bottom-2 bg-black/60 font-mono text-[9px] px-1 py-0.5 rounded text-white">
                  0:58
                </div>
              </div>

              <div className="p-3">
                <h4 className="text-xs font-bold text-white leading-snug line-clamp-2">
                  {title || 'Untitled YouTube Campaign Video'}
                </h4>
                
                <div className="flex items-center gap-2 mt-2 border-t border-slate-800 pt-2 pb-1">
                  <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center font-bold text-[10px]">
                    {client.logo}
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-bold text-slate-300 leading-none">{client.name}</p>
                    <p className="text-[8px] text-slate-400 font-mono">15.4K subscribers</p>
                  </div>
                </div>

                <div className="bg-slate-950 p-2 rounded-lg text-[10px] text-slate-305 text-slate-400 mt-2">
                  <p className="font-bold text-indigo-400 mb-1">Video Description:</p>
                  <p className="line-clamp-3 font-sans leading-relaxed whitespace-pre-wrap">{caption || 'No description provided. Use AI copilot to write video tags.'}</p>
                </div>
              </div>
            </div>
          )}

          {/* FACEBOOK PAGE PREVIEW */}
          {activePreviewTab === 'facebook' && (
            <div className="bg-slate-900 border border-slate-800 shadow-xl rounded-2xl p-4 text-slate-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-lg border border-slate-800">
                    {client.logo}
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-1">
                      <p className="text-xs font-bold text-slate-105 text-slate-100">{client.name}</p>
                      <span className="p-0.5 rounded-full bg-blue-600 text-[8px] font-bold text-white w-3 h-3 flex items-center justify-center">✓</span>
                    </div>
                    <p className="text-[9px] text-slate-400 font-sans">Just now · Digital Campaign</p>
                  </div>
                </div>
                <MoreHorizontal className="w-4 h-4 text-slate-450" />
              </div>

              {title && <h4 className="text-xs font-extrabold text-blue-400 mb-1">{title}</h4>}
              <p className="text-[11px] leading-relaxed text-slate-205 text-slate-200 whitespace-pre-wrap font-sans">
                {caption || 'Drafting visual updates for your brand followers.'}
              </p>

              {mediaType !== 'text' && (
                <div className="mt-3 rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
                  <img
                    src={displayMedia}
                    alt="fb-post"
                    className="w-full aspect-video object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              <div className="flex items-center justify-between pt-2 mt-4 text-[9px] text-slate-400 border-t border-slate-800/80">
                <span>👍 15 likes</span>
                <span>0 comments · 1 share</span>
              </div>
            </div>
          )}

          {/* LINKEDIN PREVIEW */}
          {activePreviewTab === 'linkedin' && (
            <div className="bg-slate-900 border border-slate-800 shadow-xl rounded-2xl p-4 text-slate-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded bg-slate-800 flex items-center justify-center text-lg border border-slate-800">
                    {client.logo}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-white">{client.name}</p>
                    <p className="text-[8px] text-slate-400 font-sans">{client.industry} • Authorized Broadcast</p>
                  </div>
                </div>
                <MoreHorizontal className="w-4 h-4 text-slate-450" />
              </div>

              {title && <h4 className="text-xs font-bold text-indigo-300 underline mb-1">{title}</h4>}
              <p className="text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap font-sans">
                {caption || 'This is professional copywriting text for LinkedIn readers.'}
              </p>

              {mediaType !== 'text' && (
                <div className="mt-3 bg-slate-950 rounded-lg overflow-hidden border border-slate-850">
                  <img
                    src={displayMedia}
                    alt="linkedin-body"
                    className="w-full aspect-video object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="p-2 bg-slate-950 border-t border-slate-850 text-left">
                    <span className="text-[8px] text-indigo-400 font-bold block uppercase tracking-widest">{client.name} Brand Campaign</span>
                    <span className="text-[9px] text-slate-405 text-slate-400">Read on linkedin.com/company</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TWITTER / X PREVIEW */}
          {activePreviewTab === 'twitter' && (
            <div className="bg-black border border-slate-800 shadow-xl rounded-2xl p-4 text-slate-100">
              <div className="flex gap-2">
                <div className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-md shrink-0">
                  {client.logo}
                </div>
                <div className="text-left w-full">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-200 inline-block mr-1">{client.name}</p>
                      <p className="text-[9px] text-slate-500 font-mono inline-block">{getPlatformHandle('twitter')}</p>
                    </div>
                    <MoreHorizontal className="w-3.5 h-3.5 text-slate-650" />
                  </div>

                  {title && <p className="text-xs font-bold text-sky-400 mt-1 leading-tight uppercase">{title}</p>}
                  <p className="text-[11px] leading-relaxed text-slate-200 mt-1 whitespace-pre-wrap font-sans">
                    {caption ? (caption.length > 280 ? caption.substring(0, 277) + "..." : caption) : 'Micropost dashboard message.'}
                  </p>

                  {mediaType !== 'text' && (
                    <div className="mt-2.5 rounded-xl border border-slate-800 overflow-hidden bg-slate-950 aspect-video">
                      <img
                        src={displayMedia}
                        alt="twitter-card"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* BRAND WEBSITE FEED PREVIEW */}
          {activePreviewTab === 'website' && (
            <div className="bg-slate-900 border border-indigo-500/30 shadow-2xl rounded-2xl p-4 text-slate-100">
              <div className="flex items-center justify-between border-b border-indigo-500/20 pb-2 mb-2.5">
                <div className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-mono tracking-wider font-extrabold text-indigo-300">WEBSITE NEWSROOM Feed</span>
                </div>
                <span className="text-[9px] bg-slate-950 border border-indigo-900 px-1.5 py-0.5 rounded text-indigo-300 font-mono">
                  LIVE PUBLICATION
                </span>
              </div>

              {title ? (
                <h3 className="text-sm font-black text-slate-100 hover:underline cursor-pointer">{title}</h3>
              ) : (
                <h3 className="text-sm font-black text-slate-150 text-slate-250 italic">Corporate Article Headline</h3>
              )}
              
              {mediaType !== 'text' && (
                <img
                  src={displayMedia}
                  alt="web-feed"
                  className="w-full h-28 object-cover rounded-lg border border-slate-805 my-2"
                  referrerPolicy="no-referrer"
                />
              )}

              <p className="text-[11px] text-slate-350 text-slate-300 leading-relaxed max-h-24 overflow-y-auto whitespace-pre-wrap mt-1 font-sans">
                {caption || 'This visual layout demonstrates how standard campaign announcements convert seamlessly into static blogs, event feeds, or catalog sheets published directly onto the Brand Website.'}
              </p>
              
              <div className="mt-3 flex items-center justify-between text-[8px] text-slate-500 border-t border-slate-805 pt-2">
                <span>By {client.contactName || 'Staff Writer'}</span>
                <span className="underline hover:text-white cursor-pointer flex items-center gap-0.5">Explore full case-study →</span>
              </div>
            </div>
          )}

          {/* MOBILE APP PUSH PREVIEW */}
          {activePreviewTab === 'app' && (
            <div className="bg-slate-900 border border-slate-800 shadow-xl rounded-2xl p-4 text-slate-100">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                <div className="flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-display">Client Mobile Application</span>
                </div>
                <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.2 rounded font-mono">PUSH PREVIEW</span>
              </div>

              {/* iOS style notification box */}
              <div className="bg-slate-954 bg-slate-950/90 rounded-2xl p-3 border border-slate-800 shadow-md">
                <div className="flex items-center justify-between text-[9px] text-slate-400 mb-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">{client.logo}</span>
                    <span className="font-bold text-slate-200">{client.name} App</span>
                  </div>
                  <span>now</span>
                </div>
                <p className="text-xs font-extrabold text-white">
                  {title || '🔥 Exclusive Alert!'}
                </p>
                <p className="text-[10px] text-slate-300 font-medium leading-relaxed truncate-2-lines line-clamp-2 mt-0.5 whitespace-pre-wrap">
                  {caption || 'Tap to review this exclusive marketing drop and claim exclusive bonuses in your user portal!'}
                </p>
              </div>

              <div className="mt-4 p-2 bg-slate-950 rounded-xl border border-dotted border-slate-800 text-[10px] text-slate-400 leading-snug">
                <strong>In-App Banner Preview:</strong>
                <div className="mt-2 bg-indigo-600 rounded-lg p-2 flex items-center gap-2">
                  {mediaType !== 'text' && (
                    <img src={displayMedia} className="w-8 h-8 rounded object-cover" referrerPolicy="no-referrer" />
                  )}
                  <div className="flex-1 text-left">
                    <p className="text-[9px] font-bold text-white truncate leading-none">{title || 'Special Promotion'}</p>
                    <p className="text-[8px] text-indigo-200 truncate leading-none mt-0.5">{caption || 'Press to open.'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
