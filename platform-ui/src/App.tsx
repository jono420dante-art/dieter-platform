import { useState } from "react";
import "./App.css";

type Project = {
  id: string;
  title: string;
  description: string;
  genre: string;
  mood: string;
  lyrics?: string;
};

const voices = [
  { id: "v1", name: "Midnight Male" },
  { id: "v2", name: "Neon Female" },
  { id: "v3", name: "Galaxy Whisper" },
  { id: "v4", name: "Steel Rapper" },
];

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000";

export default function App() {
  const [project, setProject] = useState<Project>({
    id: "demo-project",
    title: "Midnight Skyline",
    description: "New era AI track built with DIETER PRO.",
    genre: "Trap / New Era",
    mood: "Dark, energetic, cosmic",
    lyrics: "",
  });

  const [status, setStatus] = useState<string>("Ready.");
  const [seo, setSeo] = useState<any>(null);
  const [directorPlan, setDirectorPlan] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<any>(null);

  async function callApi(path: string, body: any) {
    setStatus(`Calling ${path}...`);
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setStatus(`Done: ${path}`);
    return data;
  }

  return (
    <div className="app">
      <header className="topBar">
        <div className="logo">
          <span className="dot" /> DIETER PRO
        </div>
        <div className="topInfo">
          <span>New Era Musik Studio</span>
          <span className="status">{status}</span>
        </div>
      </header>

      <main className="layout">
        <section className="left">
          <ProjectEditor project={project} onChange={setProject} />
          <GeneratorPanel project={project} callApi={callApi} />
          <VocalPanel project={project} callApi={callApi} />
        </section>

        <section className="center">
          <SeoRoiPanel project={project} seo={seo} setSeo={setSeo} callApi={callApi} />
          <DirectorPanel project={project} plan={directorPlan} setPlan={setDirectorPlan} callApi={callApi} />
          <PortalsPanel project={project} callApi={callApi} />
        </section>

        <section className="right">
          <SuggestionsPanel project={project} suggestions={suggestions} setSuggestions={setSuggestions} callApi={callApi} />
          <VideoPanel project={project} callApi={callApi} />
        </section>
      </main>
    </div>
  );
}

function ProjectEditor({ project, onChange }: { project: Project; onChange: (p: Project) => void }) {
  return (
    <div className="panel">
      <h2>Project</h2>
      <label>
        Title
        <input value={project.title} onChange={(e) => onChange({ ...project, title: e.target.value })} />
      </label>
      <label>
        Description
        <textarea value={project.description} onChange={(e) => onChange({ ...project, description: e.target.value })} />
      </label>
      <div className="row2">
        <label>
          Genre
          <input value={project.genre} onChange={(e) => onChange({ ...project, genre: e.target.value })} />
        </label>
        <label>
          Mood
          <input value={project.mood} onChange={(e) => onChange({ ...project, mood: e.target.value })} />
        </label>
      </div>
      <label>
        Lyrics / Poem
        <textarea
          value={project.lyrics}
          onChange={(e) => onChange({ ...project, lyrics: e.target.value })}
          placeholder="Write your poem, hook, or full lyrics here..."
        />
      </label>
    </div>
  );
}

function GeneratorPanel({ project, callApi }: { project: Project; callApi: any }) {
  const [engine, setEngine] = useState<"eleven" | "musicgen">("eleven");
  const [bpm, setBpm] = useState<number>(140);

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
            <option value="musicgen">MusicGen (local/offline)</option>
          </select>
        </label>
        <label>
          BPM
          <input type="number" value={bpm} onChange={(e) => setBpm(Number(e.target.value))} />
        </label>
      </div>
      <button onClick={generate}>Generate Track</button>
    </div>
  );
}

function VocalPanel({ project, callApi }: { project: Project; callApi: any }) {
  const [voiceId, setVoiceId] = useState<string>("v1");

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
        Voice
        <select value={voiceId} onChange={(e) => setVoiceId(e.target.value)}>
          {voices.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
      <button onClick={generateVocals} disabled={!project.lyrics}>
        Generate Vocals from Lyrics
      </button>
    </div>
  );
}

