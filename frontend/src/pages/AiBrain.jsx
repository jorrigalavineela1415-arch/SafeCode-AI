import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bot,
  BrainCircuit,
  Check,
  Clock,
  Database,
  FlaskConical,
  Lightbulb,
  Play,
  RefreshCw,
  ScanLine,
  Sparkles,
  Zap,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardHeader } from '../components/ui/Card';
import DemoBadge from '../components/ui/DemoBadge';
import { useApp } from '../context/AppContext';
import { BRAIN_ACTIVITY, BRAIN_METRICS, BRAIN_MODULES, BRAIN_PIPELINE } from '../data/brain';
import { cn } from '../utils/format';

const METRIC_ICONS = { ScanLine, Database, Lightbulb, Bug: Activity, Sparkles };

const ACTIVITY_TONES = {
  red: 'bg-red-500',
  amber: 'bg-amber-500',
  blue: 'bg-blue-500',
  green: 'bg-green-500',
};

// Pentagon node positions (viewBox 0 0 460 420)
const NODE_POS = {
  code: { x: 230, y: 62 },
  security: { x: 374, y: 158 },
  memory: { x: 319, y: 330 },
  reasoning: { x: 141, y: 330 },
  learning: { x: 86, y: 158 },
};
const CENTER = { x: 230, y: 204 };
const ORDER = ['code', 'security', 'memory', 'reasoning', 'learning'];

const PIPELINE_ICONS = {
  input: ScanLine,
  understanding: BrainCircuit,
  security: FlaskConical,
  recall: Database,
  reasoning: Bot,
  recommendations: Sparkles,
  retention: RefreshCw,
};

