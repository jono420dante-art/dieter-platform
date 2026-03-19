import { useState, useCallback } from "react";
import "./App.css";
import { UniverseCanvas } from "./UniverseCanvas";

// ─── Types ───────────────────────────────────────────────────────────────────
type Project = {
  id: string;
  title: string;
  description: string;
  genre: string;
  mood: string;
  lyrics?: string;
};

type VideoStyle = "universe" | "studio" | "story";

// ─── Constants ───────────────────────────────────────────────────────────────
const voices = [
  { id: "v1", name: "Midnight Male" },
  { id: "v2", name: "Neon Female" },
  { id: "v3", name: "Galaxy Whisper" },
  { id: "v4", name: "Steel Rapper" },
  { id: "v5", name: "Cosmic Choir" },
  { id: "v6", name: "Alien Voice" },
  { id: "v7", name: "Afrikaans Deep" },
];

// HD background images from Unsplash (free, no key required for display)
const BG_IMAGES: Record<VideoStyle, string> = {
  universe:
    "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1920&q=80&fit=crop",
  studio:
    "https://images.unsplash.com/photo-1598387181032-a3103a2db5b3?w=1920&q=80&fit=crop",
  story:
    "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1920&q=80&fit=crop",
};

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000";

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [project, setProject] = useState<Project>({
    id: "demo-project",
    title: "Midnight Skyline",
    description: "New era AI track built with DIETER PRO.",
    genre: "Trap / New Era",
    mood: "Dark, energetic, cosmic",
    lyrics: "",
  });

  const [status, setStatus]           = useState("Ready.");
  const [seo, setSeo]                 = useState<any>(null);
  const [directorPlan, setDirector]   = useState<any>(null);
  const [suggestions, setSuggestions] = useState<any>(null);

  // Universe / Video Lab shared state
  const [universeActive, setUniverseActive] = useState(false);
  const [videoStyle, setVideoStyle]         = useState<VideoStyle>("universe");
  const [bpm, setBpm]                       = useState(140);

  async function callApi(path: string, body: any) {
    setStatus(`Calling ${path}…`);
    try {
      const res  = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setStatus(`Done: ${path}`);
      return data;
    } catch (e: any) {
      setStatus(`Error: ${e.message}`);
      return {};
    }
  }

  // Auto-fire Idea Sparks + enable universe when Video Lab activates
  const activateUniverse = useCallback(
    async (style: VideoStyle, activeBpm: number) => {
      setVideoStyle(style);
      setUniverseActive(true);
      // Auto-populate suggestions with matching mood/topic
      const data = await callApi("/api/suggest/words", {
        mood:     project.mood || "dark, energetic, cosmic",
        topic:    "night city",
        language: "en",
      });
      setSuggestions(data);
      setStatus(`Universe active — ${activeBpm} BPM ${style} visuals`);
    },
    [project.mood]
  );

  const hdBg = universeActive ? BG_IMAGES[videoStyle] : undefined;

  return (
    <>
      {/* HD static background image layer */}
      {hdBg && (
        <div
          className="hd-bg"
          style={{ backgroundImage: `url(${hdBg})` }}
          aria-hidden="true"
        />
      )}

      {/* BPM-synced canvas starfield */}
      <UniverseCanvas bpm={bpm} active={universeActive} style={videoStyle} />

      <div className="app" style={{ position: "relative", zIndex: 1 }}>
        {/* ── Top bar ── */}
        <header className="topBar">
          <div className="logo">
            <span className="dot" />
            DIETER PRO
          </div>
          <div className="topInfo">
            <span>New Era Musik Studio</span>
            <span className="status">{status}</span>
          </div>
          {universeActive && (
            <button
              className="btn btn--kill"
              onClick={() => setUniverseActive(false)}
              title="Stop universe visuals"
            >
              ✕ Universe
            </button>
          )}
        </header>

        {/* ── Main panels ── */}
        <main className="layout">
          {/* LEFT column */}
          <section className="left">
            <ProjectEditor project={project} onChange={setProject} />
            <GeneratorPanel project={project} callApi={callApi} bpm={bpm} setBpm={setBpm} />
            <VocalPanel project={project} callApi={callApi} />
          </section>

          {/* CENTRE column */}
          <section className="center">
            <SeoRoiPanel
              project={project}
              seo={seo}
              setSeo={setSeo}
              callApi={callApi}
            />
            <DirectorPanel
              project={project}
              plan={directorPlan}
              setPlan={setDirector}
              callApi={callApi}
            />
            <PortalsPanel project={project} callApi={callApi} />
          </section>

          {/* RIGHT column */}
          <section className="right">
            <VideoPanel
              project={project}
              callApi={callApi}
              bpm={bpm}
              universeActive={universeActive}
              onActivate={activateUniverse}
              onStop={() => setUniverseActive(false)}
            />
            <SuggestionsPanel
              project={project}
              suggestions={suggestions}
              setSuggestions={setSuggestions}
              callApi={callApi}
            />
          </section>
        </main>
      </div>
    </>
  );
}

