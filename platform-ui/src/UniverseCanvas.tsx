import { useEffect, useRef } from "react";

type Props = {
  bpm: number;
  active: boolean;
  style: "universe" | "studio" | "story";
};

type Star = {
  x: number;
  y: number;
  r: number;
  z: number;
  tw: number;
  hue: number; // 0=white, 1=cyan, 2=pink
};

export function UniverseCanvas({ bpm, active, style }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const starsRef = useRef<Star[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const setSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setSize();
    window.addEventListener("resize", setSize);

    // Build star field once
    starsRef.current = Array.from({ length: 260 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.9 + 0.25,
      z: 0.15 + Math.random() * 0.85,
      tw: Math.random() * Math.PI * 2,
      hue: Math.floor(Math.random() * 3),
    }));

    return () => {
      window.removeEventListener("resize", setSize);
    };
  }, []);

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const beatMs = (60 / Math.max(bpm, 60)) * 1000;
    let lastBeat = 0;
    let beatPulse = 0;

    // Background layers by style
    const bgColors: Record<typeof style, string> = {
      universe: "5,0,20",
      studio:   "0,5,20",
      story:    "10,0,10",
    };
    const fogColors: Record<typeof style, [string, string]> = {
      universe: ["255,0,170", "0,255,255"],
      studio:   ["0,100,255", "0,255,200"],
      story:    ["180,0,255", "255,100,0"],
    };

    const tick = (t: number) => {
      if (t - lastBeat >= beatMs) {
        lastBeat = t;
        beatPulse = 1.0;
      }
      beatPulse *= 0.80;

      const w = canvas.width;
      const h = canvas.height;
      const [fogA, fogB] = fogColors[style];
      const bg = bgColors[style];

      // Fading trail
      ctx.fillStyle = `rgba(${bg},${0.15 + 0.10 * (1 - beatPulse)})`;
      ctx.fillRect(0, 0, w, h);

      // Central glow fog — throbs on beat
      const gx = w * (0.5 + 0.04 * Math.sin(t / 3100));
      const gy = h * (0.32 + 0.04 * Math.cos(t / 2800));
      const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, w * 0.72);
      gr.addColorStop(0,   `rgba(${fogA},${0.05 + beatPulse * 0.12})`);
      gr.addColorStop(0.45,`rgba(${fogB},${0.03 + beatPulse * 0.06})`);
      gr.addColorStop(1,   "rgba(0,0,0,0)");
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, w, h);

      // Horizon haze (for "story" cityscape style)
      if (style === "story") {
        const hz = ctx.createLinearGradient(0, h * 0.55, 0, h);
        hz.addColorStop(0, "rgba(180,0,255,0.00)");
        hz.addColorStop(1, `rgba(180,0,255,${0.06 + beatPulse * 0.10})`);
        ctx.fillStyle = hz;
        ctx.fillRect(0, h * 0.55, w, h * 0.45);
      }

      // Stars
      const speed = (bpm / 140) * 0.45;
      const stars = starsRef.current;

      for (const s of stars) {
        s.y += speed * s.z * (1 + beatPulse * 1.8);
        s.x += speed * 0.12 * s.z;
        s.tw += 0.018 + beatPulse * 0.08;

        if (s.y > h + 12) { s.y = -12; s.x = Math.random() * w; }
        if (s.x > w + 12) { s.x = -12; }

        const tw = 0.45 + 0.55 * Math.sin(s.tw);
        const r  = s.r * (1 + beatPulse * 1.4) * (0.65 + 0.35 * tw);
        const alpha = Math.min(1, 0.25 + 0.65 * tw * (1 + beatPulse * 0.4));

        const starColor =
          s.hue === 1 ? `rgba(0,255,255,${alpha})` :
          s.hue === 2 ? `rgba(255,0,170,${alpha})` :
                        `rgba(220,230,255,${alpha})`;

        const glowColor =
          s.hue === 1 ? "#00ffff" :
          s.hue === 2 ? "#ff00aa" :
                        "#c0c8ff";

        ctx.shadowBlur  = 7 + beatPulse * 14;
        ctx.shadowColor = glowColor;
        ctx.fillStyle   = starColor;
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.2, r), 0, Math.PI * 2);
        ctx.fill();
      }

      // Beat flash ring at centre
      if (beatPulse > 0.3) {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(${fogA},${(beatPulse - 0.3) * 0.35})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, (w * 0.18) * (1 + (1 - beatPulse) * 0.8), 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.shadowBlur = 0;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, bpm, style]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 0,
        pointerEvents: "none",
        opacity: active ? 1 : 0,
        transition: "opacity 1s ease",
      }}
    />
  );
}
