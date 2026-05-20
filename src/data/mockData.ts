import { ClientProfile, SocialPost, LeadEntry } from '../types';

export const INITIAL_CLIENTS: ClientProfile[] = [
  {
    id: 'pizza-gourmet',
    name: 'Gourmet Pizza Co.',
    contactName: 'Rahul Verma',
    contactPhone: '+91 98765 43210',
    logo: '🍕',
    industry: 'Food & Hospitality',
    targetAudience: 'Local foodies, families, pizza lovers, evening diners, and quick-bite seekees',
    colorTheme: 'red',
    leadsCount: 142,
    status: 'active',
    platforms: [
      { id: 'instagram', name: 'Instagram', handle: '@gourmet_pizza', isConnected: true, followers: 12400 },
      { id: 'youtube', name: 'YouTube Shorts', handle: 'Gourmet Pizza Channel', isConnected: true, followers: 5200 },
      { id: 'twitter', name: 'X / Twitter', handle: '@gourmet_pizza', isConnected: true, followers: 3900 },
      { id: 'linkedin', name: 'LinkedIn', handle: 'Gourmet Pizza Kitchens', isConnected: false, followers: 150 },
      { id: 'facebook', name: 'Facebook', handle: 'Gourmet Pizza Co. Official', isConnected: true, followers: 8500 },
      { id: 'website', name: 'Brand Website', handle: 'gourmetpizza.com', isConnected: true, followers: 23000 },
      { id: 'app', name: 'Mobile Ordering App', handle: 'GourmetPizza iOS/Android', isConnected: true, followers: 3200 }
    ]
  },
  {
    id: 'elevate-fit',
    name: 'Elevate Athletic Co.',
    contactName: 'Anisha Sen',
    contactPhone: '+91 88824 19124',
    logo: '⚡',
    industry: 'Health & Fitness',
    targetAudience: 'Fitness enthusiasts, professional athletes, gym goers, runners, and weight-loss seekers',
    colorTheme: 'emerald',
    leadsCount: 412,
    status: 'active',
    platforms: [
      { id: 'instagram', name: 'Instagram', handle: '@elevate.athletic', isConnected: true, followers: 24700 },
      { id: 'youtube', name: 'YouTube Shorts', handle: 'Elevate Fitness Gyms', isConnected: true, followers: 16100 },
      { id: 'twitter', name: 'X / Twitter', handle: '@elevatefit', isConnected: true, followers: 12505 },
      { id: 'linkedin', name: 'LinkedIn', handle: 'Elevate Fitness Franchises', isConnected: true, followers: 3200 },
      { id: 'facebook', name: 'Facebook', handle: 'Elevate Athletic Community', isConnected: true, followers: 14200 },
      { id: 'website', name: 'Brand Website', handle: 'elevateathletic.co.in', isConnected: true, followers: 18500 },
      { id: 'app', name: 'Mobile Ordering App', handle: 'Elevate Fit Member App', isConnected: false, followers: 0 }
    ]
  },
  {
    id: 'solas-tech',
    name: 'Solas Cloud Systems',
    contactName: 'Amit Shah',
    contactPhone: '+91 99911 22334',
    logo: '🌐',
    industry: 'SaaS Technology',
    targetAudience: 'Software developers, CTOs, IT managers, tech startups, and cloud migration leads',
    colorTheme: 'blue',
    leadsCount: 89,
    status: 'onboarding',
    platforms: [
      { id: 'instagram', name: 'Instagram', handle: '@solas_tech_global', isConnected: false, followers: 850 },
      { id: 'youtube', name: 'YouTube Shorts', handle: 'Solas Tech Corporate', isConnected: true, followers: 4200 },
      { id: 'twitter', name: 'X / Twitter', handle: '@solas_systems', isConnected: true, followers: 18900 },
      { id: 'linkedin', name: 'LinkedIn', handle: 'Solas Enterprise Cloud', isConnected: true, followers: 45100 },
      { id: 'facebook', name: 'Facebook', handle: 'Solas Systems Page', isConnected: true, followers: 2300 },
      { id: 'website', name: 'Brand Website', handle: 'solascloud.io', isConnected: true, followers: 34000 },
      { id: 'app', name: 'Mobile Ordering App', handle: 'Solas Console Cloud App', isConnected: true, followers: 1200 }
    ]
  }
];

