import React from 'react';

/**
 * 1. CLOUD VECTOR ICON
 * Refined isometric server blade, floating cloud mesh, data bus lines and chip node
 */
export const CloudVectorIcon: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => {
  return (
    <svg 
      viewBox="0 0 64 64" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="cloudGrad" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0055A5" />
          <stop offset="50%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id="glowGradBlue" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0055A5" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.05" />
        </linearGradient>
        <filter id="subtleGlowBlue" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Ambient Backplate */}
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#glowGradBlue)" stroke="#0284C7" strokeOpacity="0.2" strokeWidth="1" />

      {/* Isometric Server Base Plate */}
      <path 
        d="M16 42L32 50L48 42L32 34L16 42Z" 
        fill="#0055A5" 
        fillOpacity="0.15" 
        stroke="#0284C7" 
        strokeWidth="1.5" 
        strokeLinejoin="round" 
      />
      <path 
        d="M16 42V46L32 54L48 46V42" 
        stroke="#0055A5" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />

      {/* Fiber Data Uplink Lines */}
      <path d="M26 37V29" stroke="#38BDF8" strokeWidth="1.25" strokeDasharray="2 2" strokeLinecap="round" />
      <path d="M38 37V29" stroke="#38BDF8" strokeWidth="1.25" strokeDasharray="2 2" strokeLinecap="round" />
      <path d="M32 34V24" stroke="url(#cloudGrad)" strokeWidth="1.5" strokeLinecap="round" />

      {/* Floating Modern Vector Cloud Shell */}
      <path 
        d="M24 28C21.79 28 20 26.21 20 24C20 22.04 21.41 20.41 23.27 20.08C23.95 16.63 26.97 14 30.6 14C33.8 14 36.52 16.05 37.54 18.96C38.31 18.66 39.14 18.5 40 18.5C42.48 18.5 44.5 20.52 44.5 23C44.5 23.36 44.46 23.71 44.38 24.05C45.33 24.57 46 25.57 46 26.75C46 28.41 44.66 29.75 43 29.75H24" 
        stroke="url(#cloudGrad)" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        fill="#0055A5"
        fillOpacity="0.08"
      />

      {/* Glowing Activity Node Lights */}
      <circle cx="28" cy="46" r="1.5" fill="#38BDF8" />
      <circle cx="36" cy="46" r="1.5" fill="#10B981" />
      <circle cx="32" cy="22" r="2" fill="#38BDF8" filter="url(#subtleGlowBlue)" />
    </svg>
  );
};

/**
 * 2. AI & VOICE VECTOR ICON
 * Neural intelligence nodes, conversational audio spectrum and assistant spark
 */
export const AIVectorIcon: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => {
  return (
    <svg 
      viewBox="0 0 64 64" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="aiGrad" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="50%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#C084FC" />
        </linearGradient>
        <linearGradient id="glowGradPurple" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#C084FC" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Backplate */}
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#glowGradPurple)" stroke="#9333EA" strokeOpacity="0.2" strokeWidth="1" />

      {/* Conversational Bot Head Frame */}
      <rect 
        x="18" 
        y="18" 
        width="28" 
        height="24" 
        rx="8" 
        fill="#7C3AED" 
        fillOpacity="0.12" 
        stroke="url(#aiGrad)" 
        strokeWidth="2" 
        strokeLinecap="round" 
      />

      {/* Antenna & Spark Node */}
      <path d="M32 18V12" stroke="#9333EA" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="32" cy="11" r="2.25" fill="#C084FC" />

      {/* Audio Waveform Spectrogram Bars inside Face */}
      <line x1="24" y1="30" x2="24" y2="34" stroke="#C084FC" strokeWidth="2" strokeLinecap="round" />
      <line x1="28" y1="27" x2="28" y2="37" stroke="#A855F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="32" y1="25" x2="32" y2="39" stroke="#E9D5FF" strokeWidth="2.25" strokeLinecap="round" />
      <line x1="36" y1="27" x2="36" y2="37" stroke="#A855F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="40" y1="30" x2="40" y2="34" stroke="#C084FC" strokeWidth="2" strokeLinecap="round" />

      {/* Floating Audio Soundwave Wings */}
      <path 
        d="M13 26C11 28 11 32 13 34" 
        stroke="#9333EA" 
        strokeWidth="1.75" 
        strokeLinecap="round" 
      />
      <path 
        d="M51 26C53 28 53 32 51 34" 
        stroke="#9333EA" 
        strokeWidth="1.75" 
        strokeLinecap="round" 
      />

      {/* External Speech / Neural Sparks */}
      <path 
        d="M26 47L29 42H35L38 47" 
        stroke="#7C3AED" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      <path d="M47 16L48 18L50 19L48 20L47 22L46 20L44 19L46 18L47 16Z" fill="#C084FC" />
    </svg>
  );
};