function SeoRoiPanel({ project, seo, setSeo, callApi }: { project: Project; seo: any; setSeo: (s: any) => void; callApi: any }) {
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
      <h2>SEO & ROI</h2>
      <button onClick={generateSeo}>Generate SEO Suggestions</button>
      {seo && (
        <div className="seoBlock">
          <div>
            <strong>Meta Title</strong>
            <div>{seo.metaTitle}</div>
          </div>
          <div>
            <strong>Description</strong>
            <div>{seo.metaDescription}</div>
          </div>
          <div>
            <strong>Keywords</strong>
            <div>{seo.keywords?.join(", ")}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function DirectorPanel({ project, plan, setPlan, callApi }: { project: Project; plan: any; setPlan: (p: any) => void; callApi: any }) {
  async function askDirector() {
    const data = await callApi("/api/director/plan", {
      projectId: project.id,
    });
    setPlan(data);
  }

  return (
    <div className="panel">
      <h2>AI Director</h2>
      <button onClick={askDirector}>Ask for Release Plan</button>
      {plan && (
        <div className="directorBlock">
          <p>{plan.overallStrategy}</p>
          <ul>
            {plan.contentCalendar?.map((item: any, idx: number) => (
              <li key={idx}>
                <strong>{item.day}:</strong> {item.action}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PortalsPanel({ project, callApi }: { project: Project; callApi: any }) {
  const [portalType, setPortalType] = useState<string>("spotify");
  const [mode, setMode] = useState<string>("promote");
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
      <h2>Portals & Marketing</h2>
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
      <button onClick={publish}>Send to Portal</button>
      {lastPublish && <p className="small">{lastPublish.message || `${lastPublish.portal} - ${lastPublish.status}`}</p>}
    </div>
  );
}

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
  const [mood, setMood] = useState<string>(project.mood);
  const [topic, setTopic] = useState<string>("night city");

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
      <label>
        Mood
        <input value={mood} onChange={(e) => setMood(e.target.value)} />
      </label>
      <label>
        Topic
        <input value={topic} onChange={(e) => setTopic(e.target.value)} />
      </label>
      <button onClick={getSuggestions}>Suggest Words & Lines</button>

      {suggestions && (
        <div className="suggestBlock">
          <strong>Prompts</strong>
          <ul>
            {suggestions.prompts?.map((p: string, idx: number) => (
              <li key={idx}>{p}</li>
            ))}
          </ul>
          <strong>Keywords</strong>
          <div>{suggestions.keywords?.join(", ")}</div>
          <strong>Starter Lines</strong>
          <ul>
            {suggestions.starterLines?.map((l: string, idx: number) => (
              <li key={idx}>{l}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function VideoPanel({ project, callApi }: { project: Project; callApi: any }) {
  const [style, setStyle] = useState<"universe" | "studio" | "story">("universe");
  const [engine, setEngine] = useState<"pixverse" | "local">("pixverse");
  const [jobId, setJobId] = useState<string | null>(null);

  async function renderVideo() {
    const data = await callApi("/api/video/from-song", {
      projectId: project.id,
      style,
      engine,
    });
    setJobId(data.jobId);
  }

  return (
    <div className="panel">
      <h2>Video Lab</h2>
      <div className="row2">
        <label>
          Style
          <select value={style} onChange={(e) => setStyle(e.target.value as any)}>
            <option value="universe">Universe / Stars</option>
            <option value="studio">Studio Visualizer</option>
            <option value="story">Story Video</option>
          </select>
        </label>
        <label>
          Engine
          <select value={engine} onChange={(e) => setEngine(e.target.value as any)}>
            <option value="pixverse">PixVerse / cloud</option>
            <option value="local">Local / custom</option>
          </select>
        </label>
      </div>
      <button onClick={renderVideo}>Render Beat-Synced Video</button>
      {jobId && <p className="small">Video job: {jobId}</p>}
    </div>
  );
}
