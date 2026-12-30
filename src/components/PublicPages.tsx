import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, CheckCircle2, Compass, Download, MapPin, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROUTES_BY_SECTION } from '../data/routes';
import { PUBLIC_TESTIMONIALS, STUDENT_PROJECTS } from '../data/seedData';
import { ProceduralGardenCanvas } from './ProceduralGardenCanvas';
import { InteractiveOrbitExplorer } from './InteractiveOrbitExplorer';

const PROGRAMMES = [
  {
    key: 'pre',
    title: 'Pre-Primary',
    ages: 'Ages 3–5 · Little Explorers',
    slug: '/pre-primary',
    color: '#E85B1C',
    summary: 'Daylight sensory gardens, clay storytelling, phonics music, and outdoor nature observation built for joyful first years.',
    highlights: ['1:10 educator ratio', 'Organic sensory courtyard', 'Daily photo reflection log for parents'],
  },
  {
    key: 'primary',
    title: 'Primary School',
    ages: 'Grades 1–5 · Foundations',
    slug: '/primary-school',
    color: '#D9820B',
    summary: 'Inquiry-led literacy, visual ratio math, gardening science, swimming, and bilingual reading circles.',
    highlights: ['Dedicated Reading Sanctuary periods', 'Hands-on numeracy workshops', 'Weekly studio art & movement'],
  },
  {
    key: 'middle',
    title: 'Middle School',
    ages: 'Grades 6–8 · Interdisciplinary',
    slug: '/middle-school',
    color: '#1B8F3A',
    summary: 'Connecting science labs, civic journalism, robotics, woodworking, and field ecology into semester-long questions.',
    highlights: ['Clean Robotics & Maker bay', 'Annual field research camp', 'Public speaking & debate house'],
  },
  {
    key: 'senior',
    title: 'Senior School',
    ages: 'Grades 9–12 · Mastery & Research',
    slug: '/senior-school',
    color: '#38BDF8',
    summary: 'Focused board preparation alongside independent capstone research, mentorship, and university advising.',
    highlights: ['Science, Commerce & Humanities tracks', 'Peer mentoring & leadership council', 'Verified digital capstone portfolio'],
  },
];

const JOURNEY_MILESTONES = [
  { year: '2004', title: 'The First Courtyard', note: 'Opened with 48 students, four teachers, and one banyan-shaded library room.' },
  { year: '2009', title: 'Maker & Science Wing', note: 'Inaugurated dedicated Physics, Chemistry, Biology, and ceramics studios.' },
  { year: '2015', title: 'Aquatics & Sports Arena', note: 'Built a 200m track, shaded swimming lanes, and inter-school tournament grounds.' },
  { year: '2021', title: 'Multi-Campus Expansion', note: 'Grew into a collaborative family of schools sharing inquiry frameworks.' },
  { year: '2026', title: 'Grow My School Ecosystem', note: 'United public storytelling, ERP, portals, Learning Universe, and AI intelligence.' },
];

const PANORAMA_ZONES = [
  { name: 'Central Reading Sanctuary', detail: '28,000 volumes beneath north-facing timber skylights and terraced seating.', angle: 'North · Floor 1' },
  { name: 'Science & Robotics Courtyard', detail: 'Collaborative lab islands for physics experiments, clean energy kits, and solar rovers.', angle: 'East Wing' },
  { name: 'Ceramics & Painting Studio', detail: 'Wide trestle tables, kiln room, watercolor wash walls, and student gallery rails.', angle: 'Courtyard North' },
  { name: 'Sports & Aquatics Field', detail: 'Synthetic running lanes, basketball court, and outdoor amphitheater seating.', angle: 'South Campus' },
];

