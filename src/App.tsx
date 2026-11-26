import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  AudioWaveform,
  ChevronDown,
  ExternalLink,
  Info,
  Link2,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
} from "lucide-react";
import "./index.css";

type Topic = {
  id: string;
  label: string;
  group: "account-a" | "account-b" | "shared";
  x: number;
  y: number;
  opacity?: number;
};

// Illustrative topic positions for the explainer—not measured user or platform data.
const topics: Topic[] = [
  { id: "a1", label: "Gaming", group: "account-a", x: 17, y: 22 },
  { id: "a2", label: "Tech", group: "account-a", x: 27, y: 39 },
  { id: "a3", label: "Science", group: "account-a", x: 13, y: 59 },
  { id: "a4", label: "Coding", group: "account-a", x: 34, y: 69 },
  { id: "b1", label: "Fitness", group: "account-b", x: 82, y: 20 },
  { id: "b2", label: "Travel", group: "account-b", x: 72, y: 40 },
  { id: "b3", label: "Cooking", group: "account-b", x: 87, y: 61 },
  { id: "b4", label: "Design", group: "account-b", x: 68, y: 76 },
  { id: "s1", label: "AI", group: "shared", x: 49, y: 27 },
  { id: "s2", label: "Music", group: "shared", x: 54, y: 48 },
  { id: "s3", label: "Shorts", group: "shared", x: 45, y: 68 },
];

const storySteps = [
  { tag: "INITIAL STATE", label: "Different histories", detail: "Each account starts with its own interests and viewing history." },
  { tag: "SHARED EXPOSURE", label: "A link crosses the gap", detail: "One account shares a video, creating a possible new exposure for the other." },
  { tag: "BEHAVIOURAL SIGNAL", label: "The response is observed", detail: "Watching, skipping or replaying can provide different preference signals." },
  { tag: "ITERATED FEEDBACK", label: "Overlap can accumulate", detail: "Repeated exchanges and later recommendations may increase shared interests." },
];

