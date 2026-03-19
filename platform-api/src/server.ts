import express from "express";
import cors from "cors";

type Project = {
  id: string;
  title?: string;
  description?: string;
  genre?: string;
  mood?: string;
  lyrics?: string;
  assets?: {
    masterUrl?: string;
    stems?: Record<string, string>;
    vocalsUrl?: string;
  };
};

type AuthedRequest = express.Request & { user?: { id: string } };

// Fake DB layer (replace with real DB)
const db = {
  projects: new Map<string, Project>(),
  seoConfig: new Map<string, any>(),
  seoRoi: [] as any[],
  offers: new Map<string, any>(),
  licenses: [] as any[],
  portalConnections: [] as any[],
  videoJobs: [] as any[],
};

const musicService = {
  async generateTrack(opts: {
    prompt: string;
    genre: string;
    mood: string;
    bpm?: number;
    engine: "eleven" | "musicgen";
  }) {
    const id = Date.now();
    return {
      trackUrl: `https://cdn.yourdomain.com/audio/${id}-track.mp3`,
      stems: {
        drums: `https://cdn.yourdomain.com/audio/${id}-drums.wav`,
        bass: `https://cdn.yourdomain.com/audio/${id}-bass.wav`,
        music: `https://cdn.yourdomain.com/audio/${id}-music.wav`,
        vocals: `https://cdn.yourdomain.com/audio/${id}-vocals.wav`,
      },
      provider: opts.engine,
    };
  },

  async generateVocals(opts: { lyrics: string; voiceId: string; backingUrl: string }) {
    const id = Date.now();
    return {
      vocalUrl: `https://cdn.yourdomain.com/audio/${id}-vocals.wav`,
      providerVoice: opts.voiceId,
    };
  },

  async extendTrack(opts: { projectId: string; masterUrl: string; bars: number }) {
    const id = Date.now();
    return {
      extendedUrl: `https://cdn.yourdomain.com/audio/${id}-extended.mp3`,
      addedBars: opts.bars,
    };
  },
};

const stemService = {
  async split(opts: { audioUrl: string }) {
    const id = Date.now();
    return {
      jobId: `stem-${id}`,
      stems: {
        vocals: `https://cdn.yourdomain.com/audio/${id}-vocals.wav`,
        drums: `https://cdn.yourdomain.com/audio/${id}-drums.wav`,
        bass: `https://cdn.yourdomain.com/audio/${id}-bass.wav`,
        instruments: `https://cdn.yourdomain.com/audio/${id}-instruments.wav`,
      },
    };
  },
};

const videoService = {
  async createBeatSyncedVideo(opts: {
    audioUrl: string;
    style: "universe" | "studio" | "story";
    engine: "pixverse" | "local";
  }) {
    const jobId = "video-job-" + Date.now();
    db.videoJobs.push({
      id: jobId,
      projectId: opts.audioUrl,
      provider: opts.engine,
      externalId: jobId,
      status: "pending",
      videoUrl: "",
      style: opts.style,
      createdAt: new Date().toISOString(),
    });
    return { id: jobId };
  },
};

