export default function WellIllustration({ showCoin }: { showCoin: boolean }) {
  return (
    <svg
      viewBox="0 0 400 320"
      className="w-full max-w-md mx-auto"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="waterGrad" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#2d7d96" />
          <stop offset="55%" stopColor="#134756" />
          <stop offset="100%" stopColor="#071f28" />
        </radialGradient>
        <linearGradient id="stoneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a565d" />
          <stop offset="100%" stopColor="#22282c" />
        </linearGradient>
        <linearGradient id="coinGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0d878" />
          <stop offset="100%" stopColor="#b8902c" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor="rgba(240,216,120,0.18)" />
          <stop offset="100%" stopColor="rgba(240,216,120,0)" />
        </radialGradient>
      </defs>

      {/* ambient glow above the well */}
      <ellipse cx="200" cy="120" rx="180" ry="120" fill="url(#glow)" />

      {/* back stones (rim, far side) */}
      <ellipse cx="200" cy="150" rx="150" ry="48" fill="url(#stoneGrad)" stroke="#15191b" strokeWidth="3" />

      {/* water */}
      <ellipse cx="200" cy="148" rx="128" ry="36" fill="url(#waterGrad)" />

      {/* ripple rings, ambient */}
      <ellipse cx="200" cy="148" rx="60" ry="17" fill="none" stroke="rgba(240,216,120,0.25)" strokeWidth="1.5">
        <animate attributeName="rx" values="40;95;40" dur="6s" repeatCount="indefinite" />
        <animate attributeName="ry" values="11;27;11" dur="6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.4;0;0.4" dur="6s" repeatCount="indefinite" />
      </ellipse>

      {/* the dropped coin + impact ripple, only shown during animation */}
      {showCoin && (
        <>
          <g className="animate-coin-drop" style={{ transformOrigin: '200px 60px' }}>
            <ellipse cx="200" cy="60" rx="11" ry="11" fill="url(#coinGrad)" stroke="#7a5d18" strokeWidth="1.5" />
            <text x="200" y="64" fontSize="11" textAnchor="middle" fill="#7a5d18" fontWeight="bold">
              $
            </text>
          </g>
          <ellipse
            cx="200"
            cy="148"
            rx="20"
            ry="6"
            fill="none"
            stroke="#f0d878"
            strokeWidth="2"
            className="animate-ripple"
            style={{ transformOrigin: '200px 148px', animationDelay: '0.9s' }}
          />
        </>
      )}

      {/* front rim of the well (over the water, near side) */}
      <path
        d="M 50 150 Q 50 198 200 198 Q 350 198 350 150 L 350 150 Q 350 180 200 180 Q 50 180 50 150 Z"
        fill="url(#stoneGrad)"
        stroke="#15191b"
        strokeWidth="3"
      />

      {/* stone block texture on the front rim */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={64 + i * 47}
          y={156}
          width="40"
          height="20"
          rx="2"
          fill="none"
          stroke="rgba(0,0,0,0.25)"
          strokeWidth="1"
        />
      ))}

      {/* roof posts (simple A-frame, like a classic well) */}
      <line x1="78" y1="160" x2="60" y2="40" stroke="#3d4a52" strokeWidth="10" strokeLinecap="round" />
      <line x1="322" y1="160" x2="340" y2="40" stroke="#3d4a52" strokeWidth="10" strokeLinecap="round" />
      <line x1="60" y1="40" x2="340" y2="40" stroke="#4a565d" strokeWidth="9" strokeLinecap="round" />

      {/* little hanging rope + bucket, decorative */}
      <line x1="200" y1="44" x2="200" y2="78" stroke="#7a6a4f" strokeWidth="2.5" />
      <rect x="190" y="76" width="20" height="16" rx="2" fill="#5c4a30" stroke="#3d3120" strokeWidth="1.5" />
    </svg>
  );
}
