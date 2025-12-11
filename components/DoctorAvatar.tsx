import React, { useEffect, useState, useRef } from 'react';

interface DoctorAvatarProps {
  expression?: 'happy' | 'thinking' | 'talking';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const DoctorAvatar: React.FC<DoctorAvatarProps> = ({ expression = 'happy', size = 'md' }) => {
  const [look, setLook] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-24 h-24',
    lg: 'w-48 h-48',
    xl: 'w-64 h-64'
  };

  useEffect(() => {
    // Only track mouse for larger avatars to save performance/distraction
    if (size === 'sm') return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const { left, top, width, height } = containerRef.current.getBoundingClientRect();
      const centerX = left + width / 2;
      const centerY = top + height / 2;

      // Calculate distance from center normalized (-1 to 1)
      const x = (e.clientX - centerX) / (window.innerWidth / 2);
      const y = (e.clientY - centerY) / (window.innerHeight / 2);

      // Dampen the movement
      setLook({ 
        x: Math.min(Math.max(x * 10, -8), 8), 
        y: Math.min(Math.max(y * 8, -6), 6) 
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [size]);

  // Dynamic head transform based on look direction
  const headTransform = `translate(${look.x * 0.5}px, ${look.y * 0.5}px) rotate(${look.x * 0.5}deg)`;
  const eyesTransform = `translate(${look.x}px, ${look.y}px)`;

  return (
    <div ref={containerRef} className={`${sizeClasses[size]} relative mx-auto transition-all duration-500 ease-out perspective-1000`}>
      {/* Dynamic Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-teal-300/40 to-blue-400/40 dark:from-teal-500/30 dark:to-blue-500/30 rounded-full blur-2xl scale-90 animate-pulse-soft"></div>
      
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl relative z-10 overflow-visible" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="skinGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE0BD" />
            <stop offset="100%" stopColor="#EAC096" />
          </linearGradient>
          <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2D3748" />
            <stop offset="100%" stopColor="#1A202C" />
          </linearGradient>
          <linearGradient id="coatGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F7FAFC" />
          </linearGradient>
           <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodOpacity="0.15"/>
          </filter>
        </defs>

        {/* --- BODY (Static base) --- */}
        <g transform="translate(0, 10)">
            {/* Shoulders */}
            <path d="M40,160 Q100,150 160,160 L160,200 L40,200 Z" fill="url(#coatGrad)" filter="url(#softShadow)" />
            {/* Shirt Collar */}
            <path d="M85,155 L100,175 L115,155" fill="#EBF8FF" stroke="#BEE3F8" strokeWidth="1" />
            {/* Tie */}
            <path d="M100,155 L95,200 L105,200 Z" fill="#319795" />
            {/* Coat Lapels */}
            <path d="M100,160 L100,200" stroke="#E2E8F0" strokeWidth="1" />
            <path d="M100,160 L70,200 L40,200 L40,160 Z" fill="#FFFFFF" opacity="0.6" />
            <path d="M100,160 L130,200 L160,200 L160,160 Z" fill="#FFFFFF" opacity="0.6" />
            {/* Stethoscope */}
            <path d="M55,160 C55,190 75,210 100,200 C125,210 145,190 145,160" stroke="#4A5568" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>

        {/* --- HEAD GROUP (Moves with mouse) --- */}
        <g style={{ transition: 'transform 0.1s ease-out', transform: headTransform, transformOrigin: '100px 100px' }}>
            
            {/* Neck */}
            <path d="M85,130 L85,150 L115,150 L115,130" fill="#EAC096" />
            <path d="M85,150 Q100,160 115,150" fill="rgba(0,0,0,0.1)" /> {/* Shadow under chin */}

            {/* Back Hair */}
            <path d="M55,80 Q100,60 145,80 L145,120 Q100,120 55,120 Z" fill="url(#hairGrad)" />

            {/* Ears */}
            <circle cx="55" cy="110" r="8" fill="#EAC096" />
            <circle cx="145" cy="110" r="8" fill="#EAC096" />

            {/* Face Shape (Jawline) */}
            <path d="M60,80 L60,115 Q60,150 100,150 Q140,150 140,115 L140,80" fill="url(#skinGrad)" filter="url(#softShadow)" />

            {/* Hair (Top/Bangs - Modern Style) */}
            <path d="M50,80 C50,40 150,40 150,80 C150,90 140,100 130,85 C120,70 100,70 80,85 C60,100 50,90 50,80" fill="url(#hairGrad)" />
            <path d="M110,60 Q130,50 145,70" fill="none" stroke="#4A5568" strokeWidth="1" opacity="0.3" /> {/* Detail */}

            {/* Eyebrows */}
            <g transform={`translate(0, ${expression === 'thinking' ? -3 : 0})`}>
                <path d="M70,95 Q80,90 90,95" stroke="#2D3748" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M110,95 Q120,90 130,95" stroke="#2D3748" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </g>

            {/* EYES GROUP (Track mouse) */}
            <g style={{ transition: 'transform 0.1s ease-out', transform: eyesTransform }}>
                {/* Eye Whites */}
                <path d="M70,105 Q80,100 90,105 Q80,110 70,105" fill="white" />
                <path d="M110,105 Q120,100 130,105 Q120,110 110,105" fill="white" />
                
                {/* Irises */}
                <circle cx="80" cy="105" r="3.5" fill="#2B6CB0" />
                <circle cx="120" cy="105" r="3.5" fill="#2B6CB0" />
                
                {/* Pupils */}
                <circle cx="80" cy="105" r="1.5" fill="#1A202C" />
                <circle cx="120" cy="105" r="1.5" fill="#1A202C" />

                {/* Catchlights (Sparkle) */}
                <circle cx="81" cy="103.5" r="1" fill="white" opacity="0.9" />
                <circle cx="121" cy="103.5" r="1" fill="white" opacity="0.9" />
            </g>

            {/* Glasses */}
            <g opacity="0.9">
                <path d="M68,105 A12,10 0 1,1 92,105" fill="none" stroke="#2C5282" strokeWidth="1.5" />
                <path d="M68,105 A12,10 0 1,0 92,105" fill="rgba(255,255,255,0.1)" stroke="#2C5282" strokeWidth="1.5" />
                
                <path d="M108,105 A12,10 0 1,1 132,105" fill="none" stroke="#2C5282" strokeWidth="1.5" />
                <path d="M108,105 A12,10 0 1,0 132,105" fill="rgba(255,255,255,0.1)" stroke="#2C5282" strokeWidth="1.5" />
                
                <line x1="92" y1="105" x2="108" y2="105" stroke="#2C5282" strokeWidth="1.5" />
                <line x1="55" y1="102" x2="68" y2="105" stroke="#2C5282" strokeWidth="1.5" />
                <line x1="132" y1="105" x2="145" y2="102" stroke="#2C5282" strokeWidth="1.5" />
            </g>

            {/* Nose */}
            <path d="M100,115 L98,125 L102,125" stroke="#EAC096" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M100,115 Q96,125 100,128" fill="rgba(0,0,0,0.05)" />

            {/* Mouth */}
            <g transform="translate(0, 5)">
                 {expression === 'talking' ? (
                     <path d="M92,130 Q100,138 108,130 Q100,126 92,130 Z" fill="#E53E3E">
                         <animate attributeName="d" values="M92,130 Q100,138 108,130 Q100,126 92,130 Z; M92,130 Q100,145 108,130 Q100,126 92,130 Z; M92,130 Q100,138 108,130 Q100,126 92,130 Z" dur="0.3s" repeatCount="indefinite" />
                     </path>
                 ) : expression === 'thinking' ? (
                     <circle cx="100" cy="132" r="3" fill="#C05621" opacity="0.7" />
                 ) : (
                     <path d="M90,132 Q100,136 110,132" stroke="#C05621" strokeWidth="2" fill="none" strokeLinecap="round" />
                 )}
            </g>

            {/* Blush */}
            <ellipse cx="75" cy="120" rx="6" ry="3" fill="#E53E3E" opacity="0.1" />
            <ellipse cx="125" cy="120" rx="6" ry="3" fill="#E53E3E" opacity="0.1" />

        </g> {/* End Head Group */}

        {/* Expressions / Add-ons */}
        {expression === 'thinking' && (
             <g transform="translate(130, 40)" className="animate-bounce">
                <text x="0" y="0" fontSize="30">💭</text>
             </g>
        )}
      </svg>
    </div>
  );
};

export default DoctorAvatar;