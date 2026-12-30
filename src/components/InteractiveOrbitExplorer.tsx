import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Play, Pause, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface OrbitNode {
  id: string;
  label: string;
  ring: number;
  baseAngle: number;
  value: string;
  detail: string;
  route: string;
  color: string;
}

export function InteractiveOrbitExplorer() {
  const { students, staff, enquiries, schools, records, activeSchool, navigate, isDark } = useApp();
  const [paused, setPaused] = useState(false);
  const [rotationOffset, setRotationOffset] = useState(0);
  const [selectedId, setSelectedId] = useState<string>('students');
  const [speed, setSpeed] = useState(1);

  const nodes = useMemo<OrbitNode[]>(() => {
    const avgAtt =
      students.reduce((sum, s) => sum + (s.attendancePct || 95), 0) / Math.max(1, students.length);
    return [
      {
        id: 'students',
        label: 'Learners',
        ring: 92,
        baseAngle: 18,
        value: `${activeSchool.studentCount || 1248}`,
        detail: `${students.length} records active in roster · Avg attendance ${avgAtt.toFixed(1)}%.`,
        route: '/admin/students',
        color: '#38BDF8',
      },
      {
        id: 'faculty',
        label: 'Faculty',
        ring: 92,
        baseAngle: 138,
        value: `${staff.length} active`,
        detail: `${staff.filter((s) => s.status === 'Active').length} teaching & studio leads online this term.`,
        route: '/admin/teachers',
        color: '#2EA843',
      },
      {
        id: 'admissions',
        label: 'Admissions',
        ring: 92,
        baseAngle: 258,
        value: `${enquiries.length} leads`,
        detail: `${enquiries.filter((e) => e.stage === 'Tour Scheduled' || e.stage === 'Interview').length} tours & interviews scheduled.`,
        route: '/admissions/crm',
        color: '#E85B1C',
      },
      {
        id: 'universe',
        label: 'Student Universe',
        ring: 148,
        baseAngle: 68,
        value: '28 views',
        detail: 'Interactive mastery constellation, goals, portfolios, and skill tracking.',
        route: '/student/learning-universe',
        color: '#F5A623',
      },
      {
        id: 'ai',
        label: 'AI Intelligence',
        ring: 148,
        baseAngle: 188,
        value: 'Gemini Live',
        detail: 'Synthesize live attendance, dues, and inquiry metrics on demand.',
        route: '/advanced/ai-intelligence',
        color: '#A78BFA',
      },
      {
        id: 'tenants',
        label: 'Multi-School',
        ring: 148,
        baseAngle: 308,
        value: `${schools.length} schools`,
        detail: `${records.length} connected operational records with strict tenant isolation.`,
        route: '/super/schools',
        color: '#2DD4BF',
      },
    ];
  }, [activeSchool.studentCount, enquiries, records.length, schools.length, staff, students]);

  const activeNode = nodes.find((n) => n.id === selectedId) || nodes[0];

  return (
    <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
      <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold leading-tight text-white">
            Interactive Ecosystem Orbit
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Click any orbiting planet to inspect live school modules and jump straight in.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg cursor-pointer transition-colors"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {paused ? 'Orbit' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRotationOffset((r) => r + 60);
              setSelectedId(nodes[(nodes.findIndex((n) => n.id === selectedId) + 1) % nodes.length].id);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Step
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 relative flex items-center justify-center bg-slate-950/80 min-h-[340px] overflow-hidden p-4">
          <svg
            viewBox="-195 -195 390 390"
            className="w-full max-w-[360px] h-auto block"
            role="img"
            aria-label="Interactive orbital campus explorer"
          >
            {/* Subtle radial grid */}
            <circle r="92" fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="1" strokeDasharray="4 6" />
            <circle r="148" fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="1" strokeDasharray="3 8" />
            <circle r="182" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />

            {/* Core School Anchor */}
            <circle r="34" fill={isDark ? '#0F172A' : '#0B3966'} stroke="#38BDF8" strokeWidth="1.5" />
            <text y="-2" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
              {activeSchool.code}
            </text>
            <text y="11" textAnchor="middle" fill="#94A3B8" fontSize="8">
              CORE
            </text>

            {/* Orbiting nodes */}
            {nodes.map((node) => {
              const angleRad = ((node.baseAngle + rotationOffset) * Math.PI) / 180;
              const x = Math.cos(angleRad) * node.ring;
              const y = Math.sin(angleRad) * node.ring;
              const selected = node.id === selectedId;

              return (
                <motion.g
                  key={node.id}
                  animate={paused ? { rotate: 0 } : { rotate: 360 }}
                  transition={
                    paused
                      ? { duration: 0.2 }
                      : {
                          repeat: Infinity,
                          duration: (node.ring === 92 ? 32 : 48) / speed,
                          ease: 'linear',
                        }
                  }
                  style={{ originX: '0px', originY: '0px' }}
                >
                  <line
                    x1="0"
                    y1="0"
                    x2={x}
                    y2={y}
                    stroke={selected ? node.color : 'rgba(148,163,184,0.14)'}
                    strokeWidth={selected ? 1.5 : 0.75}
                  />
                  <g
                    onClick={() => setSelectedId(node.id)}
                    className="cursor-pointer"
                  >
                    {selected && (
                      <circle
                        cx={x}
                        cy={y}
                        r="19"
                        fill={node.color}
                        fillOpacity="0.22"
                        stroke={node.color}
                        strokeWidth="1.2"
                      />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={selected ? 11 : 8.5}
                      fill={node.color}
                      stroke="#020617"
                      strokeWidth="2"
                    />
                  </g>
                </motion.g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-slate-800 bg-slate-900">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {nodes.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    selectedId === node.id
                      ? 'bg-white text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {node.label}
                </button>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-2">
              <p className="text-xs font-mono" style={{ color: activeNode.color }}>
                {activeNode.label} · {activeNode.value}
              </p>
              <h4 className="font-display text-2xl font-bold text-white">
                {activeNode.value}
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed">
                {activeNode.detail}
              </p>
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <label htmlFor="orbit-speed">Orbit speed</label>
                <span className="font-mono tabular-nums">{speed.toFixed(1)}×</span>
              </div>
              <input
                id="orbit-speed"
                type="range"
                min={0.4}
                max={2.4}
                step={0.2}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(activeNode.route)}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold bg-white text-slate-950 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Open {activeNode.label}
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
