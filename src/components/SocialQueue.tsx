import React, { useState } from 'react';
import { SocialPost } from '../types';
import { Calendar, Trash2, Heart, Share2, Eye, MessageSquare, Clock, ArrowRight, ExternalLink, RefreshCw, Layers, Award, Play, Square, Activity, Send, Globe } from 'lucide-react';

interface SocialQueueProps {
  posts: SocialPost[];
  activeClientId: string;
  onDeletePost: (postId: string) => void;
  onRepost: (post: SocialPost) => void;
  daemonActive: boolean;
  onToggleDaemon: () => void;
  onForcePublishAll: () => void;
  onPublishSingleNow: (postId: string) => void;
}

export default function SocialQueue({ 
  posts, 
  activeClientId, 
  onDeletePost, 
  onRepost,
  daemonActive,
  onToggleDaemon,
  onForcePublishAll,
  onPublishSingleNow
}: SocialQueueProps) {
  const [activeTab, setActiveTab] = useState<'published' | 'scheduled'>('published');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [showAllBrands, setShowAllBrands] = useState(false);

  const filteredPosts = posts
    .filter((p) => {
      if (showAllBrands) return true;
      return p.clientId === activeClientId;
    })
    .filter((p) => {
      // Filter by scheduled vs published
      if (activeTab === 'published' && p.status !== 'published') return false;
      if (activeTab === 'scheduled' && p.status !== 'scheduled') return false;

      // Filter by platform
      if (platformFilter !== 'all') {
        return p.platforms.includes(platformFilter as any);
      }
      return true;
    })
    .sort((a,b) => {
      const aTime = a.publishedTime || a.scheduledTime || '';
      const bTime = b.publishedTime || b.scheduledTime || '';
      return bTime.localeCompare(aTime); // newest first
    });

  const getPlatformClass = (id: string) => {
    switch (id) {
      case 'instagram': return 'bg-pink-600/10 text-pink-400 border border-pink-500/20';
      case 'youtube': return 'bg-red-650/10 text-red-400 border border-red-500/25';
      case 'twitter': return 'bg-sky-505/10 text-sky-400 border border-sky-500/20';
      case 'linkedin': return 'bg-blue-600/10 text-blue-400 border border-blue-500/20';
      case 'facebook': return 'bg-blue-700/10 text-blue-300 border border-blue-600/20';
      case 'website': return 'bg-indigo-950/20 text-indigo-300 border border-indigo-800/30';
      case 'app': return 'bg-emerald-950/20 text-emerald-300 border border-emerald-800/30';
      default: return 'bg-slate-800 text-slate-300 border border-slate-700';
    }
  };

  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '';
    const date = new Date(timeStr);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getScheduledMinutesLeft = (timeStr?: string) => {
    if (!timeStr) return '';
    const diffMs = new Date(timeStr).getTime() - Date.now();
    if (diffMs <= 0) return 'Immediate release pending...';
    const diffMins = Math.ceil(diffMs / 60000);
    if (diffMins < 60) return `Starts in ${diffMins} min`;
    const diffHours = Math.ceil(diffMins / 60);
    if (diffHours < 24) return `Starts in ${diffHours} hours`;
    return `Starts in ${Math.ceil(diffHours / 24)} days`;
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 leading-none font-sans">
            DEPLOYMENT OUTBOX & CHANNELS HISTORY
          </h3>
        </div>

        {/* Tab switcher: Published vs Scheduled */}
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-850 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('published')}
            className={`px-3 py-1 text-xs font-bold rounded transition cursor-pointer select-none ${
              activeTab === 'published' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Published Logs
          </button>
          <button
            onClick={() => setActiveTab('scheduled')}
            className={`px-3 py-1 text-xs font-bold rounded transition cursor-pointer select-none ${
              activeTab === 'scheduled' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Scheduled Pipeline ({posts.filter(p => p.clientId === activeClientId && p.status === 'scheduled').length})
          </button>
        </div>
      </div>

      {/* Filter by Platform and Brand row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950/40 p-3 rounded-xl border border-slate-850">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Filter:</span>
          {['all', 'instagram', 'youtube', 'facebook', 'linkedin', 'twitter', 'website', 'app'].map((plat) => (
            <button
              key={plat}
              onClick={() => setPlatformFilter(plat)}
              className={`px-2.5 py-1 rounded text-[10px] font-mono tracking-tight transition cursor-pointer shrink-0 ${
                platformFilter === plat
                  ? 'bg-indigo-600/20 text-indigo-305 text-indigo-300 border border-indigo-500/40'
                  : 'bg-slate-950/20 text-slate-400 border border-slate-900 hover:bg-slate-950/70 hover:text-slate-300'
              }`}
            >
              {plat === 'twitter' ? 'X / Twitter' : plat.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Global visibility switcher so Client and Admin can view all posts/reels */}
        <button
          type="button"
          onClick={() => setShowAllBrands(!showAllBrands)}
          className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition duration-150 flex items-center gap-1.5 cursor-pointer select-none shrink-0 ${
            showAllBrands
              ? 'bg-indigo-600 text-white border-indigo-505 shadow-md'
              : 'bg-slate-950/30 text-slate-400 border-slate-800 hover:bg-slate-950/70 hover:text-slate-300'
          }`}
          title="Toggle view between local brand campaign and all available accounts"
        >
          <Globe className="w-3.5 h-3.5 text-indigo-400" />
          <span>{showAllBrands ? 'My Campaigns Only' : 'Show All Brands Content & Reels'}</span>
        </button>
      </div>

      {/* AUTOMATIC PUBLISHER SYSTEM MONITOR (ONLY visible when looking at Scheduled Pipeline) */}
      {activeTab === 'scheduled' && (
        <div className="p-4 bg-slate-950 rounded-xl border border-indigo-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${daemonActive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 font-display uppercase tracking-wide">
                AUTOMATIC CRON PIPELINE: {daemonActive ? 'ACTIVE & LISTEN-MONITORED' : 'PAUSED'}
              </h4>
            </div>
            <p className="text-[10px] text-slate-400 max-w-2xl leading-relaxed font-sans">
              Our backend background daemon checks pipeline queue times every 4 seconds. Once a target's clock coordinates elapse, it triggers simulated multi-platform broadcasts, logs historical analytics, captures live CRM leads, and broadcasts notifications.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onToggleDaemon}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition select-none ${
                daemonActive 
                  ? 'bg-amber-600/20 text-amber-400 border border-amber-500/20 hover:bg-amber-600/30' 
                  : 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-600/30'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{daemonActive ? 'Pause Cron System' : 'Active Auto Daemon'}</span>
            </button>
            <button
              onClick={onForcePublishAll}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-550 border border-indigo-505 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition select-none"
              title="Publish all pending items instantly"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Deploy All Slots</span>
            </button>
          </div>
        </div>
      )}

      {/* Campaign List */}
      {filteredPosts.length === 0 ? (
        <div className="p-12 text-center bg-slate-950/40 rounded-xl border border-slate-850 border-dashed">
          <Calendar className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <h4 className="text-xs font-bold text-slate-450">No campaigns queued inside this target filter</h4>
          <p className="text-[10px] text-slate-500 mt-1 max-w-xs mx-auto">
            Use the channel broadcaster workspace in the console to launch your first digital campaign.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="p-4 bg-slate-950 rounded-xl border border-slate-850 flex flex-col md:flex-row gap-4 justify-between relative"
            >
              <div className="space-y-2 flex-1 md:max-w-xl text-left">
                {/* Info and Time Row */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {/* Brand Tag Attribution */}
                  <span className="text-[9px] font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-900/40 px-2 py-0.5 rounded tracking-wide uppercase">
                    🏢 {post.clientId === 'pizza-gourmet' ? 'Gourmet Pizza' : post.clientId === 'elevate-fit' ? 'Elevate Athletic' : 'Solas Cloud'}
                  </span>

                  <span className="text-[9px] text-slate-400 font-mono font-medium bg-slate-900 px-2 py-0.5 rounded border border-slate-805">
                    {activeTab === 'published' ? '📅 Published:' : '⏰ Scheduled Slot:'} {formatTime(post.publishedTime || post.scheduledTime)}
                  </span>

                  {/* Highlights Reels */}
                  {post.mediaType === 'video' && (
                    <span className="text-[9px] font-mono font-black bg-purple-600/15 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded animate-pulse">
                      🎥 Video Reel / Short
                    </span>
                  )}

                  {post.status === 'scheduled' && (
                    <span className="text-[9px] font-mono text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 animate-pulse flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {getScheduledMinutesLeft(post.scheduledTime)}
                    </span>
                  )}

                  {/* Icon chips of platforms included */}
                  <div className="flex gap-1">
                    {post.platforms.map((plat) => (
                      <span
                        key={plat}
                        className={`text-[9px] font-mono uppercase tracking-tight px-1.5 py-0.2 rounded font-black ${getPlatformClass(plat)}`}
                      >
                        {plat === 'twitter' ? 'X' : plat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Post Title */}
                {post.title && (
                  <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                    {post.title}
                  </h4>
                )}

                {/* Caption Text block */}
                <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-3 whitespace-pre-wrap">
                  {post.caption}
                </p>

                {/* Published Performance Stats block if published */}
                {post.status === 'published' && post.metrics && (
                  <div className="flex flex-wrap items-center gap-3.5 text-[10px] font-mono text-slate-400 bg-slate-900/40 p-2 rounded-lg border border-slate-805 w-fit">
                    <span className="flex items-center gap-1 text-slate-305 text-slate-300">
                      <Eye className="w-3.5 h-3.5 text-indigo-400" />
                      {post.metrics.views.toLocaleString()} views
                    </span>
                    <span className="flex items-center gap-1 text-slate-305 text-slate-300">
                      <Heart className="w-3.5 h-3.5 text-pink-500" />
                      {post.metrics.likes.toLocaleString()} likes
                    </span>
                    <span className="flex items-center gap-1 text-slate-305 text-slate-300">
                      <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
                      {post.metrics.comments.toLocaleString()} comments
                    </span>
                    <span className="flex items-center gap-1 text-slate-305 text-slate-300">
                      <Share2 className="w-3.5 h-3.5 text-slate-550" />
                      {post.metrics.shares.toLocaleString()} shares
                    </span>
                    <span className="flex items-center gap-1 text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-900/40 px-1.5 py-0.2 rounded text-[9px]">
                      <Award className="w-3 h-3 text-emerald-400" />
                      {post.metrics.leads || 0} CRM Leads
                    </span>
                  </div>
                )}
              </div>

              {/* Media Preview item and quick actions column */}
              <div className="flex md:flex-col justify-between items-end md:justify-start gap-3 shrink-0">
                {post.mediaUrl && post.mediaType !== 'text' && (
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-800 shrink-0">
                    <img
                      src={post.mediaUrl}
                      alt="campaign-asset"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}

                <div className="flex gap-1.5">
                  {post.status === 'published' ? (
                    <button
                      onClick={() => onRepost(post)}
                      className="p-1 px-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-805 text-slate-300 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition select-none"
                      title="Load this post into Composer as a template"
                    >
                      <RefreshCw className="w-3 h-3 text-slate-450" />
                      Repost
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => onPublishSingleNow(post.id)}
                        className="px-2 py-1 bg-indigo-650 hover:bg-indigo-600 border border-indigo-500/20 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
                        title="Publish and Broadcaster this slot immediately"
                      >
                        <Clock className="w-3 h-3 text-indigo-200" />
                        Deploy Now
                      </button>
                      <button
                        onClick={() => onDeletePost(post.id)}
                        className="p-1 bg-red-650/10 hover:bg-red-650/20 border border-red-500/20 text-red-100 text-red-400 rounded-lg transition"
                        title="Delete Scheduled Slot"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
