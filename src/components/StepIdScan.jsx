import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanLine, CheckCircle2, ChevronLeft, Edit3 } from 'lucide-react';
import CameraView from './CameraView';

const MOCK_ID_DATA = {
  firstName: 'ישראל',
  lastName: 'ישראלי',
  idNumber: '012345678',
  expiry: '31/12/2030',
  birthDate: '15/03/1985',
  gender: 'זכר',
};

// ─── Scan Screen ──────────────────────────────────────────────────────────────
function ScanScreen({ onScanned }) {
  const [phase, setPhase] = useState('scanning'); // scanning | pulse | done
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Progress bar
    const progressInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { clearInterval(progressInterval); return 100; }
        return p + 2;
      });
    }, 80);

    // After 4s: pulse effect then transition
    const timer = setTimeout(() => {
      setPhase('pulse');
      setTimeout(() => {
        setPhase('done');
        setTimeout(() => onScanned(), 600);
      }, 800);
    }, 4000);

    return () => { clearTimeout(timer); clearInterval(progressInterval); };
  }, []);

  return (
    <motion.div
      key="scan"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col items-center gap-5 w-full"
    >
      <div className="text-center">
        <h2 className="text-xl font-bold text-white">סריקת תעודת זהות</h2>
        <p className="text-blue-300 text-sm mt-1">מקמו את תעודת הזהות בתוך המסגרת</p>
      </div>

      {/* Camera + overlay frame */}
      <div className="relative w-full rounded-2xl overflow-hidden"
        style={{ aspectRatio: '4/3', maxHeight: 300, background: '#0a1020' }}>

        <CameraView
          className="absolute inset-0 w-full h-full object-cover"
          mirrored={false}
        />

        {/* Dark vignette mask */}
        <div className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, transparent 50%, rgba(0,0,0,0.75) 100%)' }} />

        {/* ID frame overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative"
            style={{ width: '82%', height: '55%' }}>

            {/* Glowing border corners */}
            {[
              'top-0 left-0 border-t-2 border-l-2 rounded-tl-lg',
              'top-0 right-0 border-t-2 border-r-2 rounded-tr-lg',
              'bottom-0 left-0 border-b-2 border-l-2 rounded-bl-lg',
              'bottom-0 right-0 border-b-2 border-r-2 rounded-br-lg',
            ].map((cls, i) => (
              <motion.div
                key={i}
                className={`absolute w-6 h-6 ${cls}`}
                style={{ borderColor: phase === 'pulse' ? '#22c55e' : '#D4AF37' }}
                animate={phase === 'pulse' ? { opacity: [1, 0.3, 1] } : { opacity: [0.7, 1, 0.7] }}
                transition={{ duration: phase === 'pulse' ? 0.3 : 1.5, repeat: Infinity }}
              />
            ))}

            {/* Full border glow */}
            <motion.div
              className="absolute inset-0 rounded-sm"
              style={{ border: '1px solid rgba(212,175,55,0.3)' }}
              animate={phase === 'pulse'
                ? { boxShadow: ['0 0 0px #22c55e', '0 0 30px #22c55e', '0 0 0px #22c55e'] }
                : { boxShadow: ['0 0 5px rgba(212,175,55,0.2)', '0 0 15px rgba(212,175,55,0.5)', '0 0 5px rgba(212,175,55,0.2)'] }
              }
              transition={{ duration: phase === 'pulse' ? 0.4 : 2, repeat: Infinity }}
            />

            {/* Laser scan line */}
            {phase === 'scanning' && (
              <motion.div
                className="absolute left-0 right-0 h-0.5"
                style={{
                  background: 'linear-gradient(90deg, transparent, #00f5ff, #ffffff, #00f5ff, transparent)',
                  boxShadow: '0 0 8px #00f5ff, 0 0 20px rgba(0,245,255,0.5)',
                }}
                animate={{ top: ['0%', '100%'] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
              />
            )}

            {/* Success check */}
            <AnimatePresence>
              {phase === 'pulse' && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <CheckCircle2 size={48} className="text-green-400" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Scan icon label */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/40 rounded-full px-3 py-1">
          <ScanLine size={14} className="text-yellow-400" />
          <span className="text-xs text-yellow-300 font-medium">OCR Active</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full px-2">
        <div className="flex justify-between text-xs text-blue-400 mb-1.5">
          <span>{phase === 'pulse' ? 'מעבד נתונים...' : phase === 'done' ? 'הושלם!' : 'סורק...'}</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{
              width: `${progress}%`,
              background: phase === 'pulse' ? '#22c55e' : 'linear-gradient(90deg, #1A2B4C, #D4AF37)',
            }}
            transition={{ duration: 0.1 }}
          />
        </div>
      </div>

      <p className="text-xs text-blue-400 text-center">
        המצלמה פועלת בצורה מאובטחת. הנתונים מוצפנים.
      </p>
    </motion.div>
  );
}

