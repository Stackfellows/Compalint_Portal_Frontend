import React, { useEffect, useRef } from 'react';

const VantaBackground = () => {
  const vantaRef = useRef(null);
  const effectRef = useRef(null);

  useEffect(() => {
    const initVanta = () => {
      if (vantaRef.current && window.VANTA && window.VANTA.GLOBE) {
        try {
          effectRef.current = window.VANTA.GLOBE({
            el: vantaRef.current,
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.00,
            minWidth: 200.00,
            scale: 1.00,
            scaleMobile: 1.00,
            color: 0x10b981,         // Emerald green for the lines
            color2: 0x059669,        // Medium green
            size: 1.00,
            backgroundColor: 0x064e3b // Deep green base
          });
        } catch (err) {
          console.error('Vanta initialization failed:', err);
        }
      }
    };

    // Check every 100ms if VANTA is loaded
    let checks = 0;
    const interval = setInterval(() => {
      if (window.VANTA && window.VANTA.GLOBE) {
        initVanta();
        clearInterval(interval);
      }
      if (checks > 20) clearInterval(interval);
      checks++;
    }, 100);

    return () => {
      clearInterval(interval);
      if (effectRef.current) {
        effectRef.current.destroy();
        effectRef.current = null;
      }
    };
  }, []);

  return (
    <div 
      id="vanta-bg"
      ref={vantaRef} 
      className="fixed inset-0 -z-10 bg-[#064e3b]"
      style={{ height: '100vh', width: '100vw' }}
    />
  );
};

export default VantaBackground;
