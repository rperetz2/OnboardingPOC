import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, ChevronLeft, CheckCircle } from 'lucide-react';

// ─── Logo SVG ────────────────────────────────────────────────────────────────
function PsagotLogo() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #1A2B4C 0%, #243860 100%)', border: '2px solid #D4AF37' }}>
          <svg viewBox="0 0 60 60" className="w-14 h-14">
            <defs>
              <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#F0D060" />
              </linearGradient>
            </defs>
            {/* Mountain peak / chart arrow */}
            <polyline points="8,45 22,20 30,30 40,12 52,45"
              fill="none" stroke="url(#goldGrad)" strokeWidth="3.5"
              strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="40" cy="12" r="4" fill="url(#goldGrad)" />
          </svg>
        </div>
        {/* Gold ring glow */}
        <div className="absolute inset-0 rounded-2xl animate-pulse"
          style={{ boxShadow: '0 0 20px rgba(212,175,55,0.4)', border: '1px solid rgba(212,175,55,0.3)' }} />
      </div>
      <div className="text-center">
        <p className="text-2xl font-bold tracking-wide" style={{ color: '#D4AF37' }}>פסגות</p>
        <p className="text-xs tracking-widest text-blue-300 uppercase">Trade</p>
      </div>
    </div>
  );
}

// ─── Phone Step ───────────────────────────────────────────────────────────────
function PhoneStep({ onNext }) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (phone.length < 9) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onNext(phone);
    }, 800);
  }

  return (
    <motion.div
      key="phone"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.4 }}
      className="w-full flex flex-col gap-6"
    >
      <div className="text-center">
        <h1 className="text-2xl font-bold text-white mb-1">ברוכים הבאים</h1>
        <p className="text-blue-300 text-sm">הזינו את מספר הטלפון שלכם להתחלת הרשמה</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400">
            <Phone size={18} />
          </div>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="05X-XXX-XXXX"
            dir="ltr"
            className="w-full pl-12 pr-6 py-4 rounded-2xl text-lg text-white text-right outline-none transition-all duration-200"
            style={{
              background: 'rgba(255,255,255,0.07)',
              border: '1.5px solid rgba(212,175,55,0.3)',
              boxShadow: phone.length > 0 ? '0 0 15px rgba(212,175,55,0.15)' : 'none',
            }}
          />
        </div>

        <motion.button
          type="submit"
          disabled={phone.length < 9 || loading}
          whileTap={{ scale: 0.97 }}
          className="w-full py-4 rounded-2xl text-base font-bold text-white transition-all duration-300 disabled:opacity-40"
          style={{
            background: phone.length >= 9
              ? 'linear-gradient(135deg, #D4AF37, #F0D060)'
              : 'rgba(255,255,255,0.1)',
            color: phone.length >= 9 ? '#1A2B4C' : 'white',
            boxShadow: phone.length >= 9 ? '0 4px 20px rgba(212,175,55,0.4)' : 'none',
          }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              שולח קוד...
            </span>
          ) : 'שלח קוד אימות'}
        </motion.button>
      </form>
    </motion.div>
  );
}

// ─── OTP Step ─────────────────────────────────────────────────────────────────
function OtpStep({ phone, onSuccess }) {
  const [otp, setOtp] = useState(['', '', '', '']);
  const [verified, setVerified] = useState(false);
  const refs = [useRef(), useRef(), useRef(), useRef()];

  useEffect(() => {
    refs[0].current?.focus();
  }, []);

  function handleChange(idx, val) {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);

    if (val && idx < 3) {
      refs[idx + 1].current?.focus();
    }

    if (next.every((d) => d !== '') && next.join('').length === 4) {
      setVerified(true);
      setTimeout(() => onSuccess(), 1200);
    }
  }

  function handleKeyDown(idx, e) {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      refs[idx - 1].current?.focus();
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (text.length === 4) {
      setOtp(text.split(''));
      setVerified(true);
      setTimeout(() => onSuccess(), 1200);
    }
  }

  return (
    <motion.div
      key="otp"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.4 }}
      className="w-full flex flex-col gap-6"
    >
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">אימות מספר טלפון</h2>
        <p className="text-blue-300 text-sm">
          קוד אומת נשלח למספר <span dir="ltr" className="font-mono text-yellow-300">{phone}</span>
        </p>
      </div>

      <div className="flex justify-center gap-3 direction-ltr" dir="ltr">
        {otp.map((digit, i) => (
          <motion.input
            key={i}
            ref={refs[i]}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={handlePaste}
            animate={verified ? { scale: [1, 1.15, 1], backgroundColor: ['rgba(255,255,255,0.07)', 'rgba(34,197,94,0.3)', 'rgba(34,197,94,0.2)'] } : {}}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="w-14 h-16 rounded-2xl text-center text-2xl font-bold text-white outline-none caret-yellow-400"
            style={{
              background: digit ? 'rgba(212,175,55,0.15)' : 'rgba(255,255,255,0.07)',
              border: digit ? '2px solid #D4AF37' : '1.5px solid rgba(255,255,255,0.15)',
              boxShadow: digit ? '0 0 12px rgba(212,175,55,0.25)' : 'none',
            }}
          />
        ))}
      </div>

      <AnimatePresence>
        {verified && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center justify-center gap-2 text-green-400"
          >
            <CheckCircle size={22} />
            <span className="font-semibold text-sm">אומת בהצלחה!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-center text-xs text-blue-400">
        לא קיבלתם קוד?{' '}
        <button className="underline text-yellow-400 font-medium">שלחו שוב</button>
      </p>
    </motion.div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export default function StepWelcome({ onComplete }) {
  const [subStep, setSubStep] = useState('phone');
  const [phone, setPhone] = useState('');

  return (
    <div className="w-full flex flex-col items-center gap-8 px-2">
      <PsagotLogo />

      <div className="w-full relative overflow-hidden" style={{ minHeight: 220 }}>
        <AnimatePresence mode="wait">
          {subStep === 'phone' ? (
            <PhoneStep key="phone" onNext={(p) => { setPhone(p); setSubStep('otp'); }} />
          ) : (
            <OtpStep key="otp" phone={phone} onSuccess={onComplete} />
          )}
        </AnimatePresence>
      </div>

      {subStep === 'otp' && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setSubStep('phone')}
          className="flex items-center gap-1 text-blue-400 text-sm"
        >
          <span>חזרה</span>
          <ChevronLeft size={16} />
        </motion.button>
      )}

      <p className="text-xs text-blue-500 text-center px-4">
        בהמשך אתם מסכימים ל
        <span className="text-yellow-400 underline"> תנאי השימוש </span>
        ו
        <span className="text-yellow-400 underline"> מדיניות הפרטיות </span>
        של פסגות
      </p>
    </div>
  );
}
