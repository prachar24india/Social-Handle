import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Loader2, Sparkles, Network, FileClock, Terminal, Check, Globe, Database, Server } from 'lucide-react';
import { SocialPost } from '../types';

interface UploadSimulatorProps {
  post: Partial<SocialPost>;
  onClose: () => void;
  onComplete: (publishedPost: SocialPost) => void;
  brandName: string;
}

interface PlatformProgress {
  id: string;
  name: string;
  progress: number;
  status: 'idle' | 'active' | 'success' | 'failed';
  currentStep: string;
}

export default function UploadSimulator({ post, onClose, onComplete, brandName }: UploadSimulatorProps) {
  const [currentOverallStep, setCurrentOverallStep] = useState<'auth' | 'compress' | 'supabase_db' | 'upload' | 'success'>('auth');
  const [overallProgress, setOverallProgress] = useState(0);
  const [logLines, setLogLines] = useState<string[]>([]);
  const [platformProgresses, setPlatformProgresses] = useState<PlatformProgress[]>([]);

  // Initialize selected platforms
  const selectedPlatforms = post.platforms || [];

  useEffect(() => {
    // Populate platform rows
    const list: PlatformProgress[] = selectedPlatforms.map((p) => ({
      id: p,
      name: p === 'youtube' ? 'YouTube Shorts' : p === 'twitter' ? 'X / Twitter' : p === 'website' ? 'Brand Website' : p === 'app' ? 'Mobile App' : p.charAt(0).toUpperCase() + p.slice(1),
      progress: 0,
      status: 'idle',
      currentStep: 'OAuth handshake pending...',
    }));
    setPlatformProgresses(list);

    addLog('Initializing multi-platform broadcasting pipeline via parchar24.com ...');
    addLog(`Preparing assets for brand: "${brandName}"`);
    addLog(`Campaign Title Ref: "${post.title || 'Untitled Launch'}"`);
    addLog(`Payload: caption length (${post.caption?.length || 0} chars), attachment (${post.mediaType})`);
  }, []);

  const addLog = (text: string) => {
    setLogLines((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${text}`]);
  };

  // Run the multi-stage simulation with timers
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (currentOverallStep === 'auth') {
      timer = setTimeout(() => {
        addLog('Exchanging secure OAuth client credentials & keys...');
        addLog('Handshaking complete. Platform application authorizations verified.');

        // Update platform rows
        setPlatformProgresses((prev) =>
          prev.map((p) => ({
            ...p,
            status: 'active',
            currentStep: 'OAuth connection established',
          }))
        );

        setCurrentOverallStep('compress');
        setOverallProgress(20);
      }, 1200);
    } else if (currentOverallStep === 'compress') {
      timer = setTimeout(() => {
        addLog('Executing client-side asset compression module...');
        
        if (post.mediaType === 'video') {
          addLog('H.264/AAC media compressor: downsampling video bitrates (Target: max 12mbps, 1080p, 60fps)...');
          addLog('Compression ratio: 68% file size reduction. Audio normalized.');
        } else if (post.mediaType === 'image') {
          addLog('WebP image compressor: scaling resolution to max 1200px, quality ratio 82%...');
          addLog('Optimized file footprint: 4.2 MB -> 450 KB (High fidelity response retained).');
        } else if (post.mediaType === 'news') {
          addLog('Structuring metadata headers into formatted schema payload...');
        } else {
          addLog('Pure static text campaign detected. Bypassing compressor.');
        }

        addLog('Asset pre-optimization pipeline successfully compiled.');
        setCurrentOverallStep('supabase_db');
        setOverallProgress(40);
      }, 1500);
    } else if (currentOverallStep === 'supabase_db') {
      timer = setTimeout(() => {
        addLog('Connecting to Supabase Storage & Database instances...');
        
        if (post.mediaUrl && post.mediaType !== 'text') {
          addLog('Invoking Supabase Client: supabase.storage.from("media_assets").upload()...');
          addLog(`Caching media bundle to bucket path: 'public/campaigns/${Date.now()}_asset.webp'`);
        } else {
          addLog('Skipping storage upload (Text only post).');
        }
        
        addLog('Supabase Storage secure handshake established. Response: Status 200 OK');
        addLog('Executing SQL Campaign transaction insert:');
        addLog(`INSERT INTO social_campaigns_logs (title, caption, media_url, media_type, platforms_targeted, leads_count) VALUES ('${post.title || 'SaaS update'}', '${post.caption?.substring(0,25)}...', '${post.mediaUrl || ''}', '${post.mediaType}', ARRAY[...], 0);`);
        addLog('Supabase Postgres transaction committed. Indexed record row recorded.');

        setCurrentOverallStep('upload');
        setOverallProgress(60);
      }, 1500);
    } else if (currentOverallStep === 'upload') {
      // Start increasing individual platform progress levels simultaneously
      let currentPercent = 60;
      const interval = setInterval(() => {
        setPlatformProgresses((prev) => {
          let allSuccess = true;
          const next = prev.map((p) => {
            if (p.progress >= 100) return p;
            allSuccess = false;

            const increment = Math.floor(Math.random() * 25) + 15;
            const newProg = Math.min(p.progress + increment, 100);

            let step = 'Transmitting data buffers...';
            if (newProg >= 100) {
              step = 'Completed! API published successfully.';
            } else if (newProg > 75) {
              step = p.id === 'instagram' ? 'Pushing media container node...' :
                     p.id === 'youtube' ? 'Committing tag metadata...' :
                     p.id === 'twitter' ? 'Injecting tweet index stream...' :
                     p.id === 'linkedin' ? 'Registering organizational article...' :
                     p.id === 'facebook' ? 'Creating social graph feed object...' :
                     p.id === 'website' ? 'Rebuilding newsroom index...' :
                     'Injecting push alert message...';
            } else if (newProg > 40) {
              step = 'Streaming optimized assets...';
            }

            return {
              ...p,
              progress: newProg,
              status: newProg >= 100 ? 'success' : 'active',
              currentStep: step,
            };
          });

          if (allSuccess) {
            clearInterval(interval);
            addLog('Simultaneous multi-platform publishing complete!');
            addLog('Consolidating organic URLs & indexing responses.');
            setCurrentOverallStep('success');
            setOverallProgress(100);
          }

          return next;
        });
      }, 400);

      return () => clearInterval(interval);
    }
  }, [currentOverallStep]);

  const handleFinish = () => {
    // Generate mock successfully published post
    const publishedPost: SocialPost = {
      id: `post-${Date.now()}`,
      clientId: post.clientId || '',
      title: post.title || 'New Announcement',
      caption: post.caption || '',
      mediaUrl: post.mediaUrl,
      mediaType: post.mediaType || 'text',
      platforms: selectedPlatforms as any,
      status: 'published',
      publishedTime: new Date().toISOString(),
      metrics: {
        likes: Math.floor(Math.random() * 60) + 12,
        shares: Math.floor(Math.random() * 15),
        views: post.mediaType === 'video' ? Math.floor(Math.random() * 800) + 300 : Math.floor(Math.random() * 300) + 50,
        comments: Math.floor(Math.random() * 8) + 1,
        leads: Math.floor(Math.random() * 3) + 1 // New organic CRM Leads tracked !
      },
    };

    onComplete(publishedPost);
  };

  const getPlatformIconColor = (id: string) => {
    switch (id) {
      case 'instagram': return 'bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-650 bg-pink-500';
      case 'youtube': return 'bg-red-650 bg-red-650';
      case 'twitter': return 'bg-slate-950 border border-slate-800';
      case 'linkedin': return 'bg-blue-750 bg-blue-700';
      case 'facebook': return 'bg-blue-600';
      case 'website': return 'bg-indigo-650 bg-indigo-600';
      case 'app': return 'bg-emerald-650 bg-emerald-600';
      default: return 'bg-slate-700';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Terminal Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500/80" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <span className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            <span className="text-xs font-mono font-bold text-slate-400 tracking-wider flex items-center gap-1.5 ml-1">
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              UPLOAD NODE CONSOLE // {currentOverallStep.toUpperCase()}
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded bg-indigo-600/10 border border-indigo-500/30 text-[10px] font-mono font-black text-indigo-400">
            SUPABASE SYNCED
          </span>
        </div>

        {/* ProgressBar */}
        <div className="p-5 border-b border-slate-850 bg-slate-950/45">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-bold font-sans">Campaign Streaming State</span>
            <span className="text-sm font-black font-mono text-indigo-400">{overallProgress}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 h-full transition-all duration-300"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1 min-h-[300px]">
          {/* Active Status Banner */}
          {currentOverallStep !== 'success' && (
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-805 flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
              <div>
                <h4 className="text-xs font-bold text-slate-200">
                  {currentOverallStep === 'auth' && 'Performing Multi-platform Handshake...'}
                  {currentOverallStep === 'compress' && 'Compressing Binary Image/Video stream...'}
                  {currentOverallStep === 'supabase_db' && 'Syncing payload to Supabase db...'}
                  {currentOverallStep === 'upload' && 'Piping Campaign Blocks to API targets...'}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Media is compressed client-side and saved into Supabase before channel transmission.</p>
              </div>
            </div>
          )}

          {/* Platforms status listing */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 leading-none">
              <Server className="w-4 h-4 text-indigo-400" />
              Marketing channels pipeline
            </h4>
            <div className="space-y-2.5">
              {platformProgresses.map((p) => (
                <div key={p.id} className="p-3 bg-slate-950/40 rounded-xl border border-slate-805 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-6 h-6 rounded flex items-center justify-center font-bold text-[10px] text-white ${getPlatformIconColor(p.id)}`}>
                        {p.name[0]}
                      </div>
                      <span className="text-xs font-bold text-slate-200 capitalize">{p.name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 font-mono italic">{p.currentStep}</span>
                      {p.status === 'success' ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-0.5 font-sans">
                          <Check className="w-2.5 h-2.5" /> Synced
                        </span>
                      ) : p.status === 'active' ? (
                        <span className="text-[10px] font-mono text-indigo-400 font-bold">{p.progress}%</span>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-650">Ready</span>
                      )}
                    </div>
                  </div>

                  <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-350 ${p.status === 'success' ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dev Terminal logs lines */}
          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl font-mono text-[9px] leading-relaxed text-slate-400 max-h-36 overflow-y-auto">
            {logLines.map((line, idx) => (
              <div key={idx} className="hover:text-slate-200 transition">
                {line}
              </div>
            ))}
          </div>

          {/* Success Summary block */}
          <AnimatePresence>
            {currentOverallStep === 'success' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-5 bg-gradient-to-br from-indigo-950/10 via-emerald-950/10 to-slate-900/40 rounded-2xl border-2 border-emerald-500/30 text-center space-y-3.5"
              >
                <div className="w-12 h-12 bg-emerald-500/15 text-emerald-400 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-500/5">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-150 text-white flex items-center justify-center gap-1.5">
                    Supabase and Channels Fully Synced!
                    <Sparkles className="w-4 h-4 text-amber-400" />
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-normal">
                    Media files have been compressed on-the-fly, uploaded to Supabase Storage, and reference records locked inside Postgres 'social_campaigns_logs' table!
                  </p>
                </div>

                {/* Simulated URL Verification boxes */}
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 text-left">
                  <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-widest block mb-2 font-display">Target Network Verification Endpoints</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedPlatforms.map((plat) => (
                      <span
                        key={plat}
                        className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[9px] text-slate-350 font-mono"
                      >
                        ✅ {plat === 'twitter' ? 'X / Twitter' : plat}: stream.{plat}.com/verified
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footers buttons */}
        <div className="px-5 py-4 bg-slate-950 border-t border-slate-850 flex justify-end gap-2.5">
          {currentOverallStep !== 'success' ? (
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-905 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold rounded-xl border border-slate-800 transition"
            >
              Terminate Node
            </button>
          ) : (
            <button
              id="btn-simulator-complete"
              onClick={handleFinish}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-505 text-white text-xs font-bold rounded-xl shadow-lg transition flex items-center gap-1.5 cursor-pointer font-sans"
            >
              <span>Commit Transactions & Complete</span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
