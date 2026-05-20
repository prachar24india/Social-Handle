export interface SocialPlatformConfig {
  id: 'instagram' | 'youtube' | 'twitter' | 'linkedin' | 'facebook' | 'website' | 'app';
  name: string;
  handle: string;
  isConnected: boolean;
  followers: number;
}

export interface ClientProfile {
  id: string;
  name: string;          // Business / Brand Name
  contactPhone: string;  // Client phone number
  contactName: string;   // Client contact representative name
  logo: string;          // Icon or emoji
  industry: string;
  targetAudience?: string; // Target audience description
  colorTheme: string;    // indigo, emerald, blue, etc.
  platforms: SocialPlatformConfig[];
  leadsCount: number;    // leads obtained from CRM
  status: 'active' | 'inactive' | 'onboarding';
}

export interface SocialPost {
  id: string;
  clientId: string;
  title?: string;        // Explicit Title
  caption: string;       // Plaintext of post content or description
  thumbnailUrl?: string; // Video Thumbnail Image
  mediaUrl?: string;     // Media attachment URL
  mediaType: 'image' | 'video' | 'news' | 'text';
  platforms: ('instagram' | 'youtube' | 'twitter' | 'linkedin' | 'facebook' | 'website' | 'app')[];
  status: 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed';
  scheduledTime?: string;
  publishedTime?: string;
  metrics?: {
    likes: number;
    shares: number;
    views: number;
    comments: number;
    leads: number;
  };
}

export interface LeadEntry {
  id: string;
  clientId: string;
  clientName: string;
  name: string;
  email: string;
  phone: string;
  sourceType: 'reel' | 'post' | 'website' | 'app' | 'organic';
  sourceName: string;
  channel: string;
  status: 'new' | 'contacted' | 'approved' | 'converted';
  createdAt: string;
}

export interface AIPostVariationResponse {
  instagram: string;
  facebook: string;
  linkedin: string;
  twitter: string;
  youtube: string;
  website: string;
  app: string;
  suggestedHashtags: string[];
}
