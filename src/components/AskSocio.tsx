import React, { useState, useEffect } from 'react';
import { ClientProfile } from '../types';
import { Sparkles, Lightbulb, TrendingUp, Hash, ArrowRight, Check, Copy, RefreshCw, Sliders, Target, HelpCircle, AlertCircle } from 'lucide-react';

interface AskSocioProps {
  client: ClientProfile;
  onApplyDraft: (title: string, caption: string) => void;
}

interface TrendingTopic {
  topic: string;
  whyItIsTrending: string;
  confidenceScore: number;
}

interface ContentIdea {
  title: string;
  description: string;
  platformSuggested: string;
  actionableTip: string;
  draftCaptionTemplate: string;
}

interface SocioData {
  trendingTopics: TrendingTopic[];
  popularHashtags: string[];
  contentIdeas: ContentIdea[];
}

export default function AskSocio({ client, onApplyDraft }: AskSocioProps) {
  const [industry, setIndustry] = useState(client.industry || '');
  const [targetAudience, setTargetAudience] = useState(client.targetAudience || 'General public & enthusiasts');
  const [keywords, setKeywords] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socioResult, setSocioResult] = useState<SocioData | null>(null);
  
  // Custom script generator state variables
  const [activeMode, setActiveMode] = useState<'structured' | 'script'>('structured');
  const [scriptText, setScriptText] = useState<string | null>(null);
  const [scriptLoading, setScriptLoading] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  // Clipboard copied status
  const [copiedHashtags, setCopiedHashtags] = useState(false);
  const [copiedIdeaIndex, setCopiedIdeaIndex] = useState<number | null>(null);

  // Sync state if active client shifts
  useEffect(() => {
    setIndustry(client.industry || '');
    setTargetAudience(client.targetAudience || 'General public & enthusiasts');
    setKeywords('');
    setSocioResult(null);
    setScriptText(null);
    setActiveMode('structured');
    setError(null);
  }, [client]);

  const handleQuerySocio = async () => {
    setLoading(true);
    setError(null);
    setActiveMode('structured');
    try {
      const response = await fetch('/api/ask-socio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          industry,
          targetAudience,
          keywords,
          brandName: client.name,
        }),
      });

      if (!response.ok) {
        throw new Error('Our Socio AI model is temporarily busy. Please check again!');
      }

      const resJson = await response.json();
      setSocioResult(resJson);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during content generation.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateScripts = async () => {
    setScriptLoading(true);
    setError(null);
    setScriptText(null);
    setActiveMode('script');
    try {
      const response = await fetch('/api/ask-socio-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: client.id }),
      });

      if (!response.ok) {
        throw new Error('Our specialized Campaign Script Generator is temporarily busy. Check backend logs!');
      }

      const resData = await response.json();
      if (resData.error) {
        throw new Error(resData.error);
      }
      setScriptText(resData.result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Apologies, failed to fetch scripts from our specialist.');
    } finally {
      setScriptLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: 'hashtags' | 'idea' | 'script', index?: number) => {
    navigator.clipboard.writeText(text);
    if (type === 'hashtags') {
      setCopiedHashtags(true);
      setTimeout(() => setCopiedHashtags(false), 2000);
    } else if (type === 'script') {
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } else if (type === 'idea' && typeof index === 'number') {
      setCopiedIdeaIndex(index);
      setTimeout(() => setCopiedIdeaIndex(null), 2000);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION FOR CHAT */}
      <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-4.5 h-4.5 animate-pulse" />
            </div>
            <h2 className="text-base font-extrabold text-white font-sans tracking-tight">
              Ask Socio <span className="text-slate-400 font-normal">| AI Strategy & Topic Guru</span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Consult <strong className="text-indigo-300">Socio AI</strong> to gather organic trends, high-conversion hashtags, and action-ready campaign structures customized uniquely for <strong className="text-indigo-400 font-bold">{client.name}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono bg-slate-950/60 rounded-xl px-3 py-1.5 border border-slate-800/80">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
          <span className="text-indigo-300 font-bold">GEMINI FLASH ACTIVE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: CRITERIA FOR THE GENERATOR */}
        <div className="lg:col-span-4 bg-slate-900 rounded-3xl p-5 border border-slate-800 space-y-4">
          <h3 className="text-xs font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1.5 border-b border-slate-800/80 pb-2.5">
            <Sliders className="w-3.5 h-3.5" />
            Tailor Astro Insights
          </h3>

          <div className="space-y-3.5">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">
                Client Brand Name
              </label>
              <input
                type="text"
                disabled
                value={client.name}
                className="w-full bg-slate-950 opacity-70 cursor-not-allowed rounded-xl p-2.5 text-xs text-slate-400 border border-slate-800 font-medium"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">
                Brand Core Industry
              </label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full bg-slate-950 rounded-xl p-2.5 text-xs text-slate-200 border border-slate-800 outline-none focus:border-indigo-505 focus:border-indigo-500"
                placeholder="e.g. Health, Food, IT Automation..."
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1 flex items-center gap-1">
                <Target className="w-3 h-3 text-slate-400 font-bold" />
                Target Audience Demographics
              </label>
              <textarea
                rows={3}
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full bg-slate-950 rounded-xl p-2.5 text-xs text-slate-200 border border-slate-800 outline-none focus:border-indigo-500 leading-relaxed"
                placeholder="Describe your ideal buyers or social media fans..."
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">
                Focus Keywords (Optional)
              </label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="w-full bg-slate-950 rounded-xl p-2.5 text-xs text-slate-200 border border-slate-800 outline-none focus:border-indigo-500"
                placeholder="e.g. pizza crunch, lifting hack, RAG DB..."
              />
            </div>

            <button
              onClick={handleQuerySocio}
              disabled={loading || scriptLoading}
              className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-550 active:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer select-none transition shadow-lg outline-none cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Sifting Organic Trends...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>Analyze & Query Gemini</span>
                </>
              )}
            </button>

            <button
              onClick={handleGenerateScripts}
              disabled={loading || scriptLoading}
              className="w-full py-3 bg-slate-800 hover:bg-slate-750 active:bg-slate-850 disabled:opacity-50 text-indigo-300 hover:text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer select-none transition border border-slate-700 outline-none cursor-pointer"
            >
              {scriptLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Drafting Niche Scripts...</span>
                </>
              ) : (
                <>
                  <Lightbulb className="w-4 h-4 text-emerald-400" />
                  <span>Generate Growth Scripts</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: REVEAL RESULTS */}
        <div className="lg:col-span-8 space-y-6">
          {error && (
            <div className="p-4 bg-red-950/20 text-red-400 border border-red-500/20 rounded-2xl flex items-start gap-2.5 text-xs">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Generation Offset</p>
                <p className="text-slate-400 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {!socioResult && !scriptText && !loading && !scriptLoading && (
            <div className="bg-slate-900 rounded-3xl p-12 text-center border border-slate-800 space-y-4">
              <div className="w-12 h-12 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center mx-auto text-indigo-400">
                <Lightbulb className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h4 className="text-slate-200 font-bold text-sm">Socio AI Sandbox Standby</h4>
                <p className="text-xs text-slate-550 text-slate-500 max-w-md mx-auto leading-relaxed">
                  Tailor your brand's core industry and demographics on the left, then click <strong>Analyze & Query Gemini</strong> to discover buzzing live topics, trending niche hashtags, or generate custom safety-compliant growth scripts!
                </p>
              </div>
            </div>
          )}

          {loading && !scriptLoading && (
            <div className="bg-slate-900 rounded-3xl p-16 text-center border border-slate-800 space-y-4 animate-pulse">
              <div className="w-12 h-12 rounded-full bg-slate-950 border border-indigo-900/60 flex items-center justify-center mx-auto text-indigo-400">
                <RefreshCw className="w-5 h-5 animate-spin" />
              </div>
              <div className="space-y-1">
                <h4 className="text-indigo-400 font-bold text-xs uppercase tracking-widest font-mono">
                  Socio AI is analyzing target stats
                </h4>
                <p className="text-[11px] text-slate-400 max-w-xs mx-auto leading-normal">
                  Gathering current high-growth hashtag coordinates, scoring virality index metrics, and aligning content hooks...
                </p>
              </div>
            </div>
          )}

          {scriptLoading && (
            <div className="bg-slate-900 rounded-3xl p-16 text-center border border-slate-800 space-y-4 animate-pulse">
              <div className="w-12 h-12 rounded-full bg-slate-950 border border-emerald-950 flex items-center justify-center mx-auto text-emerald-400">
                <RefreshCw className="w-5 h-5 animate-spin" />
              </div>
              <div className="space-y-1">
                <h4 className="text-emerald-400 font-bold text-xs uppercase tracking-widest font-mono">
                  Socio Scriptwriter is Active
                </h4>
                <p className="text-[11px] text-slate-400 max-w-xs mx-auto leading-normal">
                  Consulting database, reviewing industry demographics, and formulating high-converting visual script hooks...
                </p>
              </div>
            </div>
          )}

          {activeMode === 'script' && scriptText && !scriptLoading && (
            <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 space-y-4 animate-fade-in font-sans">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-emerald-400 animate-pulse" />
                  <h3 className="text-xs font-extrabold uppercase text-indigo-400 tracking-wider">
                    Specialized Brand Campaign Scripts
                  </h3>
                </div>
                <button
                  onClick={() => copyToClipboard(scriptText, 'script')}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-xl transition cursor-pointer"
                >
                  {copiedScript ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="font-bold text-emerald-400">Copied Scripts!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Entire Scripts</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-5 bg-slate-950 rounded-2xl border border-slate-850">
                <div className="text-xs text-slate-350 leading-relaxed space-y-4 whitespace-pre-wrap font-sans select-text">
                  {scriptText.split('\n').map((line, i) => {
                    if (line.startsWith('# ')) {
                      return <h1 key={i} className="text-base font-extrabold text-white mt-4 mb-2 pb-1 border-b border-slate-800 font-sans tracking-tight">{line.substring(2)}</h1>;
                    }
                    if (line.startsWith('## ')) {
                      return <h2 key={i} className="text-xs font-black text-indigo-300 mt-4 mb-2 uppercase tracking-wide font-sans">{line.substring(3)}</h2>;
                    }
                    if (line.startsWith('### ')) {
                      return <h3 key={i} className="text-xs font-bold text-emerald-400 mt-3 mb-1 font-sans">{line.substring(4)}</h3>;
                    }
                    if (line.startsWith('- ') || line.startsWith('* ')) {
                      return <div key={i} className="flex items-start gap-2 ml-2 my-1"><span className="text-indigo-500 mt-1">•</span><span>{line.substring(2)}</span></div>;
                    }
                    return <p key={i} className="my-1.5">{line}</p>;
                  })}
                </div>
              </div>

              <div className="p-4 bg-indigo-550/5 rounded-2xl border border-indigo-500/10 flex items-start gap-3">
                <Check className="w-4.5 h-4.5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-white">Ethical Guard Checked</p>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    This campaign has been securely processed to ensure it contains no religious debates, political topics, or disputed legal issues, keeping focus strictly on healthy growth.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeMode === 'structured' && socioResult && !loading && (
            <div className="space-y-6">
              
              {/* TRENDING TOPICS & HAGHTAGS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. Trending Topics */}
                <div className="bg-slate-900 rounded-3xl p-5 border border-slate-805 space-y-3.5">
                  <h3 className="text-xs font-extrabold uppercase text-indigo-400 tracking-wider flex items-center gap-1.5 border-b border-slate-800/80 pb-2.5">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    Relevant Trending Topics
                  </h3>

                  <div className="space-y-3">
                    {socioResult.trendingTopics?.map((topic, index) => (
                      <div key={index} className="p-3 bg-slate-950/70 border border-slate-850 rounded-xl space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-white leading-tight">
                            {topic.topic}
                          </span>
                          <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                            {topic.confidenceScore}% Virality
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal">
                          {topic.whyItIsTrending}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Popular Hashtags */}
                <div className="bg-slate-900 rounded-3xl p-5 border border-slate-805 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                      <h3 className="text-xs font-extrabold uppercase text-indigo-400 tracking-wider flex items-center gap-1.5">
                        <Hash className="w-4 h-4 text-indigo-400" />
                        Popular Hashtags list
                      </h3>

                      <button
                        onClick={() => copyToClipboard(socioResult.popularHashtags?.join(' '), 'hashtags')}
                        className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 bg-slate-950 border border-slate-850 px-2.5 py-1 rounded-lg transition"
                      >
                        {copiedHashtags ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy All</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {socioResult.popularHashtags?.map((tag, idx) => (
                        <span
                          key={idx}
                          onClick={() => copyToClipboard(tag, 'hashtags')}
                          className="px-2.5 py-1 text-[10px] font-mono font-bold bg-slate-950 hover:bg-slate-850 border border-slate-850 text-slate-300 hover:text-indigo-400 cursor-pointer rounded-lg transition"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-[9px] text-slate-500 leading-normal pt-4 font-mono">
                    💡 Click on any hashtag above to instantly copy it to your device clipboard.
                  </p>
                </div>

              </div>

              {/* ACTIONABLE CONTENT IDEAS */}
              <div className="bg-slate-900 rounded-3xl p-5 border border-slate-805 space-y-4">
                <h3 className="text-xs font-extrabold uppercase text-indigo-400 tracking-wider flex items-center gap-1.5 border-b border-slate-800/80 pb-2.5">
                  <Lightbulb className="w-4 h-4 text-indigo-400" />
                  Premium Content Campaign Templates
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  {socioResult.contentIdeas?.map((idea, index) => (
                    <div 
                      key={index}
                      className="p-4 bg-slate-950 rounded-2xl border border-slate-850 flex flex-col justify-between gap-4 hover:border-slate-700/60 transition"
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span className="w-4 h-4 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-[10px] font-bold">
                              {index + 1}
                            </span>
                            {idea.title}
                          </h4>
                          <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[9px] font-bold uppercase tracking-wider border border-indigo-500/20">
                            🎯 {idea.platformSuggested}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-300 leading-normal">
                          {idea.description}
                        </p>

                        <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80">
                          <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block mb-1">
                            Actionable Design Instruction
                          </span>
                          <p className="text-[10px] text-slate-400 leading-normal">
                            {idea.actionableTip}
                          </p>
                        </div>

                        <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/10 relative">
                          <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-500/80 block mb-1">
                            Generated Captions Template
                          </span>
                          <p className="text-[10px] text-slate-300 leading-normal whitespace-pre-line select-text font-serif">
                            "{idea.draftCaptionTemplate}"
                          </p>
                          <button
                            onClick={() => copyToClipboard(idea.draftCaptionTemplate, 'idea', index)}
                            className="absolute top-2.5 right-2.5 text-[9px] text-slate-400 hover:text-white flex items-center gap-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 px-2 py-1 rounded transition"
                          >
                            {copiedIdeaIndex === index ? (
                              <>
                                <Check className="w-2.5 h-2.5 text-emerald-400" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-2.5 h-2.5" />
                                <span>Copy Text</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-850 flex justify-end">
                        <button
                          onClick={() => onApplyDraft(idea.title, idea.draftCaptionTemplate)}
                          className="px-3.5 py-1.5 bg-indigo-650 hover:bg-indigo-600 active:bg-indigo-700 text-white font-bold text-[10px] rounded-lg tracking-wide flex items-center gap-1.5 cursor-pointer selection-none transition outline-none"
                        >
                          <span>Load Into Composer Desk</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