const aiTextAgent = {
  async seoSuggestions(input: {
    title: string;
    description: string;
    lyrics?: string;
    tags?: string[];
    genre?: string;
  }) {
    return {
      metaTitle: `Free ${input.genre || "music"} track - ${input.title}`,
      metaDescription: `Stream and license "${input.title}" - a ${input.genre || "modern"} track ready for creators and brands.`,
      keywords: [
        `${input.genre || "ai music"} beat`,
        `${input.genre || "ai music"} instrumental`,
        `${input.title} royalty free`,
        "AI music generator",
      ],
    };
  },

  async directorPlan(_input: any) {
    return {
      overallStrategy: "Focus on TikTok short hooks and YouTube visualizer with strong thumbnails.",
      contentCalendar: [
        { day: "Mon", action: "Post 15s hook on TikTok + IG Reels" },
        { day: "Wed", action: "Upload full visualizer to YouTube" },
        { day: "Fri", action: "Run small ad to creators/brands" },
      ],
      platformNotes: {
        spotify: "Optimize title + cover for search, add mood/playlist keywords.",
        youtube: "Use keyword-rich title and chapters for chorus and drop.",
        tiktok: "Highlight the catchiest 8 seconds, add clear caption prompts.",
      },
    };
  },

  async campaignAssets(input: {
    title: string;
    description: string;
    lyrics?: string;
    platforms: string[];
  }) {
    return {
      titles: [
        `New Era Track: ${input.title}`,
        `${input.title} - royalty-ready AI beat for your next video`,
      ],
      descriptions: [
        "Use this track in your videos, streams, and ads - see license info in the link.",
        "Generated with DIETER PRO - contact for exclusive rights and custom versions.",
      ],
      socialPosts: [
        "I just made a full song from a poem with DIETER PRO. Would you use this beat in your content?",
        "Need original music without headaches? This track is ready for creators and brands.",
      ],
    };
  },

  async suggestWordsIdeas(input: { mood: string; topic?: string; language?: string }) {
    return {
      prompts: [
        `Write about ${input.topic || "a journey"} that starts in darkness and explodes into neon light.`,
        `Describe how ${input.mood} feels using only images and colors.`,
        "Imagine you're floating in space, hearing the city far below as a distant rhythm.",
      ],
      keywords: ["midnight skyline", "neon rain", "gravity-free dreams", "echoes in the tunnel"],
      starterLines: [
        "I woke up in a city made of bass and light,",
        "Every step I take is mapped in starlight,",
        "The drum talks to my heartbeat in secret code.",
      ],
    };
  },

  async coproducerChat(input: { project: any; message: string; history: any[] }) {
    const t = input.project?.title || "Untitled";
    const g = input.project?.genre || "music";
    const m = input.message?.toLowerCase() || "";
    if (m.includes("extend") || m.includes("longer")) {
      return { reply: "Use the Extend Track action in the Generator panel to add 8–16 bars. I can suggest a bridge or outro section based on your mood.", action: "extend" };
    }
    if (m.includes("stem") || m.includes("split") || m.includes("separate")) {
      return { reply: "Use Stem Separation to split your master into vocals, drums, bass, and instruments. Each stem can be exported for your DAW.", action: "stems" };
    }
    if (m.includes("sample") || m.includes("library")) {
      return { reply: "Open the Sample Library to browse royalty-free sounds. You can add them to your project or use them as inspiration.", action: "samples" };
    }
    return {
      reply: `For "${t}" (${g}): Try generating vocals if you have lyrics, or use Idea Sparks for fresh prompts. The Video Lab can render beat-synced visuals. Need stems, extend, or samples?`,
      action: null,
    };
  },
};

const app = express();
const corsOrigin = process.env.CORS_ORIGIN?.trim();
app.use(
  cors({
    origin: corsOrigin ? corsOrigin : true,
  })
);
app.use(express.json({ limit: "2mb" }));

app.use((req: AuthedRequest, _res, next) => {
  req.user = { id: "demo-user" };
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "platform-api", time: Date.now() });
});

app.post("/api/generate/music", async (req, res) => {
  const { prompt, genre, mood, bpm, engine, projectId } = req.body;
  if (!projectId) return res.status(400).json({ error: "projectId is required" });
  const result = await musicService.generateTrack({ prompt, genre, mood, bpm, engine });
  const project = db.projects.get(projectId) || { id: projectId, assets: {} };
  project.assets = project.assets || {};
  project.assets.masterUrl = result.trackUrl;
  project.assets.stems = result.stems;
  db.projects.set(projectId, project);
  res.json({ ok: true, trackUrl: result.trackUrl, stems: result.stems, provider: result.provider });
});

app.post("/api/generate/vocals", async (req, res) => {
  const { projectId, lyrics, voiceId } = req.body;
  const project = db.projects.get(projectId);
  if (!project || !project.assets?.masterUrl) {
    return res.status(400).json({ error: "Project or master track missing" });
  }
  const result = await musicService.generateVocals({
    lyrics,
    voiceId,
    backingUrl: project.assets.masterUrl,
  });
  project.assets.vocalsUrl = result.vocalUrl;
  db.projects.set(projectId, project);
  res.json({ ok: true, vocalUrl: result.vocalUrl });
});

