import { useEffect, useRef, forwardRef } from 'react';

const CameraView = forwardRef(function CameraView(
  { className = '', onStream, onError, mirrored = true },
  ref
) {
  const internalRef = useRef(null);
  const videoRef = ref || internalRef;

  useEffect(() => {
    let stream = null;

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        if (onStream) onStream(stream);
      } catch (err) {
        if (onError) onError(err);
      }
    }

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className={className}
      style={mirrored ? { transform: 'scaleX(-1)' } : {}}
    />
  );
});

export default CameraView;
