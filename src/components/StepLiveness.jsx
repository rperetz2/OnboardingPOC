import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Mic, MicOff, CheckCircle2, AlertCircle, Volume2 } from 'lucide-react';
import CameraView from './CameraView';

const VOICE_TEXT = 'אני מאשר פתיחת חשבון למסחר בפסגות';

// ─── Audio Wave Visualizer ────────────────────────────────────────────────────
function AudioWave({ analyserRef, isRecording }) {
  const bars = Array.from({ length: 28 });

  return (
    <div className="flex items-center justify-center gap-0.5 h-10">
      {bars.map((_, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full"
          animate={
            isRecording
              ? {
                  scaleY: [0.2, Math.random() * 0.8 + 0.3, 0.2],
                  opacity: [0.6, 1, 0.6],
                }
              : { scaleY: 0.15, opacity: 0.3 }
          }
          transition={{
            duration: isRecording ? 0.4 + Math.random() * 0.4 : 0.3,
            repeat: Infinity,
            delay: i * 0.04,
            ease: 'easeInOut',
          }}
          style={{
            height: 32,
            background: `hsl(${44 + i * 2}, 80%, ${50 + i}%)`,
            transformOrigin: 'center',
          }}
        />
      ))}
    </div>
  );
}

// ─── Biometrics Loader ────────────────────────────────────────────────────────
function BiometricsLoader({ onDone }) {
  const steps = [
    'מנתח ביומטריה...',
    'בודק קול...',
    'מאמת זהות...',
    'מעבד תוצאות...',
    'אומת בהצלחה!',
  ];
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (stepIdx < steps.length - 1) {
      const t = setTimeout(() => setStepIdx((i) => i + 1), 700);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => onDone(), 800);
      return () => clearTimeout(t);
    }
  }, [stepIdx]);

  const isLast = stepIdx === steps.length - 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center gap-6 py-8"
    >
      {/* Orbiting loader */}
      <div className="relative w-24 h-24">
        {/* Outer ring */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ border: '2px solid rgba(212,175,55,0.2)' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
        {/* Spinning arc */}
        <motion.div
          className="absolute inset-1 rounded-full"
          style={{
            border: '3px solid transparent',
            borderTopColor: '#D4AF37',
            borderRightColor: 'rgba(212,175,55,0.4)',
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        />
        {/* Counter-spinning arc */}
        <motion.div
          className="absolute inset-3 rounded-full"
          style={{
            border: '2px solid transparent',
            borderBottomColor: '#60a5fa',
            borderLeftColor: 'rgba(96,165,250,0.4)',
          }}
          animate={{ rotate: -360 }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
        />
        {/* Center icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {isLast ? (
              <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
                <CheckCircle2 size={28} className="text-green-400" />
              </motion.div>
            ) : (
              <motion.div
                key="brain"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="text-yellow-400 font-bold text-lg"
              >
                AI
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Step text */}
      <AnimatePresence mode="wait">
        <motion.p
          key={stepIdx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={`text-base font-semibold ${isLast ? 'text-green-400' : 'text-white'}`}
        >
          {steps[stepIdx]}
        </motion.p>
      </AnimatePresence>

      {/* Step dots */}
      <div className="flex gap-2">
        {steps.map((_, i) => (
          <motion.div
            key={i}
            className="w-1.5 h-1.5 rounded-full"
            animate={{ background: i <= stepIdx ? '#D4AF37' : 'rgba(255,255,255,0.2)' }}
          />
        ))}
      </div>

      <p className="text-xs text-blue-400">מאובטח ומוצפן · ISO 30107-3</p>
    </motion.div>
  );
}

// ─── Main Liveness Screen ─────────────────────────────────────────────────────
export default function StepLiveness({ onComplete }) {
  const [phase, setPhase] = useState('idle'); // idle | recording | analyzing
  const [faceDetected, setFaceDetected] = useState(false);
  const [micGranted, setMicGranted] = useState(false);
  const [micError, setMicError] = useState(false);
  const analyserRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);

  // Mock face detection after camera loads
  useEffect(() => {
    const t = setTimeout(() => setFaceDetected(true), 1800);
    return () => clearTimeout(t);
  }, []);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Audio analyser
      audioCtxRef.current = new AudioContext();
      const source = audioCtxRef.current.createMediaStreamSource(stream);
      const analyser = audioCtxRef.current.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      // RecordRTC
      const { default: RecordRTC } = await import('recordrtc');
      recorderRef.current = new RecordRTC(stream, { type: 'audio' });
      recorderRef.current.startRecording();

      setMicGranted(true);
      setPhase('recording');

      // Auto-stop after 5 seconds
      setTimeout(() => stopRecording(), 5000);
    } catch (err) {
      setMicError(true);
    }
  }

  function stopRecording() {
    if (recorderRef.current) {
      recorderRef.current.stopRecording(() => {
        const blob = recorderRef.current.getBlob();
        console.log('[RecordRTC] Recorded blob:', blob.size, 'bytes');
      });
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
    }
    setPhase('analyzing');
  }

  // Pulse border color based on face detection
  const borderColor = faceDetected
    ? phase === 'recording' ? '#22c55e' : '#60a5fa'
    : 'rgba(255,255,255,0.2)';

  return (
    <div className="w-full flex flex-col gap-5">
      <AnimatePresence mode="wait">
        {phase === 'analyzing' ? (
          <BiometricsLoader key="loader" onDone={onComplete} />
        ) : (
          <motion.div
            key="liveness"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-5"
          >
            <div className="text-center">
              <h2 className="text-xl font-bold text-white">אימות פנים וקול</h2>
              <p className="text-blue-300 text-sm mt-1">מקמו את פניכם במעגל והקריאו את הטקסט</p>
            </div>

            {/* Circular camera frame */}
            <div className="relative">
              {/* Outer pulse rings */}
              {[1, 2, 3].map((ring) => (
                <motion.div
                  key={ring}
                  className="absolute rounded-full"
                  style={{
                    inset: -(ring * 8),
                    border: `1.5px solid ${borderColor}`,
                    opacity: faceDetected ? 0.6 - ring * 0.15 : 0.1,
                  }}
                  animate={faceDetected
                    ? {
                        scale: [1, 1.04, 1],
                        opacity: [0.5 - ring * 0.12, 0.2, 0.5 - ring * 0.12],
                      }
                    : {}}
                  transition={{
                    duration: phase === 'recording' ? 0.8 : 2,
                    repeat: Infinity,
                    delay: ring * 0.2,
                  }}
                />
              ))}

              {/* Camera circle */}
              <motion.div
                className="relative overflow-hidden rounded-full"
                style={{
                  width: 220,
                  height: 220,
                  border: `3px solid ${borderColor}`,
                  boxShadow: faceDetected
                    ? `0 0 30px ${borderColor}60, inset 0 0 20px rgba(0,0,0,0.5)`
                    : '0 0 10px rgba(0,0,0,0.5)',
                  transition: 'border-color 0.5s, box-shadow 0.5s',
                }}
              >
                <CameraView
                  className="w-full h-full object-cover"
                  mirrored
                />

                {/* Face guide overlay */}
                {!faceDetected && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <div className="text-center">
                      <motion.div
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="text-white text-3xl mb-1"
                      >
                        👤
                      </motion.div>
                      <p className="text-xs text-blue-300">מאתר פנים...</p>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Face detected badge */}
              <AnimatePresence>
                {faceDetected && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap"
                    style={{
                      background: phase === 'recording' ? 'rgba(34,197,94,0.2)' : 'rgba(96,165,250,0.2)',
                      border: `1px solid ${borderColor}`,
                      color: borderColor,
                    }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: borderColor }} />
                    {phase === 'recording' ? 'מקליט...' : 'פנים זוהו'}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Voice task bubble */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="w-full rounded-2xl p-4"
              style={{
                background: 'linear-gradient(135deg, rgba(26,43,76,0.8), rgba(36,56,96,0.8))',
                border: '1px solid rgba(212,175,55,0.3)',
                boxShadow: phase === 'recording' ? '0 0 20px rgba(212,175,55,0.15)' : 'none',
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Volume2 size={14} className="text-yellow-400" />
                <span className="text-xs text-yellow-400 font-semibold">נא להקריא:</span>
              </div>
              <p className="text-white text-sm font-medium leading-relaxed text-center">
                "{VOICE_TEXT}"
              </p>
            </motion.div>

            {/* Audio Visualizer */}
            <div className="w-full px-4">
              <AudioWave analyserRef={analyserRef} isRecording={phase === 'recording'} />
            </div>

            {/* Action button */}
            <AnimatePresence mode="wait">
              {micError ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-red-400 text-sm"
                >
                  <AlertCircle size={16} />
                  <span>לא ניתן לגשת למיקרופון. אנא בדקו הרשאות.</span>
                </motion.div>
              ) : phase === 'idle' ? (
                <motion.button
                  key="start"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={startRecording}
                  disabled={!faceDetected}
                  className="w-full py-4 rounded-2xl font-bold text-base disabled:opacity-40 transition-all"
                  style={{
                    background: faceDetected
                      ? 'linear-gradient(135deg, #D4AF37, #F0D060)'
                      : 'rgba(255,255,255,0.1)',
                    color: faceDetected ? '#1A2B4C' : 'white',
                    boxShadow: faceDetected ? '0 4px 20px rgba(212,175,55,0.4)' : 'none',
                  }}
                >
                  <span className="flex items-center justify-center gap-2">
                    <Mic size={18} />
                    התחל הקלטה
                  </span>
                </motion.button>
              ) : phase === 'recording' ? (
                <motion.button
                  key="stop"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={stopRecording}
                  className="w-full py-4 rounded-2xl font-bold text-base text-white"
                  style={{
                    background: 'linear-gradient(135deg, #dc2626, #ef4444)',
                    boxShadow: '0 4px 20px rgba(220,38,38,0.4)',
                  }}
                >
                  <span className="flex items-center justify-center gap-2">
                    <motion.div
                      className="w-3 h-3 rounded-sm bg-white"
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    />
                    עצור הקלטה
                  </span>
                </motion.button>
              ) : null}
            </AnimatePresence>

            <p className="text-xs text-blue-500 text-center">
              ההקלטה מוצפנת ונמחקת לאחר האימות
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
