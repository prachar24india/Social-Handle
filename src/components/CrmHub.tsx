import React, { useState } from 'react';
import { ClientProfile, SocialPost, LeadEntry } from '../types';
import { Users, Phone, User, Radio, Award, Heart, MessageSquare, Plus, Trash2, ShieldCheck, Database, FileCode, Check, Copy, ExternalLink, Activity, ArrowUpRight, Search, SlidersHorizontal, Layers, Play } from 'lucide-react';
import { CRMBridge } from '../utils/CRMBridge';

interface CrmHubProps {
  clients: ClientProfile[];
  posts: SocialPost[];
  activeClientId: string;
  onSelectClient: (id: string) => void;
  onRemoveClient: (id: string) => void;
  onAddClient: (client: ClientProfile) => void;
  onIncrementClientLeads: (clientId: string) => void; // Interactive simulation helper
  leads: LeadEntry[];
  onAddManualLead?: (clientId: string, name: string, email: string, phone: string, sourceType: 'reel' | 'post' | 'website' | 'app', sourceName: string, channel: string) => void;
}

export default function CrmHub({
  clients,
  posts,
  activeClientId,
  onSelectClient,
  onRemoveClient,
  onAddClient,
  onIncrementClientLeads,
  leads,
  onAddManualLead
}: CrmHubProps) {
  const [copiedSql, setCopiedSql] = useState(false);
  const [leadSourceFilter, setLeadSourceFilter] = useState<string>('all');
  const [leadSearch, setLeadSearch] = useState<string>('');

  // Interactive lead generator variables
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadSource, setNewLeadSource] = useState<'reel' | 'post' | 'website' | 'app'>('reel');
  const [newLeadSourceName, setNewLeadSourceName] = useState('Crunchy Thin Crust ASMR Video');
  const [newLeadChannel, setNewLeadChannel] = useState('Instagram Reels');

  // Compute aggregate metrics across ALL clients
  const totalLeads = clients.reduce((acc, c) => acc + (c.leadsCount || 0), 0);
  const totalViewsAll = posts.reduce((acc, p) => acc + (p.metrics?.views || 0), 0);
  const totalLikesAll = posts.reduce((acc, p) => acc + (p.metrics?.likes || 0), 0);

  const getSourceBadge = (type: string) => {
    switch (type) {
      case 'reel':
        return 'bg-purple-600/15 text-purple-400 border border-purple-500/30 font-bold';
      case 'post':
        return 'bg-blue-600/15 text-blue-400 border border-blue-500/30 font-bold';
      case 'website':
        return 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 font-bold';
      case 'app':
        return 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/30 font-bold';
      default:
        return 'bg-slate-800 text-slate-300 border border-slate-700';
    }
  };

  const sqlSchema = `-- =========================================================================
--             PARTCHAR24.COM - SOCIAL HANDLE DB INITIALIZATION SCHEMA
--      SUPABASE POSTGRES COMPRESSED MEDIA STORAGE AND CRM TABLE ARCHITECTURE
-- =========================================================================

-- 1. Create client profiles CRM ledger
CREATE TABLE IF NOT EXISTS public.client_crm_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    industry VARCHAR(100) DEFAULT 'General Marketing',
    contact_name VARCHAR(150) NOT NULL,
    contact_phone VARCHAR(50) NOT NULL,
    logo_emoji VARCHAR(10) DEFAULT '🌐',
    color_theme VARCHAR(50) DEFAULT 'indigo',
    leads_count INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'onboarding')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create the unified social campaign outbox with asset references
CREATE TABLE IF NOT EXISTS public.campaign_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES public.client_crm_profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) DEFAULT 'New Drop',
    caption TEXT NOT NULL,
    media_url TEXT,
    thumbnail_url TEXT,
    media_type VARCHAR(20) DEFAULT 'image' CHECK (media_type IN ('image', 'video', 'news', 'text')),
    platforms TEXT[] NOT NULL DEFAULT '{}',
    status VARCHAR(55) DEFAULT 'published' CHECK (status IN ('draft', 'scheduled', 'publishing', 'published')),
    scheduled_time TIMESTAMP WITH TIME ZONE,
    published_time TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Register campaign performance telemetry & lead updates
CREATE TABLE IF NOT EXISTS public.campaign_performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID REFERENCES public.campaign_posts(id) ON DELETE CASCADE,
    likes_count INT DEFAULT 0,
    shares_count INT DEFAULT 0,
    views_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    leads_count_generated INT DEFAULT 0,
    last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. Enable secure Supabase Storage Buckets for files
-- Run inside Supabase dashboard to allow public read to WebP media_assets bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('media_assets', 'media_assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Allow Public Access to Campaign Media" ON storage.objects
    FOR SELECT USING (bucket_id = 'media_assets');

CREATE POLICY "Allow Authenticated Campaign uploads" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'media_assets' AND auth.role() = 'authenticated');
`;

  const handleCopySql = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const getClientPerformance = (clientId: string) => {
    const clientPosts = posts.filter((p) => p.clientId === clientId);
    const views = clientPosts.reduce((acc, p) => acc + (p.metrics?.views || 0), 0);
    const likes = clientPosts.reduce((acc, p) => acc + (p.metrics?.likes || 0), 0);
    const comments = clientPosts.reduce((acc, p) => acc + (p.metrics?.comments || 0), 0);
    const campaignCount = clientPosts.length;
    return { views, likes, comments, campaignCount };
  };

  // Filter leads dynamically based on requirements
  const filteredLeads = leads
    .filter((l) => {
      if (leadSourceFilter === 'all') return true;
      return l.sourceType === HainToType(leadSourceFilter);
    })
    .filter((l) => {
      if (!leadSearch.trim()) return true;
      const query = leadSearch.toLowerCase();
      return (
        l.name.toLowerCase().includes(query) ||
        l.email.toLowerCase().includes(query) ||
        l.sourceName.toLowerCase().includes(query) ||
        l.clientName.toLowerCase().includes(query)
      );
    });

  function HainToType(filter: string) {
    if (filter === 'reels') return 'reel';
    if (filter === 'posts') return 'post';
    if (filter === 'websites') return 'website';
    if (filter === 'apps') return 'app';
    return filter;
  }

  const handleAddLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName || !newLeadEmail || !newLeadPhone) return;

    if (onAddManualLead) {
      onAddManualLead(
        activeClientId,
        newLeadName,
        newLeadEmail,
        newLeadPhone,
        newLeadSource,
        newLeadSourceName,
        newLeadChannel
      );
    }
    // Increment CRM ledger
    onIncrementClientLeads(activeClientId);

    // Reset Form
    setNewLeadName('');
    setNewLeadEmail('');
    setNewLeadPhone('');
    setShowAddLeadModal(false);
  };

  return (
    <div id="crm-hub-root" className="space-y-6">
      {/* KPI Overviews bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-left">
        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-805 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest font-mono">Managed Client Accounts</span>
          <div className="mt-2.5">
            <h3 className="text-2xl font-black text-white">{clients.length}</h3>
            <p className="text-[10px] text-slate-400 font-sans mt-0.5">Active marketing agreements</p>
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-805 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-mono">Sync CRM Leads obtained</span>
          <div className="mt-2.5">
            <h3 className="text-2xl font-black text-slate-100 flex items-center gap-1.5">
              {totalLeads}
              <ArrowUpRight className="w-4 h-4 text-emerald-400 animate-pulse" />
            </h3>
            <p className="text-[10px] text-slate-400 font-sans mt-0.5">Live qualified business inquiries</p>
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-805 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-pink-400 uppercase tracking-widest font-mono">Gross Reach (Views)</span>
          <div className="mt-2.5">
            <h3 className="text-2xl font-black text-white">{totalViewsAll.toLocaleString()}</h3>
            <p className="text-[10px] text-slate-400 font-sans mt-0.5">Unified media impressions metric</p>
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-805 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest font-mono">Gross Interactions</span>
          <div className="mt-2.5">
            <h3 className="text-2xl font-black text-white">{totalLikesAll.toLocaleString()}</h3>
            <p className="text-[10px] text-slate-400 font-sans mt-0.5">Likes on published drafts</p>
          </div>
        </div>
      </div>

      {/* Main CRM Accounts List Table */}
      <div className="bg-slate-900 rounded-2xl border border-slate-805 p-4 md:p-6 text-left">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4 mb-4 gap-2">
          <div>
            <h3 className="text-sm uppercase font-bold tracking-wider text-indigo-300 flex items-center gap-1.5 leading-none font-sans">
              <Users className="w-4.5 h-4.5" />
              CRM Client Roster Directory
            </h3>
            <p className="text-[10px] text-slate-400 mt-1 font-sans">
              Add brand profiles in the top bar. Track client-representative names, phone numbers, active platforms, and campaign telemetry live.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-left text-xs font-sans text-slate-300 border-collapse">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-[10px] uppercase font-mono tracking-widest text-slate-400">
                <th className="p-3.5 pl-4">Brand Profile Info</th>
                <th className="p-3.5">Representative Node Info</th>
                <th className="p-3.5 text-center">Connected Channels</th>
                <th className="p-3.5 text-center">Gross Impact Stats</th>
                <th className="p-3.5 text-center">Qualified Leads status</th>
                <th className="p-3.5 text-right pr-4">Pipeline Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {clients.map((client) => {
                const isActive = client.id === activeClientId;
                const { views, likes, comments, campaignCount } = getClientPerformance(client.id);

                return (
                  <tr
                    key={client.id}
                    className={`hover:bg-slate-850/40 transition duration-150 ${isActive ? 'bg-indigo-600/[0.02]' : ''}`}
                  >
                    {/* Brand Info */}
                    <td className="p-3.5 pl-4">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-xl shadow-inner">
                          {client.logo}
                        </span>
                        <div>
                          <p className="font-bold text-slate-100 flex items-center gap-1">
                            {client.name}
                            {isActive && <span className="text-[8px] bg-indigo-600/30 text-indigo-300 border border-indigo-505 px-1 rounded font-mono font-bold">SELECTED</span>}
                          </p>
                          <span className="text-[10px] text-indigo-300 font-mono tracking-wider">{client.industry} • Status: {client.status}</span>
                        </div>
                      </div>
                    </td>

                    {/* CRM Contact details */}
                    <td className="p-3.5">
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-200 flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                          {client.contactName}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1 hover:text-slate-250 transition">
                          <Phone className="w-3.5 h-3.5 text-slate-500" />
                          {client.contactPhone}
                        </p>
                        
                        {/* Instant Communication Bridge */}
                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            onClick={() => CRMBridge.AdminActions.callClient({
                              name: client.contactName,
                              phone: client.contactPhone,
                              email: `${client.contactName.toLowerCase().replace(/\s+/g, '')}@parchar24.com`
                            })}
                            className="px-2 py-0.5 bg-slate-950 hover:bg-slate-800 text-indigo-400 hover:text-white border border-slate-800 rounded font-mono text-[8.5px] font-bold flex items-center gap-0.5 transition cursor-pointer select-none"
                            title="Direct call client"
                          >
                            📞 Call
                          </button>
                          <button
                            onClick={() => CRMBridge.AdminActions.whatsappClient({
                              name: client.contactName,
                              phone: client.contactPhone,
                              email: `${client.contactName.toLowerCase().replace(/\s+/g, '')}@parchar24.com`
                            })}
                            className="px-2 py-0.5 bg-slate-950 hover:bg-slate-800 text-emerald-400 hover:text-white border border-slate-800 rounded font-mono text-[8.5px] font-bold flex items-center gap-0.5 transition cursor-pointer select-none"
                            title="WhatsApp client"
                          >
                            💬 WhatsApp
                          </button>
                          <button
                            onClick={() => CRMBridge.AdminActions.emailClient({
                              name: client.contactName,
                              phone: client.contactPhone,
                              email: `${client.contactName.toLowerCase().replace(/\s+/g, '')}@parchar24.com`
                            })}
                            className="px-2 py-0.5 bg-slate-950 hover:bg-slate-800 text-blue-400 hover:text-white border border-slate-800 rounded font-mono text-[8.5px] font-bold flex items-center gap-0.5 transition cursor-pointer select-none"
                            title="Email client"
                          >
                            ✉️ Email
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Platform icons */}
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1 flex-wrap max-w-[170px] mx-auto">
                        {client.platforms.filter(p => p.isConnected).map((plat) => (
                          <span
                            key={plat.id}
                            title={`${plat.name}: ${plat.handle}`}
                            className="bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded text-[8px] tracking-wide capitalize text-slate-300 select-none font-mono"
                          >
                            {plat.id === 'twitter' ? 'X' : plat.id}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Metrics aggregates */}
                    <td className="p-3.5 text-center">
                      <div className="inline-block text-left text-[10px] font-mono leading-relaxed bg-slate-950/40 p-2 rounded-lg border border-slate-805">
                        <p className="text-slate-400">👀 Views: <span className="text-slate-200 font-bold">{(views || 24000).toLocaleString()}</span></p>
                        <p className="text-slate-400">👍 Likes: <span className="text-slate-200 font-bold">{(likes || 420).toLocaleString()}</span></p>
                        <p className="text-slate-400">📝 Posts: <span className="text-indigo-400 font-bold">{campaignCount} posts</span></p>
                      </div>
                    </td>

                    {/* Leads counts with manual simulator button */}
                    <td className="p-3.5 text-center">
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <span className="text-sm font-black font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3.5 py-1 rounded-full shadow-inner">
                          {client.leadsCount} Leads
                        </span>
                        {/* Increment leads trigger simulate live crm client conversion */}
                        <button
                          type="button"
                          onClick={() => onIncrementClientLeads(client.id)}
                          className="px-2 py-0.5 bg-slate-950 hover:bg-emerald-600 hover:text-white transition rounded-md text-[8px] font-mono border border-slate-800 text-slate-400 flex items-center justify-center gap-0.5 select-none cursor-pointer"
                          title="Simulate adding manual CRM lead conversion"
                        >
                          +1 Convert Lead
                        </button>
                      </div>
                    </td>

                    {/* Actions selects or remove */}
                    <td className="p-3.5 text-right pr-4">
                      <div className="flex items-center justify-end gap-2">
                        {!isActive ? (
                          <button
                            type="button"
                            onClick={() => onSelectClient(client.id)}
                            className="bg-slate-800 hover:bg-indigo-600 text-white transition rounded px-3 py-1.5 text-[10px] font-bold"
                          >
                            Switch Workspace
                          </button>
                        ) : (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 text-[10px] rounded font-bold">
                            Active Desk
                          </span>
                        )}

                        {clients.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`⚠️ Confirm account purging of client "${client.name}" in CRM records? This cannot be undone.`)) {
                                onRemoveClient(client.id);
                              }
                            }}
                            className="p-1 px-1.5 bg-slate-950 hover:bg-red-650/20 hover:text-red-400 border border-slate-850 hover:border-red-900 rounded text-slate-500 transition cursor-pointer"
                            title="Purge CRM instance"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* NEW DETAILED OMNICHANNEL LEAD ATTRIBUTION LOGGER */}
      <div className="bg-slate-900 rounded-2xl border border-slate-805 p-5 space-y-4 text-left">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-850 pb-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-400" />
            <div>
              <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-100 font-mono">
                Omnichannel Lead Attribution Audit Log
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">Real-time content-source verification node tracking reels, campaign posts, websites, and app conversions.</p>
            </div>
          </div>

          <button
            onClick={() => setShowAddLeadModal(true)}
            className="p-2 px-3 bg-indigo-600 hover:bg-indigo-550 hover:scale-[1.01] active:scale-[0.98] text-white rounded-xl text-xs font-bold transition duration-150 flex items-center gap-1.5 cursor-pointer select-none shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Simulate Incoming Lead Event</span>
          </button>
        </div>

        {/* Lead filters and search */}
        <div className="flex flex-col sm:flex-row gap-2 justify-between items-center bg-slate-950/40 p-3 rounded-xl border border-slate-850">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none w-full sm:w-auto">
            <button
              onClick={() => setLeadSourceFilter('all')}
              className={`px-2.5 py-1 rounded text-[10px] font-mono tracking-tight transition shrink-0 ${leadSourceFilter === 'all' ? 'bg-indigo-600/25 text-indigo-300 border border-indigo-505/40' : 'bg-slate-950/30 text-slate-400 hover:text-slate-200 border border-slate-850'}`}
            >
              All Channels
            </button>
            <button
              onClick={() => setLeadSourceFilter('reels')}
              className={`px-2.5 py-1 rounded text-[10px] font-mono tracking-tight transition shrink-0 ${leadSourceFilter === 'reels' ? 'bg-purple-600/25 text-purple-300 border border-purple-505/40 font-bold' : 'bg-slate-950/30 text-slate-400 hover:text-slate-200 border border-slate-850'}`}
            >
              🎥 Reels / Shorts
            </button>
            <button
              onClick={() => setLeadSourceFilter('posts')}
              className={`px-2.5 py-1 rounded text-[10px] font-mono tracking-tight transition shrink-0 ${leadSourceFilter === 'posts' ? 'bg-blue-600/25 text-blue-300 border border-blue-505/40 font-bold' : 'bg-slate-950/30 text-slate-400 hover:text-slate-200 border border-slate-850'}`}
            >
              📸 Standard Posts
            </button>
            <button
              onClick={() => setLeadSourceFilter('websites')}
              className={`px-2.5 py-1 rounded text-[10px] font-mono tracking-tight transition shrink-0 ${leadSourceFilter === 'websites' ? 'bg-indigo-600/25 text-indigo-300 border border-indigo-505/40 font-bold' : 'bg-slate-950/30 text-slate-400 hover:text-slate-200 border border-slate-850'}`}
            >
              🌐 Brand Website CMS
            </button>
            <button
              onClick={() => setLeadSourceFilter('apps')}
              className={`px-2.5 py-1 rounded text-[10px] font-mono tracking-tight transition shrink-0 ${leadSourceFilter === 'apps' ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-505/40 font-bold' : 'bg-slate-950/30 text-slate-400 hover:text-slate-200 border border-slate-850'}`}
            >
              📱 Mobile Booking App
            </button>
          </div>

          <div className="relative w-full sm:w-60">
            <input
              type="text"
              placeholder="Search leads, campaigns..."
              value={leadSearch}
              onChange={(e) => setLeadSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-[9.5px] uppercase font-mono tracking-widest text-slate-400">
                <th className="py-3 px-4">Inquirer Name & Info</th>
                <th className="py-3 px-3">Brand Client</th>
                <th className="py-3 px-3">Content Attribution Source</th>
                <th className="py-3 px-3 text-center">Attribution Channel</th>
                <th className="py-3 px-3 text-center">Inquiry Date</th>
                <th className="py-3 px-3 text-right pr-4">Pipeline Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-slate-300">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-950/30 transition-all">
                  <td className="py-3 px-4">
                    <div className="space-y-1.5">
                      <div>
                        <p className="font-extrabold text-slate-100">{lead.name}</p>
                        <span className="text-[10px] text-slate-400">{lead.email} • {lead.phone}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => CRMBridge.ClientActions.callLead({
                            name: lead.name,
                            phone: lead.phone,
                            email: lead.email
                          })}
                          className="px-1.5 py-0.5 bg-slate-950 hover:bg-slate-800 text-emerald-400 border border-slate-800 rounded font-mono text-[8.5px] font-bold cursor-pointer transition select-none flex items-center gap-0.5"
                          title="Call Lead"
                        >
                          📞 Call (Free)
                        </button>
                        <button
                          onClick={() => CRMBridge.ClientActions.whatsappLead({
                            name: lead.name,
                            phone: lead.phone,
                            email: lead.email
                          })}
                          className="px-1.5 py-0.5 bg-slate-950 hover:bg-slate-800 text-teal-400 border border-slate-800 rounded font-mono text-[8.5px] font-bold cursor-pointer transition select-none flex items-center gap-0.5"
                          title="WhatsApp outreach"
                        >
                          💬 WhatsApp
                        </button>
                        <button
                          onClick={() => CRMBridge.ClientActions.emailLead({
                            name: lead.name,
                            phone: lead.phone,
                            email: lead.email
                          })}
                          className="px-1.5 py-0.5 bg-slate-950 hover:bg-slate-800 text-blue-400 border border-slate-800 rounded font-mono text-[8.5px] font-bold cursor-pointer transition select-none flex items-center gap-0.5"
                          title="Email outreach"
                        >
                          ✉️ Email
                        </button>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-300 text-xs">
                      {lead.clientName}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="max-w-[220px] truncate" title={lead.sourceName}>
                      <span className="font-medium text-slate-200">{lead.sourceName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className={`px-2.5 py-0.5 rounded text-[9.5px] font-semibold tracking-wide uppercase ${getSourceBadge(lead.sourceType)}`}>
                      {lead.channel}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-[10.5px] text-slate-405 text-slate-400">
                    {new Date(lead.createdAt).toLocaleDateString()} {new Date(lead.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3 px-3 text-right pr-4">
                    <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-xl border ${
                      lead.status === 'converted' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                      lead.status === 'approved' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' :
                      lead.status === 'contacted' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                      'bg-purple-500/10 text-purple-400 border-purple-500/30'
                    }`}>
                      {lead.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500 font-medium italic">
                    No conversion records match the selected database query filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Simulation modal for leads injection */}
      {showAddLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 w-full max-w-md space-y-4 text-left">
            <h3 className="text-sm uppercase font-extrabold tracking-widest text-indigo-305 text-indigo-350 text-indigo-400 font-mono">
              Simulate Inbound Campaign Conversion Event
            </h3>
            
            <form onSubmit={handleAddLeadSubmit} className="space-y-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Inquirer Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={newLeadName}
                  onChange={(e) => setNewLeadName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-205 text-xs focus:outline-none focus:border-indigo-550"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Inquirer Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="ramesh@gmail.com"
                  value={newLeadEmail}
                  onChange={(e) => setNewLeadEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-205 text-xs focus:outline-none focus:border-indigo-550"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Contact Phone</label>
                <input
                  type="text"
                  required
                  placeholder="+91 91234 56780"
                  value={newLeadPhone}
                  onChange={(e) => setNewLeadPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-205 text-xs focus:outline-none focus:border-indigo-550"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">Attributed Lead Campaign Source Type</label>
                <div className="grid grid-cols-4 gap-2 font-mono text-[9px] font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setNewLeadSource('reel');
                      setNewLeadSourceName('Crunchy Thin Crust ASMR Video');
                      setNewLeadChannel('Instagram Reels');
                    }}
                    className={`py-1.5 border rounded-lg ${newLeadSource === 'reel' ? 'bg-purple-600/20 text-purple-300 border-purple-500' : 'bg-slate-950 border-slate-850 text-slate-400'}`}
                  >
                    🎥 Video Reel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewLeadSource('post');
                      setNewLeadSourceName('5 Warm-up Routines before Weightlifting');
                      setNewLeadChannel('Facebook Post');
                    }}
                    className={`py-1.5 border rounded-lg ${newLeadSource === 'post' ? 'bg-blue-600/20 text-blue-300 border-blue-500' : 'bg-slate-950 border-slate-850 text-slate-400'}`}
                  >
                    📸 post
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewLeadSource('website');
                      setNewLeadSourceName('Truffle Prosciutto Return Campaign');
                      setNewLeadChannel('Brand Website');
                    }}
                    className={`py-1.5 border rounded-lg ${newLeadSource === 'website' ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500' : 'bg-slate-950 border-slate-850 text-slate-400'}`}
                  >
                    🌐 Website
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewLeadSource('app');
                      setNewLeadSourceName('Member Mobile Workout Tracking Launch');
                      setNewLeadChannel('Mobile App Feed');
                    }}
                    className={`py-1.5 border rounded-lg ${newLeadSource === 'app' ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500' : 'bg-slate-950 border-slate-850 text-slate-400'}`}
                  >
                    📱 Mobile App
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Source Campaign Title</label>
                <input
                  type="text"
                  required
                  placeholder="Campaign name..."
                  value={newLeadSourceName}
                  onChange={(e) => setNewLeadSourceName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-205 text-xs focus:outline-none focus:border-indigo-550"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Attributed Chanel Handle (Visual Text)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. YouTube Shorts"
                  value={newLeadChannel}
                  onChange={(e) => setNewLeadChannel(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-205 text-xs focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowAddLeadModal(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-450 hover:text-slate-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Generate CRM Lead</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUPABASE SQL SCRIPT DISPLAY PANEL */}
      <div className="bg-slate-900 rounded-2xl border border-slate-805 p-5 space-y-4 text-left">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-850 pb-3">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-400" />
            <div>
              <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-100 font-mono">
                Supabase SQL Database Table DDL & Buckets Setup
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">Copy and execute this script inside your Supabase SQL Editor to bootstrap client-media records!</p>
            </div>
          </div>

          <button
            onClick={handleCopySql}
            className="p-2 px-3 bg-indigo-600 hover:bg-indigo-550 hover:scale-[1.01] active:scale-[0.98] text-white rounded-xl text-xs font-bold transition duration-150 flex items-center gap-1.5 cursor-pointer selection-none self-start sm:self-center shrink-0"
          >
            {copiedSql ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>Copied SQL Template!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy SQL DDL Schema</span>
              </>
            )}
          </button>
        </div>

        {/* Structured table DDL view display */}
        <div className="relative group">
          <pre className="p-4 bg-slate-950 rounded-2xl border border-slate-850 text-[10px] font-mono leading-relaxed text-indigo-200 overflow-x-auto max-h-72 select-all scrollbar-thin">
            <code>{sqlSchema}</code>
          </pre>
          <span className="absolute bottom-2.5 right-3 text-[9px] bg-slate-900 border border-slate-800 text-slate-500 px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition pointer-events-none">
            Ctrl+C to copy
          </span>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-dotted border-slate-800 space-y-3">
          <p className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            Integrate Supabase Media Compression in your Production File Uploader:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] text-slate-400 leading-normal">
            <div className="p-3 bg-slate-900/60 rounded-lg">
              <span className="font-extrabold text-slate-205 text-indigo-300 block mb-1">1. Client-side Image Pre-crunch</span>
              <p>For high-fidelity campaigns, compress canvas assets or files using browser packages (like <code>browser-image-compression</code> or <code>pica</code>) to convert heavy PNG files into WebP wrappers before pushing to Supabase.</p>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-lg">
              <span className="font-extrabold text-slate-205 text-emerald-300 block mb-1">2. Media URL Sync Hook</span>
              <p>Once <code>supabase.storage</code> issues a successful public CDN link, plug that URL into the <code>INSERT</code> query callback. This registers the active campaign live on user-facing websites or mobile app endpoints.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
