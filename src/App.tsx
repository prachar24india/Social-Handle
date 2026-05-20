import { useState, useEffect } from 'react';
import { INITIAL_CLIENTS, HISTORICAL_POSTS, INITIAL_LEADS } from './data/mockData';
import { ClientProfile, SocialPost, SocialPlatformConfig, LeadEntry } from './types';
import ClientSwitcher from './components/ClientSwitcher';
import PostComposer from './components/PostComposer';
import PostPreviews from './components/PostPreviews';
import SocialQueue from './components/SocialQueue';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import CrmHub from './components/CrmHub';
import UploadSimulator from './components/UploadSimulator';
import AskSocio from './components/AskSocio';
import AdminClientAuth from './components/AdminClientAuth';
import { Command, Sparkles, BarChart3, Layers, LayoutDashboard, Share2, HelpCircle, Check, Info, Users, Globe, Sun, Moon, Bell, X, Play, Square, Activity, LogOut, Plus } from 'lucide-react';

export default function App() {
  const [clients, setClients] = useState<ClientProfile[]>(INITIAL_CLIENTS);
  const [activeClientId, setActiveClientId] = useState<string>(INITIAL_CLIENTS[0].id);
  const [posts, setPosts] = useState<SocialPost[]>(HISTORICAL_POSTS);
  const [leads, setLeads] = useState<LeadEntry[]>(INITIAL_LEADS);

  // Helper to generate mock leads for any published campaigns
  const generateMockLeadsForPublishedPost = (post: Partial<SocialPost>, count: number) => {
    const clientNameObj = clients.find(c => c.id === post.clientId)?.name || 'Campaign Client';
    const names = ['Rohan Sharma', 'Kavita Patel', 'Arwind Singh', 'Meera Nair', 'Pranav Shah', 'Jyoti Rao', 'Aditya Sen', 'Saritha Pillai', 'Vijay Kumar', 'Divya Lal'];
    const domains = ['gmail.com', 'outlook.com', 'yahoo.com', 'hotmail.com', 'techmail.in'];
    
    const newEntries: LeadEntry[] = [];
    for (let i = 0; i < count; i++) {
      const name = names[(Math.floor(Math.random() * names.length) + i) % names.length];
      const email = name.toLowerCase().replace(/\s+/g, '.') + i + '@' + domains[Math.floor(Math.random() * domains.length)];
      const phone = `+91 9${Math.floor(Math.random() * 900000000 + 100000000)}`;
      
      const isReel = post.mediaType === 'video';
      const channelName = post.platforms && post.platforms.length > 0 
        ? post.platforms.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' / ')
        : isReel ? 'Instagram Reels' : 'Facebook Page';
      
      newEntries.push({
        id: `lead-auto-${Date.now()}-${i}-${Math.random()}`,
        clientId: post.clientId || 'pizza-gourmet',
        clientName: clientNameObj,
        name,
        email,
        phone,
        sourceType: isReel ? 'reel' : (post.platforms?.includes('website') ? 'website' : (post.platforms?.includes('app') ? 'app' : 'post')),
        sourceName: post.title || 'Inbound Campaign Post',
        channel: isReel ? `${channelName} Reel` : channelName,
        status: 'new',
        createdAt: new Date().toISOString()
      });
    }
    setLeads(prev => [...newEntries, ...prev]);
  };

  const handleManualLeadAdd = (
    clientId: string,
    name: string,
    email: string,
    phone: string,
    sourceType: 'reel' | 'post' | 'website' | 'app',
    sourceName: string,
    channel: string
  ) => {
    const cleanClientId = clientId || activeClientId;
    const clientNameObj = clients.find(c => c.id === cleanClientId)?.name || 'Campaign Product';
    const newLead: LeadEntry = {
      id: `lead-${Date.now()}`,
      clientId: cleanClientId,
      clientName: clientNameObj,
      name,
      email,
      phone,
      sourceType,
      sourceName,
      channel,
      status: 'new',
      createdAt: new Date().toISOString()
    };
    setLeads(prev => [newLead, ...prev]);
  };

  // Authentication State
  const [user, setUser] = useState<{ role: 'admin' | 'client'; clientId?: string; name: string } | null>(null);

  // Light / Dark application theme - Defaulting to Light Theme as requested
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Website CMS admin states
  const [adminWebsites, setAdminWebsites] = useState([
    { id: 'web-1', domain: 'gourmetpizza.com', type: 'WordPress', status: 'connected', adminUser: 'rahul_webadmin' },
    { id: 'web-2', domain: 'elevateathletic.co.in', type: 'Custom CMS', status: 'connected', adminUser: 'anisha_admin' }
  ]);
  const [isAddingWebsite, setIsAddingWebsite] = useState(false);
  const [websiteDomain, setWebsiteDomain] = useState('');
  const [websiteCMS, setWebsiteCMS] = useState('WordPress');
  const [websiteEmail, setWebsiteEmail] = useState('');
  const [websitePassword, setWebsitePassword] = useState('');

  // Scheduler Daemon Monitoring States
  const [daemonActive, setDaemonActive] = useState(true);
  const [notifications, setNotifications] = useState<{ id: string; message: string; timestamp: Date }[]>([]);

  // Apply root document level theme class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'light') {
      root.classList.add('theme-light');
      root.classList.remove('theme-dark');
    } else {
      root.classList.add('theme-dark');
      root.classList.remove('theme-light');
    }
  }, [theme]);

  // Scheduler Pipeline ticks: checks every 4s for elapsed scheduled content slots
  useEffect(() => {
    if (!daemonActive) return;

    const interval = setInterval(() => {
      const nowMs = Date.now();
      
      setPosts((prevPosts) => {
        let updated = false;
        const nextPosts = prevPosts.map((post) => {
          if (post.status === 'scheduled' && post.scheduledTime) {
            const plannedTime = new Date(post.scheduledTime).getTime();
            
            if (plannedTime <= nowMs) {
              updated = true;
              
              // Generate proper high-fidelity random metrics for this post
              const views = Math.floor(Math.random() * 25000) + 1200;
              const likes = Math.floor(views * (0.05 + Math.random() * 0.1));
              const comments = Math.floor(views * (0.01 + Math.random() * 0.03));
              const shares = Math.floor(likes * (0.04 + Math.random() * 0.08));
              const leads = Math.floor(views * 0.003) + 2;

              // Append a real-time responsive toast notification
              const newNotif = {
                id: `cron-${Date.now()}-${Math.random()}`,
                message: `⏰ [Auto-Broadcaster] Campaign "${post.title || 'Untitled'}" is now LIVE on ${post.platforms.map(p => p.toUpperCase()).join(', ')}! +${leads} CRM leads captured.`,
                timestamp: new Date()
              };
              setNotifications(prev => [newNotif, ...prev]);

              // Update individual lead records & client ledger
              generateMockLeadsForPublishedPost(post, leads);
              setClients((prevClients) => 
                prevClients.map((c) => c.id === post.clientId ? { ...c, leadsCount: c.leadsCount + leads } : c)
              );

              return {
                ...post,
                status: 'published' as const,
                publishedTime: new Date().toISOString(),
                metrics: {
                  views,
                  likes,
                  comments,
                  shares,
                  leads
                }
              };
            }
          }
          return post;
        });

        return updated ? nextPosts : prevPosts;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [daemonActive]);

  // Handler to release all pending scheduled content slots for the active client immediately
  const handleForcePublishAll = () => {
    const clientScheduled = posts.filter(p => p.clientId === activeClient.id && p.status === 'scheduled');
    if (clientScheduled.length === 0) return;

    setPosts((prevPosts) => {
      return prevPosts.map((post) => {
        if (post.clientId === activeClient.id && post.status === 'scheduled') {
          const views = Math.floor(Math.random() * 30000) + 2500;
          const likes = Math.floor(views * 0.07);
          const comments = Math.floor(views * 0.015);
          const shares = Math.floor(likes * 0.05);
          const leads = Math.floor(views * 0.004) + 3;

          const newNotif = {
            id: `manual-all-${Date.now()}-${Math.random()}`,
            message: `🚀 [Manual Release] Deployed scheduled campaign "${post.title || 'Untitled'}"! Captured +${leads} CRM leads.`,
            timestamp: new Date()
          };
          setNotifications(prev => [newNotif, ...prev]);

          // Update individual lead records & client ledger
          generateMockLeadsForPublishedPost(post, leads);
          setClients((prevClients) => 
            prevClients.map((c) => c.id === post.clientId ? { ...c, leadsCount: c.leadsCount + leads } : c)
          );

          return {
            ...post,
            status: 'published' as const,
            publishedTime: new Date().toISOString(),
            metrics: {
              views,
              likes,
              comments,
              shares,
              leads
            }
          };
        }
        return post;
      });
    });
  };

  // Handler to release a single selected post immediately
  const handlePublishSingleNow = (postId: string) => {
    setPosts((prevPosts) => {
      return prevPosts.map((post) => {
        if (post.id === postId && post.status === 'scheduled') {
          const views = Math.floor(Math.random() * 15000) + 1500;
          const likes = Math.floor(views * 0.08);
          const comments = Math.floor(views * 0.02);
          const shares = Math.floor(likes * 0.06);
          const leads = Math.floor(views * 0.005) + 2;

          const newNotif = {
            id: `manual-single-${Date.now()}-${Math.random()}`,
            message: `🚀 [Manual Release] Deployed campaign "${post.title || 'Untitled'}"! Captured +${leads} CRM leads.`,
            timestamp: new Date()
          };
          setNotifications(prev => [newNotif, ...prev]);

          // Update individual lead records & client ledger
          generateMockLeadsForPublishedPost(post, leads);
          setClients((prevClients) => 
            prevClients.map((c) => c.id === post.clientId ? { ...c, leadsCount: c.leadsCount + leads } : c)
          );

          return {
            ...post,
            status: 'published' as const,
            publishedTime: new Date().toISOString(),
            metrics: {
              views,
              likes,
              comments,
              shares,
              leads
            }
          };
        }
        return post;
      });
    });
  };

  // Real-time drafting state to sync Composer and Previews
  const [draftTitle, setDraftTitle] = useState('Pizza Launch Promo');
  const [draftCaption, setDraftCaption] = useState('Indulge in our exquisite new signature pizza range with fresh truffle & prosciutto, available now across all outlets! Try it today at prachar24.com');
  const [draftMediaUrl, setDraftMediaUrl] = useState('https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80');
  const [draftThumbnailUrl, setDraftThumbnailUrl] = useState('');
  const [draftMediaType, setDraftMediaType] = useState<'image' | 'video' | 'news' | 'text'>('image');
  const [activeConnectedPlatforms, setActiveConnectedPlatforms] = useState<string[]>(['instagram', 'youtube']);
  
  // Controls terminal uploader simulator
  const [publishingPost, setPublishingPost] = useState<Partial<SocialPost> | null>(null);

  // Tab state for the workspace: publishing center vs CRM Client list vs analytics graph vs Ask Socio vs CMS Admin
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'publish' | 'crm' | 'analytics' | 'ask-socio' | 'admin-blogs'>('publish');

  // Find currently active client
  const activeClient = clients.find((c) => c.id === activeClientId) || clients[0];

  const handleSelectClient = (clientId: string) => {
    setActiveClientId(clientId);
    // Grab last post as template to populate drafts or load nice dummy texts
    const clientPosts = posts.filter(p => p.clientId === clientId);
    if (clientPosts.length > 0) {
      setDraftTitle(clientPosts[0].title || 'Special Promotion');
      setDraftCaption(clientPosts[0].caption || '');
      setDraftMediaUrl(clientPosts[0].mediaUrl || '');
      setDraftThumbnailUrl(clientPosts[0].thumbnailUrl || '');
      setDraftMediaType(clientPosts[0].mediaType || 'image');
    } else {
      setDraftTitle('Introducing Our Campaign');
      setDraftCaption(`Contact us or explore our portal for updates. Brand Name: ${clients.find(c => c.id === clientId)?.name || 'Campaign'}`);
      setDraftMediaUrl('https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80');
      setDraftThumbnailUrl('');
      setDraftMediaType('image');
    }
  };

  const handleAddClient = (newClient: ClientProfile) => {
    setClients((prev) => [...prev, newClient]);
    setActiveClientId(newClient.id);
  };

  const handleRemoveClient = (clientId: string) => {
    const remaining = clients.filter((c) => c.id !== clientId);
    if (remaining.length > 0) {
      setClients(remaining);
      setActiveClientId(remaining[0].id);
    }
  };

  const handleUpdateClientPlatforms = (clientId: string, updatedPlatforms: SocialPlatformConfig[]) => {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, platforms: updatedPlatforms } : c))
    );
  };

  // Live simulation update for client leads inside our list table
  const handleIncrementClientLeads = (clientId: string) => {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, leadsCount: c.leadsCount + 1 } : c))
    );
  };

  // Triggered when client hits "Publish to All Channels"
  const handlePublishNowTrigger = (postData: {
    title: string;
    caption: string;
    mediaUrl: string;
    thumbnailUrl?: string;
    mediaType: 'image' | 'video' | 'news' | 'text';
    platforms: string[];
    scheduledTime?: string;
  }) => {
    if (postData.scheduledTime) {
      // Add immediately to scheduled queue list
      const scheduledPost: SocialPost = {
        id: `post-${Date.now()}`,
        clientId: activeClient.id,
        title: postData.title,
        caption: postData.caption,
        mediaUrl: postData.mediaUrl,
        thumbnailUrl: postData.thumbnailUrl,
        mediaType: postData.mediaType,
        platforms: postData.platforms as any,
        status: 'scheduled',
        scheduledTime: postData.scheduledTime,
      };
      setPosts((prev) => [scheduledPost, ...prev]);
    } else {
      // Trigger live multi-platform uploader visualizer!
      setPublishingPost({
        clientId: activeClient.id,
        title: postData.title,
        caption: postData.caption,
        mediaUrl: postData.mediaUrl,
        thumbnailUrl: postData.thumbnailUrl,
        mediaType: postData.mediaType,
        platforms: postData.platforms as any,
      });
    }
  };

  // simulator finish callback
  const handleSimulatorComplete = (finalPost: SocialPost) => {
    setPosts((prev) => [finalPost, ...prev]);
    // Also increment client active CRM leads on successful real-time simulation deploy
    if (finalPost.metrics?.leads) {
      // Update individual lead records & client ledger
      generateMockLeadsForPublishedPost(finalPost, finalPost.metrics.leads);
      setClients((prev) =>
        prev.map((c) => (c.id === activeClient.id ? { ...c, leadsCount: c.leadsCount + (finalPost.metrics?.leads || 1) } : c))
      );
    }
    setPublishingPost(null);
  };

  // deletes scheduled items
  const handleDeletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  // presets loading: click "repost" on history items loads it back into publisher!
  const handleRepostTemplate = (post: SocialPost) => {
    setDraftTitle(post.title || 'New campaign update');
    setDraftCaption(post.caption);
    setDraftMediaUrl(post.mediaUrl || '');
    setDraftThumbnailUrl(post.thumbnailUrl || '');
    setDraftMediaType(post.mediaType);
    window.scrollTo({ top: 380, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* GLOBAL BRAND HEADER BAR */}
      <header id="global-header-bar" className="bg-slate-900 border-b border-slate-800/80 px-4 py-2.5 md:px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1.5">
          
          {/* Logo Brand Title with newly requested taglines */}
          <div className="flex items-center gap-3 animate-fade-in">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950 shrink-0 flex items-center justify-center shadow-lg shadow-indigo-950/20">
              <img 
                src="/src/assets/images/social_handle_logo_1779309058390.png" 
                alt="Social Handle Logo" 
                className="w-full h-full object-cover animate-fade-in" 
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="text-sm md:text-base font-black tracking-normal text-white font-sans flex flex-wrap items-center gap-1.5 leading-none">
                <strong className="font-extrabold text-white tracking-tight uppercase">social handle</strong>
                <span className="text-[8px] md:text-[9px] bg-indigo-600 px-1.5 py-0.5 rounded text-white font-bold leading-none uppercase tracking-wider ml-1">
                  CRM OMS
                </span>
              </h1>
              <p className="text-[10px] text-indigo-400 font-bold tracking-wide mt-1">
                one app for Digital marketing
              </p>
            </div>
          </div>

          {/* Three Column Mode Workspace Switches - dependent on user status */}
          {user && (
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 overflow-x-auto shrink-0 max-w-full gap-1">
              <button
                id="switch-workspace-publish"
                onClick={() => setActiveWorkspaceTab('publish')}
                className={`px-3 md:px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 select-none cursor-pointer shrink-0 ${
                  activeWorkspaceTab === 'publish'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Publisher Desk</span>
              </button>
              
              <button
                id="switch-workspace-crm"
                onClick={() => setActiveWorkspaceTab('crm')}
                className={`px-3 md:px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 select-none cursor-pointer shrink-0 ${
                  activeWorkspaceTab === 'crm'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>CRM Client Directory</span>
              </button>
              
              <button
                id="switch-workspace-analytics"
                onClick={() => setActiveWorkspaceTab('analytics')}
                className={`px-3 md:px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 select-none cursor-pointer shrink-0 ${
                  activeWorkspaceTab === 'analytics'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Impact Reports</span>
              </button>
              
              <button
                id="switch-workspace-ask-socio"
                onClick={() => setActiveWorkspaceTab('ask-socio')}
                className={`px-3 md:px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 select-none cursor-pointer shrink-0 ${
                  activeWorkspaceTab === 'ask-socio'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-indigo-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>Ask Socio</span>
              </button>

              {(user.role === 'admin' || user.role === 'client') && (
                <button
                  id="switch-workspace-admin-blogs"
                  onClick={() => setActiveWorkspaceTab('admin-blogs')}
                  className={`px-3 md:px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 select-none cursor-pointer shrink-0 ${
                    activeWorkspaceTab === 'admin-blogs'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-indigo-300'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Website & App CMS</span>
                </button>
              )}
            </div>
          )}

          {/* Domain name, App Theme Switcher, and Member Badge */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-2 bg-slate-950/70 rounded-xl px-3 py-1.5 border border-slate-805">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-[9px] font-mono font-black tracking-widest text-[#a5b4fc] uppercase leading-none">
                SECURE PORTAL NODE: active
              </span>
            </div>

            {/* App Theme Toggle Button */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex items-center gap-2 bg-slate-950 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 px-3 py-1.5 rounded-xl transition select-none cursor-pointer text-xs font-bold leading-normal font-sans shrink-0"
              title="Toggle application style mode"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-[11px]">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="text-[11px]">Dark Mode</span>
                </>
              )}
            </button>

            {/* Signed-in member badge & logout trigger */}
            {user && (
              <div className="flex items-center gap-2 bg-slate-950/90 px-3 py-1 rounded-xl border border-slate-800 text-left shrink-0">
                <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-[9px] font-mono uppercase font-black text-white shrink-0">
                  {user.name ? user.name[0] : 'U'}
                </div>
                <div className="text-left hidden md:block">
                  <p className="text-[9.5px] font-bold text-slate-100 leading-none truncate max-w-[90px]">{user.name}</p>
                  <p className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5 tracking-wider">{user.role}</p>
                </div>
                
                <button
                  onClick={() => {
                    setUser(null);
                    setActiveWorkspaceTab('publish');
                  }}
                  className="ml-1 p-1 text-slate-400 hover:text-red-405 hover:text-red-400 transition cursor-pointer"
                  title="Sign out of secured OMS console"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* NOTIFICATIONS DISMISSIBLE REAL-TIME ALERTS */}
      {notifications.length > 0 && (
        <div className="max-w-7xl w-full mx-auto px-4 md:px-6 pt-4 space-y-2">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className="p-3 bg-slate-900 border-l-4 border-indigo-500 rounded-r-xl flex items-start justify-between gap-3 shadow-lg transition-all animate-bounce-subtle"
            >
              <div className="flex gap-2.5 items-start text-xs">
                <Bell className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-slate-200 font-semibold leading-relaxed">
                    {notif.message}
                  </p>
                  <span className="text-[9px] text-slate-500 font-mono">
                    System Time Tracker: {notif.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setNotifications((prev) => prev.filter((n) => n.id !== notif.id))}
                className="text-slate-400 hover:text-white transition rounded p-0.5 focus:outline-none cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}


      {/* SECURE SECURED GATEWAY FOR MEMBERS */}
      {!user ? (
        <main className="flex-grow flex items-center justify-center py-12">
          <AdminClientAuth
            clients={clients}
            onLogin={(role, clientId, name) => {
              setUser({ role, clientId, name: name || 'Secure Member' });
              if (clientId) {
                setActiveClientId(clientId);
              }
            }}
          />
        </main>
      ) : (
        <>
          {/* CLIENT / BRAND SWITCHER CRM CONTROL */}
          <ClientSwitcher
            clients={user.role === 'client' ? clients.filter((c) => c.id === user.clientId) : clients}
            activeClientId={activeClientId}
            onSelectClient={handleSelectClient}
            onAddClient={handleAddClient}
            onRemoveClient={handleRemoveClient}
            onUpdateClientPlatforms={handleUpdateClientPlatforms}
          />

          {/* PRIMARY WORKSPACE MAIN FRAME */}
          <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6 animate-fade-in font-sans pb-16">
        
        {activeWorkspaceTab === 'publish' && (
          /* TAB 1: Unified Publisher and live Preview screens */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Column: Publisher Box and instruction widgets */}
            <div className="lg:col-span-7 space-y-6">
              {/* Info text box explaining the live updates */}
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
                <h3 className="text-xs font-extrabold text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-indigo-400" /> 
                  Platform Synced Broadcaster Workspace
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Compose single or multi-platform digital drafts below. Enter video thumbnail URLs or browse demo presets. Try pasting titles and text details to see them adjust immediately in our mobile view simulator on the right.
                </p>
              </div>

              {/* Composition block */}
              <PostComposer
                client={activeClient}
                onPublishNow={handlePublishNowTrigger}
              />
            </div>

            {/* Right Column: Live Simulator Previews */}
            <div className="lg:col-span-5 space-y-6">
              <PostPreviews
                client={activeClient}
                title={draftTitle}
                caption={draftCaption}
                mediaUrl={draftMediaUrl}
                thumbnailUrl={draftThumbnailUrl}
                mediaType={draftMediaType}
                selectedPlatforms={activeClient.platforms.filter(p => p.isConnected).map(p => p.id)}
              />
              
              {/* Fast drafting box */}
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3.5">
                <h4 className="text-xs font-bold uppercase tracking-wide text-indigo-300">Live Simulator Synchronization Inputs</h4>
                
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Drafting Title</label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-full bg-slate-950 rounded-lg p-2 text-xs border border-slate-800 text-slate-200 outline-none focus:border-indigo-500"
                    placeholder="Campaign topic/headline..."
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Drafting Plaintext Description</label>
                  <textarea
                    rows={2}
                    value={draftCaption}
                    onChange={(e) => setDraftCaption(e.target.value)}
                    className="w-full bg-slate-950 rounded-lg p-2 text-xs border border-slate-800 text-slate-200 outline-none focus:border-indigo-500 leading-normal"
                    placeholder="Write detailed tagline structure..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1 font-mono">Draft Model Type</label>
                    <select
                      value={draftMediaType}
                      onChange={(e) => setDraftMediaType(e.target.value as any)}
                      className="w-full bg-slate-950 rounded-lg p-2 text-xs border border-slate-800 text-slate-300"
                    >
                      <option value="image">📸 Image Post</option>
                      <option value="video">🎥 Reels Video</option>
                      <option value="news">📰 News Article</option>
                      <option value="text">💬 Text Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1 text-slate-400">Media file Link</label>
                    <input
                      type="text"
                      value={draftMediaUrl}
                      onChange={(e) => setDraftMediaUrl(e.target.value)}
                      className="w-full bg-slate-950 rounded-lg p-2 text-xs border border-slate-800 text-slate-300"
                      placeholder="Paste .png / .jpg..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section: Campaigns deployment history posts queue list */}
            <div className="lg:col-span-12">
              <SocialQueue
                posts={posts}
                activeClientId={activeClient.id}
                onDeletePost={handleDeletePost}
                onRepost={handleRepostTemplate}
                daemonActive={daemonActive}
                onToggleDaemon={() => setDaemonActive(prev => !prev)}
                onForcePublishAll={handleForcePublishAll}
                onPublishSingleNow={handlePublishSingleNow}
              />
            </div>

          </div>
        )}

        {activeWorkspaceTab === 'crm' && (
          /* TAB 2: CRM Hub & SQL templates */
          <CrmHub
            clients={clients}
            posts={posts}
            activeClientId={activeClientId}
            onSelectClient={handleSelectClient}
            onRemoveClient={handleRemoveClient}
            onAddClient={handleAddClient}
            onIncrementClientLeads={handleIncrementClientLeads}
            leads={leads}
            onAddManualLead={handleManualLeadAdd}
          />
        )}

        {activeWorkspaceTab === 'analytics' && (
          /* TAB 3: Growth charts insights rendering */
          <div className="bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-800 space-y-5">
            <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 font-sans">
                  Digital Marketing Performance Insights
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Track organic stats, audience reach, likes, and leads statuses for {activeClient.name} in standard time-frames.
                </p>
              </div>

              <div className="flex gap-1.5">
                {activeClient.platforms.map((p) => {
                  if (!p.isConnected) return null;
                  return (
                    <span
                      key={p.id}
                      className="px-2 py-0.5 rounded bg-slate-950 text-[9px] font-bold text-slate-305 text-slate-300 border border-slate-800 capitalize"
                    >
                      {p.id === 'twitter' ? 'X' : p.id}
                    </span>
                  );
                })}
              </div>
            </div>

            <AnalyticsDashboard client={activeClient} posts={posts} />
          </div>
        )}

        {activeWorkspaceTab === 'ask-socio' && (
          /* NEW FEATURE: Ask Socio trend analysis & actionable generation engine */
          <AskSocio
            client={activeClient}
            onApplyDraft={(title, caption) => {
              setDraftTitle(title);
              setDraftCaption(caption);
              setActiveWorkspaceTab('publish');
              // Smooth scroll user to Composer section
              setTimeout(() => {
                const composerEl = document.getElementById('composition-title-field') || document.getElementById('composer-block-container');
                if (composerEl) {
                  composerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                  window.scrollTo({ top: 380, behavior: 'smooth' });
                }
              }, 100);

              const newNotif = {
                id: `draft-apply-${Date.now()}`,
                message: `✨ Loaded Socio AI campaign "${title}" into the Publisher Composer workspace. Sync and modify it below!`,
                timestamp: new Date()
              };
              setNotifications(prev => [newNotif, ...prev]);
            }}
          />
        )}

        {/* SECURE ADMIN CMS TAB PANEL */}
        {activeWorkspaceTab === 'admin-blogs' && (user?.role === 'admin' || user?.role === 'client') && (
          <div className="bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-800 space-y-6 animate-fade-in font-sans">
            <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-indigo-400 font-sans flex items-center gap-2">
                  <Globe className="w-5 h-5 text-indigo-400" />
                  Website CMS & Administration Portal
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Manage independent website logins, link remote administrative CMS portals, and inspect live omnichannel web blog publications.
                </p>
              </div>

              <button
                onClick={() => setIsAddingWebsite(!isAddingWebsite)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer select-none"
              >
                <Plus className="w-4 h-4" />
                <span>Link Website Login</span>
              </button>
            </div>

            {/* Register Website login card */}
            {isAddingWebsite && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!websiteDomain || !websiteEmail || !websitePassword) return;
                  const newWeb = {
                    id: `web-${Date.now()}`,
                    domain: websiteDomain,
                    type: websiteCMS,
                    status: 'connected',
                    adminUser: websiteEmail.split('@')[0],
                  };
                  setAdminWebsites([...adminWebsites, newWeb]);
                  setWebsiteDomain('');
                  setWebsiteEmail('');
                  setWebsitePassword('');
                  setIsAddingWebsite(false);
                }}
                className="p-5 bg-slate-950 rounded-2xl border border-indigo-900/30 space-y-4 text-left font-sans"
              >
                <h4 className="text-xs uppercase font-extrabold text-indigo-300">
                  Register Secure Website Administrator Credentials
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 font-mono">Website Domain</label>
                    <input
                      type="text"
                      required
                      placeholder="corporate-blog.live"
                      value={websiteDomain}
                      onChange={(e) => setWebsiteDomain(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500 font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 font-mono">CMS Engine Type</label>
                    <select
                      value={websiteCMS}
                      onChange={(e) => setWebsiteCMS(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500 font-sans cursor-pointer"
                    >
                      <option value="WordPress">WordPress Core</option>
                      <option value="Custom CMS">Custom React CMS</option>
                      <option value="Shopify">Shopify Store</option>
                      <option value="Magento">Adobe Commerce (Magento)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 font-mono">Admin Email</label>
                    <input
                      type="email"
                      required
                      placeholder="admin@domain.com"
                      value={websiteEmail}
                      onChange={(e) => setWebsiteEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500 font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 font-mono">Access Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={websitePassword}
                      onChange={(e) => setWebsitePassword(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500 font-sans"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingWebsite(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition font-sans"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer selection:bg-indigo-900 font-sans"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Connect Domain Access</span>
                  </button>
                </div>
              </form>
            )}

            {/* List of Connected Domain logins */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {adminWebsites.map((web) => (
                <div key={web.id} className="p-4 bg-slate-950 rounded-2xl border border-slate-850 space-y-3 font-sans text-left">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-xs">
                        🌐
                      </div>
                      <div className="text-left font-sans">
                        <h4 className="text-xs font-bold text-slate-100">{web.domain}</h4>
                        <span className="text-[9px] bg-slate-900 text-indigo-300 font-mono py-0.5 px-1.5 rounded border border-slate-800 uppercase mt-0.5 inline-block">
                          {web.type}
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[9px] font-bold">
                      {web.status}
                    </span>
                  </div>

                  <div className="border-t border-slate-900 pt-2.5 text-[11px] space-y-1 text-slate-400 text-left">
                    <p className="flex justify-between">
                      <span>Admin User:</span>
                      <span className="font-mono text-slate-200">{web.adminUser}</span>
                    </p>
                    <p className="flex justify-between">
                      <span>OMS Sync Protocol:</span>
                      <span className="font-mono text-indigo-300 font-semibold uppercase">API Connected</span>
                    </p>
                  </div>

                  <div className="flex gap-2 pt-1 font-sans">
                    <button
                      type="button"
                      onClick={() => {
                        const conf = window.confirm(`Logout from website ${web.domain}?`);
                        if (conf) {
                          setAdminWebsites(adminWebsites.filter(w => w.id !== web.id));
                        }
                      }}
                      className="w-full py-1.5 bg-red-600/15 hover:bg-red-600 hover:text-white border border-red-500/10 text-red-400 rounded-lg text-[10px] font-bold cursor-pointer transition"
                    >
                      Disconnect Portal Login
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Simulated Live CMS published articles table */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-3 font-sans text-left">
              <div className="flex items-center justify-between font-sans">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                  Published Website Article Catalogue
                </span>
                <span className="text-[9px] font-mono text-slate-500 bg-slate-900 py-0.5 px-2 rounded">
                  Pipeline Status: wordpress/custom engines
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-900 text-[10px] font-semibold text-slate-500 uppercase font-mono">
                      <th className="py-2.5 px-3">Headline Title</th>
                      <th className="py-2.5 px-3 font-sans">Synced Domain Link</th>
                      <th className="py-2.5 px-3 font-sans">Audit Date</th>
                      <th className="py-2.5 px-3 font-sans">Page-Views</th>
                      <th className="py-2.5 px-3 font-sans">Conversion Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 text-slate-300">
                    {posts
                      .filter((p) => p.status === 'published' && p.platforms.includes('website'))
                      .map((p) => {
                        const clin = clients.find((c) => c.id === p.clientId);
                        return (
                          <tr key={p.id} className="hover:bg-slate-900/30 transition">
                            <td className="py-2.5 px-3 font-bold text-slate-100 max-w-[200px] truncate animate-fade-in" title={p.title}>
                              {p.title || 'Untitled Web Campaign'}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] text-indigo-400">
                              {clin?.platforms?.find(p => p.id === 'website')?.handle || 'corporate.web'}
                            </td>
                            <td className="py-2.5 px-3 text-[11px] text-slate-400">
                              {p.publishedTime ? new Date(p.publishedTime).toLocaleDateString() : 'Today'}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] font-bold text-slate-200">
                              {p.metrics?.views?.toLocaleString() || '4,500'}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] font-bold text-emerald-400">
                              +{p.metrics?.leads || 8} leads generated
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </main>
    </>
  )}

      {/* TERMINAL UPLOADER MODAL SIMULATION */}
      {publishingPost && (
        <UploadSimulator
          post={publishingPost}
          brandName={activeClient.name}
          onClose={() => setPublishingPost(null)}
          onComplete={handleSimulatorComplete}
        />
      )}

      {/* GLOBAL FOOTER */}
      <footer className="border-t border-slate-900 py-10 px-4 bg-slate-950 text-slate-500 font-sans text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          <div className="md:col-span-4 space-y-2 text-center md:text-left">
            <p className="text-sm font-black text-slate-200 tracking-wide uppercase">
              social handle
            </p>
            <p className="text-[10px] text-indigo-400 font-medium tracking-wide">
              one app for Digital marketing
            </p>
            <p className="text-[9px] text-slate-600 font-mono tracking-wider pt-1">
              OMS SYSTEM // ALL WORKSPACES OPERATIONAL // PIPELINE 2.5 ACTIVE
            </p>
          </div>

          <div className="md:col-span-5 space-y-2 text-center md:text-left border-t md:border-t-0 border-slate-900 pt-6 md:pt-0">
            <h4 className="text-[10px] uppercase font-bold tracking-widest text-indigo-455 text-indigo-400">
              About Us
            </h4>
            <p className="text-[11.5px] leading-relaxed text-slate-400 font-normal">
              Social Handle by parchar24.com is an all-in-one unified Digital Marketing and CRM command center. Designed to streamline client asset management, automate performance tracking across prominent social networks, and empower creators with cutting-edge AI-driven content generation strategies.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-center md:text-right border-t md:border-t-0 border-slate-900 pt-6 md:pt-0">
            <h4 className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
              Contact Channels
            </h4>
            <div className="space-y-1 text-slate-300 text-xs">
              <p className="flex items-center justify-center md:justify-end gap-1">
                <span className="text-[11px]">📞 Phone:</span>
                <span className="font-mono font-bold text-white selection:bg-indigo-900">+91-9470000241</span>
              </p>
              <p className="flex items-center justify-center md:justify-end gap-1">
                <span className="text-[11px]">✉️ Email:</span>
                <a href="mailto:support@socialhandle.in" className="font-mono font-bold text-indigo-400 hover:underline">
                  support@socialhandle.in
                </a>
              </p>
            </div>
          </div>

        </div>
      </footer>
    </div>
  );
}