export default function FeedLab() {

  const [shares, setShares] = useState(4);
  const [strength, setStrength] = useState(62);
  const [noise, setNoise] = useState(12);
  const [activeTab, setActiveTab] = useState("model");
  const [showMath, setShowMath] = useState(false);
  const [copied, setCopied] = useState(false);
  const [demoStep, setDemoStep] = useState(0);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [signalChoice, setSignalChoice] = useState<"skip" | "watch" | "replay" | null>(null);
  const [signalRounds, setSignalRounds] = useState(0);
  const [signalEvidence, setSignalEvidence] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    restDelta: 0.001,
  });
  const heroRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      setMouse({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener("mousemove", handleMouse);
    return () => window.removeEventListener("mousemove", handleMouse);
  }, []);
  const [entropyA, entropyB, divergence] = useMemo(() => {
    const s = shares;
    const overlap = Math.min(0.92, 0.08 + s * (strength / 100) * 0.105);
    const spread = noise / 100;
    const h = (v: number) => Math.max(0.18, 2.65 - v * 1.35 + spread * 0.7);
    return [
      h(overlap * 0.92),
      h(overlap * 0.84),
      Math.max(0.04, 1.12 * (1 - overlap) + spread * 0.12),
    ];
  }, [shares, strength, noise]);
  const overlap = Math.min(92, Math.round(8 + shares * (strength / 100) * 10.5));
  const simTopics = useMemo(
    () =>
      topics.map((t, i) => {
        const pull = (shares / 10) * (strength / 100) * 0.38;
        const x = t.group === "shared" ? t.x : t.x + (50 - t.x) * pull;
        return {
          ...t,
          x,
          y: t.y + Math.sin(i * 2.1 + shares) * noise * 0.035,
          opacity: t.group === "shared" ? 1 : 1 - pull * 0.35,
        };
      }),
    [shares, strength, noise],
  );

  const [layoutTopics, setLayoutTopics] = useState(simTopics);

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const init = async () => {
      try {
        const [{ gsap }, { ScrollTrigger }, THREE] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("three"),
        ]);
        gsap.registerPlugin(ScrollTrigger);
        if (cancelled || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
        camera.position.z = 7;
        const count = 420;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 13;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const material = new THREE.PointsMaterial({
          color: 0x9da9a4,
          size: 0.018,
          transparent: true,
          opacity: 0.42,
        });
        const points = new THREE.Points(geometry, material);
        scene.add(points);
        const resize = () => {
          const w = canvas.clientWidth || 1;
          const h = canvas.clientHeight || 1;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        window.addEventListener("resize", resize);
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let frame = 0;
        const draw = () => {
          if (cancelled) return;
          if (!motion) {
            points.rotation.y += 0.00028;
            points.rotation.x = Math.sin(Date.now() * 0.00012) * 0.025;
          }
          renderer.render(scene, camera);
          frame = requestAnimationFrame(draw);
        };
        draw();
        const ctx = gsap.context(() => {
          gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) =>
            gsap.fromTo(
              el,
              { y: 26, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.72,
                ease: "power2.out",
                scrollTrigger: { trigger: el, start: "top 88%", once: true },
              },
            ),
          );
          gsap.utils
            .toArray<HTMLElement>(".concept, .decision-console, .quiz-card, .math-card")
            .forEach((el) => {
              gsap.fromTo(
                el,
                { y: 34, opacity: 0, scale: 0.985 },
                {
                  y: 0,
                  opacity: 1,
                  scale: 1,
                  duration: 0.9,
                  ease: "power3.out",
                  scrollTrigger: { trigger: el, start: "top 86%", once: true },
                },
              );
            });
          gsap.to(".feed-a", {
            x: -18,
            y: -12,
            rotation: -4,
            ease: "none",
            scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 },
          });
          gsap.to(".feed-b", {
            x: 18,
            y: 12,
            rotation: 4,
            ease: "none",
            scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 },
          });
          gsap.to(".shared-node", {
            scale: 1.3,
            opacity: 0.45,
            ease: "none",
            scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 },
          });
        }, heroRef);
        cleanup = () => {
          cancelAnimationFrame(frame);
          window.removeEventListener("resize", resize);
          ctx.revert();
          geometry.dispose();
          material.dispose();
          renderer.dispose();
        };
      } catch (e) {
        console.warn("Decorative motion unavailable; static layout remains active.", e);
      }
    };
    void init();
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  useEffect(() => {
    // Auto-start the story after a short delay so the page feels alive immediately
    const startTimer = window.setTimeout(() => {
      setDemoStep(0);
      setDemoPlaying(true);
    }, 1800);
    return () => window.clearTimeout(startTimer);
  }, []);

  useEffect(() => {
    if (!demoPlaying) return;
    const timer = window.setInterval(() => {
      setDemoStep((current) => {
        if (current >= storySteps.length - 1) {
          setDemoPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, 1550);
    return () => window.clearInterval(timer);
  }, [demoPlaying]);

  useEffect(() => {
    let stop = false;
    void import("d3")
      .then(({ forceSimulation, forceManyBody, forceX, forceY, forceCollide }) => {
        if (stop) return;
        const nodes = simTopics.map((t) => ({ ...t, x: t.x * 5.1, y: t.y * 2.2 }));
        const sim = forceSimulation(nodes)
          .force("charge", forceManyBody().strength(-18))
          .force("x", forceX((d: (typeof nodes)[number]) => d.x).strength(0.18))
          .force("y", forceY((d: (typeof nodes)[number]) => d.y).strength(0.18))
          .force("collide", forceCollide(18))
          .stop();
        for (let i = 0; i < 54; i++) sim.tick();
        if (!stop)
          setLayoutTopics(
            nodes.map((t) => ({
              ...t,
              x: Math.max(7, Math.min(93, t.x / 5.1)),
              y: Math.max(10, Math.min(90, t.y / 2.2)),
            })),
          );
      })
      .catch(() => setLayoutTopics(simTopics));
    return () => {
      stop = true;
    };
  }, [simTopics]);

  const reset = () => {
    setShares(4);
    setStrength(62);
    setNoise(12);
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="lab-shell" ref={heroRef}>
      <motion.div className="reading-progress" style={{ scaleX: smoothProgress }} />
      <canvas className="hero-particles" ref={canvasRef} aria-hidden="true" />
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Feed Lab home">
          <span className="brand-mark">
            <span />
          </span>
          <span>
            FEED<span className="brand-slash">//</span>LAB
          </span>
        </a>
        <nav>
          <a href="#mechanism">Mechanism</a>
          <a href="#decision-lab">Try a signal</a>
          <a href="#simulator">Simulator</a>
          <a href="#limits">What we know</a>
        </nav>
        <button className="share-link" onClick={copyLink}>
          <Share2 size={15} />
          {copied ? "Copied" : "Share lab"}
        </button>
      </header>

      <section className="hero section-wrap" id="top">
        <motion.div 
          className="hero-copy reveal"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="eyebrow">
            <span className="eyebrow-dot" /> AN INTERACTIVE SYSTEMS EXPLAINER{" "}
            <span className="eyebrow-line" />
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
          >
            Why do two
            <br />
            <em>feeds start to</em>
            <br />
            look alike?
          </motion.h1>
          <motion.p 
            className="hero-lede"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            You send a few Shorts to a friend. They send a few back. Keep doing it—and your
            recommendations can begin to rhyme.
          </motion.p>
          <div className="hero-actions">
            <motion.button
              className="primary-cta"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setDemoStep(0);
                setDemoPlaying(true);
              }}
            >
              <Play size={15} fill="currentColor" /> {demoPlaying ? "Playing…" : "Replay the story"}
            </motion.button>
            <a className="quiet-link" href="#simulator">
              Try the simulator <ArrowRight size={15} />
            </a>
            <a className="quiet-link" href="#mechanism">
              Start with the science <ArrowDown size={15} />
            </a>
          </div>
          <div className="hero-footnote">
            <span className="pulse-dot" /> A simplified mathematical model—not a claim about
            YouTube’s private ranking code.
          </div>
        </motion.div>
        <motion.div 
          className="hero-visual reveal"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{ x: mouse.x * 0.5, y: mouse.y * 0.3 }}
        >
          <div className="visual-caption">
            <span>01 / THE CONVERGENCE IDEA</span>
            <span>CONCEPTUAL EMBEDDING SPACE</span>
          </div>
          <div className="feed-stage">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <motion.div 
              className="feed-card feed-a"
              whileHover={{ y: -12, scale: 1.04, rotate: -2 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <div className="feed-card-head">
                <span className="avatar avatar-a">A</span>
                <div>
                  <b>ACCOUNT A</b>
                  <small>your feed</small>
                </div>
                <span className="tiny-bars">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
              <div className="thumb thumb-a">
                <span className="thumb-chip">FPS / EDITS</span>
                <div className="play-glyph">
                  <Play size={18} fill="currentColor" />
                </div>
              </div>
              <div className="feed-card-foot">
                <span>Mostly gaming + edits</span>
                <span className="feed-score">A₀</span>
              </div>
            </motion.div>
            <motion.div 
              className="feed-card feed-b"
              whileHover={{ y: -12, scale: 1.04, rotate: 2 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <div className="feed-card-head">
                <span className="avatar avatar-b">B</span>
                <div>
                  <b>ACCOUNT B</b>
                  <small>their feed</small>
                </div>
                <span className="tiny-bars">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
              <div className="thumb thumb-b">
                <span className="thumb-chip">TECH / SPORT</span>
                <div className="play-glyph">
                  <Play size={18} fill="currentColor" />
                </div>
              </div>
              <div className="feed-card-foot">
                <span>Mostly tech + sport</span>
                <span className="feed-score">B₀</span>
              </div>
            </motion.div>
            <motion.div 
              className="share-node"
              animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <Link2 size={19} />
              <span>share</span>
            </motion.div>
            <div className="converge-lines">
              <i />
              <i />
              <i />
            </div>
            <div className="shared-node">
              <span>↗</span>
              <small>shared signal</small>
            </div>
          </div>
          <div className="story-overlay" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={demoStep}
                initial={{ opacity: 0, y: 9, filter: "blur(5px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -7, filter: "blur(4px)" }}
                transition={{ duration: 0.35 }}
              >
                <small>
                  {storySteps[demoStep].tag} · 0{demoStep + 1}/04
                </small>
                <b>{storySteps[demoStep].label}</b>
                <span>{storySteps[demoStep].detail}</span>
              </motion.div>
            </AnimatePresence>
            <div className="story-progress">
              {storySteps.map((step, index) => (
                <button
                  key={step.tag}
                  aria-label={`Show story step ${index + 1}`}
                  aria-pressed={demoStep === index}
                  onClick={() => {
                    setDemoPlaying(false);
                    setDemoStep(index);
                  }}
                >
                  <i style={{ transform: `scaleX(${demoStep >= index ? 1 : 0.18})` }} />
                </button>
              ))}
            </div>
          </div>
          <div className="visual-bottom">
            <span>DIFFERENT STARTING POINTS</span>
            <span className="visual-arrow">→</span>
            <span>OVERLAPPING INTERESTS</span>
          </div>
        </motion.div>
      </section>

      <section className="ticker" aria-label="Key concepts">
        <div className="ticker-track">
          <span>EMBEDDINGS</span>
          <b>✳</b>
          <span>COLLABORATIVE SIGNALS</span>
          <b>✳</b>
          <span>FEEDBACK LOOPS</span>
          <b>✳</b>
          <span>ENTROPY</span>
          <b>✳</b>
          <span>MARKOV DYNAMICS</span>
          <b>✳</b>
          <span>EMBEDDINGS</span>
          <b>✳</b>
          <span>COLLABORATIVE SIGNALS</span>
          <b>✳</b>
          <span>FEEDBACK LOOPS</span>
          <b>✳</b>
          <span>ENTROPY</span>
        </div>
      </section>

      <section className="intro section-wrap reveal" id="mechanism">
        <div className="section-index">
          02 <span>THE SHORT VERSION</span>
        </div>
        <div className="intro-grid">
          <h2>
            It’s not magic.
            <br />
            <em>It’s a feedback loop.</em>
          </h2>
          <div>
            <p className="large-copy">
              A recommendation system learns from signals. When two people repeatedly exchange
              content, each person’s viewing behavior can become a new signal that nudges the
              other’s future recommendations.
            </p>
            <p className="small-copy">
              Think of it as two playlists that keep borrowing tracks from each other. The playlists
              don’t become identical automatically—but shared interests can grow.
            </p>
          </div>
        </div>
        <div className="process-row interactive-process">
          <button
            className={`process-step ${demoStep === 0 ? "active" : ""}`}
            onClick={() => {
              setDemoPlaying(false);
              setDemoStep(0);
            }}
          >
            <span>01</span>
            <strong>Watch</strong>
            <small>Each account builds a taste profile.</small>
          </button>
          <div className="process-connector">→</div>
          <button
            className={`process-step ${demoStep === 1 ? "active" : ""}`}
            onClick={() => {
              setDemoPlaying(false);
              setDemoStep(1);
            }}
          >
            <span>02</span>
            <strong>Share</strong>
            <small>A link introduces a new topic or creator.</small>
          </button>
          <div className="process-connector">→</div>
          <button
            className={`process-step ${demoStep === 2 ? "active" : ""}`}
            onClick={() => {
              setDemoPlaying(false);
              setDemoStep(2);
            }}
          >
            <span>03</span>
            <strong>Respond</strong>
            <small>The recipient watches, skips, or replays.</small>
          </button>
          <div className="process-connector">→</div>
          <button
            className={`process-step ${demoStep === 3 ? "active" : ""}`}
            onClick={() => {
              setDemoPlaying(false);
              setDemoStep(3);
            }}
          >
            <span>04</span>
            <strong>Adapt</strong>
            <small>Future suggestions may shift.</small>
          </button>
        </div>
      </section>

      <section className="mechanism section-wrap">
        <div className="section-index">
          03 <span>FIVE IDEAS UNDER THE HOOD</span>
        </div>
        <div className="mechanism-head">
          <h2>
            From a shared link
            <br />
            to a shared <em>taste-space.</em>
          </h2>
          <p>
            These are standard ideas from recommender systems, graph theory, probability and
            information theory. Together, they explain one plausible route to convergence.
          </p>
        </div>
        <article className="concept concept-embed">
          <div className="concept-copy">
            <div className="concept-number">01 / REPRESENTATION</div>
            <h3>
              Interests become
              <br />
              <em>coordinates.</em>
            </h3>
            <p>
              Embedding models represent videos and users as vectors. Similar items sit near one
              another in a high-dimensional space. If both accounts interact with the same niche,
              their profiles can move toward overlapping regions.
            </p>
            <div className="equation">
              similarity(u, v) = <span>cosine</span>(u, v)
            </div>
            <button className="text-toggle" onClick={() => setShowMath(!showMath)}>
              {showMath ? "Hide intuition" : "Show the intuition"}
              <ChevronDown size={14} />
            </button>
            {showMath && (
              <div className="explain-note">
                Imagine every video has a location on a giant map of meaning. “Anime edit” and
                “anime soundtrack” may be close together even if their titles share few words. Real
                systems use many dimensions, not this 2D sketch.
              </div>
            )}
          </div>
          <div className="concept-visual embedding-visual">
            <div className="chart-label">
              ILLUSTRATIVE 2D PROJECTION <span>NOT REAL YOUTUBE DATA</span>
            </div>
            <svg
              viewBox="0 0 520 300"
              role="img"
              aria-label="Two user interest clouds overlapping around shared topics"
            >
              <defs>
                <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse">
                  <path d="M26 0H0V26" fill="none" stroke="var(--line)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="520" height="300" fill="url(#grid)" />
              <ellipse
                cx="176"
                cy="145"
                rx="126"
                ry="93"
                fill="var(--fill-a)"
                fillOpacity=".8"
                stroke="var(--green)"
                strokeDasharray="5 5"
              />
              <ellipse
                cx="334"
                cy="145"
                rx="126"
                ry="93"
                fill="var(--fill-b)"
                fillOpacity=".8"
                stroke="var(--coral)"
                strokeDasharray="5 5"
              />
              <g fill="var(--green)">
                <circle cx="113" cy="110" r="5" />
                <circle cx="156" cy="174" r="4" />
                <circle cx="196" cy="92" r="5" />
                <circle cx="219" cy="193" r="4" />
                <circle cx="143" cy="210" r="3" />
              </g>
              <g fill="var(--coral)">
                <circle cx="401" cy="102" r="5" />
                <circle cx="365" cy="186" r="4" />
                <circle cx="328" cy="80" r="5" />
                <circle cx="421" cy="206" r="4" />
                <circle cx="382" cy="225" r="3" />
              </g>
              <g fill="var(--gold)">
                <circle cx="252" cy="132" r="6" />
                <circle cx="280" cy="164" r="6" />
                <circle cx="301" cy="118" r="5" />
              </g>
              <g fontSize="11" fontFamily="monospace" fill="var(--muted)">
                <text x="76" y="42">
                  PROFILE A
                </text>
                <text x="354" y="42">
                  PROFILE B
                </text>
                <text x="229" y="254">
                  SHARED TOPICS
                </text>
              </g>
              <path
                d="M176 145L252 132M334 145L280 164"
                stroke="var(--line-strong)"
                strokeWidth="1.4"
                strokeDasharray="3 4"
              />
            </svg>
            <div className="visual-legend">
              <span>
                <i className="legend-a" /> Account A
              </span>
              <span>
                <i className="legend-b" /> Account B
              </span>
              <span>
                <i className="legend-shared" /> Shared interests
              </span>
            </div>
          </div>
        </article>
        <article className="concept concept-graph">
          <div className="concept-copy">
            <div className="concept-number">02 / RELATIONSHIPS</div>
            <h3>
              Content is a<br />
              <em>network.</em>
            </h3>
            <p>
              Videos, channels, sounds and topics can be treated as a graph. A shared Short connects
              one person to a creator or topic they may not have encountered. Repeated paths can
              expose both accounts to nearby clusters.
            </p>
            <div className="equation">A → creator → topic → related videos</div>
            <div className="explain-note always">
              A graph is just a set of things (nodes) and connections (edges). Recommendation
              systems can use these relationships as one source of candidate discovery.
            </div>
          </div>
          <div className="concept-visual graph-visual">
            <div className="chart-label">
              A TINY CONTENT GRAPH <span>SCHEMATIC</span>
            </div>
            <svg
              viewBox="0 0 520 300"
              role="img"
              aria-label="Network of accounts connected through a shared video and adjacent topics"
            >
              <g stroke="var(--line-strong)" strokeWidth="1.5">
                <path
                  d="M80 75L200 130L320 76L436 130M200 130L280 222L436 130M80 75L125 230L280 222M320 76L380 245L436 130M125 230L200 130M320 76L280 222"
                  fill="none"
                />
              </g>
              <g fill="var(--fill-a)" stroke="var(--green)" strokeWidth="2">
                <circle cx="80" cy="75" r="28" />
                <circle cx="125" cy="230" r="22" />
                <circle cx="200" cy="130" r="27" />
                <circle cx="320" cy="76" r="26" />
                <circle cx="380" cy="245" r="22" />
                <circle cx="436" cy="130" r="28" />
              </g>
              <circle
                cx="280"
                cy="222"
                r="30"
                fill="var(--fill-b)"
                stroke="var(--coral)"
                strokeWidth="2.5"
              />
              <g fontFamily="monospace" fontSize="10" textAnchor="middle" fill="var(--ink)">
                <text x="80" y="79">
                  A
                </text>
                <text x="125" y="234">
                  A
                </text>
                <text x="200" y="134">
                  VIDEO
                </text>
                <text x="320" y="80">
                  TOPIC
                </text>
                <text x="380" y="249">
                  B
                </text>
                <text x="436" y="134">
                  B
                </text>
                <text x="280" y="226">
                  SHARE
                </text>
              </g>
              <g fontFamily="monospace" fontSize="10" fill="var(--muted)">
                <text x="48" y="34">
                  ACCOUNT A
                </text>
                <text x="390" y="84">
                  ACCOUNT B
                </text>
                <text x="228" y="280">
                  BRIDGE NODE
                </text>
              </g>
            </svg>
            <div className="graph-caption">
              <span className="legend-shared" /> A shared item acts like a bridge—not a magic
              “merge” button.
            </div>
          </div>
        </article>
        <article className="concept concept-loop">
          <div className="concept-copy">
            <div className="concept-number">03 / DYNAMICS</div>
            <h3>
              Feedback makes
              <br />
              <em>small signals matter.</em>
            </h3>
            <p>
              A simple model is a repeated update: today’s profile influences tomorrow’s
              recommendations, and tomorrow’s viewing behavior updates the profile again. This is a
              feedback process, often modeled with stochastic transitions.
            </p>
            <div className="equation">pₜ₊₁ = (1 − α)pₜ + αqₜ</div>
            <p className="micro-copy">
              Here, α is the update strength and qₜ represents new evidence. This is an illustrative
              smoothing rule, not YouTube’s known formula.
            </p>
          </div>
          <div className="concept-visual loop-visual">
            <div className="chart-label">
              A REPEATED UPDATE <span>ONE POSSIBLE MODEL</span>
            </div>
            <div className="loop-ring">
              <div className="loop-step loop-one">
                <span>01</span>
                <b>Profile</b>
              </div>
              <div className="loop-step loop-two">
                <span>02</span>
                <b>Recommend</b>
              </div>
              <div className="loop-step loop-three">
                <span>03</span>
                <b>Watch / skip</b>
              </div>
              <div className="loop-step loop-four">
                <span>04</span>
                <b>Update</b>
              </div>
              <div className="loop-center">
                <AudioWaveform size={23} />
                <small>FEEDBACK</small>
              </div>
              <div className="loop-arrow la1">↗</div>
              <div className="loop-arrow la2">↘</div>
              <div className="loop-arrow la3">↙</div>
              <div className="loop-arrow la4">↖</div>
            </div>
          </div>
        </article>
        <article className="concept concept-info">
          <div className="concept-copy">
            <div className="concept-number">04 / INFORMATION THEORY</div>
            <h3>
              Overlap can rise.
              <br />
              <em>Difference can fall.</em>
            </h3>
            <p>
              Entropy measures uncertainty or diversity in a distribution. Divergence measures how
              different two distributions are. As the accounts encounter and respond to more of the
              same topics, a simplified model can show lower divergence.
            </p>
            <div className="equation">Dₖₗ(P ∥ Q) = Σ P(x) log [P(x) / Q(x)]</div>
            <p className="micro-copy">
              KL divergence is directional; it is not a distance metric. Jensen–Shannon divergence
              is often easier to compare symmetrically.
            </p>
          </div>
          <div className="concept-visual info-visual">
            <div className="chart-label">
              TWO DISTRIBUTIONS <span>ILLUSTRATIVE</span>
            </div>
            <div className="distribution">
              <div className="dist-label">
                <span>START</span>
                <small>Different peaks</small>
              </div>
              <svg
                viewBox="0 0 460 110"
                role="img"
                aria-label="Initially distinct probability distributions"
              >
                <path
                  d="M10 96 C60 96 70 22 130 22 S190 96 230 96 S300 16 350 16 S400 96 450 96"
                  fill="none"
                  stroke="var(--green)"
                  strokeWidth="3"
                />
                <path
                  d="M10 96 C70 96 90 12 150 12 S210 96 260 96 S320 28 370 28 S410 96 450 96"
                  fill="none"
                  stroke="var(--coral)"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
                <path d="M10 96H450" stroke="var(--line-strong)" />
              </svg>
            </div>
            <div className="distribution">
              <div className="dist-label">
                <span>AFTER SHARING</span>
                <small>More overlap</small>
              </div>
              <svg
                viewBox="0 0 460 110"
                role="img"
                aria-label="Later distributions with more overlap"
              >
                <path
                  d="M10 96 C60 96 100 20 180 20 S280 96 450 96"
                  fill="none"
                  stroke="var(--green)"
                  strokeWidth="3"
                />
                <path
                  d="M10 96 C80 96 120 26 205 26 S290 96 450 96"
                  fill="none"
                  stroke="var(--coral)"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
                <path d="M10 96H450" stroke="var(--line-strong)" />
              </svg>
            </div>
            <div className="dist-key">
              <span>
                <i className="legend-a" /> P(A)
              </span>
              <span>
                <i className="legend-b" /> P(B)
              </span>
              <span className="dist-note">Conceptual curves, not measured data</span>
            </div>
          </div>
        </article>
        <article className="concept concept-signal">
          <div className="concept-copy">
            <div className="concept-number">05 / SIGNAL QUALITY</div>
            <h3>
              A share is a hint.
              <br />
              <em>Behavior is evidence.</em>
            </h3>
            <p>
              A link alone is weak evidence of preference. Watching to the end, replaying, searching
              for more, or quickly swiping away can carry different meanings. Systems may combine
              many signals rather than treating every shared URL as a vote.
            </p>
            <div className="signal-list">
              <span>
                <b>STRONGER</b> sustained watch / replay
              </span>
              <span>
                <b>CONTEXTUAL</b> search / channel visit
              </span>
              <span>
                <b>WEAKER ALONE</b> link received
              </span>
            </div>
          </div>
          <div className="concept-visual signal-visual">
            <div className="chart-label">
              SIGNALS ARE NOT EQUAL <span>CONCEPTUAL WEIGHTS</span>
            </div>
            {[
              { n: "Watch time", w: 90, c: "green" },
              { n: "Replay / follow-up", w: 76, c: "green" },
              { n: "Search / channel visit", w: 55, c: "gold" },
              { n: "Link received", w: 24, c: "coral" },
            ].map((d) => (
              <div className="signal-bar" key={d.n}>
                <div>
                  <span>{d.n}</span>
                  <small>{d.w}% illustrative</small>
                </div>
                <i>
                  <b className={d.c} style={{ width: `${d.w}%` }} />
                </i>
              </div>
            ))}
            <p className="micro-copy">
              Relative widths only illustrate the idea. Actual platform weights are not public.
            </p>
          </div>
        </article>
      </section>

      <section className="decision-lab section-wrap" id="decision-lab">
        <div className="section-index">
          04 <span>YOU CONTROL THE SIGNAL</span>
        </div>
        <div className="decision-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" /> QUICK EXPERIMENT
            </div>
            <h2>
              One link.
              <br />
              <em>Three possible signals.</em>
            </h2>
          </div>
          <p>
            Imagine a Short lands in your feed from a friend. What happens next? Choose the
            behaviour and watch the evidence meter change.
          </p>
        </div>
        <div className="decision-console">
          <div className="decision-prompt">
            <span className="decision-kicker">INCOMING SHORT · SHARED BY ACCOUNT A</span>
            <div className="mock-short">
              <div className="mock-play">
                <Play size={26} fill="currentColor" />
              </div>
              <div className="mock-short-copy">
                <b>Why this tiny algorithm works</b>
                <span>SCIENCE / EXPLAINER · 00:38</span>
              </div>
              <div className="mock-short-wave">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
            <p>Account B has never watched this creator before.</p>
          </div>
          <div className="decision-actions">
            <span className="decision-kicker">WHAT DOES ACCOUNT B DO?</span>
            <div className="choice-grid">
              <button
                className={signalChoice === "skip" ? "chosen" : ""}
                onClick={() => {
                  setSignalChoice("skip");
                  setSignalRounds((v) => v + 1);
                }}
              >
                <span className="choice-icon skip-icon">↗</span>
                <b>Swipe away</b>
                <small>Little positive evidence</small>
              </button>
              <button
                className={signalChoice === "watch" ? "chosen" : ""}
                onClick={() => {
                  setSignalChoice("watch");
                  setSignalRounds((v) => v + 1);
                  setSignalEvidence((v) => v + 1);
                }}
              >
                <span className="choice-icon watch-icon">▶</span>
                <b>Watch through</b>
                <small>A stronger interest hint</small>
              </button>
              <button
                className={signalChoice === "replay" ? "chosen" : ""}
                onClick={() => {
                  setSignalChoice("replay");
                  setSignalRounds((v) => v + 1);
                  setSignalEvidence((v) => v + 2);
                }}
              >
                <span className="choice-icon replay-icon">↻</span>
                <b>Replay + explore</b>
                <small>More evidence in this toy model</small>
              </button>
            </div>
            <div className="evidence-meter">
              <div>
                <span>ACCUMULATED POSITIVE EVIDENCE</span>
                <b>
                  {signalEvidence} <small>/ {Math.max(1, signalRounds * 2)}</small>
                </b>
              </div>
              <div className="evidence-track">
                <i
                  style={{
                    width: `${signalRounds ? Math.min(100, (signalEvidence / (signalRounds * 2)) * 100) : 0}%`,
                  }}
                />
              </div>
              <div className="evidence-foot">
                <span>{signalRounds} interactions</span>
                <button
                  onClick={() => {
                    setSignalChoice(null);
                    setSignalRounds(0);
                    setSignalEvidence(0);
                  }}
                >
                  Reset trial ↺
                </button>
              </div>
            </div>
            {signalChoice && (
              <motion.div
                className="decision-feedback"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                key={signalRounds}
              >
                <span>
                  {signalChoice === "skip"
                    ? "LOW POSITIVE SIGNAL"
                    : signalChoice === "watch"
                      ? "POSITIVE ENGAGEMENT SIGNAL"
                      : "STRONGER FOLLOW-UP SIGNAL"}
                </span>
                <p>
                  {signalChoice === "skip"
                    ? "A share by itself does not mean the topic is wanted. A quick swipe may provide little positive evidence in this simplified example."
                    : signalChoice === "watch"
                      ? "A full watch can be a useful preference clue, although real systems interpret it alongside many other signals."
                      : "Rewatching and exploring related content add more positive evidence in this teaching model. Actual platform weights are not public."}
                </p>
              </motion.div>
            )}
          </div>
        </div>
        <div className="decision-footnote">
          <Info size={14} /> The evidence points are illustrative teaching units—not YouTube's
          actual signal weights.
        </div>
      </section>

      <section className="simulator-section" id="simulator">
        <div className="section-wrap">
          <div className="section-index">
            05 <span>PLAY WITH THE MODEL</span>
          </div>
          <div className="sim-head">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-dot" /> INTERACTIVE EXPERIMENT
              </div>
              <h2>
                Turn the sharing
                <br />
                <em>dial.</em>
              </h2>
            </div>
            <p>
              Change how often the accounts exchange content, how strongly new evidence shifts a
              profile, and how noisy their interests are. Watch the simplified model respond.
            </p>
          </div>
          <div className="sim-layout">
            <div className="sim-controls">
              <div className="control-head">
                <span>MODEL INPUTS</span>
                <button onClick={reset}>
                  <RotateCcw size={13} /> Reset
                </button>
              </div>
              <label className="range-control">
                <span>
                  <b>Sharing rounds</b>
                  <output>{shares}</output>
                </span>
                <small>How many rounds of link exchange?</small>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={shares}
                  onChange={(e) => setShares(Number(e.target.value))}
                />
                <span className="range-ends">
                  <small>None</small>
                  <small>Repeated</small>
                </span>
              </label>
              <label className="range-control">
                <span>
                  <b>Update strength</b>
                  <output>{strength}%</output>
                </span>
                <small>How much does new evidence influence the profile?</small>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={strength}
                  onChange={(e) => setStrength(Number(e.target.value))}
                />
                <span className="range-ends">
                  <small>Stable</small>
                  <small>Adaptive</small>
                </span>
              </label>
              <label className="range-control">
                <span>
                  <b>Interest noise</b>
                  <output>{noise}%</output>
                </span>
                <small>How much unrelated / changing behavior enters?</small>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={noise}
                  onChange={(e) => setNoise(Number(e.target.value))}
                />
                <span className="range-ends">
                  <small>Focused</small>
                  <small>Varied</small>
                </span>
              </label>
              <div className="sim-note">
                <Info size={15} />
                <p>
                  This is a teaching model. The slider values are assumptions, not settings from
                  YouTube.
                </p>
              </div>
            </div>
            <div className="sim-output">
              <div className="output-top">
                <span>LIVE MODEL OUTPUT</span>
                <span className="live-indicator">● UPDATING</span>
              </div>
              <div className="overlap-number">
                <strong>{overlap}%</strong>
                <span>estimated topic overlap</span>
              </div>
              <div className="overlap-track">
                <i style={{ width: `${overlap}%` }} />
              </div>
              <div className="topic-map">
                <div className="topic-map-head">
                  <b>INTEREST SPACE</b>
                  <small>TOPIC POSITIONS SHIFT AS INPUTS CHANGE</small>
                </div>
                <div className="topic-cloud">
                  <div className="cloud-label label-a">ACCOUNT A</div>
                  <div className="cloud-label label-b">ACCOUNT B</div>
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      d="M14 20 Q48 10 50 50 Q52 84 85 70"
                      fill="none"
                      stroke="var(--line-strong)"
                      strokeDasharray="1.2 1.5"
                      strokeWidth=".7"
                    />
                    <path
                      d="M85 25 Q52 35 50 50 Q45 68 15 72"
                      fill="none"
                      stroke="var(--fill-b)"
                      strokeDasharray="1.2 1.5"
                      strokeWidth=".7"
                    />
                  </svg>
                  {layoutTopics.map((t) => (
                    <motion.div
                      key={t.id}
                      className={`topic-dot ${t.group}`}
                      initial={{ scale: 0.65, opacity: 0 }}
                      animate={{ left: `${t.x}%`, top: `${t.y}%`, opacity: t.opacity, scale: 1 }}
                      transition={{ type: "spring", stiffness: 125, damping: 19 }}
                    >
                      <span>{t.label}</span>
                    </motion.div>
                  ))}
                </div>
                <div className="topic-legend">
                  <span>
                    <i className="legend-a" /> A's starting cluster
                  </span>
                  <span>
                    <i className="legend-b" /> B's starting cluster
                  </span>
                  <span>
                    <i className="legend-shared" /> Shared
                  </span>
                </div>
              </div>
              <div className="metric-row">
                <div>
                  <small>Entropy A</small>
                  <b>
                    {entropyA.toFixed(2)} <i>bits*</i>
                  </b>
                </div>
                <div>
                  <small>Entropy B</small>
                  <b>
                    {entropyB.toFixed(2)} <i>bits*</i>
                  </b>
                </div>
                <div>
                  <small>Model divergence</small>
                  <b>
                    {divergence.toFixed(2)} <i>units*</i>
                  </b>
                </div>
              </div>
              <div className="output-foot">
                * Illustrative index values generated by this page’s toy model—not empirical
                platform measurements.
              </div>
            </div>
          </div>
          <div className="sim-bottom">
            <div className="sim-insight">
              <Sparkles size={17} />
              <p>
                <b>
                  {shares === 0
                    ? "No exchange, no sharing-driven pull."
                    : strength < 20
                      ? "A stable profile resists new evidence."
                      : noise > 65
                        ? "High variety keeps the feeds more distinct."
                        : "Repeated exchange nudges the profiles closer."}
                </b>
                <br />
                {shares === 0
                  ? "The accounts can still converge for other reasons, but this model has no cross-sharing effect."
                  : "The effect depends on how much new evidence matters and how much unrelated activity enters."}
              </p>
            </div>
            <div className="model-tabs">
              <button
                className={activeTab === "model" ? "selected" : ""}
                onClick={() => setActiveTab("model")}
              >
                Model notes
              </button>
              <button
                className={activeTab === "limits" ? "selected" : ""}
                onClick={() => setActiveTab("limits")}
              >
                Limitations
              </button>
            </div>
            <div className="tab-panel">
              {activeTab === "model" ? (
                <p>
                  Overlap is an assumed function of sharing rounds and update strength. Entropy-like
                  and divergence-like outputs are deliberately simplified so you can see the
                  direction of change—not estimate a real account’s feed.
                </p>
              ) : (
                <p>
                  Real recommendation systems have many more signals, candidate sources, ranking
                  stages, safety constraints and personalization effects. A shared link does not
                  guarantee a recommendation change, and two feeds may diverge even after repeated
                  sharing.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="quiz-section section-wrap">
        <div className="quiz-card">
          <div className="quiz-orbit">
            <span />
            <span />
            <span />
            <b>?</b>
          </div>
          <div className="quiz-content">
            <div className="section-index">
              05 <span>CHECK YOUR MODEL</span>
            </div>
            <h2>
              Does one shared
              <br />
              <em>video merge two feeds?</em>
            </h2>
            <p>Quick prediction. Pick the answer that best matches what we have modelled.</p>
            <div className="quiz-options">
              <button
                className={quizAnswer === "always" ? "picked" : ""}
                onClick={() => setQuizAnswer("always")}
              >
                Yes — one share is enough
              </button>
              <button
                className={quizAnswer === "signals" ? "picked" : ""}
                onClick={() => setQuizAnswer("signals")}
              >
                No — it depends on what happens next
              </button>
              <button
                className={quizAnswer === "never" ? "picked" : ""}
                onClick={() => setQuizAnswer("never")}
              >
                No — sharing can never matter
              </button>
            </div>
            {quizAnswer && (
              <motion.div
                className={`quiz-result ${quizAnswer === "signals" ? "correct" : "try-again"}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <b>
                  {quizAnswer === "signals"
                    ? "Exactly. The response matters."
                    : "Not quite — think about the feedback loop."}
                </b>
                <span>
                  A shared link is an exposure event. Whether it becomes a useful preference signal
                  depends on later behaviour and the wider recommendation system.
                </span>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      <section className="math-section section-wrap">
        <div className="section-index">
          07 <span>THE MATHEMATICAL LENS</span>
        </div>
        <div className="math-grid">
          <div>
            <h2>
              One clean
              <br />
              <em>toy equation.</em>
            </h2>
            <p>
              Let each person’s interest profile be a probability vector over topics. A basic update
              can blend their current profile with evidence from the other account.
            </p>
          </div>
          <div className="math-card">
            <div className="math-card-top">
              <span>PROFILE UPDATE</span>
              <span>ILLUSTRATIVE</span>
            </div>
            <div className="big-equation">
              p<sub>A</sub>
              <sup>(t+1)</sup> = (1 − α)p<sub>A</sub>
              <sup>(t)</sup> + αr<sub>B→A</sub>
              <sup>(t)</sup>
            </div>
            <div className="equation-legend">
              <div>
                <b>pA</b>
                <span>A’s current interest profile</span>
              </div>
              <div>
                <b>rB→A</b>
                <span>Evidence from B that reaches A</span>
              </div>
              <div>
                <b>α</b>
                <span>How strongly A updates</span>
              </div>
            </div>
            <div className="math-conclusion">
              If both profiles repeatedly receive evidence from each other, their distributions can
              move closer—provided the shared evidence is relevant and the update strength is
              non-zero.
            </div>
          </div>
        </div>
      </section>

      <section className="limits-section" id="limits">
        <div className="section-wrap">
          <div className="section-index">
            08 <span>IMPORTANT REALITY CHECK</span>
          </div>
          <div className="limits-grid">
            <h2>
              What this does
              <br />
              <em>and doesn’t prove.</em>
            </h2>
            <div className="limits-list">
              <div>
                <span className="limit-icon yes">✓</span>
                <p>
                  <b>Grounded in established ideas</b>
                  <small>
                    Embeddings, collaborative signals, graph relationships, feedback loops and
                    distribution similarity are common concepts in recommender-system research.
                  </small>
                </p>
              </div>
              <div>
                <span className="limit-icon no">!</span>
                <p>
                  <b>Not a reverse-engineering of YouTube</b>
                  <small>
                    YouTube’s exact ranking architecture, feature weights and cross-account sharing
                    effects are proprietary and can change.
                  </small>
                </p>
              </div>
              <div>
                <span className="limit-icon no">!</span>
                <p>
                  <b>Correlation isn’t proof of causation</b>
                  <small>
                    Two friends may have similar feeds because they share tastes, trends, creators,
                    location or viewing habits—not only because they share links.
                  </small>
                </p>
              </div>
              <div>
                <span className="limit-icon yes">✓</span>
                <p>
                  <b>The practical takeaway</b>
                  <small>
                    Repeated sharing plus genuine engagement can create overlapping signals. It is a
                    plausible mechanism, not a guaranteed outcome.
                  </small>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sources section-wrap">
        <div className="section-index">
          09 <span>GO DEEPER</span>
        </div>
        <div className="sources-head">
          <h2>
            Ideas worth
            <br />
            <em>following up.</em>
          </h2>
          <p>
            Start with these public resources. They explain the building blocks behind the model—not
            YouTube’s private implementation.
          </p>
        </div>
        <div className="source-grid">
          <a
            href="https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/"
            target="_blank"
            rel="noreferrer"
          >
            <span>01 / RECOMMENDER SYSTEMS</span>
            <b>Deep Neural Networks for YouTube Recommendations</b>
            <small>
              Covington, Adams & Sargin · 2016 <ExternalLink size={13} />
            </small>
          </a>
          <a
            href="https://developers.google.com/machine-learning/recommendation"
            target="_blank"
            rel="noreferrer"
          >
            <span>02 / FOUNDATIONS</span>
            <b>Recommendation Systems — Google ML</b>
            <small>
              Candidate generation, scoring and re-ranking <ExternalLink size={13} />
            </small>
          </a>
          <a href="https://arxiv.org/abs/1609.02907" target="_blank" rel="noreferrer">
            <span>03 / EMBEDDINGS</span>
            <b>Wide & Deep Learning for Recommender Systems</b>
            <small>
              Cheng et al. · 2016 <ExternalLink size={13} />
            </small>
          </a>
          <a
            href="https://en.wikipedia.org/wiki/Kullback%E2%80%93Leibler_divergence"
            target="_blank"
            rel="noreferrer"
          >
            <span>04 / INFORMATION THEORY</span>
            <b>Kullback–Leibler divergence</b>
            <small>
              A measure of difference between distributions <ExternalLink size={13} />
            </small>
          </a>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-brand">
          <span className="brand-mark">
            <span />
          </span>{" "}
          FEED<span className="brand-slash">//</span>LAB
        </div>
        <p>A visual field guide to recommendation feedback loops.</p>
        <div className="footer-meta">
          <span>BUILT TO MAKE THE MATH CLICK.</span>
          <span className="vibecode-credit">
            vibecoded with fun by{" "}
            <a href="https://github.com/sanket3yoprogrammer" target="_blank" rel="noreferrer">
              sanket3yoprogrammer <ExternalLink size={11} />
            </a>
          </span>
          <a href="#top">BACK TO TOP ↑</a>
        </div>
      </footer>
    </main>
  );
}
