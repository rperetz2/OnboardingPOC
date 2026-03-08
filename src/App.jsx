import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import StepWelcome from './components/StepWelcome';
import StepIdScan from './components/StepIdScan';
import StepLiveness from './components/StepLiveness';
import StepSuccess from './components/StepSuccess';

const STEPS = [
  { id: 0, label: 'אימות' },
  { id: 1, label: 'תעודה' },
  { id: 2, label: 'פנים' },
  { id: 3, label: 'סיום' },
];

// ─── Progress Bar ─────────────────────────────────────────────────────────────
function ProgressBar({ current }) {
  return (
    <div className="w-full flex flex-col gap-2">
      <div className="flex justify-between px-1">
        {STEPS.map((s) => (
          <span
            key={s.id}
            className="text-xs font-medium transition-colors duration-300"
            style={{ color: s.id <= current ? '#D4AF37' : 'rgba(255,255,255,0.25)' }}
          >
            {s.label}
          </span>
        ))}
      </div>
      <div className="relative h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{ background: 'linear-gradient(90deg, #1A2B4C, #D4AF37)' }}
          animate={{ width: `${(current / (STEPS.length - 1)) * 100}%` }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        />
        {STEPS.map((s) => {
          const pct = (s.id / (STEPS.length - 1)) * 100;
          const done = s.id < current;
          const active = s.id === current;
          return (
            <motion.div
              key={s.id}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full"
              style={{ left: `${pct}%` }}
              animate={{
                width: active ? 14 : 8,
                height: active ? 14 : 8,
                background: done || active ? '#D4AF37' : 'rgba(255,255,255,0.2)',
                boxShadow: active ? '0 0 12px rgba(212,175,55,0.8)' : 'none',
              }}
              transition={{ duration: 0.3 }}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Slide transition variants ────────────────────────────────────────────────
const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0 }),
};

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);

  function advance() {
    setDir(1);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function restart() {
    setDir(-1);
    setStep(0);
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full flex items-start justify-center"
      style={{ background: 'radial-gradient(ellipse at 30% 20%, #1e3a5f 0%, #0d1626 60%, #050d1a 100%)' }}
    >
      <div className="relative w-full flex flex-col" style={{ maxWidth: 420, minHeight: '100svh' }}>
        {/* Header */}
        <div className="flex-none px-5 pt-6 pb-4">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #1A2B4C, #243860)', border: '1px solid rgba(212,175,55,0.4)' }}
              >
                <svg viewBox="0 0 32 32" className="w-5 h-5">
                  <polyline
                    points="4,24 11,11 16,16 21,7 28,24"
                    fill="none" stroke="#D4AF37" strokeWidth="2.5"
                    strokeLinecap="round" strokeLinejoin="round"
                  />
                  <circle cx="21" cy="7" r="2.5" fill="#D4AF37" />
                </svg>
              </div>
              <span className="font-bold text-sm" style={{ color: '#D4AF37' }}>פסגות Trade</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-green-400">מאובטח</span>
            </div>
          </div>

          {step < 3 && <ProgressBar current={step} />}
        </div>

        {/* Step content */}
        <div className="flex-1 relative overflow-x-hidden px-5 pb-8">
          <AnimatePresence custom={dir} mode="wait">
            <motion.div
              key={step}
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.38, ease: [0.4, 0, 0.2, 1] }}
              className="w-full"
            >
              {step === 0 && <StepWelcome onComplete={advance} />}
              {step === 1 && <StepIdScan onComplete={advance} />}
              {step === 2 && <StepLiveness onComplete={advance} />}
              {step === 3 && <StepSuccess onRestart={restart} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex-none px-5 pb-5 text-center">
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.12)' }}>
            © 2025 פסגות בית השקעות · SSL מוצפן · v1.0-POC
          </p>
        </div>
      </div>
    </div>
  );
}