app.post("/api/seo/suggest", async (req, res) => {
  const { title, description, lyrics, tags, genre } = req.body;
  const suggestions = await aiTextAgent.seoSuggestions({ title, description, lyrics, tags, genre });
  res.json(suggestions);
});

app.post("/api/seo/:projectId/config", async (req, res) => {
  const { projectId } = req.params;
  const { targetKeywords, platforms, budgetPerMonth } = req.body;
  db.seoConfig.set(projectId, { targetKeywords, platforms, budgetPerMonth });
  res.json({ ok: true });
});

app.post("/api/seo/:projectId/roi", async (req, res) => {
  const { projectId } = req.params;
  const { source, clicks, plays, revenue } = req.body;
  db.seoRoi.push({ projectId, source, clicks, plays, revenue, createdAt: new Date().toISOString() });
  res.json({ ok: true });
});

app.post("/api/projects/:id/offers", async (req, res) => {
  const { id } = req.params;
  const { priceBuy, priceRent, priceExclusive, currency, allowCommercial } = req.body;
  db.offers.set(id, { projectId: id, priceBuy, priceRent, priceExclusive, currency, allowCommercial });
  res.json({ ok: true });
});

app.post("/api/projects/:id/checkout", async (req, res) => {
  const { id } = req.params;
  const { mode } = req.body;
  const offer = db.offers.get(id);
  if (!offer) return res.status(400).json({ error: "Offer missing" });
  const fakeCheckoutUrl = `https://pay.yourdomain.com/checkout?project=${id}&mode=${mode}`;
  res.json({ url: fakeCheckoutUrl });
});

app.post("/api/webhooks/payments", async (req, res) => {
  const event = req.body;
  const license = {
    id: "license-" + Date.now(),
    projectId: event.projectId,
    buyerId: event.buyerId,
    licenseType: event.mode,
    startDate: new Date().toISOString(),
    endDate: null,
  };
  db.licenses.push(license);
  res.json({ received: true });
});

app.post("/api/director/plan", async (req, res) => {
  const { projectId } = req.body;
  const project = db.projects.get(projectId) || {};
  const stats = db.seoRoi.filter((x: any) => x.projectId === projectId);
  const offers = db.offers.get(projectId);
  const plan = await aiTextAgent.directorPlan({ project, stats, offers });
  res.json(plan);
});

app.post("/api/director/campaign-assets", async (req, res) => {
  const { projectId, platforms } = req.body;
  const project = db.projects.get(projectId) || {};
  const assets = await aiTextAgent.campaignAssets({
    title: project.title || "Untitled track",
    description: project.description || "",
    lyrics: project.lyrics || "",
    platforms: platforms || ["spotify", "youtube", "tiktok"],
  });
  res.json(assets);
});

app.post("/api/suggest/words", async (req, res) => {
  const { mood, topic, language } = req.body;
  const suggestions = await aiTextAgent.suggestWordsIdeas({ mood, topic, language });
  res.json(suggestions);
});

app.get("/api/portals", async (req: AuthedRequest, res) => {
  const userId = req.user?.id;
  const connections = db.portalConnections.filter((c: any) => c.userId === userId);
  res.json(connections);
});

app.post("/api/portals/connect", async (req: AuthedRequest, res) => {
  const userId = req.user?.id;
  const { portalType } = req.body;
  const oauthUrl = `https://auth.yourdomain.com/connect/${portalType}?user=${userId}`;
  res.json({ url: oauthUrl });
});

app.post("/api/portals/:portalType/publish", async (req: AuthedRequest, res) => {
  const { portalType } = req.params;
  const { projectId, mode } = req.body;
  const project = db.projects.get(projectId);
  if (!project) return res.status(404).json({ error: "Project not found" });
  const result = {
    portal: portalType,
    status: "queued",
    message: `Project ${projectId} scheduled to ${mode} on ${portalType}`,
  };
  res.json(result);
});

app.post("/api/video/from-song", async (req, res) => {
  const { projectId, style, engine } = req.body;
  const project = db.projects.get(projectId);
  if (!project || !project.assets?.masterUrl) {
    return res.status(400).json({ error: "Project or master track missing" });
  }
  const audioUrl = project.assets.masterUrl;
  const job = await videoService.createBeatSyncedVideo({ audioUrl, style, engine });
  res.json({ jobId: job.id });
});

