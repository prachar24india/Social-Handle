import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

interface ClientContext {
  industry: string;
  target_audience: string;
}

// Lazy initialization helpers to prevent startup crashes if keys are unconfigured
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

let supabaseClient: any = null;
function getSupabaseClient() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error('Supabase configuration is missing (SUPABASE_URL/NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is undefined).');
  }
  if (!supabaseClient) {
    supabaseClient = createClient(url, key);
  }
  return supabaseClient;
}

export async function handleAskSocio(clientId: string): Promise<string> {
  try {
    let clientInfo: ClientContext;

    try {
      const db = getSupabaseClient();
      const { data, error } = await db
        .from('clients')
        .select('industry, target_audience')
        .eq('id', clientId)
        .single();

      if (error || !data) {
        throw new Error('Client profile target not found in supabase table.');
      }
      clientInfo = data as ClientContext;
    } catch (dbErr: any) {
      console.warn("Supabase database fetch error/unconfigured, using in-memory client fallback:", dbErr.message);
      
      // Fallback: Map initial CRM clients to industry details for premium zero-config preview execution
      const initialClientsMap: Record<string, ClientContext> = {
        'pizza-gourmet': {
          industry: 'Gourmet Wood-Fired Sourdough Pizza Crusts & Specialty Luxury Ingredients',
          target_audience: 'Discerning foodies, aesthetic food influencers, late-night indulgence seekers, and sourdough lovers'
        },
        'gym-athletic': {
          industry: 'Premium Hybrid Lifter-oriented Fitness Coaching & Mobility Training',
          target_audience: 'Determined local gym lifts trackers, working professional athletes, sports wellness fans'
        },
        'solas-systems': {
          industry: 'Enterprise Serverless Log Telemetry and RAG Vector DB Cybersecurity SaaS',
          target_audience: 'Information architects, startup CTOs, DevOps engineers, compliance security leaders'
        }
      };

      if (initialClientsMap[clientId]) {
        clientInfo = initialClientsMap[clientId];
      } else {
        clientInfo = {
          industry: 'Digital Product Growth Services',
          target_audience: 'Modern consumers, tech-savvy users, and online growth seekers'
        };
      }
    }

    // 2. Craft strict prompt boundaries for your brand ecosystem with strict safety instructions
    const corePrompt = `
        You are 'Ask Socio', a specialized AI content strategy layer for parchar24.com.
        Generate high-converting digital marketing assets for:
        - Industry Focus: ${clientInfo.industry}
        - Main Demographics: ${clientInfo.target_audience}

        Provide a clean response containing:
        1. 3 highly engaging Reels/Shorts content scripts with hooks.
        2. A balanced batch of 10 trending specific marketing hashtags.
        Format cleanly in Markdown.

        CRITICAL BRAND DIRECTION: Do NOT suggest, write, or mention any content or topics related to religious, political, or any disputed legal matters for the growth of the product and services. Keep the scripts and topics strictly professional, constructive, ethical, brand-safe, and centered entirely on commercial product services growth.
    `;

    // 3. Make server-side call using optimized model
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: corePrompt,
    });

    return response.text || "Unable to parse suggestions right now.";
  } catch (err: any) {
    console.error("Ask Socio Error Details:", err);
    return `System error generating AI content ideas. Error: ${err.message || 'Unknown'}`;
  }
}