// ─── Data Review Screen ───────────────────────────────────────────────────────
function DataReview({ onConfirm }) {
  const [editMode, setEditMode] = useState(false);
  const [data, setData] = useState(MOCK_ID_DATA);

  const fields = [
    { key: 'firstName', label: 'שם פרטי' },
    { key: 'lastName', label: 'שם משפחה' },
    { key: 'idNumber', label: 'מספר זהות' },
    { key: 'birthDate', label: 'תאריך לידה' },
    { key: 'expiry', label: 'תוקף תעודה' },
    { key: 'gender', label: 'מין' },
  ];

  return (
    <motion.div
      key="review"
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-5 w-full"
    >
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-500/20 mb-3"
        >
          <CheckCircle2 size={28} className="text-green-400" />
        </motion.div>
        <h2 className="text-xl font-bold text-white">פרטים זוהו בהצלחה</h2>
        <p className="text-blue-300 text-sm mt-1">אנא אמתו את הפרטים הבאים</p>
      </div>

      {/* ID Card visual */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl p-4 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(26,43,76,0.9) 0%, rgba(36,56,96,0.9) 100%)',
          border: '1px solid rgba(212,175,55,0.4)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        }}
      >
        {/* Watermark */}
        <div className="absolute top-2 left-3 opacity-10 text-yellow-400 font-bold text-4xl select-none">🇮🇱</div>
        <div className="absolute bottom-2 right-3 opacity-5 text-yellow-400 font-bold text-6xl select-none">מדינת ישראל</div>

        <div className="flex justify-between items-center mb-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-yellow-400">תעודת זהות</span>
          <button
            onClick={() => setEditMode((v) => !v)}
            className="flex items-center gap-1 text-xs text-blue-400 hover:text-yellow-400 transition-colors"
          >
            <Edit3 size={12} />
            {editMode ? 'סיום עריכה' : 'ערוך'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {fields.map(({ key, label }, i) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.06 }}
              className="flex flex-col gap-0.5"
            >
              <span className="text-xs text-blue-400">{label}</span>
              {editMode ? (
                <input
                  value={data[key]}
                  onChange={(e) => setData({ ...data, [key]: e.target.value })}
                  className="text-sm font-semibold text-white bg-white/10 rounded px-2 py-0.5 outline-none border border-yellow-400/40"
                  dir={key === 'idNumber' || key === 'expiry' || key === 'birthDate' ? 'ltr' : 'rtl'}
                />
              ) : (
                <span
                  className="text-sm font-semibold text-white"
                  dir={key === 'idNumber' || key === 'expiry' || key === 'birthDate' ? 'ltr' : 'rtl'}
                >
                  {data[key]}
                </span>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Accuracy badge */}
      <div className="flex items-center justify-center gap-2 text-xs text-green-400">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span>דיוק זיהוי OCR: 98.7%</span>
      </div>

      <motion.button
        onClick={onConfirm}
        whileTap={{ scale: 0.97 }}
        className="w-full py-4 rounded-2xl font-bold text-base"
        style={{
          background: 'linear-gradient(135deg, #D4AF37, #F0D060)',
          color: '#1A2B4C',
          boxShadow: '0 4px 20px rgba(212,175,55,0.4)',
        }}
      >
        אישור פרטים והמשך
      </motion.button>
    </motion.div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export default function StepIdScan({ onComplete }) {
  const [phase, setPhase] = useState('scan'); // scan | review

  return (
    <div className="w-full flex flex-col gap-4">
      <AnimatePresence mode="wait">
        {phase === 'scan' ? (
          <ScanScreen key="scan" onScanned={() => setPhase('review')} />
        ) : (
          <DataReview key="review" onConfirm={onComplete} />
        )}
      </AnimatePresence>
    </div>
  );
}