export default function AiBrain() {
  const { memories, reviews } = useApp();
  const [selectedId, setSelectedId] = useState('code');
  const [activeStep, setActiveStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const timers = useRef([]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
    },
    []
  );

  const selected = BRAIN_MODULES.find((m) => m.id === selectedId) || BRAIN_MODULES[0];

  const runPipeline = () => {
    if (running) return;
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current = [];
    setRunning(true);
    setActiveStep(0);
    BRAIN_PIPELINE.forEach((step, index) => {
      const timer = setTimeout(
        () => {
          setActiveStep(index);
          if (index === BRAIN_PIPELINE.length - 1) {
            const done = setTimeout(() => {
              setRunning(false);
              setActiveStep(-1);
            }, 900);
            timers.current.push(done);
          }
        },
        index * 620
      );
      timers.current.push(timer);
    });
  };

  const selectModule = (id) => {
    setSelectedId(id);
    const moduleIndex = ORDER.indexOf(id);
    if (moduleIndex >= 0) {
      // highlight the pipeline step that belongs to this module
      const stepIndex = BRAIN_PIPELINE.findIndex((step) => step.module === id);
      if (stepIndex >= 0) setActiveStep(stepIndex);
    }
  };

  const flowTone = running ? 'stroke-blue-500' : 'stroke-blue-300';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">EGF AI Brain Center</h2>
            <DemoBadge label="Demo" />
          </div>
          <p className="page-subtitle">
            Five cooperating intelligence modules turn raw code into explanations, fixes and learning. Click a module to inspect it.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as="a" href="#pipeline" variant="secondary" icon={Play}>
            Pipeline
          </Button>
          <Button as="a" href="#activity" variant="secondary" icon={Activity}>
            Live activity
          </Button>
        </div>
      </div>

      {/* Demo banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3">
        <Bot size={16} className="text-blue-600 mt-0.5 shrink-0" />
        <p className="text-[13px] text-blue-800 leading-5">
          <span className="font-semibold">DEMO MODE.</span> Simulated AI activity, no external model is connected. Every metric,
          pipeline step and activity event below is generated from the bundled demonstration dataset.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {BRAIN_METRICS.map((metric) => {
          const Icon = METRIC_ICONS[metric.icon] || Sparkles;
          return (
            <Card key={metric.label} className="px-4 py-3.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 leading-4">{metric.label}</p>
                <span className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Icon size={14} />
                </span>
              </div>
              <p className="text-2xl font-bold leading-7 mt-1 text-slate-900">{metric.value}</p>
              <p className="text-[11px] text-slate-400">{metric.caption}</p>
            </Card>
          );
        })}
      </div>

      {/* Diagram + detail */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_420px] gap-4 items-start">
        <Card className="overflow-hidden">
          <CardHeader
            title="The five-module architecture"
            subtitle="Code → Security → Memory → Reasoning → Learning, looping back into memory."
            icon={BrainCircuit}
            action={<DemoBadge label="Simulated" tone="slate" />}
          />
          <div className="px-3 pb-4">
            <svg viewBox="0 0 460 420" className="w-full h-auto max-h-[440px]" role="img" aria-label="EGF Brain module diagram">
              <defs>
                <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" fill="#93C5FD" />
                </marker>
              </defs>

              {/* outer pentagon edges */}
              {ORDER.map((id, index) => {
                const from = NODE_POS[id];
                const to = NODE_POS[ORDER[(index + 1) % ORDER.length]];
                return (
                  <line
                    key={'edge-' + id}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    className={index % 2 === 0 ? 'flow-line' : 'flow-line-slow'}
                    stroke="#BFDBFE"
                    strokeWidth={2}
                    markerEnd="url(#arrow)"
                  />
                );
              })}

              {/* spokes to centre */}
              {ORDER.map((id) => {
                const pos = NODE_POS[id];
                return (
                  <line
                    key={'spoke-' + id}
                    x1={pos.x}
                    y1={pos.y}
                    x2={CENTER.x}
                    y2={CENTER.y}
                    className="flow-line-slow"
                    stroke="#DBEAFE"
                    strokeWidth={1.5}
                  />
                );
              })}

              {/* centre hub */}
              <circle cx={CENTER.x} cy={CENTER.y} r={54} fill="#EFF6FF" stroke="#BFDBFE" strokeWidth={1.5} />
              <circle cx={CENTER.x} cy={CENTER.y} r={54} fill="none" stroke="#2563EB" strokeWidth={1.5} className="pulse-ring" />
              <text x={CENTER.x} y={CENTER.y - 6} textAnchor="middle" className="fill-blue-700" style={{ fontSize: 13, fontWeight: 700 }}>
                EGF Brain
              </text>
              <text x={CENTER.x} y={CENTER.y + 13} textAnchor="middle" className="fill-blue-500" style={{ fontSize: 10, fontWeight: 600 }}>
                demo engine
              </text>
              <text x={CENTER.x} y={CENTER.y + 30} textAnchor="middle" className="fill-slate-400" style={{ fontSize: 9 }}>
                {reviews.length} reviews · {memories.length} memories
              </text>

              {/* module nodes */}
              {BRAIN_MODULES.map((module) => {
                const pos = NODE_POS[module.id];
                const isActive = module.id === selectedId;
                return (
                  <g
                    key={module.id}
                    className="module-node"
                    tabIndex={0}
                    role="button"
                    aria-label={'Select module ' + module.name}
                    onClick={() => selectModule(module.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        selectModule(module.id);
                      }
                    }}
                  >
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isActive ? 46 : 42}
                      fill={isActive ? module.accent : '#FFFFFF'}
                      stroke={module.accent}
                      strokeWidth={isActive ? 3 : 2}
                      style={{ transition: 'r 0.15s ease' }}
                    />
                    <text
                      x={pos.x}
                      y={pos.y - 6}
                      textAnchor="middle"
                      style={{ fontSize: 15, fontWeight: 700 }}
                      fill={isActive ? '#FFFFFF' : module.accent}
                    >
                      {module.index}
                    </text>
                    <text
                      x={pos.x}
                      y={pos.y + 12}
                      textAnchor="middle"
                      style={{ fontSize: 10, fontWeight: 600 }}
                      fill={isActive ? '#FFFFFF' : '#334155'}
                    >
                      {module.name.split(' ')[0]}
                    </text>
                    <text
                      x={pos.x}
                      y={pos.y + 26}
                      textAnchor="middle"
                      style={{ fontSize: 9, fontWeight: 600 }}
                      fill={isActive ? 'rgba(255,255,255,0.85)' : '#64748B'}
                    >
                      {module.name.split(' ')[1] || ''}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Card>

        {/* Selected module detail */}
        <Card className="overflow-hidden xl:sticky xl:top-20">
          <div className="px-5 pt-5 pb-4 border-b border-slate-100" style={{ borderTop: '4px solid ' + selected.accent }}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: selected.accent }}>
                  Module {selected.index}
                </p>
                <h3 className="text-base font-semibold text-slate-900 mt-0.5">{selected.name}</h3>
              </div>
              <span className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ background: selected.accent + '14', color: selected.accent }}>
                <BrainCircuit size={18} />
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-2 leading-6">{selected.tagline}</p>
          </div>

          <div className="p-5 space-y-4">
            <p className="text-[13px] text-slate-600 leading-6">{selected.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Input</p>
                <p className="text-xs text-slate-700 mt-1 leading-5">{selected.input}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Output</p>
                <p className="text-xs text-slate-700 mt-1 leading-5">{selected.output}</p>
              </div>
            </div>

            <div>
              <p className="label">Responsibilities</p>
              <ul className="space-y-1.5">
                {selected.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13px] text-slate-600 leading-5">
                    <Check size={13} className="mt-1 shrink-0" style={{ color: selected.accent }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border px-4 py-3" style={{ borderColor: selected.accent + '40', background: selected.accent + '0D' }}>
              <p className="text-2xl font-bold leading-7" style={{ color: selected.accent }}>
                {selected.demoValue}
              </p>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">{selected.demoLabel}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ORDER.map((id) => {
                const module = BRAIN_MODULES.find((m) => m.id === id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedId(id)}
                    className={cn(
                      'rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors',
                      id === selectedId ? 'border-transparent text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    )}
                    style={id === selectedId ? { background: module.accent } : undefined}
                  >
                    {module.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* Pipeline */}
      <Card id="pipeline" className="overflow-hidden">
        <CardHeader
          title="How a review flows through the brain"
          subtitle="Seven steps, from raw source to retained memory. Run the demo pipeline to watch it move."
          icon={Zap}
          action={
            <Button icon={running ? Clock : Play} loading={running} onClick={runPipeline}>
              {running ? 'Running…' : 'Run demo pipeline'}
            </Button>
          }
        />

        <div className="px-5 pb-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {BRAIN_PIPELINE.map((step, index) => {
              const Icon = PIPELINE_ICONS[step.id] || Sparkles;
              const module = BRAIN_MODULES.find((m) => m.id === step.module);
              const isActive = activeStep === index;
              const isDone = activeStep > index;
              const isFuture = activeStep >= 0 && activeStep < index;
              return (
                <div
                  key={step.id}
                  className={cn(
                    'relative rounded-xl border p-3.5 transition-all duration-300',
                    isActive && 'border-blue-400 bg-blue-50/70 shadow-lift scale-[1.015]',
                    isDone && 'border-green-200 bg-green-50/50',
                    !isActive && !isDone && 'border-slate-200 bg-white',
                    isFuture && 'opacity-60'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'h-8 w-8 rounded-lg flex items-center justify-center',
                        isActive ? 'bg-blue-600 text-white' : isDone ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                      )}
                    >
                      {isDone ? <Check size={15} /> : <Icon size={15} />}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 tracking-wider">STEP {index + 1}</span>
                  </div>
                  <p className="text-[13px] font-semibold text-slate-900 mt-2.5">{step.name}</p>
                  <p className="text-[11px] text-slate-500 leading-4 mt-1">{step.description}</p>
                  {module ? (
                    <p className="text-[10px] font-semibold mt-2" style={{ color: module.accent }}>
                      {module.name}
                    </p>
                  ) : null}
                  {index < BRAIN_PIPELINE.length - 1 ? (
                    <ArrowRight
                      size={14}
                      className="hidden xl:block absolute -right-2.5 top-1/2 -translate-y-1/2 text-slate-300 bg-white rounded-full"
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400 mt-3">
            {running
              ? 'Pipeline running — simulated module hand-off, no model is invoked.'
              : 'Idle · press “Run demo pipeline” to animate the module hand-off.'}
          </p>
        </div>
      </Card>

      {/* Activity feed */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-4 items-start" id="activity">
        <Card className="overflow-hidden">
          <CardHeader title="Simulated module activity" subtitle="Most recent events emitted by the demo brain." icon={Activity} />
          <ul className="px-5 pb-5 space-y-2.5">
            {BRAIN_ACTIVITY.map((event) => (
              <li key={event.id} className="flex items-start gap-3 rounded-lg border border-slate-200 px-3 py-2.5">
                <span className={cn('mt-1.5 h-2 w-2 rounded-full shrink-0', ACTIVITY_TONES[event.tone] || 'bg-slate-400')} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-semibold text-slate-800">{event.module}</p>
                    <span className="text-[10px] text-slate-400">{event.time}</span>
                  </div>
                  <p className="text-[13px] text-slate-600 leading-5 mt-0.5">{event.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="h-8 w-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
              <RefreshCw size={16} />
            </span>
            <h3 className="text-sm font-semibold text-slate-900">Learning loop</h3>
            <DemoBadge label="Demo" tone="slate" />
          </div>
          <p className="text-[13px] text-slate-600 leading-6">
            The Learning Engine closes the loop: every resolved or ignored finding updates memory, which changes what the next
            review recalls. In this prototype the loop runs on local demo state stored in your browser.
          </p>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2">
            {[
              ['Retain', 'Review outcomes, fixes and preferences'],
              ['Recall', 'Ranked memories for the code under review'],
              ['Reflect', 'Recurring mistakes and regression risk'],
            ].map(([title, text]) => (
              <div key={title} className="flex items-start gap-2.5">
                <span className="text-[11px] font-bold text-blue-600 w-12 shrink-0 pt-0.5">{title}</span>
                <p className="text-xs text-slate-600 leading-5">{text}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Memories in store</span>
            <span className="font-bold text-slate-800">{memories.length}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Reviews analysed</span>
            <span className="font-bold text-slate-800">{reviews.length}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
