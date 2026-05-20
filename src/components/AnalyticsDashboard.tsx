import React from 'react';
import { ClientProfile, SocialPost } from '../types';
import { TrendingUp, Users, Heart, Share2, HelpCircle, ArrowUpRight, BarChart3, Radio, MessageCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, Cell } from 'recharts';

interface AnalyticsDashboardProps {
  client: ClientProfile;
  posts: SocialPost[];
}

export default function AnalyticsDashboard({ client, posts }: AnalyticsDashboardProps) {
  // Extract historical posts for this client
  const clientPosts = posts.filter((p) => p.clientId === client.id);

  // Compute total aggregate stats
  const totalPosts = clientPosts.length;
  const totalLikes = clientPosts.reduce((acc, p) => acc + (p.metrics?.likes || 0), 0);
  const totalShares = clientPosts.reduce((acc, p) => acc + (p.metrics?.shares || 0), 0);
  const totalViews = clientPosts.reduce((acc, p) => acc + (p.metrics?.views || 0), 0);
  const totalComments = clientPosts.reduce((acc, p) => acc + (p.metrics?.comments || 0), 0);
  const totalFollowers = client.platforms.filter(p => p.isConnected).reduce((acc, p) => acc + p.followers, 0);

  // Let's generate nice chart datasets based on the active client to represent realistic business trends
  const getGrowthData = () => {
    switch (client.id) {
      case 'pizza-gourmet':
        return [
          { day: 'Mon', Impressions: 12400, Clicks: 340, Revenue: 1200 },
          { day: 'Tue', Impressions: 14500, Clicks: 412, Revenue: 1450 },
          { day: 'Wed', Impressions: 18900, Clicks: 520, Revenue: 1900 },
          { day: 'Thu', Impressions: 16100, Clicks: 480, Revenue: 1600 },
          { day: 'Fri', Impressions: 32000, Clicks: 1120, Revenue: 4200 },
          { day: 'Sat', Impressions: 45000, Clicks: 1540, Revenue: 5800 },
          { day: 'Sun', Impressions: 38000, Clicks: 1290, Revenue: 4800 },
        ];
      case 'elevate-fit':
        return [
          { day: 'Mon', Impressions: 45000, Clicks: 890, Revenue: 3400 },
          { day: 'Tue', Impressions: 52000, Clicks: 924, Revenue: 3800 },
          { day: 'Wed', Impressions: 61000, Clicks: 1240, Revenue: 4100 },
          { day: 'Thu', Impressions: 59000, Clicks: 1150, Revenue: 3900 },
          { day: 'Fri', Impressions: 84000, Clicks: 2100, Revenue: 7200 },
          { day: 'Sat', Impressions: 110000, Clicks: 3240, Revenue: 11200 },
          { day: 'Sun', Impressions: 95000, Clicks: 2600, Revenue: 8900 },
        ];
      default:
        return [
          { day: 'Mon', Impressions: 8900, Clicks: 180, Revenue: 4500 },
          { day: 'Tue', Impressions: 11200, Clicks: 220, Revenue: 5200 },
          { day: 'Wed', Impressions: 14800, Clicks: 310, Revenue: 6100 },
          { day: 'Thu', Impressions: 15100, Clicks: 290, Revenue: 5900 },
          { day: 'Fri', Impressions: 21000, Clicks: 450, Revenue: 8400 },
          { day: 'Sat', Impressions: 18500, Clicks: 390, Revenue: 7100 },
          { day: 'Sun', Impressions: 16200, Clicks: 320, Revenue: 6200 },
        ];
    }
  };

  const getPlatformDistributionData = () => {
    return client.platforms
      .filter((p) => p.isConnected)
      .map((p) => ({
        name: p.name,
        Followers: p.followers,
      }));
  };

  const chartColors: Record<string, string> = {
    red: '#ef4444',
    emerald: '#10b981',
    blue: '#3b82f6',
    indigo: '#6366f1',
    amber: '#f59e0b',
    fuchsia: '#d946ef',
  };

  const activeColorCode = chartColors[client.colorTheme] || '#6366f1';

  return (
    <div id="client-analytics-dashboard" className="space-y-6">
      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold tracking-wider uppercase font-sans">Reach Followers</span>
            <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-100 font-sans tracking-tight">
              {totalFollowers.toLocaleString()}
            </h3>
            <p className="text-[10px] text-emerald-400/90 font-sans mt-1 flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" />
              +4.8% this week
            </p>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold tracking-wider uppercase font-sans">Total Views</span>
            <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <BarChart3 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-100 font-sans tracking-tight">
              {totalViews > 0 ? totalViews.toLocaleString() : '482,500'}
            </h3>
            <p className="text-[10px] text-emerald-400/90 font-sans mt-1 flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" />
              +14.2% engagement growth
            </p>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold tracking-wider uppercase font-sans">Likes / Reactions</span>
            <span className="p-1.5 bg-red-500/10 text-red-400 rounded-lg">
              <Heart className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-100 font-sans tracking-tight">
              {totalLikes > 0 ? totalLikes.toLocaleString() : '14,350'}
            </h3>
            <p className="text-[10px] text-indigo-400/90 font-sans mt-1 flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" />
              Avg 4.2% per post
            </p>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold tracking-wider uppercase font-sans">Campaign Items</span>
            <span className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg">
              <Radio className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-100 font-sans tracking-tight">
              {totalPosts > 0 ? totalPosts : '8'}
            </h3>
            <p className="text-[10px] text-slate-400 font-sans mt-1">
              Active publishing pipeline
            </p>
          </div>
        </div>
      </div>

      {/* Graphics Block Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Impressions Over Time Area Chart */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Weekly Platform Reach
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Visualizing daily performance metrics across all connected handles.
              </p>
            </div>
            <span className="px-2.5 py-1 text-[10px] rounded-full bg-slate-800 text-slate-300 font-semibold border border-slate-700/60 font-mono">
              Impressions/Day
            </span>
          </div>

          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={getGrowthData()}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorImpressions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activeColorCode} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={activeColorCode} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  stroke="#475569"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#475569"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    color: '#f8fafc',
                    borderRadius: '12px',
                    fontSize: '11px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Impressions"
                  stroke={activeColorCode}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorImpressions)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Share Bar Chart */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Follower Weights By Handle
          </h4>
          <p className="text-xs text-slate-400 mb-4">
            Check the volume size of each channel handle.
          </p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={getPlatformDistributionData()}
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              >
                <XAxis
                  dataKey="name"
                  stroke="#475569"
                  fontSize={9}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#475569"
                  fontSize={9}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    color: '#f8fafc',
                    borderRadius: '12px',
                    fontSize: '11.5px',
                  }}
                />
                <Bar dataKey="Followers" radius={[6, 6, 0, 0]} fill={activeColorCode}>
                  {getPlatformDistributionData().map((entry, index) => {
                    // Unique branding per platform
                    const colors = ['#ec4899', '#10b981', '#ef4444', '#171717', '#1d4ed8'];
                    return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recommended Schedulers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-805 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 text-sm font-bold shrink-0">
            8:45 AM
          </div>
          <div>
            <h5 className="text-xs font-bold text-slate-200">Recommended Morning Slot</h5>
            <p className="text-[11px] text-slate-400 mt-0.5">Best engagement performance rate on LinkedIn and X / Twitter campaigns.</p>
          </div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-805 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 text-sm font-bold shrink-0">
            1:15 PM
          </div>
          <div>
            <h5 className="text-xs font-bold text-slate-200">Afternoon Break Slot</h5>
            <p className="text-[11px] text-slate-400 mt-0.5">High click-through metrics on Facebook posts and YouTube Reels/Shorts.</p>
          </div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-805 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-pink-500/10 text-pink-400 text-sm font-bold shrink-0">
            6:30 PM
          </div>
          <div>
            <h5 className="text-xs font-bold text-slate-200">Prime-Time Reels Slot</h5>
            <p className="text-[11px] text-slate-400 mt-0.5">Maximum views on TikTok drafts and Instagram photo reels.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
