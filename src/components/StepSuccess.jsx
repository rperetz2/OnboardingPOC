import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Monitor, Shield, Smartphone } from 'lucide-react';

// ─── Confetti piece ───────────────────────────────────────────────────────────
function ConfettiPiece({ delay, x, color, shape }) {
  return (
    <motion.div
      className="absolute top-0 pointer-events-none"
      style={{ left: `${x}%`, width: shape === 'circle' ? 8 : 10, height: shape === 'circle' ? 8 : 6, background: color, borderRadius: shape === 'circle' ? '50%' : 2 }}
      initial={{ y: -20, opacity: 1, rotate: 0, x: 0 }}
      animate={{ y: '110vh', opacity: [1, 1, 0], rotate: Math.random() > 0.5 ? 720 : -720, x: (Math.random() - 0.5) * 120 }}
      transition={{ duration: 2.5 + Math.random() * 1.5, delay, ease: 'easeIn' }}
    />
  );
}

function Confetti() {
  const COLORS = ['#D4AF37', '#F0D060', '#60a5fa', '#34d399', '#f472b6', '#ffffff', '#fbbf24'];
  const SHAPES = ['circle', 'rect'];
  const pieces = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    delay: Math.random() * 0.8,
    x: Math.random() * 100,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {pieces.map((p) => (
        <ConfettiPiece key={p.id} {...p} />
      ))}
    </div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export default function StepSuccess({ onRestart }) {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowContent(true), 300);
    return () => clearTimeout(t);
  }, []);

  const summaryItems = [
    { icon: Shield, label: 'זהות אומתה', value: 'ישראל ישראלי', ok: true },
    { icon: Smartphone, label: 'טלפון אומת', value: '05X-XXX-XXXX', ok: true },
    { icon: Monitor, label: 'מוכן לפעילות', value: 'Desktop / Mobile', ok: true },
  ];

  return (
    <div className="relative w-full flex flex-col items-center gap-6 py-4 overflow-hidden">
      <Confetti />

      <div className="relative z-10 flex flex-col items-center gap-6 w-full">
        {/* Big checkmark */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 150, damping: 12, delay: 0.1 }}
          className="relative"
        >
          {/* Glow rings */}
          {[1, 2].map((r) => (
            <motion.div
              key={r}
              className="absolute rounded-full"
              style={{ inset: -(r * 12), border: '2px solid rgba(34,197,94,0.3)' }}
              animate={{ scale: [1, 1.06, 1], opacity: [0.6, 0.2, 0.6] }}
              transition={{ duration: 2, repeat: Infinity, delay: r * 0.3 }}
            />
          ))}

          <div className="w-24 h-24 rounded-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.1))', border: '3px solid #22c55e', boxShadow: '0 0 40px rgba(34,197,94,0.4)' }}>
            <CheckCircle2 size={52} className="text-green-400" />
          </div>
        </motion.div>

        <AnimatePresence>
          {showContent && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center gap-1 text-center"
            >
              <h2 className="text-2xl font-bold text-white">ההרשמה הושלמה!</h2>
              <p className="text-green-400 font-semibold text-base">הנתונים סונכרנו בהצלחה!</p>
              <p className="text-blue-300 text-sm mt-1">ניתן להמשיך בדסקטופ</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Summary card */}
        <AnimatePresence>
          {showContent && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="w-full rounded-2xl p-4 flex flex-col gap-3"
              style={{
                background: 'linear-gradient(135deg, rgba(26,43,76,0.9), rgba(36,56,96,0.9))',
                border: '1px solid rgba(34,197,94,0.3)',
              }}
            >
              <p className="text-xs text-green-400 font-semibold text-center mb-1">סיכום תהליך</p>
              {summaryItems.map(({ icon: Icon, label, value, ok }, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                      style={{ background: 'rgba(212,175,55,0.15)' }}>
                      <Icon size={14} className="text-yellow-400" />
                    </div>
                    <span className="text-sm text-white">{label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-blue-300" dir="ltr">{value}</span>
                    <CheckCircle2 size={14} className="text-green-400" />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Next step info */}
        <AnimatePresence>
          {showContent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="w-full rounded-2xl p-4 text-center"
              style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.2)' }}
            >
              <Monitor size={20} className="text-yellow-400 mx-auto mb-2" />
              <p className="text-yellow-300 text-sm font-semibold">המשיכו בדסקטופ</p>
              <p className="text-blue-300 text-xs mt-1">
                כניסו ל־<span className="text-yellow-400 font-mono">trade.psagot.co.il</span> עם אותו מספר טלפון
                להשלמת הגדרת החשבון
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Restart (demo) */}
        <AnimatePresence>
          {showContent && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              onClick={onRestart}
              className="text-xs text-blue-500 underline mt-2"
            >
              הפעל מחדש (Demo)
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
