import { useState } from 'react';
import { Layers } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectVisualProps {
  project: ProjectItem;
  className?: string;
}

/**
 * Renders generated photography for projects with a resilient CSS fallback,
 * plus a bespoke geometric horology showcase for the Rolex landing page concept.
 */
export function ProjectVisual({ project, className = '' }: ProjectVisualProps) {
  const [imageError, setImageError] = useState(false);

  if (project.visualType === 'rolex') {
    return (
      <div
        role="img"
        aria-label={project.imageAlt}
        className={`relative w-full h-full overflow-hidden bg-[#0a0b0e] flex items-center justify-center ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(212,175,55,0.16),rgba(59,130,246,0.06)_44%,transparent_72%)]"
        />
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full object-cover"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="dialGrad" cx="50%" cy="44%" r="58%">
              <stop offset="0%" stopColor="#1d2420" />
              <stop offset="55%" stopColor="#0e1311" />
              <stop offset="100%" stopColor="#060807" />
            </radialGradient>
            <linearGradient id="bezelGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f3dfa2" />
              <stop offset="35%" stopColor="#c9a452" />
              <stop offset="68%" stopColor="#7a5e27" />
              <stop offset="100%" stopColor="#e8ce89" />
            </linearGradient>
            <linearGradient id="steelCase" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#52525b" />
              <stop offset="50%" stopColor="#1f1f24" />
              <stop offset="100%" stopColor="#3f3f46" />
            </linearGradient>
            <linearGradient id="glare" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
              <stop offset="45%" stopColor="#ffffff" stopOpacity="0.02" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal editorial lines */}
          <line x1="28" y1="150" x2="78" y2="150" stroke="#ffffff" strokeOpacity="0.08" />
          <line x1="322" y1="150" x2="372" y2="150" stroke="#ffffff" strokeOpacity="0.08" />

          {/* Watch bracelet lugs */}
          <rect x="166" y="18" width="68" height="48" rx="8" fill="url(#steelCase)" opacity="0.65" />
          <rect x="166" y="234" width="68" height="48" rx="8" fill="url(#steelCase)" opacity="0.65" />
          <line x1="188" y1="18" x2="188" y2="66" stroke="#c9a452" strokeOpacity="0.28" strokeWidth="1.5" />
          <line x1="212" y1="18" x2="212" y2="66" stroke="#c9a452" strokeOpacity="0.28" strokeWidth="1.5" />
          <line x1="188" y1="234" x2="188" y2="282" stroke="#c9a452" strokeOpacity="0.28" strokeWidth="1.5" />
          <line x1="212" y1="234" x2="212" y2="282" stroke="#c9a452" strokeOpacity="0.28" strokeWidth="1.5" />

          {/* Outer steel case */}
          <circle cx="200" cy="150" r="102" fill="url(#steelCase)" stroke="#71717a" strokeOpacity="0.35" strokeWidth="1.5" />
          {/* Crown */}
          <rect x="301" y="138" width="12" height="24" rx="3" fill="url(#bezelGold)" />
          {/* Fluted bezel */}
          <circle cx="200" cy="150" r="94" fill="none" stroke="url(#bezelGold)" strokeWidth="9" strokeDasharray="3.2 2.4" />
          <circle cx="200" cy="150" r="88" fill="none" stroke="url(#bezelGold)" strokeWidth="1.6" />
          {/* Dial */}
          <circle cx="200" cy="150" r="86" fill="url(#dialGrad)" />

          {/* Hour markers */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 200 + Math.sin(angle) * 69;
            const y1 = 150 - Math.cos(angle) * 69;
            const x2 = 200 + Math.sin(angle) * 78;
            const y2 = 150 - Math.cos(angle) * 78;
            const isCardinal = i % 3 === 0;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isCardinal ? '#e8ce89' : '#d4d4d8'}
                strokeWidth={isCardinal ? 3.2 : 1.6}
                strokeLinecap="round"
                opacity={i === 3 ? 0.25 : 0.92}
              />
            );
          })}

          {/* Date window */}
          <rect x="255" y="142" width="19" height="16" rx="2" fill="#f4f4f5" opacity="0.92" />
          <text
            x="264.5"
            y="153.5"
            textAnchor="middle"
            fill="#09090b"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="600"
          >
            25
          </text>

          {/* Dial brand typography */}
          <text
            x="200"
            y="108"
            textAnchor="middle"
            fill="#e8ce89"
            fontSize="8.5"
            letterSpacing="2.8"
            fontFamily="Outfit, sans-serif"
            fontWeight="600"
          >
            GENÈVE
          </text>
          <text
            x="200"
            y="196"
            textAnchor="middle"
            fill="#a1a1aa"
            fontSize="6.5"
            letterSpacing="1.8"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            CHRONOGRAPH CONCEPT
          </text>

          {/* Hour hand */}
          <line
            x1="200"
            y1="150"
            x2="165"
            y2="119"
            stroke="#f4f4f5"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Minute hand */}
          <line
            x1="200"
            y1="150"
            x2="245"
            y2="106"
            stroke="#e8ce89"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Sweeping second hand */}
          <g className="animate-watch-sweep">
            <line
              x1="200"
              y1="166"
              x2="200"
              y2="78"
              stroke="#d4af37"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>
          <circle cx="200" cy="150" r="4.8" fill="#e8ce89" stroke="#0e1311" strokeWidth="1.5" />

          {/* Sapphire crystal sheen */}
          <path d="M135 100 A86 86 0 0 1 275 112 L145 205 A86 86 0 0 1 135 100 Z" fill="url(#glare)" />
        </svg>

        <span className="absolute bottom-3 left-4 text-xs font-mono text-zinc-400 tracking-wide">
          EDITION 01 · CONCEPT UI
        </span>
      </div>
    );
  }

  if (!project.image || imageError) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#14151c] via-[#101014] to-[#0c1222] ${className}`}
      >
        <div className="w-11 h-11 rounded-xl border border-white/[0.1] bg-blue-500/10 flex items-center justify-center text-blue-400 mb-3">
          <Layers className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="font-display text-base font-semibold text-white">
          {project.title}
        </p>
        <p className="text-xs text-zinc-400 mt-1">{project.subtitle}</p>
      </div>
    );
  }

  return (
    <img
      src={project.image}
      alt={project.imageAlt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setImageError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
