import React, { useMemo, useState } from 'react';
import { RefreshCw, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

type BiomeMode = 'garden' | 'universe' | 'campus' | 'achievers';

interface ProceduralNode {
  id: number;
  label: string;
  detail: string;
  metric: string;
  route: string;
  color: string;
  x: number;
  y: number;
  r: number;
}

const BIOME_PRESETS: Record<
  BiomeMode,
  {
    title: string;
    subtitle: string;
    bg: string;
    darkBg: string;
    contourColor: string;
    darkContourColor: string;
    accent: string;
    items: Array<{ label: string; detail: string; metric: string; route: string; color: string }>;
  }
> = {
  garden: {
    title: 'Knowledge Garden',
    subtitle: 'Shape how disciplines branch, overlap, and cross-pollinate across the school year.',
    bg: '#F2F6F3',
    darkBg: '#0F172A',
    contourColor: '#1B8F3A',
    darkContourColor: '#34D399',
    accent: '#1B8F3A',
    items: [
      { label: 'Discovery Science', detail: 'Hands-on watershed, optics, and ecology experiments.', metric: '18 studio modules', route: '/science-labs', color: '#1B8F3A' },
      { label: 'Literature & Voice', detail: 'Oral histories, debate circles, and annual anthology writing.', metric: '28,000 volumes', route: '/library', color: '#38BDF8' },
      { label: 'Applied Mathematics', detail: 'Visual ratio labs, architecture modeling, and data literacy.', metric: '6 grade tracks', route: '/curriculum', color: '#F5A623' },
      { label: 'Visual Arts & Craft', detail: 'Ceramics, woodblock printing, painting, and documentary film.', metric: '4 maker studios', route: '/art-creativity', color: '#E85B1C' },
      { label: 'Movement & Sport', detail: 'Athletics, swimming lanes, yoga, and team strategy.', metric: '12 varsity squads', route: '/sports', color: '#38BDF8' },
      { label: 'Robotics & Code', detail: 'Autonomous micro-rovers, solar sensors, and civic prototypes.', metric: '3 innovation bays', route: '/projects-showcase', color: '#34D399' },
      { label: 'Little Explorers', detail: 'Sensory gardens and playful early numeracy for Pre-Primary.', metric: 'Ages 3 to 5', route: '/pre-primary', color: '#E85B1C' },
      { label: 'Community Service', detail: 'Neighborhood composting, reading mentors, and heritage walks.', metric: '940 student hours', route: '/student-life', color: '#F5A623' },
    ],
  },
  universe: {
    title: 'Learning Universe',
    subtitle: 'Interactive constellation mapping student growth across courses, clubs, and milestones.',
    bg: '#06203A',
    darkBg: '#020617',
    contourColor: '#60A5FA',
    darkContourColor: '#38BDF8',
    accent: '#F5A623',
    items: [
      { label: 'Mathematical Reasoning', detail: 'Algebraic modeling, geometry proofs, and probability labs.', metric: '91% mastery', route: '/student/analytics', color: '#F5A623' },
      { label: 'Experimental Physics', detail: 'Kinematics rigs, circuit analysis, and astronomy logs.', metric: '94% mastery', route: '/student/skills', color: '#38BDF8' },
      { label: 'Design Thinking', detail: 'Prototyping empathetic solutions for campus and city life.', metric: '96% mastery', route: '/student/portfolio', color: '#E85B1C' },
      { label: 'Literary Analysis', detail: 'Close reading, essay craft, and collaborative seminar talks.', metric: '88% mastery', route: '/student/assignments', color: '#4ADE80' },
      { label: 'Collaboration', detail: 'House council leadership and cross-grade studio teams.', metric: 'Level 4 badge', route: '/student/badges', color: '#F5A623' },
      { label: 'Ecological Literacy', detail: 'Campus biodiversity surveys and rainwater conservation.', metric: '3 field logs', route: '/student/goals', color: '#4ADE80' },
      { label: 'Digital Ethics', detail: 'Responsible research, privacy awareness, and media literacy.', metric: 'Certified', route: '/student/certificates', color: '#38BDF8' },
    ],
  },
  campus: {
    title: 'Interactive Campus Atlas',
    subtitle: 'Explore daylight learning pavilions, laboratories, sports grounds, and quiet courtyards.',
    bg: '#F4F7FA',
    darkBg: '#0F172A',
    contourColor: '#0B3966',
    darkContourColor: '#60A5FA',
    accent: '#0B3966',
    items: [
      { label: 'Central Reading Sanctuary', detail: 'Two-story timber library with reading amphitheater.', metric: 'Block A · Floor 1', route: '/library', color: '#38BDF8' },
      { label: 'Innovation & Science Wing', detail: 'Physics, Chemistry, Biology, and clean Robotics bays.', metric: 'Block B · East', route: '/science-labs', color: '#34D399' },
      { label: 'Ceramics & Art Pavilion', detail: 'North-lit studios, kiln room, and exhibition gallery.', metric: 'Courtyard North', route: '/art-creativity', color: '#E85B1C' },
      { label: 'Pre-Primary Meadow', detail: 'Shaded sensory courtyard designed for safe early exploration.', metric: 'Gate 2 · West', route: '/pre-primary', color: '#F5A623' },
      { label: 'Track & Aquatics Arena', detail: '200m running track, half-Olympic pool, and indoor courts.', metric: 'South Field', route: '/sports', color: '#38BDF8' },
      { label: 'Admissions Welcome Desk', detail: 'Campus tour starting point and parent hospitality lounge.', metric: 'Gate 1 · Main', route: '/admission', color: '#34D399' },
    ],
  },
  achievers: {
    title: 'Our Achievers Universe',
    subtitle: 'A living star chart celebrating student scholars, builders, artists, and captains.',
    bg: '#081C30',
    darkBg: '#020617',
    contourColor: '#2EA843',
    darkContourColor: '#34D399',
    accent: '#E85B1C',
    items: [
      { label: 'Meera Nair — Robotics', detail: 'National Robotics Olympiad gold medalist and solar purifier lead.', metric: 'Grade 10B', route: '/projects-showcase', color: '#F5A623' },
      { label: 'Aarav Kulkarni — Chess', detail: 'State Junior Chess runner-up and oral history producer.', metric: 'Grade 9A', route: '/achievements', color: '#4ADE80' },
      { label: 'Diya Sengupta — Ecology', detail: 'Author of the Living Map of Local Pollinators field atlas.', metric: 'Grade 8B', route: '/annual-magazine', color: '#38BDF8' },
      { label: 'Ananya Verma — Design', detail: 'Created tactile wooden fraction puzzles for Pre-Primary rooms.', metric: 'Grade 11 Sci', route: '/student/portfolio', color: '#E85B1C' },
      { label: 'Rohan Iyer — Aquatics', detail: 'District 50m freestyle finalist and relay captain.', metric: 'Grade 4C', route: '/sports', color: '#F5A623' },
      { label: 'Ishita Rao — Storytelling', detail: 'Youngest published illustrator in Roots & Horizons 2026.', metric: 'Grade 2A', route: '/annual-magazine', color: '#4ADE80' },
    ],
  },
};

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildOrganicBlob(cx: number, cy: number, rx: number, ry: number, roughness: number, rand: () => number, points = 12): string {
  const verts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < points; i++) {
    const angle = (Math.PI * 2 * i) / points;
    const wobble = 1 + (rand() - 0.5) * roughness * 0.65;
    verts.push({
      x: cx + Math.cos(angle) * rx * wobble,
      y: cy + Math.sin(angle) * ry * wobble,
    });
  }
  let d = '';
  for (let i = 0; i < points; i++) {
    const p0 = verts[i];
    const p1 = verts[(i + 1) % points];
    const mx = (p0.x + p1.x) / 2;
    const my = (p0.y + p1.y) / 2;
    if (i === 0) {
      const prev = verts[points - 1];
      d += `M ${(prev.x + p0.x) / 2} ${(prev.y + p0.y) / 2} `;
    }
    d += `Q ${p0.x} ${p0.y} ${mx} ${my} `;
  }
  return d + 'Z';
}

