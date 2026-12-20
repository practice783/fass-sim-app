import React from 'react';

function renderEyes(mood, hasGlasses) {
  if (mood === 'smile') {
    return (
      <g stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" fill="none">
        <path d="M40 53 Q44 48 48 53" />
        <path d="M58 53 Q62 48 66 53" />
      </g>
    );
  }
  if (mood === 'shock') {
    return (
      <g>
        <circle cx="44" cy="52" r="4.2" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <circle cx="62" cy="52" r="4.2" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <circle cx="44" cy="52" r="1.7" fill="#1e293b" />
        <circle cx="62" cy="52" r="1.7" fill="#1e293b" />
      </g>
    );
  }
  if (mood === 'angry' || mood === 'serious') {
    return (
      <g>
        <ellipse cx="44" cy="53" rx="2.6" ry={hasGlasses ? 2.4 : 2.8} fill="#1e293b" />
        <ellipse cx="62" cy="53" rx="2.6" ry={hasGlasses ? 2.4 : 2.8} fill="#1e293b" />
      </g>
    );
  }
  if (mood === 'hurry') {
    return (
      <g>
        <ellipse cx="44" cy="52.5" rx="2.8" ry="3.2" fill="#1e293b" />
        <ellipse cx="62" cy="52.5" rx="2.8" ry="3.2" fill="#1e293b" />
        <circle cx="45" cy="51.3" r="0.9" fill="#ffffff" />
        <circle cx="63" cy="51.3" r="0.9" fill="#ffffff" />
      </g>
    );
  }
  return (
    <g>
      <circle cx="44" cy="52.5" r="2.7" fill="#1e293b" />
      <circle cx="62" cy="52.5" r="2.7" fill="#1e293b" />
      <circle cx="45" cy="51.5" r="0.9" fill="#ffffff" />
      <circle cx="63" cy="51.5" r="0.9" fill="#ffffff" />
    </g>
  );
}

function renderBrows(mood) {
  switch (mood) {
    case 'angry':
      return (
        <g stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round">
          <line x1="38" y1="43" x2="49" y2="47" />
          <line x1="68" y1="43" x2="57" y2="47" />
        </g>
      );
    case 'serious':
      return (
        <g stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round">
          <line x1="38" y1="45" x2="49" y2="46.5" />
          <line x1="68" y1="45" x2="57" y2="46.5" />
        </g>
      );
    case 'hurry':
    case 'shock':
      return (
        <g stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d="M39 46 Q44 41 49 44" />
          <path d="M57 44 Q62 41 67 46" />
        </g>
      );
    case 'thinking':
      return (
        <g stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round">
          <line x1="39" y1="45" x2="49" y2="45" />
          <line x1="57" y1="43" x2="67" y2="46" />
        </g>
      );
    case 'smile':
      return (
        <g stroke="#1e293b" strokeWidth="2.1" strokeLinecap="round" fill="none">
          <path d="M39 45 Q44 42 49 45" />
          <path d="M57 45 Q62 42 67 45" />
        </g>
      );
    default:
      return (
        <g stroke="#1e293b" strokeWidth="2.1" strokeLinecap="round">
          <line x1="39" y1="45.5" x2="48.5" y2="45.5" />
          <line x1="57.5" y1="45.5" x2="67" y2="45.5" />
        </g>
      );
  }
}

function renderMouth(mood) {
  switch (mood) {
    case 'smile':
      return <path d="M46 65 Q53 72 60 65" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" fill="none" />;
    case 'shock':
      return <ellipse cx="53" cy="67" rx="4.5" ry="5.5" fill="#b91c1c" stroke="#1e293b" strokeWidth="2" />;
    case 'hurry':
      return <path d="M47 67 Q53 63 59 67" stroke="#1e293b" strokeWidth="2.3" strokeLinecap="round" fill="none" />;
    case 'angry':
      return <path d="M46 68 Q53 62 60 68" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" fill="none" />;
    case 'serious':
      return <line x1="47" y1="67" x2="59" y2="67" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />;
    case 'thinking':
      return <path d="M48 67 Q53 65 58 68" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" fill="none" />;
    default:
      return <path d="M47.5 66 Q53 69.5 58.5 66" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" fill="none" />;
  }
}