export const HISTORICAL_POSTS: SocialPost[] = [
  {
    id: 'hist-1',
    clientId: 'pizza-gourmet',
    title: 'Truffle Prosciutto Return Campaign',
    caption: 'Truffle Prosciutto Pizza is BACK on the menu this evening! 🍕 Sliced fresh, topped with rich white truffle oil, shaved parmesan, and freshly sliced parma ham. Slipped directly from order-page link below.',
    mediaUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80',
    mediaType: 'image',
    platforms: ['instagram', 'facebook', 'twitter', 'website'],
    status: 'published',
    publishedTime: '2026-05-18T18:00:00Z',
    metrics: { likes: 1243, shares: 198, views: 24300, comments: 45, leads: 12 }
  },
  {
    id: 'hist-2',
    clientId: 'pizza-gourmet',
    title: 'Crunchy Thin Crust ASMR Video',
    caption: 'Replying to your comment: "Can your crust withstand the heavy flip test?" Absolute crispiness! Watch this glorious oven slice. 🤤🍕 #pizzaslowmo #crispy #foodtok',
    mediaUrl: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=800&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80',
    mediaType: 'video',
    platforms: ['youtube', 'facebook', 'app'],
    status: 'published',
    publishedTime: '2026-05-15T15:30:00Z',
    metrics: { likes: 18900, shares: 3240, views: 289400, comments: 1412, leads: 48 }
  },
  {
    id: 'hist-3',
    clientId: 'elevate-fit',
    title: '5 Warm-up Routines before Weightlifting',
    caption: 'CrUSH YOUR MORNING ROTATION: 5 dynamic warm-up exercises you should never miss before lifting. Saving this routine to maximize range of motion! ⚡🏋️‍♂️\n\n1. Hip Controlled Articular Rotations (3x each leg)\n2. Deep Squat to Thoracic Rotation (10 reps)\n3. T-Spine Foam Roller Passovers (15 reps)\n4. Core Banded bird dogs (3 sets).\n\nRead our fitness blog at link below!',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80',
    platforms: ['instagram', 'facebook', 'linkedin', 'website'],
    status: 'published',
    publishedTime: '2026-05-17T07:15:00Z',
    metrics: { likes: 4210, shares: 890, views: 98500, comments: 231, leads: 34 }
  },
  {
    id: 'hist-4',
    clientId: 'elevate-fit',
    title: 'Treadmill Interval Routine Sprint',
    caption: 'High intensity interval training is perfect for cardiovascular threshold increases. Check how we build progressive overload safely on treadmills.',
    mediaType: 'video',
    mediaUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80',
    platforms: ['youtube', 'instagram', 'facebook'],
    status: 'published',
    publishedTime: '2026-05-19T14:00:00Z',
    metrics: { likes: 31200, shares: 4500, views: 423000, comments: 891, leads: 112 }
  },
  {
    id: 'hist-5',
    clientId: 'solas-tech',
    title: '$12M Series B SaaS Announcement',
    caption: 'We are excited to announce our $12M Series B funding round, led by Nexus Capital! 🚀 This capital injection allows us to expand our fully serverless vector database index engine and hire top-tier compiler engineers.\n\nThank you to our amazing users, partners, and team members who made this possible. We are just getting started! Read the full press announcement in our blog.',
    mediaType: 'news',
    mediaUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=80',
    platforms: ['linkedin', 'twitter', 'website'],
    status: 'published',
    publishedTime: '2026-05-19T09:00:00Z',
    metrics: { likes: 2304, shares: 412, views: 67100, comments: 124, leads: 64 }
  }
];