// ─── Project Editor ───────────────────────────────────────────────────────────
function ProjectEditor({
  project,
  onChange,
}: {
  project: Project;
  onChange: (p: Project) => void;
}) {
  return (
    <div className="panel">
      <h2>Project</h2>
      <label>
        Title
        <input
          value={project.title}
          onChange={(e) => onChange({ ...project, title: e.target.value })}
        />
      </label>
      <label>
        Description
        <textarea
          value={project.description}
          onChange={(e) => onChange({ ...project, description: e.target.value })}
        />
      </label>
      <div className="row2">
        <label>
          Genre
          <input
            value={project.genre}
            onChange={(e) => onChange({ ...project, genre: e.target.value })}
          />
        </label>
        <label>
          Mood
          <input
            value={project.mood}
            onChange={(e) => onChange({ ...project, mood: e.target.value })}
          />
        </label>
      </div>
      <label>
        Lyrics / Poem
        <textarea
          value={project.lyrics}
          onChange={(e) => onChange({ ...project, lyrics: e.target.value })}
          placeholder="Write your poem, hook, or full lyrics here…"
          style={{ minHeight: "110px" }}
        />
      </label>
    </div>
  );
}

// ─── Generator Panel ──────────────────────────────────────────────────────────
function GeneratorPanel({
  project,
  callApi,
  bpm,
  setBpm,
}: {
  project: Project;
  callApi: any;
  bpm: number;
  setBpm: (v: number) => void;
}) {
  const [engine, setEngine] = useState<"eleven" | "musicgen">("eleven");

  async function generate() {
    await callApi("/api/generate/music", {
      prompt: `${project.mood} ${project.genre} track`,
      genre: project.genre,
      mood: project.mood,
      bpm,
      engine,
      projectId: project.id,
    });
  }

  return (
    <div className="panel">
      <h2>AI Music Generator</h2>
      <div className="row2">
        <label>
          Engine
          <select value={engine} onChange={(e) => setEngine(e.target.value as any)}>
            <option value="eleven">Eleven Music (royalty)</option>
            <option value="musicgen">MusicGen (local)</option>
          </select>
        </label>
        <label>
          BPM
          <input
            type="number"
            value={bpm}
            min={60}
            max={220}
            onChange={(e) => setBpm(Number(e.target.value))}
          />
        </label>
      </div>
      <button className="btn" onClick={generate}>
        Generate Track
      </button>
    </div>
  );
}