app.get("/api/video/job/:id", async (req, res) => {
  const { id } = req.params;
  const job = db.videoJobs.find((j: any) => j.id === id);
  if (!job) return res.status(404).json({ error: "Job not found" });
  res.json(job);
});

/* ─── TwoShot-style: Stem Separation ───────────────────────────────────────── */
app.post("/api/stems/split", async (req, res) => {
  const { projectId } = req.body;
  const project = db.projects.get(projectId);
  if (!project || !project.assets?.masterUrl) {
    return res.status(400).json({ error: "Project or master track missing" });
  }
  const id = Date.now();
  const stems = {
    vocals: `https://cdn.yourdomain.com/audio/${id}-vocals.wav`,
    drums: `https://cdn.yourdomain.com/audio/${id}-drums.wav`,
    bass: `https://cdn.yourdomain.com/audio/${id}-bass.wav`,
    instruments: `https://cdn.yourdomain.com/audio/${id}-instruments.wav`,
  };
  if (!project.assets.stems) project.assets.stems = {};
  Object.assign(project.assets.stems, stems);
  db.projects.set(projectId, project);
  res.json({ ok: true, stems });
});

/* ─── TwoShot-style: Extend Track ─────────────────────────────────────────── */
app.post("/api/generate/extend", async (req, res) => {
  const { projectId, bars = 8, section = "outro" } = req.body;
  const project = db.projects.get(projectId);
  if (!project || !project.assets?.masterUrl) {
    return res.status(400).json({ error: "Project or master track missing" });
  }
  const id = Date.now();
  const extendedUrl = `https://cdn.yourdomain.com/audio/${id}-extended.wav`;
  project.assets.masterUrl = extendedUrl;
  db.projects.set(projectId, project);
  res.json({ ok: true, trackUrl: extendedUrl, addedBars: bars, section });
});

/* ─── TwoShot-style: AI Coproducer Chat ────────────────────────────────────── */
app.post("/api/coproducer/chat", async (req, res) => {
  const { projectId, message, history = [] } = req.body;
  const project = db.projects.get(projectId) || { id: projectId, title: "Untitled", genre: "music" };
  const data = await aiTextAgent.coproducerChat({ project, message, history });
  res.json(data);
});

/* ─── TwoShot-style: Sample Library ─────────────────────────────────────────── */
const SAMPLE_LIBRARY = [
  { id: "s1", name: "Trap 808 Kick", genre: "Trap", bpm: 140, url: "https://cdn.yourdomain.com/samples/kick-808.wav" },
  { id: "s2", name: "Cosmic Pad", genre: "Ambient", bpm: 90, url: "https://cdn.yourdomain.com/samples/pad-cosmic.wav" },
  { id: "s3", name: "Neon Hi-Hat", genre: "Trap", bpm: 140, url: "https://cdn.yourdomain.com/samples/hihat-neon.wav" },
  { id: "s4", name: "Bass Drop", genre: "EDM", bpm: 128, url: "https://cdn.yourdomain.com/samples/bass-drop.wav" },
  { id: "s5", name: "Synth Lead", genre: "Synthwave", bpm: 110, url: "https://cdn.yourdomain.com/samples/lead-synth.wav" },
  { id: "s6", name: "Vocal Chops", genre: "Pop", bpm: 120, url: "https://cdn.yourdomain.com/samples/vocal-chops.wav" },
];
app.get("/api/samples", (_req, res) => {
  res.json({ samples: SAMPLE_LIBRARY });
});

/* ─── TwoShot-style: Export Stems for DAW ──────────────────────────────────── */
app.get("/api/export/stems/:projectId", async (req, res) => {
  const { projectId } = req.params;
  const project = db.projects.get(projectId);
  if (!project?.assets?.stems) {
    return res.status(400).json({ error: "No stems available. Generate a track or run stem separation first." });
  }
  const zipUrl = `https://cdn.yourdomain.com/exports/${projectId}-stems.zip`;
  res.json({ ok: true, zipUrl, stems: project.assets.stems });
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`DIETER PRO API running on http://localhost:${PORT}`);
});