/**
 * 3. SMART OFFICE & E-CONTRACT VECTOR ICON
 * Cryptographic seal, legal document, time-stamp ribbon and biometric signature
 */
export const OfficeVectorIcon: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => {
  return (
    <svg 
      viewBox="0 0 64 64" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="officeGrad" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
        <linearGradient id="glowGradEmerald" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#34D399" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Backplate */}
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#glowGradEmerald)" stroke="#10B981" strokeOpacity="0.2" strokeWidth="1" />

      {/* Document Sheet */}
      <path 
        d="M19 14H37L45 22V48C45 49.6569 43.6569 51 42 51H19C17.3431 51 16 49.6569 16 48V17C16 15.3431 17.3431 14 19 14Z" 
        fill="#059669" 
        fillOpacity="0.1" 
        stroke="url(#officeGrad)" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />

      {/* Folded Corner */}
      <path 
        d="M37 14V22H45" 
        stroke="#10B981" 
        strokeWidth="1.75" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />

      {/* Text Lines */}
      <path d="M22 24H32" stroke="#34D399" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M22 30H38" stroke="#10B981" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 36H30" stroke="#10B981" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />

      {/* CeCA / TSA Verified Stamp Badge */}
      <circle cx="38" cy="40" r="9" fill="#064E3B" stroke="#34D399" strokeWidth="1.75" />
      <path 
        d="M34.5 40L37 42.5L42 37.5" 
        stroke="#34D399" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />

      {/* TSA Ribbon tails */}
      <path d="M35 48L33 53L36 51.5L39 53L38 48" fill="#10B981" fillOpacity="0.8" />
    </svg>
  );
};

/**
 * 4. CYBERSECURITY & SOC VECTOR ICON
 * Hexagonal cyber shield, 360 radar sweep, lock core and threat defense matrix
 */
export const SecurityVectorIcon: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => {
  return (
    <svg 
      viewBox="0 0 64 64" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="secGrad" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ED1B24" />
          <stop offset="50%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>
        <linearGradient id="glowGradRed" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ED1B24" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#FB7185" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Backplate */}
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#glowGradRed)" stroke="#ED1B24" strokeOpacity="0.2" strokeWidth="1" />

      {/* Cyber Defense Shield Perimeter */}
      <path 
        d="M32 13L46 19V32C46 42.5 39.5 48.5 32 52C24.5 48.5 18 42.5 18 32V19L32 13Z" 
        fill="#ED1B24" 
        fillOpacity="0.12" 
        stroke="url(#secGrad)" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />

      {/* Inner Radar Concentric Arc */}
      <path 
        d="M26 31C26 27.6863 28.6863 25 32 25C35.3137 25 38 27.6863 38 31" 
        stroke="#FB7185" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
      />
      <path 
        d="M22 31C22 25.4772 26.4772 21 32 21C37.5228 21 42 25.4772 42 31" 
        stroke="#ED1B24" 
        strokeOpacity="0.5" 
        strokeWidth="1.25" 
        strokeLinecap="round" 
      />

      {/* Central High-Security Lock Core */}
      <rect x="27.5" y="32" width="9" height="7.5" rx="2" fill="#ED1B24" />
      <path 
        d="M29.5 32V30C29.5 28.6193 30.6193 27.5 32 27.5C33.3807 27.5 34.5 28.6193 34.5 30V32" 
        stroke="#FFFFFF" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
      />
      <circle cx="32" cy="35.5" r="1" fill="#FFFFFF" />

      {/* Sweeping Beam / Anti-DDoS Deflection Particle */}
      <circle cx="41" cy="23" r="1.75" fill="#FB7185" />
      <circle cx="23" cy="23" r="1.75" fill="#FB7185" />
    </svg>
  );
};