export function PublicPages() {
  const { currentRoute, navigate, activeSchool, staff, records, addEnquiry, notify } = useApp();
  const [selectedProg, setSelectedProg] = useState('pre');
  const [projectFilter, setProjectFilter] = useState('All');
  const [panoramaOffset, setPanoramaOffset] = useState(50);
  const [panoramaZone, setPanoramaZone] = useState(0);

  const [parentName, setParentName] = useState('');
  const [studentName, setStudentName] = useState('');
  const [grade, setGrade] = useState('Grade 1');
  const [notes, setNotes] = useState('');
  const [submittedEnq, setSubmittedEnq] = useState(false);

  const events = useMemo(() => records.filter((r) => r.module === 'event'), [records]);
  const notices = useMemo(() => records.filter((r) => r.module === 'notice'), [records]);
  const filteredProjects = useMemo(
    () =>
      projectFilter === 'All'
        ? STUDENT_PROJECTS
        : STUDENT_PROJECTS.filter((p) => p.category === projectFilter),
    [projectFilter]
  );

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !studentName.trim()) {
      notify('Please enter both parent and student names.', 'error');
      return;
    }
    await addEnquiry({
      parentName: parentName.trim(),
      studentName: studentName.trim(),
      grade,
      stage: 'New Lead',
      followUpDate: 'Within 24 hrs',
      notes: notes.trim() || 'Submitted from public website enquiry form.',
    });
    setSubmittedEnq(true);
    setParentName('');
    setStudentName('');
    setNotes('');
  };

  if (currentRoute.slug === '/') {
    const activeProg = PROGRAMMES.find((p) => p.key === selectedProg) || PROGRAMMES[0];

    return (
      <div>
        {/* 1. Cinematic Asymmetric Hero */}
        <section className="gms-contour-paper border-b border-[#0B3966]/10 dark:border-slate-800 transition-colors">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex flex-col justify-center"
              >
                <p className="text-xs font-medium text-[#1B8F3A] dark:text-emerald-400 mb-4">
                  {activeSchool.name} · {activeSchool.city} · {activeSchool.board}
                </p>
                <h1 className="font-display text-[clamp(2.4rem,4.5vw,3.9rem)] font-bold leading-[1.06] tracking-tight text-[#062849] dark:text-white">
                  Where Every Mind Finds Its Universe.
                </h1>
                <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  An original school experience that pairs joyful creative discovery with calm, connected operations for principals, teachers, parents, and learners.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/admissions/register')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg hover:bg-[#062849] dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Start Admission Enquiry
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/student/learning-universe')}
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[#0B3966] dark:text-sky-400 hover:text-[#E85B1C] dark:hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Explore Student Universe
                  </button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex items-stretch"
              >
                <div className="w-full rounded-2xl border border-[#0B3966]/10 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6 shadow-xs transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <img
                      src="/assets/aistudio/Untitled_Design_17a3a79b.png"
                      alt="Grow My School illustration"
                      referrerPolicy="no-referrer"
                      className="h-36 w-36 sm:h-44 sm:w-44 object-contain rounded-xl dark:bg-white dark:p-2"
                    />
                    <div className="text-right space-y-1">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Academic Session</p>
                      <p className="font-display text-2xl font-bold tabular-nums text-[#062849] dark:text-white">2026–27</p>
                      <p className="text-xs text-[#1B8F3A] dark:text-emerald-400 font-medium">Admissions Open</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                    {[
                      { label: 'Admin ERP', slug: '/admin/dashboard', note: '32 modules' },
                      { label: 'Teacher Studio', slug: '/teacher/dashboard', note: '20 modules' },
                      { label: 'Student App', slug: '/student/dashboard', note: '28 modules' },
                      { label: 'Parent Hub', slug: '/parent/dashboard', note: '20 modules' },
                      { label: 'Super Admin', slug: '/super/dashboard', note: '18 modules' },
                      { label: 'AI & LMS Lab', slug: '/advanced/ai-intelligence', note: '20 modules' },
                    ].map((tile) => (
                      <button
                        key={tile.slug}
                        type="button"
                        onClick={() => navigate(tile.slug)}
                        className="text-left p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/60 hover:border-[#0B3966] dark:hover:border-sky-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <p className="text-sm font-semibold text-[#062849] dark:text-white truncate">{tile.label}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">{tile.note}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Proof strip directly below hero split */}
            <div className="mt-10 pt-8 border-t border-[#0B3966]/10 dark:border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'Active Learners', value: String(activeSchool.studentCount || 1248), sub: 'Across 14 grades' },
                { label: 'Dedicated Educators', value: String(activeSchool.teacherCount || 84), sub: '1:14 faculty ratio' },
                { label: 'Monthly Attendance', value: '96.6%', sub: 'Verified term average' },
                { label: 'Connected Modules', value: '203', sub: 'Web, ERP, portals & AI' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
                  <p className="font-display text-3xl font-bold text-[#062849] dark:text-white tabular-nums mt-1">{stat.value}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Unique Interactive Orbital Ecosystem Explorer */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-medium text-[#0B3966] dark:text-sky-400">Live Connected Architecture</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#062849] dark:text-white mt-1">
                Explore Our Orbital Ecosystem
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md">
              Pause, step, adjust orbital speed, or click any planet to inspect live school modules across portals and campuses.
            </p>
          </div>
          <InteractiveOrbitExplorer />
        </section>

        {/* 3. Interactive Knowledge Garden / Procedural Universe */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-[#E85B1C] dark:text-orange-400">Interactive Spatial Experience</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#062849] dark:text-white mt-1">
                Shape Our Knowledge Garden
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md">
              Adjust contour smoothness, island layers, and spacing to explore our campus, disciplines, learning universe, and student achievers.
            </p>
          </div>
          <ProceduralGardenCanvas initialMode="garden" onNavigate={navigate} />
        </section>

        {/* 4. Educational Philosophy */}
        <section className="bg-white dark:bg-slate-900 border-y border-[#0B3966]/10 dark:border-slate-800 py-16 transition-colors">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            <h2 className="font-display text-3xl font-bold text-[#062849] dark:text-white mb-10">
              Our Educational Philosophy
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {[
                {
                  num: '01. Curiosity Before Coverage',
                  body: 'Every unit opens with an observable question inside a lab, garden, or reading circle before formal formulas are introduced.',
                },
                {
                  num: '02. Creative Studio Craft',
                  body: 'Ceramics, woodblock printing, debate, robotics, and documentary film sit alongside mathematics and physics—not after school hours.',
                },
                {
                  num: '03. Connected Family Partnership',
                  body: 'Parents track attendance, projects, fees, and bus timing calmly from one transparent portal instead of scattered chat threads.',
                },
              ].map((item) => (
                <div key={item.num} className="pt-5 border-t border-[#0B3966]/15 dark:border-slate-700 space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#062849] dark:text-white">{item.num}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Academic Programmes Interactive Selector */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-[#1B8F3A] dark:text-emerald-400">From Nursery to Grade 12</p>
              <h2 className="font-display text-3xl font-bold text-[#062849] dark:text-white mt-1">Academic Programmes</h2>
            </div>
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {PROGRAMMES.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setSelectedProg(p.key)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedProg === p.key
                      ? 'bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#062849] dark:hover:text-white'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-[#0B3966]/10 dark:border-slate-800 rounded-2xl p-8 flex flex-col justify-between transition-colors">
              <div>
                <p className="text-xs font-medium" style={{ color: activeProg.color }}>{activeProg.ages}</p>
                <h3 className="font-display text-3xl font-bold text-[#062849] dark:text-white mt-2">{activeProg.title}</h3>
                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed mt-4 max-w-xl">{activeProg.summary}</p>
                <ul className="mt-6 space-y-2.5">
                  {activeProg.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2.5 text-sm text-[#0B1F36] dark:text-slate-200">
                      <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: activeProg.color }} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => navigate(activeProg.slug)}
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#0B3966] dark:text-sky-400 hover:text-[#E85B1C] dark:hover:text-amber-300 cursor-pointer w-fit"
              >
                Explore {activeProg.title} curriculum <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {[
                { label: 'Smart Classrooms', slug: '/smart-classrooms', meta: '42 acoustic studios' },
                { label: 'Science Labs', slug: '/science-labs', meta: 'Physics, Bio, Robotics' },
                { label: 'Library', slug: '/library', meta: '28,000 volumes' },
                { label: 'Art & Creativity', slug: '/art-creativity', meta: 'Kiln, paint & film' },
                { label: 'Sports Arena', slug: '/sports', meta: 'Track & aquatics' },
                { label: 'Virtual Tour', slug: '/virtual-tour', meta: 'Interactive walk' },
              ].map((fac) => (
                <button
                  key={fac.slug}
                  type="button"
                  onClick={() => navigate(fac.slug)}
                  className="text-left bg-white dark:bg-slate-900 border border-[#0B3966]/10 dark:border-slate-800 rounded-xl p-4 hover:border-[#0B3966] dark:hover:border-sky-400 transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <span className="font-display font-semibold text-[#062849] dark:text-white text-base">{fac.label}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-3">{fac.meta}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Faculty & Student Projects Showcase */}
        <section className="bg-white dark:bg-slate-900 border-y border-[#0B3966]/10 dark:border-slate-800 py-16 transition-colors">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-16">
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-medium text-[#0B3966] dark:text-sky-400">Student Makers</p>
                  <h2 className="font-display text-3xl font-bold text-[#062849] dark:text-white mt-1">Projects Showcase</h2>
                </div>
                <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {['All', 'STEM', 'Ecology', 'Humanities', 'Design'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProjectFilter(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                        projectFilter === cat
                          ? 'bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredProjects.map((proj) => (
                  <div key={proj.title} className="border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40 rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {proj.category} <span aria-hidden="true">·</span> {proj.grade}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#062849] dark:text-white mt-2 leading-snug">
                        {proj.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{proj.summary}</p>
                    </div>
                    <p className="text-xs font-medium text-[#0B3966] dark:text-sky-400 mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/80">
                      {proj.student}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-end justify-between gap-4 mb-6">
                <h2 className="font-display text-3xl font-bold text-[#062849] dark:text-white">Meet Our Educators</h2>
                <button type="button" onClick={() => navigate('/faculty')} className="text-sm font-semibold text-[#0B3966] dark:text-sky-400 hover:text-[#E85B1C] dark:hover:text-amber-300 cursor-pointer">
                  Full faculty directory →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {staff.slice(0, 4).map((member) => (
                  <div key={member.id} className="pt-4 border-t border-slate-200 dark:border-slate-700">
                    <p className="font-display text-lg font-semibold text-[#062849] dark:text-white">{member.name}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{member.roleTitle}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {member.department} <span aria-hidden="true">·</span> {member.subject}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Events, Notices & Testimonials */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-3xl font-bold text-[#062849] dark:text-white">Events &amp; Announcements</h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {[...events, ...notices].slice(0, 5).map((item) => (
                <div key={item.id} className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.category || item.module} <span aria-hidden="true">·</span> {item.dateLabel}
                    </p>
                    <h3 className="font-semibold text-[#062849] dark:text-white mt-0.5">{item.title}</h3>
                    {item.subtitle && <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{item.subtitle}</p>}
                  </div>
                  <span className="text-xs font-medium text-[#1B8F3A] dark:text-emerald-400 whitespace-nowrap shrink-0">{item.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-3xl font-bold text-[#062849] dark:text-white">Voices From Campus</h2>
            <div className="space-y-6">
              {PUBLIC_TESTIMONIALS.map((t) => (
                <blockquote key={t.name} className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                  <p className="text-sm text-[#0B1F36] dark:text-slate-200 leading-relaxed">“{t.quote}”</p>
                  <footer className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#062849] dark:text-white">{t.name}</span> · {t.role} · {t.outcome}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Quick Admission Enquiry CTA */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pb-4">
          <div className="bg-[#06203A] dark:bg-slate-900 border border-transparent dark:border-slate-800 text-white rounded-2xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-medium text-amber-300">Admissions 2026–27</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                Visit our studios and meet our mentors.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                Every enquiry submitted here enters our live Admission CRM pipeline immediately so counselors can schedule your campus tour.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/prospectus')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-white/30 rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download Prospectus
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/fee-structure')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-white/30 rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  View Fee Structure
                </button>
              </div>
            </div>

            <form onSubmit={handleEnquirySubmit} className="lg:col-span-6 bg-white dark:bg-slate-950 text-[#0B1F36] dark:text-slate-100 border border-transparent dark:border-slate-800 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold">Quick Admission Enquiry</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Parent Name
                  <input
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="e.g. Neha Sharma"
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#0B3966] dark:focus:border-sky-400"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Student Name
                  <input
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Vivaan Sharma"
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#0B3966] dark:focus:border-sky-400"
                  />
                </label>
              </div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Applying For Grade
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#0B3966]"
                >
                  {['Nursery', 'LKG', 'UKG', 'Grade 1', 'Grade 2', 'Grade 4', 'Grade 6', 'Grade 8', 'Grade 9', 'Grade 11'].map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Questions or Preferred Visit Day
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes"
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#0B3966]"
                />
              </label>
              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#E85B1C] rounded-lg hover:bg-[#c94b13] transition-colors cursor-pointer"
              >
                Submit Enquiry
              </button>
              {submittedEnq && (
                <p className="text-xs font-medium text-[#1B8F3A] dark:text-emerald-400">
                  Enquiry added to the Admission CRM pipeline.{' '}
                  <button type="button" onClick={() => navigate('/admissions/crm')} className="underline cursor-pointer">
                    View in CRM
                  </button>
                </p>
              )}
            </form>
          </div>
        </section>
      </div>
    );
  }

  // Bespoke sub-pages (#2–#36)
  const slug = currentRoute.slug;
  const siblingLinks = ROUTES_BY_SECTION.public.filter((r) => r.group === currentRoute.group);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 space-y-12">
      <header className="pb-8 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Page {String(currentRoute.id).padStart(3, '0')} <span aria-hidden="true">·</span> {currentRoute.group}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#062849] dark:text-white mt-2 leading-tight">
            {currentRoute.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-4 leading-relaxed">{currentRoute.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {siblingLinks.slice(0, 5).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => navigate(r.slug)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                r.slug === slug
                  ? 'bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950 border-[#0B3966] dark:border-sky-500'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#0B3966] dark:hover:border-sky-400'
              }`}
            >
              {r.title}
            </button>
          ))}
        </div>
      </header>

      {slug === '/our-journey' && (
        <div className="space-y-4">
          {JOURNEY_MILESTONES.map((m) => (
            <div key={m.year} className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6 border-b border-slate-200 dark:border-slate-800 items-baseline">
              <div className="md:col-span-2 font-display text-3xl font-bold text-[#0B3966] dark:text-sky-400 tabular-nums">{m.year}</div>
              <div className="md:col-span-4 font-display text-xl font-semibold text-[#062849] dark:text-white">{m.title}</div>
              <div className="md:col-span-6 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{m.note}</div>
            </div>
          ))}
        </div>
      )}

      {(slug === '/campus-map' || slug === '/virtual-tour') && (
        <ProceduralGardenCanvas initialMode="campus" onNavigate={navigate} />
      )}

      {slug === '/achievers-universe' && (
        <ProceduralGardenCanvas initialMode="achievers" onNavigate={navigate} />
      )}

      {slug === '/campus-360' && (
        <div className="bg-[#06203A] dark:bg-slate-900 text-white rounded-2xl overflow-hidden border border-slate-800">
          <div className="relative h-80 sm:h-96 overflow-hidden">
            <svg
              viewBox="0 0 1200 380"
              className="w-full h-full object-cover"
              style={{ transform: `translateX(${(50 - panoramaOffset) * 1.4}%) scale(1.25)` }}
            >
              <defs>
                <linearGradient id="sky360" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0B3966" />
                  <stop offset="65%" stopColor="#1E5B87" />
                  <stop offset="100%" stopColor="#F5A623" stopOpacity="0.45" />
                </linearGradient>
              </defs>
              <rect width="1200" height="380" fill="url(#sky360)" />
              <path d="M0,255 Q200,190 420,240 T880,225 T1200,250 L1200,380 L0,380 Z" fill="#1B8F3A" fillOpacity="0.55" />
              <rect x="140" y="150" width="220" height="145" rx="6" fill="#FFFFFF" fillOpacity="0.92" />
              <rect x="460" y="120" width="290" height="175" rx="6" fill="#F8FAFC" fillOpacity="0.95" />
              <rect x="830" y="165" width="240" height="130" rx="6" fill="#E2E8F0" fillOpacity="0.92" />
              <text x="250" y="220" textAnchor="middle" fill="#062849" fontSize="14" fontWeight="700">Reading Sanctuary</text>
              <text x="605" y="210" textAnchor="middle" fill="#062849" fontSize="16" fontWeight="700">Science &amp; Maker Wing</text>
              <text x="950" y="232" textAnchor="middle" fill="#062849" fontSize="14" fontWeight="700">Art Courtyard</text>
            </svg>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6">
              <p className="text-xs text-amber-300 font-medium">{PANORAMA_ZONES[panoramaZone].angle}</p>
              <h2 className="font-display text-2xl font-bold mt-1">{PANORAMA_ZONES[panoramaZone].name}</h2>
              <p className="text-sm text-slate-200 mt-1">{PANORAMA_ZONES[panoramaZone].detail}</p>
            </div>
          </div>
          <div className="p-5 flex flex-col sm:flex-row items-center gap-5 border-t border-white/10">
            <label className="w-full sm:flex-1 text-xs text-slate-300 flex items-center gap-3">
              <span className="whitespace-nowrap">Pan 360° Horizon</span>
              <input
                type="range"
                min={0}
                max={100}
                value={panoramaOffset}
                onChange={(e) => setPanoramaOffset(Number(e.target.value))}
                className="flex-1 accent-[#F5A623]"
              />
              <span className="font-mono tabular-nums">{Math.round((panoramaOffset / 100) * 360)}°</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PANORAMA_ZONES.map((z, idx) => (
                <button
                  key={z.name}
                  type="button"
                  onClick={() => {
                    setPanoramaZone(idx);
                    setPanoramaOffset(idx * 30 + 5);
                  }}
                  className={`px-3 py-1.5 text-xs rounded-md cursor-pointer ${
                    panoramaZone === idx ? 'bg-white text-[#06203A] font-semibold' : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {z.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {slug === '/fee-structure' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3.5 px-5 font-semibold">Programme Tier</th>
                <th className="py-3.5 px-5 font-semibold text-right">Term Tuition</th>
                <th className="py-3.5 px-5 font-semibold text-right">Lab &amp; Studio</th>
                <th className="py-3.5 px-5 font-semibold text-right">Annual Total</th>
                <th className="py-3.5 px-5 font-semibold">Installments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
              {[
                ['Pre-Primary (Nursery–UKG)', '₹28,500', '₹6,000', '₹91,500', '3 Terms'],
                ['Primary (Grades 1–5)', '₹36,000', '₹9,500', '₹1,17,500', '3 Terms'],
                ['Middle (Grades 6–8)', '₹41,500', '₹12,000', '₹1,36,500', '3 Terms'],
                ['Senior (Grades 9–12)', '₹49,000', '₹16,000', '₹1,63,000', '3 Terms'],
              ].map(([tier, t, lab, total, inst]) => (
                <tr key={tier} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-3.5 px-5 font-semibold text-[#062849] dark:text-white">{tier}</td>
                  <td className="py-3.5 px-5 text-right">{t}</td>
                  <td className="py-3.5 px-5 text-right">{lab}</td>
                  <td className="py-3.5 px-5 text-right font-semibold">{total}</td>
                  <td className="py-3.5 px-5 text-slate-600 dark:text-slate-400">{inst}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {slug === '/prospectus' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#062849] dark:text-white">Prospectus Dossier 2026–27</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{activeSchool.name} · {activeSchool.city} · {activeSchool.board}</p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-semibold text-[#062849] dark:text-white">Key Dates</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">Forms open year-round. Term 1 orientation begins April 6, 2027.</p>
            </div>
            <div>
              <h3 className="font-semibold text-[#062849] dark:text-white">Required Documents</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">Birth certificate, previous grade report, transfer certificate, and 2 photographs.</p>
            </div>
            <div>
              <h3 className="font-semibold text-[#062849] dark:text-white">Campus Visits</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">Guided parent walks run Tuesday to Saturday, 9:30 AM – 12:30 PM.</p>
            </div>
          </div>
        </div>
      )}

      {slug === '/faculty' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {staff.map((m) => (
            <div key={m.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{m.empId} · {m.department}</p>
              <h3 className="font-display text-xl font-semibold text-[#062849] dark:text-white">{m.name}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{m.roleTitle} — {m.subject}</p>
              <p className="text-xs font-medium text-[#1B8F3A] dark:text-emerald-400">{m.status}</p>
            </div>
          ))}
        </div>
      )}

      {slug === '/annual-magazine' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-8">
          <div className="flex items-center gap-3 text-sm text-[#E85B1C] dark:text-amber-300 font-medium">
            <BookOpen className="w-5 h-5" />
            Issue 2026–27 · Roots &amp; Horizons
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { ch: 'Chapter 1', title: 'Notes From the Rainwater Courtyard', author: 'Grade 9 Ecology Collective' },
              { ch: 'Chapter 2', title: 'Clay, Kiln, and Patience', author: 'Priya Krishnan & Studio 4' },
              { ch: 'Chapter 3', title: 'Mapping Our City’s Forgotten Wells', author: 'Aarav Kulkarni & History Club' },
            ].map((essay) => (
              <div key={essay.title} className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">{essay.ch}</p>
                <h3 className="font-display text-xl font-semibold text-[#062849] dark:text-white">{essay.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">By {essay.author}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {slug === '/contact' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#062849] dark:text-white">Campus Details</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#0B3966] dark:text-sky-400" />
              {activeSchool.name}, Learning Park Road, {activeSchool.city}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Admissions Desk: +91 80 4120 8890</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Email: admissions@{activeSchool.domain || 'growmyschool.app'}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">Visiting hours: Mon–Sat, 9:00 AM to 4:00 PM</p>
          </div>
          <form onSubmit={handleEnquirySubmit} className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#062849] dark:text-white">Write to Admissions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required value={parentName} onChange={(e) => setParentName(e.target.value)} placeholder="Parent Name" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
              <input required value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Student Name" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
            </div>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How can our team help?" className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
            <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer">
              Send Message
            </button>
          </form>
        </div>
      )}

      {!['/our-journey', '/campus-map', '/virtual-tour', '/achievers-universe', '/campus-360', '/fee-structure', '/prospectus', '/faculty', '/annual-magazine', '/contact'].includes(slug) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#062849] dark:text-white">Inside {currentRoute.title}</h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentRoute.summary} At {activeSchool.name}, every space and programme links directly to our living academic ecosystem—ensuring teachers, students, and families stay connected on one transparent platform.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              {STUDENT_PROJECTS.slice(0, 2).map((p) => (
                <div key={p.title} className="p-4 bg-slate-50 dark:bg-slate-800/70 rounded-xl">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{p.category} · {p.grade}</p>
                  <p className="font-semibold text-[#062849] dark:text-white mt-1">{p.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{p.summary}</p>
                </div>
              ))}
            </div>
            {(slug === '/events' || slug === '/news') && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 pt-2">
                {(slug === '/events' ? events : notices).map((item) => (
                  <div key={item.id} className="py-3 flex justify-between gap-4 text-sm">
                    <div>
                      <p className="font-semibold text-[#062849] dark:text-white">{item.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{item.dateLabel}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-[#06203A] dark:bg-slate-900 border border-transparent dark:border-slate-800 text-white rounded-2xl p-6 space-y-4">
              <Compass className="w-6 h-6 text-amber-300" />
              <h3 className="font-display text-xl font-bold">Continue Exploring</h3>
              <p className="text-sm text-slate-300">Open the Admission CRM or jump straight into any portal workspace.</p>
              <button
                type="button"
                onClick={() => navigate('/admissions/register')}
                className="w-full py-2.5 px-4 text-sm font-semibold bg-white text-[#06203A] rounded-lg cursor-pointer"
              >
                Apply Now
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/dashboard')}
                className="w-full py-2.5 px-4 text-sm font-semibold border border-white/25 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                Open ERP Workspace
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
