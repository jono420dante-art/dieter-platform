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
  assets?: { masterUrl?: string; stems?: Record<string, string>; vocalsUrl?: string };
};

type VideoStyle = "universe" | "studio" | "story";

// Mureka-style mode tabs
type CreateMode = "easy" | "custom" | "vocal" | "lyrics" | "instrumental";

// Style chips (Mureka-style)
const STYLE_CHIPS = [
  "Dreamy", "Joyful", "Anime OST", "FM Synth", "Cloud Rap", "Singer-Songwriter",
  "Half Time", "Moody", "Wavetable Synth", "Liquid DnB", "Trap", "Cosmic", "Neon",
];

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

  // Mureka-style create mode (Easy, Custom, Vocal, Lyrics, Instrumental)
  const [createMode, setCreateMode] = useState<CreateMode>("custom");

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
        {/* ── Mureka-style nav bar ── */}
        <header className="topBar mureka-nav">
          <nav className="nav-main">
            <a href="#" className="logo">
              <span className="dot" />
              DIETER PRO
            </a>
            <a href="#">Create Music</a>
            <a href="#">Create Speech</a>
            <a href="#">Studio</a>
          </nav>
          <div className="nav-sub">
            <a href="#">New</a>
            <a href="#">Music Edit</a>
            <a href="#">Library</a>
            <a href="#">Subscribe</a>
            <a href="#">API Platform</a>
          </div>
          <div className="topInfo user-actions">
            <span className="gold">0 Gold</span>
            <a href="#" className="btn btn--sm btn--premier">Go Premier</a>
            <a href="#">Invite & Earn</a>
            <span className="status">{status}</span>
            {universeActive && (
              <button className="btn btn--kill" onClick={() => setUniverseActive(false)} title="Stop universe">✕ Universe</button>
            )}
          </div>
        </header>

        {/* ── Main panels ── */}
        <main className="layout">
          {/* LEFT bar (control room aesthetic) */}
          <aside className="leftBar">
            <div className="leftBar__bg" aria-hidden="true" />
            <div className="leftBar__glow leftBar__glow--cyan" aria-hidden="true" />
            <div className="leftBar__glow leftBar__glow--purple" aria-hidden="true" />
            <div className="leftBar__slats" aria-hidden="true" />
            <section className="leftBar__content">
              <MurekaCreationForm
                project={project}
                onChange={setProject}
                callApi={callApi}
                bpm={bpm}
                setBpm={setBpm}
                createMode={createMode}
                setCreateMode={setCreateMode}
                setSuggestions={setSuggestions}
              />
              <ProjectEditor project={project} onChange={setProject} />
              <GeneratorPanel project={project} callApi={callApi} bpm={bpm} setBpm={setBpm} />
              <VocalPanel project={project} callApi={callApi} />
            </section>
          </aside>

          {/* CENTRE column */}
          <section className="center">
            <ProjectEditor project={project} onChange={setProject} />
            <StemSeparationPanel project={project} callApi={callApi} />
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
            <CoproducerPanel project={project} callApi={callApi} />
            <SampleLibraryPanel />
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