interface ProceduralGardenCanvasProps {
  initialMode?: BiomeMode;
  onNavigate: (slug: string) => void;
  compact?: boolean;
}

export function ProceduralGardenCanvas({
  initialMode = 'garden',
  onNavigate,
  compact = false,
}: ProceduralGardenCanvasProps) {
  const { isDark: appDark } = useApp();
  const [mode, setMode] = useState<BiomeMode>(initialMode);
  const [seed, setSeed] = useState(42);
  const [smoothness, setSmoothness] = useState(65);
  const [layers, setLayers] = useState(4);
  const [minSpacing, setMinSpacing] = useState(115);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const preset = BIOME_PRESETS[mode];
  const isDark = appDark || mode === 'universe' || mode === 'achievers';
  const canvasBg = isDark ? preset.darkBg : preset.bg;
  const contourStroke = isDark ? preset.darkContourColor : preset.contourColor;

  const generated = useMemo(() => {
    const rand = seededRand(seed * 97 + mode.charCodeAt(0) * 13);
    const width = 920;
    const height = 460;
    const roughness = Math.max(0.12, (100 - smoothness) / 100);

    const contours: Array<{ d: string; opacity: number; stroke: string; fill: string }> = [];
    for (let i = 0; i < layers; i++) {
      const cx = width * (0.28 + rand() * 0.44);
      const cy = height * (0.3 + rand() * 0.4);
      const scale = 0.65 + (i + 1) * 0.3;
      const d = buildOrganicBlob(
        cx,
        cy,
        140 * scale,
        78 * scale,
        roughness,
        rand,
        12 + (i % 3) * 2
      );
      contours.push({
        d,
        opacity: isDark ? 0.1 + i * 0.04 : 0.07 + i * 0.03,
        stroke: contourStroke,
        fill: contourStroke,
      });
    }

    const nodes: ProceduralNode[] = [];
    preset.items.forEach((item, idx) => {
      let x = 140 + rand() * (width - 280);
      let y = 90 + rand() * (height - 180);
      for (let attempt = 0; attempt < 35; attempt++) {
        const cx = 110 + rand() * (width - 220);
        const cy = 78 + rand() * (height - 156);
        const tooClose = nodes.some(
          (n) => Math.hypot(n.x - cx, n.y - cy) < minSpacing
        );
        if (!tooClose) {
          x = cx;
          y = cy;
          break;
        }
      }
      nodes.push({
        ...item,
        id: idx,
        x,
        y,
        r: idx === 0 ? 11 : 8,
      });
    });

    const edges: Array<{ from: ProceduralNode; to: ProceduralNode }> = [];
    for (let i = 0; i < nodes.length; i++) {
      const next = nodes[(i + 1) % nodes.length];
      edges.push({ from: nodes[i], to: next });
      if (i + 2 < nodes.length && i % 2 === 0) {
        edges.push({ from: nodes[i], to: nodes[i + 2] });
      }
    }

    return { contours, nodes, edges, width, height };
  }, [contourStroke, isDark, layers, minSpacing, mode, preset.items, seed, smoothness]);

  const activeNode = generated.nodes[selectedIndex] || generated.nodes[0];

  return (
    <div className={`border gms-hairline rounded-2xl overflow-hidden ${isDark ? 'bg-slate-900 text-white border-slate-800' : 'bg-white text-[#0B1F36]'}`}>
      <div className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b ${isDark ? 'border-slate-800' : 'border-[#0B3966]/10'}`}>
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold leading-tight">{preset.title}</h3>
          <p className={`text-sm mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{preset.subtitle}</p>
        </div>

        <div className={`flex flex-wrap items-center gap-1 p-1 rounded-lg ${isDark ? 'bg-white/10' : 'bg-slate-100'}`}>
          {(['garden', 'universe', 'campus', 'achievers'] as BiomeMode[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMode(key);
                setSelectedIndex(0);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === key
                  ? isDark
                    ? 'bg-white text-[#062849]'
                    : 'bg-[#0B3966] text-white'
                  : isDark
                    ? 'text-slate-200 hover:bg-white/10'
                    : 'text-slate-600 hover:text-[#0B3966]'
              }`}
            >
              {key === 'garden'
                ? 'Garden'
                : key === 'universe'
                  ? 'Universe'
                  : key === 'campus'
                    ? 'Campus Map'
                    : 'Achievers'}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} items-stretch`}>
        <div
          className={`${compact ? '' : 'lg:col-span-8'} relative overflow-hidden`}
          style={{ backgroundColor: canvasBg }}
        >
          <svg
            viewBox={`0 0 ${generated.width} ${generated.height}`}
            className="w-full h-full min-h-[300px] lg:min-h-[390px] block"
            role="img"
            aria-label={`Interactive procedural ${preset.title}`}
          >
            {/* Procedural organic contour islands inspired by spatial generative caves */}
            {generated.contours.map((c, idx) => (
              <path
                key={idx}
                d={c.d}
                fill={c.fill}
                fillOpacity={c.opacity * 0.55}
                stroke={c.stroke}
                strokeOpacity={c.opacity * 2.1}
                strokeWidth="1.5"
              />
            ))}

            {/* Learning pathway connections */}
            {generated.edges.map((e, idx) => (
              <line
                key={idx}
                x1={e.from.x}
                y1={e.from.y}
                x2={e.to.x}
                y2={e.to.y}
                stroke={isDark ? 'rgba(255,255,255,0.22)' : 'rgba(11,57,102,0.18)'}
                strokeWidth="1.25"
                strokeDasharray={idx % 2 === 0 ? '4 5' : undefined}
              />
            ))}

            {/* Interactive nodes */}
            {generated.nodes.map((node) => {
              const isSelected = node.id === selectedIndex;
              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedIndex(node.id)}
                  className="cursor-pointer"
                  tabIndex={0}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      setSelectedIndex(node.id);
                    }
                  }}
                >
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.r + 12}
                      fill={node.color}
                      fillOpacity="0.18"
                      stroke={node.color}
                      strokeOpacity="0.65"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? node.r + 2 : node.r}
                    fill={node.color}
                    stroke={isDark ? '#06203A' : '#FFFFFF'}
                    strokeWidth="2.5"
                  />
                  <text
                    x={node.x}
                    y={node.y - 18}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight={isSelected ? '700' : '500'}
                    fill={isDark ? '#F8FAFC' : '#062849'}
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className={`${compact ? '' : 'lg:col-span-4'} p-5 flex flex-col justify-between gap-6 border-t ${compact ? '' : 'lg:border-t-0 lg:border-l'} ${isDark ? 'border-white/10' : 'border-[#0B3966]/10'}`}>
          <div className="space-y-4">
            {activeNode && (
              <div className={`pb-4 border-b ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                <p className={`text-xs font-medium tabular-nums ${isDark ? 'text-amber-300' : 'text-[#1B8F3A]'}`}>
                  Selected node · {activeNode.metric}
                </p>
                <h4 className="font-display text-xl font-semibold mt-1">{activeNode.label}</h4>
                <p className={`text-sm leading-relaxed mt-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {activeNode.detail}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate(activeNode.route)}
                  className={`mt-4 inline-flex items-center gap-2 text-sm font-semibold cursor-pointer ${
                    isDark ? 'text-amber-300 hover:text-amber-200' : 'text-[#0B3966] hover:text-[#E85B1C]'
                  }`}
                >
                  Open this space <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="garden-smooth" className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                    Contour smoothness
                  </label>
                  <span className="font-mono tabular-nums">{smoothness}%</span>
                </div>
                <input
                  id="garden-smooth"
                  type="range"
                  min={15}
                  max={92}
                  value={smoothness}
                  onChange={(e) => setSmoothness(Number(e.target.value))}
                  className="w-full accent-[#1B8F3A] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="garden-layers" className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                    Contour islands
                  </label>
                  <span className="font-mono tabular-nums">{layers} layers</span>
                </div>
                <input
                  id="garden-layers"
                  type="range"
                  min={2}
                  max={6}
                  value={layers}
                  onChange={(e) => setLayers(Number(e.target.value))}
                  className={`w-full cursor-pointer ${isDark ? 'accent-sky-400' : 'accent-[#0B3966]'}`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="garden-spacing" className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                    Node spacing
                  </label>
                  <span className="font-mono tabular-nums">{minSpacing} px</span>
                </div>
                <input
                  id="garden-spacing"
                  type="range"
                  min={80}
                  max={185}
                  value={minSpacing}
                  onChange={(e) => setMinSpacing(Number(e.target.value))}
                  className="w-full accent-[#E85B1C] cursor-pointer"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSeed((s) => s + 17)}
            className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              isDark
                ? 'bg-white text-[#062849] hover:bg-slate-100'
                : 'bg-[#0B3966] text-white hover:bg-[#062849]'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            Regenerate Layout (Seed {seed})
          </button>
        </div>
      </div>
    </div>
  );
}