function renderMoodAccent(mood) {
  if (mood === 'hurry') {
    return (
      <g>
        <path
          d="M81 29 C81 29 86 37 86 41 C86 44 83.8 46.5 81 46.5 C78.2 46.5 76 44 76 41 C76 37 81 29 81 29 Z"
          fill="#38bdf8"
          stroke="#0284c7"
          strokeWidth="1.4"
        />
      </g>
    );
  }
  if (mood === 'smile') {
    return (
      <g fill="#f59e0b" stroke="#d97706" strokeWidth="0.6">
        <path d="M84 22 L86 27 L91 29 L86 31 L84 36 L82 31 L77 29 L82 27 Z" />
        <path d="M22 31 L23.4 34.2 L26.6 35.6 L23.4 37 L22 40.2 L20.6 37 L17.4 35.6 L20.6 34.2 Z" opacity="0.85" />
      </g>
    );
  }
  if (mood === 'shock') {
    return (
      <g>
        <line x1="82" y1="22" x2="82" y2="34" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
        <circle cx="82" cy="40.5" r="2.4" fill="#dc2626" />
        <line x1="25" y1="24" x2="29" y2="33" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  if (mood === 'angry') {
    return (
      <g stroke="#dc2626" strokeWidth="2.8" strokeLinecap="round" fill="none">
        <path d="M77 26 Q81 30 77 34" />
        <path d="M87 26 Q83 30 87 34" />
        <path d="M78 24 Q82 28 86 24" />
        <path d="M78 36 Q82 32 86 36" />
      </g>
    );
  }
  if (mood === 'thinking') {
    return (
      <text
        x="81"
        y="34"
        fontSize="20"
        fontWeight="800"
        fill="#334e68"
        textAnchor="middle"
      >
        ?
      </text>
    );
  }
  if (mood === 'serious') {
    return (
      <g stroke="#334155" strokeWidth="2.2" strokeLinecap="round" opacity="0.7">
        <line x1="16" y1="20" x2="24" y2="26" />
        <line x1="14" y1="29" x2="22" y2="32" />
        <line x1="90" y1="20" x2="82" y2="26" />
      </g>
    );
  }
  return null;
}

export default function CharacterAvatar({
  characterId,
  character,
  mood = 'normal',
  size = 'lg',
  className = '',
}) {
  const theme = character?.theme || {
    bg: '#eef3f8',
    border: '#1e3a5f',
    accent: '#102a43',
  };

  const sizeClass =
    size === 'sm'
      ? 'w-12 h-12 rounded-xl border-2'
      : size === 'md'
        ? 'w-20 h-20 rounded-2xl border-2'
        : 'w-28 h-28 sm:w-32 sm:h-32 rounded-2xl border-[3px]';

  const hasGlasses = characterId === 'sato' || characterId === 'takahashi';

  return (
    <div
      className={`relative shrink-0 overflow-hidden shadow-sm transition-all duration-300 ${sizeClass} ${className}`}
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
      }}
    >
      <svg viewBox="0 0 106 106" className="w-full h-full" role="img" aria-label={character?.name || characterId}>
        {/* Subtle studio halo */}
        <circle cx="53" cy="48" r="36" fill="#ffffff" opacity="0.55" />

        {/* Body & attire */}
        {characterId === 'sato' && (
          <g>
            <path d="M18 106 C20 82 35 76 53 76 C71 76 86 82 88 106 Z" fill="#102a43" />
            <path d="M41 76 L53 96 L65 76 Z" fill="#ffffff" />
            <path d="M50 78 L56 78 L55 96 L53 102 L51 96 Z" fill="#334e68" />
          </g>
        )}

        {characterId === 'tanaka' && (
          <g>
            <path d="M18 106 C20 82 35 76 53 76 C71 76 86 82 88 106 Z" fill="#1e3a5f" />
            <path d="M42 76 L53 94 L64 76 Z" fill="#ffffff" />
            <path d="M50 78 L56 78 L56 97 L53 103 L50 97 Z" fill="#ea580c" />
          </g>
        )}

        {characterId === 'suzuki' && (
          <g>
            <path d="M17 106 C19 82 34 76 53 76 C72 76 87 82 89 106 Z" fill="#0f766e" />
            <path d="M40 76 L53 92 L66 76 Z" fill="#ccfbf1" />
            <line x1="53" y1="88" x2="53" y2="106" stroke="#115e59" strokeWidth="2" />
            <rect x="64" y="88" width="12" height="5" rx="1.5" fill="#fbbf24" />
          </g>
        )}

        {characterId === 'takahashi' && (
          <g>
            <path d="M18 106 C20 82 35 76 53 76 C71 76 86 82 88 106 Z" fill="#334155" />
            <path d="M41 76 L53 94 L65 76 Z" fill="#f8fafc" />
            <path d="M50 78 L56 78 L55 96 L53 101 L51 96 Z" fill="#64748b" />
            <circle cx="71" cy="87" r="3.4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
          </g>
        )}

        {/* Neck */}
        <rect x="46" y="68" width="14" height="12" rx="4" fill="#f5cfa6" />

        {/* Ears */}
        <circle cx="29" cy="54" r="5" fill="#f5cfa6" />
        <circle cx="77" cy="54" r="5" fill="#f5cfa6" />

        {/* Head */}
        <ellipse cx="53" cy="51" rx="23" ry="25" fill="#fbd8b0" />

        {/* Cheeks when smiling */}
        {mood === 'smile' && (
          <g opacity="0.32" fill="#f43f5e">
            <ellipse cx="38" cy="60" rx="4.5" ry="2.5" />
            <ellipse cx="68" cy="60" rx="4.5" ry="2.5" />
          </g>
        )}

        {/* Hair & headwear */}
        {characterId === 'sato' && (
          <g>
            <path d="M29 47 C27 25 41 19 54 19 C69 19 79 27 77 47 C74 36 68 31 58 31 C45 31 35 35 29 47 Z" fill="#334155" />
            <path d="M31 39 C35 34 40 31 45 31" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        )}

        {characterId === 'tanaka' && (
          <g>
            <path d="M28 48 C26 24 41 16 55 18 C72 19 80 29 78 48 L72 34 L63 39 L56 30 L45 38 L37 32 Z" fill="#7c2d12" />
          </g>
        )}

        {characterId === 'suzuki' && (
          <g>
            {/* Side hair + safety helmet */}
            <path d="M29 49 L31 39 L75 39 L77 49 C74 44 72 42 70 42 L36 42 C34 42 32 44 29 49 Z" fill="#374151" />
            <path d="M27 38 C27 20 39 14 53 14 C67 14 79 20 79 38 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
            <rect x="23" y="36" width="60" height="5.5" rx="2.75" fill="#f59e0b" stroke="#d97706" strokeWidth="1.2" />
            <rect x="49" y="19" width="8" height="12" rx="2" fill="#ffffff" opacity="0.9" />
            <line x1="51" y1="25" x2="55" y2="25" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
            <line x1="53" y1="23" x2="53" y2="27" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {characterId === 'takahashi' && (
          <g>
            <path d="M28 50 C27 26 39 18 53 18 C67 18 79 26 78 50 C75 38 69 30 61 29 C53 28 38 33 28 50 Z" fill="#1e293b" />
            <path d="M36 28 Q53 24 68 30" stroke="#64748b" strokeWidth="1.6" fill="none" />
          </g>
        )}

        {/* Facial features */}
        {renderBrows(mood)}
        {renderEyes(mood, hasGlasses)}
        {renderMouth(mood)}

        {/* Glasses */}
        {characterId === 'sato' && (
          <g stroke="#1e293b" strokeWidth="2" fill="rgba(255,255,255,0.22)">
            <rect x="35" y="47.5" width="16" height="10" rx="2.5" />
            <rect x="55" y="47.5" width="16" height="10" rx="2.5" />
            <line x1="51" y1="52" x2="55" y2="52" />
          </g>
        )}

        {characterId === 'takahashi' && (
          <g stroke="#475569" strokeWidth="1.8" fill="rgba(226,232,240,0.28)">
            <circle cx="44" cy="52.5" r="7.2" />
            <circle cx="62" cy="52.5" r="7.2" />
            <line x1="51.2" y1="52.5" x2="54.8" y2="52.5" />
          </g>
        )}

        {/* Mood signifier */}
        {renderMoodAccent(mood)}
      </svg>
    </div>
  );
}