export const PRESET_IMAGES = [
  { url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80', label: 'Pizza Oven Fresh' },
  { url: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=800&auto=format&fit=crop&q=80', label: 'Pepperoni Pull' },
  { url: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&auto=format&fit=crop&q=80', label: 'Fitness Dumbbells' },
  { url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80', label: 'Gym Workout Routine' },
  { url: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&auto=format&fit=crop&q=80', label: 'Tech Team Collaboration' },
  { url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80', label: 'Enterprise Graph Data' }
];

export const INITIAL_LEADS: LeadEntry[] = [
  {
    id: 'lead-1',
    clientId: 'pizza-gourmet',
    clientName: 'Gourmet Pizza Co.',
    name: 'Sanjeev Nair',
    email: 'sanjeev.nair@hotmail.com',
    phone: '+91 94471 20562',
    sourceType: 'reel',
    sourceName: 'Crunchy Thin Crust ASMR Video',
    channel: 'Instagram Reels',
    status: 'converted',
    createdAt: '2026-05-19T18:24:00Z'
  },
  {
    id: 'lead-2',
    clientId: 'pizza-gourmet',
    clientName: 'Gourmet Pizza Co.',
    name: 'Neha Roy',
    email: 'neha_roy@gmail.com',
    phone: '+91 81290 32155',
    sourceType: 'website',
    sourceName: 'Truffle Prosciutto Return Campaign',
    channel: 'Brand Website',
    status: 'new',
    createdAt: '2026-05-20T10:14:00Z'
  },
  {
    id: 'lead-3',
    clientId: 'elevate-fit',
    clientName: 'Elevate Athletic Co.',
    name: 'Devendran K.',
    email: 'dev_athletics@gmail.com',
    phone: '+91 98844 77123',
    sourceType: 'reel',
    sourceName: 'Treadmill Interval Routine Sprint',
    channel: 'YouTube Shorts',
    status: 'approved',
    createdAt: '2026-05-19T20:45:00Z'
  },
  {
    id: 'lead-4',
    clientId: 'elevate-fit',
    clientName: 'Elevate Athletic Co.',
    name: 'Shreya Saxena',
    email: 'shreya.fitness7@outlook.com',
    phone: '+91 77601 21390',
    sourceType: 'post',
    sourceName: '5 Warm-up Routines before Weightlifting',
    channel: 'Facebook Post',
    status: 'contacted',
    createdAt: '2026-05-18T11:30:00Z'
  },
  {
    id: 'lead-5',
    clientId: 'solas-tech',
    clientName: 'Solas Cloud Systems',
    name: 'Vikram Mehta',
    email: 'vmehta@techinfra.io',
    phone: '+91 99012 34567',
    sourceType: 'post',
    sourceName: '$12M Series B SaaS Announcement',
    channel: 'LinkedIn Professional Post',
    status: 'converted',
    createdAt: '2026-05-19T15:40:00Z'
  },
  {
    id: 'lead-6',
    clientId: 'pizza-gourmet',
    clientName: 'Gourmet Pizza Co.',
    name: 'Pooja Bhatia',
    email: 'pooja.b@yahoo.com',
    phone: '+91 91612 04512',
    sourceType: 'reel',
    sourceName: 'Crunchy Thin Crust ASMR Video',
    channel: 'Instagram Reels',
    status: 'new',
    createdAt: '2026-05-20T14:40:00Z'
  },
  {
    id: 'lead-7',
    clientId: 'elevate-fit',
    clientName: 'Elevate Athletic Co.',
    name: 'Arjun Kapoor',
    email: 'arjun_k@rediffmail.com',
    phone: '+91 94250 81234',
    sourceType: 'app',
    sourceName: 'Member Mobile Workout Tracking Launch',
    channel: 'Mobile App Feed',
    status: 'contacted',
    createdAt: '2026-05-20T16:10:00Z'
  },
  {
    id: 'lead-8',
    clientId: 'solas-tech',
    clientName: 'Solas Cloud Systems',
    name: 'Anjali Deshmukh',
    email: 'anjali@cloudscale.net',
    phone: '+91 88776 55443',
    sourceType: 'website',
    sourceName: 'Serverless Indexing Optimization Blog',
    channel: 'Brand Website',
    status: 'approved',
    createdAt: '2026-05-20T19:50:00Z'
  }
];
