import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { handleAskSocio } from "./src/services/askSocioService.js";

dotenv.config();

// Create Express app
const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    // We handle missing API keys gracefully so the app starts up even if the key is not set immediately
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

// API endpoint to generate high-quality, highly stylized social media captions
app.post("/api/generate-captions", async (req, res) => {
  try {
    const { prompt, tone, mediaType, brandIndustry, brandName } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      // Return beautiful simulated captions if API key is missing, maintaining continuous and rich usability
      console.warn("GEMINI_API_KEY is not defined. Falling back to rule-based fallback generation.");
      
      const tags = prompt.toLowerCase().split(/\s+/).filter((w: string) => w.length > 3).slice(0, 5).map((w: string) => w.replace(/[^a-z0-9]/g, ""));
      const hashtagStr = tags.map((t: string) => `#${t}`).join(" ") + " #prachar24 #marketing";
      const cleanPrompt = prompt.replace(/[#@]/g, "");

      return res.json({
        instagram: `📸 ${cleanPrompt}\n\n🌟 Crafted for excellence in ${brandIndustry || 'lifestyle'}.\n\nLet us know your thoughts below! 👇\n\n${hashtagStr}`,
        youtube: `🎥 ${cleanPrompt} ⚡ WATCH NOW and subscribe for more ${brandIndustry || 'updates'}! #shorts #viral #shortsfeed`,
        twitter: `📣 Update from ${brandName || 'our brand'}:\n\n${cleanPrompt.substring(0, 180)}...\n\nClick link to bio! 🔗\n\n#socialhandle ${tags.slice(0, 2).map((t: string) => `#${t}`).join(" ")}`,
        linkedin: `💼 We are thrilled to share an update from ${brandName || 'our team'} in the ${brandIndustry || 'marketing'} sector:\n\n"${cleanPrompt}"\n\nThis marks an important milestone in our omnichannel digital marketing strategy.\n\nRead our latest release: linktr.ee/social_media\n\n${tags.map((t: string) => `#${t}`).join(" ")}`,
        facebook: `✨ Exciting Announcement! ✨\n\nWe're bringing something incredibly fresh to you today. ${cleanPrompt}\n\nWhat are you most excited about? Share with us in the comments! 👇👇\n\n${hashtagStr}`,
        website: `🌐 WEB FEED RELEASE:\n\n${cleanPrompt}\n\nRead the full article and explore related case-studies on our digital dashboard: prachar24.com`,
        app: `📱 push notification / in-app alert:\n\nNew Campaign is LIVE! 🚀 "${cleanPrompt.substring(0, 80)}..." Tap for details and rewards! ✨`,
        suggestedHashtags: [...tags, "marketing", "prachar24", "socialmedia", "digitalmarketing"]
      });
    }

    const ai = getGeminiClient();

    const systemPrompt = `You are a professional social media marketing copywriter and strategist. 
Your job is to take a core promotional idea (representing a brand, product, news announcement, high-energy dynamic story, or video reel) and optimize it into 7 distinct versions custom-designed for different social networks.
The tone of voice requested is "${tone || 'exciting'}", the media is type "${mediaType || 'image'}", the industry is "${brandIndustry || 'general business'}", and the brand is named "${brandName || 'our brand'}".

Follow the specifications for each platform exactly:
1. instagram: Visual and rich, starts with engaging emoji + hook. Uses generous spacing/paragraph blocks. Adds custom hashtags at the tail.
2. youtube: High energy short form video hook, video markers, tags like #shorts #shortsvideo #viral.
3. twitter: Strict max 255 characters. Must be punchy, highly readable, maximum 2 relevant hashtags, no run-on thoughts, high-impact CTA.
4. linkedin: Business-focused, structured, professional, explaining the strategic 'why', utilizing structured bullet points (using emojis like 🔹 or ✅), starts with professional engagement hook, concludes with clean business hashtag set.
5. facebook: Storytelling style, friendly, community-oriented prompt or conversational question towards the end, high readability, links ready.
6. website: Formal RSS/Web feed copy, informative, formatted clearly with paragraphs, highlighting corporate strategy.
7. app: Super brief copy suitable for push notifications or in-app popups, high impact, under 110 characters.

Return your response strictly conforming to the JSON schema. Do not output markdown wrappers.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Draft beautiful posts based on this core concept: "${prompt}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            instagram: {
              type: Type.STRING,
              description: "Full publication copy optimized for Instagram caption."
            },
            youtube: {
              type: Type.STRING,
              description: "High hook YouTube description copy."
            },
            twitter: {
              type: Type.STRING,
              description: "Strictly limited micro-text under 255 chars for Twitter / X."
            },
            linkedin: {
              type: Type.STRING,
              description: "Corporate/strategic industry update optimized for LinkedIn."
            },
            facebook: {
              type: Type.STRING,
              description: "Conversational storytelling copy optimized for Facebook pages."
            },
            website: {
              type: Type.STRING,
              description: "Well-structured article text suited for website publication feed."
            },
            app: {
              type: Type.STRING,
              description: "Sleek push message or in-app dialog under 110 chars."
            },
            suggestedHashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "The 6-10 most viral and niche hashtags for this event."
            }
          },
          required: ["instagram", "youtube", "twitter", "linkedin", "facebook", "website", "app", "suggestedHashtags"]
        }
      }
    });

    const parsedData = JSON.parse(response.text.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini API error:", error);
    return res.status(500).json({ error: error.message || "Failed to generate optimized captions" });
  }
});

// New API endpoint to run the specialized "Ask Socio" script-writer with safety check
app.post("/api/ask-socio-script", async (req, res) => {
  try {
    const { clientId } = req.body;
    if (!clientId) {
      return res.status(400).json({ error: "Missing required parameter: clientId" });
    }
    const markdownResult = await handleAskSocio(clientId);
    return res.json({ result: markdownResult });
  } catch (error: any) {
    console.error("Error in ask-socio-script endpoint:", error);
    return res.status(500).json({ error: error.message || "Failed to generate specialized campaign script" });
  }
});

// API endpoint for "Ask Socio" trend analyzer and generator
app.post("/api/ask-socio", async (req, res) => {
  try {
    const { industry, targetAudience, keywords, brandName } = req.body;

    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY is not defined. Falling back to industry-specific simulated generator.");
      
      // Determine response based on industry
      const ind = (industry || "").toLowerCase();
      let trendingTopics = [];
      let popularHashtags = [];
      let contentIdeas = [];

      if (ind.includes("food") || ind.includes("pizza") || ind.includes("hospitality")) {
        trendingTopics = [
          { topic: "Wood-Fired Neapolitan Sizzles", whyItIsTrending: "Massive rise in ASMR-style extreme-close-up oven sizzle reels across TikTok and Instagram.", confidenceScore: 96 },
          { topic: "Gourmet Ingredient Transparency", whyItIsTrending: "Diners are seeking detailed origin stories of specialty cheeses and luxury truffles.", confidenceScore: 92 },
          { topic: "Late-Night Indulgence Cravings", whyItIsTrending: "Interactive community polls about midnight cravings have a 45% higher engagement rate.", confidenceScore: 89 }
        ];
        popularHashtags = ["#PizzaLover", "#GourmetPizza", "#FoodieGram", "#ASMRFood", "#TrufflePizza", "#WoodFiredPizza", "#MidnightSnack", "#YummyInMyTummy", "#PizzaTime", "#ParchariFood"];
        contentIdeas = [
          {
            title: "Ultimate Slicing ASMR Audio",
            description: "Record a short 15-second horizontal or portrait video of slicing through a super-crispy wood-fired sourdough crust.",
            platformSuggested: "YouTube Shorts / Instagram Reels",
            actionableTip: "Keep the camera absolute steady, turn off background music, and let the crunch sound speak for itself.",
            draftCaptionTemplate: "Sourdough crust crackle test! 🤤 Feel the real-time temperature from this freshly sliced Truffle Prosciutto special. Link in bio to order now! 🍕 #PizzaASMR #CrustCheck"
          },
          {
            title: "Truffle Prosciutto Pairing Guide",
            description: "An elegant infographic matching different craft toppings with artisanal local cheese selections.",
            platformSuggested: "Instagram Carousel",
            actionableTip: "Use contrast-rich colors, and add a final slide asking the audience to vote for their favorite pair.",
            draftCaptionTemplate: "Love truffle? Elevate your weekend! 🌟 Here are our top 3 chef-curated pairings for our new signature prosciutto series. Tell us your perfect choice! 👇 #GourmetFood #CraftPizza"
          },
          {
            title: "Spotlight On Our Farmers",
            description: "A friendly spotlight photo post showing the source of our fresh basil, local olive oils, or organic tomatoes.",
            platformSuggested: "Facebook Page Feedback",
            actionableTip: "Write in a personal, humble, warm storytelling style that honors local farmworkers.",
            draftCaptionTemplate: "Freshness starts in the soil! 🌿 Today we're taking you behind the scenes of our local herb farms in Pune. This is how we keep every slice genuinely pure! 💚 #FarmToFork #GourmetPizza"
          }
        ];
      } else if (ind.includes("health") || ind.includes("fitness") || ind.includes("gym")) {
        trendingTopics = [
          { topic: "Progressive Volume Overload Routine", whyItIsTrending: "Gym-goers are swapping high-intensity cardio for structured compound lifting progression charts.", confidenceScore: 94 },
          { topic: "Joint Longevity Dynamic Mobility", whyItIsTrending: "Active athletes are requesting preventative mobility exercises to avoid shoulder or knee injuries.", confidenceScore: 91 },
          { topic: "Unprocessed Micro-Hydration", whyItIsTrending: "Shift towards natural electrolyte drinks (coconut water, pink salt water) over synthetic energy cans.", confidenceScore: 88 }
        ];
        popularHashtags = ["#FitnessSecrets", "#GymRoutine", "#WeightliftingTips", "#HIIITRoutine", "#ElevateAthletic", "#FitLife", "#StreakCounter", "#MobilityCheck", "#HealthyHabits"];
        contentIdeas = [
          {
            title: "5-Min Shoulder Warmup Lift Prep",
            description: "A short tutorial displaying 3 gentle dynamic resistance-band movements before embarking on overhead presses.",
            platformSuggested: "Instagram Reels",
            actionableTip: "Demonstrate accurate form slowly and add giant text markers for the reps count.",
            draftCaptionTemplate: "Stop squeezing your shoulders dry! 🛑 Try these 3 warm-ups to restore range-of-motion. Save this for your chest day session! ⚡🏋️‍♂️ #WarmupRoutine #ShoulderMobility"
          },
          {
            title: "Simulated Overloads Progression Tracker",
            description: "A clean screenshot of a weekly training log showing how to increase weights by 2.5% weekly.",
            platformSuggested: "Twitter / Post",
            actionableTip: "State the core lesson in the first 80 characters of the tweet, followed by standard numeric steps.",
            draftCaptionTemplate: "Beginner lifting block mistake: jumping weights too fast. Instead, follow the 2.5% progressive rule: Week 1 60kg, Week 2 61.5kg. Consistent micro-gains build real muscle! 🏋️‍♀️ #LiftSmart #GymMath"
          },
          {
            title: "Rest Day Reconstruction Mythbusting",
            description: "A highly analytical carousel explaining why muscles build during deep sleep, not during grueling 3-hour daily sessions.",
            platformSuggested: "LinkedIn / Corporate Profile",
            actionableTip: "Pair with an illustration of muscle fiber adaptation, emphasizing executive productivity and recovery.",
            draftCaptionTemplate: "Hard work gets headlines, but rest gets results. 🧠 As busy leaders, we often overwork our teams AND our physical frames. Dynamic muscle synthesis peaks during delta sleep. Recovery is non-negotiable! 💼 #Biohacking #LeadershipWellness #Recovery"
          }
        ];
      } else {
        // SaaS or General Business default suggestions
        trendingTopics = [
          { topic: "Serverless Vector DB Indexing", whyItIsTrending: "High demand for low-latency retrieval-augmented generation (RAG) models using native database pipelines.", confidenceScore: 95 },
          { topic: "AI-Agents Security Observability", whyItIsTrending: "Startups are focusing on compliance rails and telemetry logs to track system-level calls securely.", confidenceScore: 90 },
          { topic: "Minimalist No-Code Automation Layers", whyItIsTrending: "Operations leaders are building lightweight triggers to reduce repetitive back-office spreadsheet updates.", confidenceScore: 86 }
        ];
        popularHashtags = ["#SaaSSuccess", "#VectorDB", "#CloudComputing", "#DevOpsEfficiency", "#DigitalProductivity", "#SoftwareEngineer", "#StartupGrowth", "#SocialSocio", "#SolasSystems"];
        contentIdeas = [
          {
            title: "Vector indexing explained under 30s",
            description: "A high-fidelity short video with motion graphics explaining how high-dimensional floats retrieve clean context.",
            platformSuggested: "YouTube Shorts / TikTok",
            actionableTip: "Use the analogy of a giant library where books are grouped by the 'vibe' of their sentences.",
            draftCaptionTemplate: "Wait, what's a Vector Embeddings index actually? 🌐 We simplified the core architecture of vector database retrieval in under 30 seconds. Watch here! 🤖 #CloudTech #DevConcepts"
          },
          {
            title: "3 Infrastructure Leaks to Patch Today",
            description: "A high-impact bulletin listing standard serverless cold-start or database configuration errors.",
            platformSuggested: "X / Twitter",
            actionableTip: "Conclude with an actionable link back to standard logging setup.",
            draftCaptionTemplate: "SaaS startups are throwing away $1,200/month on stale developer storage blocks. Patch these 3 common databases configuration leaks immediately. Check thread! 👇 #StartupHacks #CloudOps"
          },
          {
            title: "The Ultimate Zero-Trust Enterprise Guide",
            description: "A thorough whiteboard presentation on building zero-trust credential access for engineering teams.",
            platformSuggested: "LinkedIn Article",
            actionableTip: "Use standard lists with bullet points, focusing on regulatory certifications.",
            draftCaptionTemplate: "Security is not a checkbox product; it is a continuously monitored design state. 🔒 Today we details the exact Zero-Trust credential rotation system we configured for Solas Systems. Let's discuss! 💼 #InformationSecurity #CloudSaaS"
          }
        ];
      }

      return res.json({ trendingTopics, popularHashtags, contentIdeas });
    }

    const ai = getGeminiClient();

    const systemPrompt = `You are 'Socio AI', a world-class social media marketing strategist, trend analyst, and professional copywriter.
The user is managing digital marketing campaigns for a brand named "${brandName || 'our brand'}" in the "${industry || 'general business'}" industry.
The core target audience is: "${targetAudience || 'general public'}".
Optional focus keywords provided by the user: "${keywords || 'none'}".

Analyze current social media trends, viral patterns, and industry-specific hooks to suggest Actionable Content Strategies in a highly structured, polished format.
Provide:
1. trendingTopics: A list of 3 highly relevant, buzzing social media topics for this specific industry and audience. Include an insightful 'whyItIsTrending' and a 'confidenceScore' (integer percentage from 1 to 100).
2. popularHashtags: A list of 8-12 popular, niche, and high-growth hashtags.
3. contentIdeas: A list of 3 premium, highly actionable content suggestions. For each idea, provide a powerful 'title', detailed 'description', 'platformSuggested' (e.g., 'Instagram Reels', 'LinkedIn Carousel', etc.), 'actionableTip' on how to record/design it, and a 'draftCaptionTemplate' (a complete, beautiful, ready-to-use social-media post caption template with emojis, structured blocks, spacing, and call-to-actions, ready to be copied and drafted).

Your output must be structured, professional, and strictly conform to the expected JSON schema. Do not wrap in markdown tags or output conversational remarks.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate trending topics, hashtags and content ideas based on the following:
Industry: "${industry || 'General'}"
Target Audience: "${targetAudience || 'General'}"
Focus Keywords: "${keywords || 'None'}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trendingTopics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING, description: "Compact, catchy name of the trending topic" },
                  whyItIsTrending: { type: Type.STRING, description: "Detailed explanation of why this topic is popular right now on social channels" },
                  confidenceScore: { type: Type.INTEGER, description: "Predicted virality or relevance score out of 100" }
                },
                required: ["topic", "whyItIsTrending", "confidenceScore"]
              },
              description: "The 3 most explosive social media trending themes"
            },
            popularHashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A curated group of viral and niche hashtags matching this demographic"
            },
            contentIdeas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "An engaging title for the content piece" },
                  description: { type: Type.STRING, description: "What the post or video is about" },
                  platformSuggested: { type: Type.STRING, description: "The best social platform to publish this content on" },
                  actionableTip: { type: Type.STRING, description: "Practical advice on writing, recording, or styling it" },
                  draftCaptionTemplate: { type: Type.STRING, description: "A beautifully stylized, ready-to-publish caption text with emojis and hooks" }
                },
                required: ["title", "description", "platformSuggested", "actionableTip", "draftCaptionTemplate"]
              },
              description: "Actionable, creative social media campaign templates"
            }
          },
          required: ["trendingTopics", "popularHashtags", "contentIdeas"]
        }
      }
    });

    const parsedData = JSON.parse(response.text.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Ask Socio API error:", error);
    return res.status(500).json({ error: error.message || "Failed to generate Ask Socio insights" });
  }
});

// Serve Vite dev asset pipeline or production assets
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Vite runs in DEVELOPMENT mode");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Vite runs in PRODUCTION mode");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Social Handle server is live on http://localhost:${PORT}`);
  });
}

setupServer();