// ─── Vocal Panel ──────────────────────────────────────────────────────────────
function VocalPanel({
  project,
  callApi,
}: {
  project: Project;
  callApi: any;
}) {
  const [voiceId, setVoiceId] = useState("v1");

  async function generateVocals() {
    await callApi("/api/generate/vocals", {
      projectId: project.id,
      lyrics: project.lyrics,
      voiceId,
    });
  }

  return (
    <div className="panel">
      <h2>AI Vocals</h2>
      <label>
        Voice Preset
        <select value={voiceId} onChange={(e) => setVoiceId(e.target.value)}>
          {voices.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
      <button className="btn" onClick={generateVocals} disabled={!project.lyrics}>
        Generate Vocals from Lyrics
      </button>
    </div>
  );
}

// ─── SEO & ROI ────────────────────────────────────────────────────────────────
function SeoRoiPanel({
  project,
  seo,
  setSeo,
  callApi,
}: {
  project: Project;
  seo: any;
  setSeo: (s: any) => void;
  callApi: any;
}) {
  async function generateSeo() {
    const data = await callApi("/api/seo/suggest", {
      title: project.title,
      description: project.description,
      lyrics: project.lyrics,
      tags: [project.genre, project.mood],
      genre: project.genre,
    });
    setSeo(data);
  }

  return (
    <div className="panel">
      <h2>SEO &amp; ROI</h2>
      <button className="btn" onClick={generateSeo}>
        Generate SEO Suggestions
      </button>
      {seo && (
        <div className="seoBlock">
          <strong>Meta Title</strong>
          <div>{seo.metaTitle}</div>
          <strong>Description</strong>
          <div>{seo.metaDescription}</div>
          <strong>Keywords</strong>
          <div>{seo.keywords?.join(", ")}</div>
        </div>
      )}
    </div>
  );
}

// ─── AI Director ──────────────────────────────────────────────────────────────
function DirectorPanel({
  project,
  plan,
  setPlan,
  callApi,
}: {
  project: Project;
  plan: any;
  setPlan: (p: any) => void;
  callApi: any;
}) {
  async function askDirector() {
    const data = await callApi("/api/director/plan", { projectId: project.id });
    setPlan(data);
  }

  return (
    <div className="panel">
      <h2>AI Director</h2>
      <button className="btn" onClick={askDirector}>
        Ask for Release Plan
      </button>
      {plan && (
        <div className="directorBlock">
          <p>{plan.overallStrategy}</p>
          <ul>
            {plan.contentCalendar?.map((item: any, i: number) => (
              <li key={i}>
                <strong>{item.day}:</strong> {item.action}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Portals ──────────────────────────────────────────────────────────────────
function PortalsPanel({
  project,
  callApi,
}: {
  project: Project;
  callApi: any;
}) {
  const [portalType, setPortalType] = useState("spotify");
  const [mode, setMode]             = useState("promote");
  const [lastPublish, setLastPublish] = useState<any>(null);

  async function publish() {
    const data = await callApi(`/api/portals/${portalType}/publish`, {
      projectId: project.id,
      mode,
    });
    setLastPublish(data);
  }

  return (
    <div className="panel">
      <h2>Portals &amp; Marketing</h2>
      <div className="row2">
        <label>
          Portal
          <select value={portalType} onChange={(e) => setPortalType(e.target.value)}>
            <option value="spotify">Spotify</option>
            <option value="youtube">YouTube</option>
            <option value="tiktok">TikTok</option>
            <option value="pixverse">PixVerse</option>
          </select>
        </label>
        <label>
          Mode
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="promote">Promote</option>
            <option value="sell">Sell</option>
            <option value="rent">Rent</option>
            <option value="teaser">Teaser</option>
          </select>
        </label>
      </div>
      <button className="btn" onClick={publish}>
        Send to Portal
      </button>
      {lastPublish && (
        <p className="small">
          {lastPublish.message || `${lastPublish.portal} — ${lastPublish.status}`}
        </p>
      )}
    </div>
  );
}

// ─── VIDEO LAB (main feature) ─────────────────────────────────────────────────
function VideoPanel({
  project,
  callApi,
  bpm,
  universeActive,
  onActivate,
  onStop,
}: {
  project: Project;
  callApi: any;
  bpm: number;
  universeActive: boolean;
  onActivate: (style: VideoStyle, bpm: number) => void;
  onStop: () => void;
}) {
  const [style, setStyle]   = useState<VideoStyle>("universe");
  const [engine, setEngine] = useState<"pixverse" | "local">("pixverse");
  const [jobId, setJobId]   = useState<string | null>(null);

  async function renderVideo() {
    // Start canvas visuals immediately for live preview
    onActivate(style, bpm);

    // Also fire the backend job
    const data = await callApi("/api/video/from-song", {
      projectId: project.id,
      style,
      engine,
    });
    setJobId(data.jobId || null);
  }

  const styleLabels: Record<VideoStyle, string> = {
    universe: "Universe / Stars",
    studio:   "Studio Visualizer",
    story:    "Story Video",
  };

  const styleDescriptions: Record<VideoStyle, string> = {
    universe: "Cosmic starfield — neon pink & cyan stars pulse to every beat.",
    studio:   "Deep blue waveform + glow rings synced to bass hits.",
    story:    "Neon cityscape horizon with purple-orange atmosphere.",
  };

  return (
    <div className="panel video-panel">
      <h2>Video Lab</h2>

      <label>
        Visual Style
        <select value={style} onChange={(e) => setStyle(e.target.value as VideoStyle)}>
          {(Object.keys(styleLabels) as VideoStyle[]).map((k) => (
            <option key={k} value={k}>{styleLabels[k]}</option>
          ))}
        </select>
      </label>

      <p className="style-desc">{styleDescriptions[style]}</p>

      <label>
        Render Engine
        <select value={engine} onChange={(e) => setEngine(e.target.value as any)}>
          <option value="pixverse">PixVerse / cloud (HD)</option>
          <option value="local">Local canvas (instant)</option>
        </select>
      </label>

      <div className="video-bpm-row">
        <span className="small">Current BPM: <strong>{bpm}</strong></span>
        <span className="small">
          {universeActive
            ? <span className="pulse-dot" title="Universe visuals active" />
            : null}
          {universeActive ? " Visuals LIVE" : ""}
        </span>
      </div>

      <div>
        <button className="btn" onClick={renderVideo}>
          {universeActive ? "Change Style" : "Render Beat-Synced Visuals"}
        </button>
        {universeActive && (
          <button className="btn btn--stop" onClick={onStop}>
            Stop Visuals
          </button>
        )}
      </div>

      {jobId && (
        <p className="small" style={{ marginTop: "0.5rem" }}>
          Cloud job queued: <code>{jobId}</code>
        </p>
      )}

      {/* HD background image preview strip */}
      <div className="bg-preview-row">
        {(Object.keys(BG_IMAGES) as VideoStyle[]).map((k) => (
          <button
            key={k}
            className={`bg-thumb ${style === k ? "active" : ""}`}
            onClick={() => {
              setStyle(k);
              if (universeActive) onActivate(k, bpm);
            }}
            style={{ backgroundImage: `url(${BG_IMAGES[k]})` }}
            title={styleLabels[k]}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Idea Sparks ──────────────────────────────────────────────────────────────
function SuggestionsPanel({
  project,
  suggestions,
  setSuggestions,
  callApi,
}: {
  project: Project;
  suggestions: any;
  setSuggestions: (s: any) => void;
  callApi: any;
}) {
  const [mood, setMood]   = useState(project.mood || "dark, energetic, cosmic");
  const [topic, setTopic] = useState("night city");

  async function getSuggestions() {
    const data = await callApi("/api/suggest/words", {
      mood,
      topic,
      language: "en",
    });
    setSuggestions(data);
  }

  return (
    <div className="panel">
      <h2>Idea Sparks</h2>
      <div className="row2">
        <label>
          Mood
          <input value={mood} onChange={(e) => setMood(e.target.value)} />
        </label>
        <label>
          Topic
          <input value={topic} onChange={(e) => setTopic(e.target.value)} />
        </label>
      </div>
      <button className="btn" onClick={getSuggestions}>
        Suggest Words &amp; Lines
      </button>

      {suggestions && (
        <div className="suggestBlock">
          <strong>Prompts</strong>
          <ul>
            {suggestions.prompts?.map((p: string, i: number) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
          <strong>Keywords</strong>
          <div>{suggestions.keywords?.join(" · ")}</div>
          <strong>Starter Lines</strong>
          <ul>
            {suggestions.starterLines?.map((l: string, i: number) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