// ─── Mureka-style Creation Form ───────────────────────────────────────────────
function MurekaCreationForm({
  project,
  onChange,
  callApi,
  bpm,
  setBpm,
  createMode,
  setCreateMode,
  setSuggestions,
}: {
  project: Project;
  onChange: (p: Project) => void;
  callApi: any;
  bpm: number;
  setBpm: (v: number) => void;
  createMode: CreateMode;
  setCreateMode: (m: CreateMode) => void;
  setSuggestions: (s: any) => void;
}) {
  const [engine, setEngine] = useState<"eleven" | "musicgen">("eleven");
  const TABS: { id: CreateMode; label: string }[] = [
    { id: "easy", label: "Easy" },
    { id: "custom", label: "Custom" },
    { id: "vocal", label: "Vocal" },
    { id: "lyrics", label: "Lyrics" },
    { id: "instrumental", label: "Instrumental" },
  ];

  async function optimizeLyrics() {
    const data = await callApi("/api/suggest/words", { mood: project.mood, topic: "lyrics", language: "en" });
    setSuggestions(data);
    if (data?.starterLines?.length) {
      onChange({ ...project, lyrics: (project.lyrics || "") + "\n" + data.starterLines[0] });
    }
  }

  async function generateLyrics() {
    const data = await callApi("/api/suggest/words", { mood: project.mood, topic: project.genre || "song", language: "en" });
    setSuggestions(data);
    if (data?.starterLines?.length) {
      onChange({ ...project, lyrics: data.starterLines.join("\n") });
    }
  }

  async function create() {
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
    <div className="panel mureka-form">
      <div className="mode-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab ${createMode === t.id ? "active" : ""}`}
            onClick={() => setCreateMode(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="form-group">
        <label>Enter lyrics here or leave blank for instrumental</label>
        <textarea
          value={project.lyrics ?? ""}
          onChange={(e) => onChange({ ...project, lyrics: e.target.value })}
          placeholder="Enter your lyrics..."
          className="mureka-textarea"
          rows={4}
        />
        <div className="lyrics-actions">
          <button type="button" className="btn btn--secondary" onClick={optimizeLyrics}>Optimize</button>
          <button type="button" className="btn btn--secondary" onClick={generateLyrics}>Generate Lyrics</button>
        </div>
      </div>

      <div className="form-group">
        <label>Style, mood, instrument</label>
        <input
          type="text"
          value={project.mood}
          onChange={(e) => onChange({ ...project, mood: e.target.value })}
          placeholder="e.g. Dreamy"
        />
        <div className="style-chips">
          {STYLE_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className="style-chip"
              onClick={() => onChange({ ...project, mood: chip })}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <div className="form-group row2">
        <label>
          Engine
          <select value={engine} onChange={(e) => setEngine(e.target.value as any)}>
            <option value="eleven">Eleven</option>
            <option value="musicgen">MusicGen</option>
          </select>
        </label>
        <label>
          BPM
          <input type="number" value={bpm} min={60} max={220} onChange={(e) => setBpm(Number(e.target.value))} />
        </label>
      </div>

      <div className="form-group">
        <label>Vocal Gender</label>
        <div className="vocal-gender">
          <label className="radio-wrap">
            <input type="radio" name="vocal" value="female" defaultChecked /> <span>Female</span>
          </label>
          <label className="radio-wrap">
            <input type="radio" name="vocal" value="male" /> <span>Male</span>
          </label>
        </div>
      </div>

      <div className="form-group">
        <label>Song title</label>
        <input
          value={project.title}
          onChange={(e) => onChange({ ...project, title: e.target.value.slice(0, 50) })}
          placeholder="Song title"
          maxLength={50}
        />
        <div className="char-count">{project.title.length}/50</div>
      </div>

      <button type="button" className="btn btn--create" onClick={create}>Create</button>
    </div>
  );
}

// ─── Project Editor (compact) ──────────────────────────────────────────────────
function ProjectEditor({ project, onChange }: { project: Project; onChange: (p: Project) => void }) {
  return (
    <div className="panel panel--compact">
      <h2>Project</h2>
      <label>Description</label>
      <textarea
        value={project.description}
        onChange={(e) => onChange({ ...project, description: e.target.value })}
        placeholder="Track description…"
        rows={2}
      />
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

  async function extend() {
    await callApi("/api/generate/extend", {
      projectId: project.id,
      bars: 16,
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
      <div className="btn-row">
        <button className="btn" onClick={generate}>
          Generate Track
        </button>
        <button className="btn btn--secondary" onClick={extend} title="Add 8–16 bars">
          Extend Track
        </button>
      </div>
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

// ─── Stem Separation (TwoShot-style) ───────────────────────────────────────────
function StemSeparationPanel({
  project,
  callApi,
}: {
  project: Project;
  callApi: any;
}) {
  const [stems, setStems] = useState<Record<string, string> | null>(null);

  async function split() {
    const data = await callApi("/api/stems/split", { projectId: project.id });
    if (data?.stems) setStems(data.stems);
  }

  return (
    <div className="panel">
      <h2>Stem Separation</h2>
      <p className="style-desc">Split master into vocals, drums, bass, instruments for DAW.</p>
      <button className="btn" onClick={split} disabled={!project.assets?.masterUrl}>
        Split Track into Stems
      </button>
      {stems && (
        <div className="seoBlock" style={{ marginTop: "0.75rem" }}>
          <strong>Stems</strong>
          <ul style={{ paddingLeft: "1rem", margin: "0.25rem 0 0" }}>
            {Object.entries(stems).map(([k, v]) => (
              <li key={k}><a href={v} target="_blank" rel="noreferrer">{k}</a></li>
            ))}
          </ul>
          <button
            className="btn btn--secondary"
            onClick={async () => {
              const res = await fetch(`${API_BASE}/api/export/stems/${project.id}`);
              const d = await res.json();
              if (d?.zipUrl) window.open(d.zipUrl, "_blank");
            }}
          >
            Export for DAW (ZIP)
          </button>
        </div>
      )}
    </div>
  );
}

// ─── AI Coproducer Chat (TwoShot-style) ───────────────────────────────────────
function CoproducerPanel({
  project,
  callApi,
}: {
  project: Project;
  callApi: any;
}) {
  const [msg, setMsg] = useState("");
  const [history, setHistory] = useState<{ role: string; text: string }[]>([]);

  async function send() {
    if (!msg.trim()) return;
    const userMsg = msg.trim();
    setMsg("");
    setHistory((h) => [...h, { role: "user", text: userMsg }]);
    const data = await callApi("/api/coproducer/chat", {
      projectId: project.id,
      message: userMsg,
      history: history.slice(-4),
    });
    if (data?.reply) {
      setHistory((h) => [...h, { role: "assistant", text: data.reply }]);
    }
  }

  return (
    <div className="panel coproducer-panel">
      <h2>AI Coproducer</h2>
      <p className="style-desc">Ask for extend, stems, samples, or creative ideas.</p>
      <div className="coproducer-log">
        {history.length === 0 ? (
          <p className="small">Try: &quot;How do I extend this track?&quot; or &quot;Split stems&quot;</p>
        ) : (
          history.map((h, i) => (
            <div key={i} className={h.role === "user" ? "coproducer-user" : "coproducer-bot"}>
              {h.text}
            </div>
          ))
        )}
      </div>
      <div className="coproducer-input-row">
        <input
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask the coproducer…"
        />
        <button className="btn" onClick={send}>
          Send
        </button>
      </div>
    </div>
  );
}

// ─── Sample Library (TwoShot-style) ───────────────────────────────────────────
function SampleLibraryPanel(_opts: { callApi?: any }) {
  const [samples, setSamples] = useState<any[]>([]);

  async function load() {
    const res = await fetch(`${import.meta.env.VITE_API_BASE || "http://localhost:3000"}/api/samples`);
    const data = await res.json();
    setSamples(data.samples || []);
  }

  if (samples.length === 0) {
    return (
      <div className="panel">
        <h2>Sample Library</h2>
        <p className="style-desc">Royalty-free sounds. Browse and add to your project.</p>
        <button className="btn" onClick={load}>
          Load Samples
        </button>
      </div>
    );
  }

  return (
    <div className="panel">
      <h2>Sample Library</h2>
      <div className="sample-grid">
        {samples.map((s) => (
          <div key={s.id} className="sample-card">
            <strong>{s.name}</strong>
            <span className="small">{s.genre} · {s.bpm} BPM</span>
            <a href={s.url} target="_blank" rel="noreferrer" className="btn btn--sm">Use</a>
          </div>
        ))}
      </div>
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
