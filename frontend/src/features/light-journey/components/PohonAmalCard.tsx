import { Plant, Sparkle } from '@phosphor-icons/react';

interface PohonAmalCardProps {
  completedCount: number;
  totalRequired: number;
  streak?: number;
  compact?: boolean;
}

interface TreeStage {
  level: number;
  name: string;
  subtitle: string;
}

function getTreeStage(pct: number): TreeStage {
  if (pct <= 0) {
    return {
      level: 0,
      name: 'Benih Niat',
      subtitle: 'Mulai centang amalan pertamamu untuk menumbuhkan tunas kebaikan.',
    };
  }
  if (pct < 25) {
    return {
      level: 1,
      name: 'Tunas Awal',
      subtitle: 'Tunas niat baikmu mulai tumbuh. Teruskan langkah kecilmu!',
    };
  }
  if (pct < 50) {
    return {
      level: 2,
      name: 'Batang Muda',
      subtitle: 'Akar dan batang mulai menguat bersama konsistensi amalanmu.',
    };
  }
  if (pct < 80) {
    return {
      level: 3,
      name: 'Pohon Rindang',
      subtitle: 'Dedaunan mulai rimbun menaungi hati dengan ketenangan.',
    };
  }
  if (pct < 100) {
    return {
      level: 4,
      name: 'Kuncup Berbunga',
      subtitle: 'Tinggal selangkah lagi menuju mekarnya seluruh amalan hari ini.',
    };
  }
  return {
    level: 5,
    name: 'Pohon Berbunga Penuh',
    subtitle: 'MasyaAllah! Seluruh amalan wajib hari ini selesai dengan indah.',
  };
}

export function PohonAmalCard({
  completedCount,
  totalRequired,
  streak = 0,
  compact = false,
}: PohonAmalCardProps) {
  const pct =
    totalRequired > 0
      ? Math.min(100, Math.round((completedCount / totalRequired) * 100))
      : 0;
  const stage = getTreeStage(pct);

  // Smooth continuous growth values
  const trunkProgress = Math.min(1, pct / 45); // 0..1 across 0-45%
  const branchProgress = Math.max(0, Math.min(1, (pct - 20) / 40)); // 20-60%
  const canopyScale = pct === 0 ? 0 : 0.35 + (pct / 100) * 0.65;
  const blossomScale = pct >= 70 ? Math.min(1, (pct - 65) / 35) : 0;

  return (
    <div
      className={`rounded-3xl border border-[#ebd9e0] bg-gradient-to-b from-[#fdf9f8] via-[#faf3f0] to-[#f4ebe7] shadow-card overflow-hidden ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[#ebd9e0] text-[#5c8262] shadow-sm">
            <Plant size={17} weight="fill" />
          </span>
          <div>
            <h3 className="font-display text-base sm:text-lg font-semibold text-[#2b1722] leading-tight">
              Pohon Amal Hari Ini
            </h3>
            <p className="text-[11px] font-medium text-[#6c5260]">
              Tahap: <strong className="text-[#982d50]">{stage.name}</strong>
              {streak > 0 ? ` · ${streak} hari istiqamah` : ''}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#be416a] border border-[#ebd9e0] shadow-sm tabular-nums">
          <Sparkle size={13} weight="fill" />
          <span>{pct}%</span>
        </span>
      </div>

      {/* Animated SVG Tree */}
      <div className={`relative mx-auto mt-3 ${compact ? 'max-w-[240px]' : 'max-w-[300px]'}`}>
        <svg
          viewBox="0 0 280 240"
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={`Ilustrasi Pohon Amal tahap ${stage.name} (${pct}%)`}
        >
          <defs>
            <radialGradient id="pohonAura" cx="50%" cy="45%" r="50%">
              <stop
                offset="0%"
                stopColor={pct === 100 ? '#f8d3df' : '#e6efe7'}
                stopOpacity={pct > 0 ? 0.75 : 0.25}
              />
              <stop offset="100%" stopColor="#faf6f4" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#825b47" />
              <stop offset="100%" stopColor="#5c3e2e" />
            </linearGradient>
            <linearGradient id="soilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#b08976" />
              <stop offset="100%" stopColor="#8c6756" />
            </linearGradient>
          </defs>

          {/* Soft ambient halo behind tree */}
          <circle
            cx="140"
            cy="115"
            r="96"
            fill="url(#pohonAura)"
            style={{
              transform: `scale(${0.7 + (pct / 100) * 0.35})`,
              transformOrigin: '140px 140px',
              transition: 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />

          {/* Ground / Soil Mound */}
          <ellipse cx="140" cy="214" rx="86" ry="12" fill="#e9dbd4" opacity="0.6" />
          <path
            d="M 78 212 Q 140 194 202 212 Z"
            fill="url(#soilGrad)"
          />

          {/* Stage 0: Seed inside/on soil */}
          <g
            style={{
              opacity: pct === 0 ? 1 : 0.25,
              transform: `translateY(${pct === 0 ? 0 : 4}px)`,
              transition: 'all 700ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <ellipse cx="140" cy="202" rx="6" ry="8" fill="#6b4a39" />
            <path
              d="M 140 195 Q 143 198 140 206"
              stroke="#d7b49e"
              strokeWidth="1.2"
              fill="none"
            />
          </g>

          {/* Stage 1: Delicate Sprout (1%+) */}
          <g
            style={{
              opacity: pct > 0 ? 1 : 0,
              transform: `scale(${pct > 0 ? 1 : 0.2})`,
              transformOrigin: '140px 204px',
              transition: 'all 750ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <path
              d="M 140 204 Q 139 188 140 176"
              stroke="#6c9a71"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            {/* Left & Right Young Leaves */}
            <path
              d="M 140 186 Q 123 179 121 169 Q 133 170 140 186 Z"
              fill="#84b089"
            />
            <path
              d="M 140 183 Q 157 175 159 165 Q 147 167 140 183 Z"
              fill="#6a9970"
            />
          </g>

          {/* Stage 2+: Main Trunk & Branches */}
          <g
            style={{
              opacity: pct >= 15 ? 1 : 0,
              transition: 'opacity 700ms ease',
            }}
          >
            {/* Main Trunk (drawn smoothly with dashoffset) */}
            <path
              d="M 140 206 C 140 180, 136 155, 140 112"
              stroke="url(#trunkGrad)"
              strokeWidth={6 + trunkProgress * 5}
              strokeLinecap="round"
              fill="none"
              strokeDasharray="100"
              strokeDashoffset={100 - trunkProgress * 100}
              style={{
                transition:
                  'stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 700ms ease',
              }}
            />

            {/* Left Branch */}
            <path
              d="M 138 158 Q 114 142 98 124"
              stroke="#6d4b3a"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              strokeDasharray="65"
              strokeDashoffset={65 - branchProgress * 65}
              style={{
                transition:
                  'stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />

            {/* Right Branch */}
            <path
              d="M 140 146 Q 165 130 182 114"
              stroke="#6d4b3a"
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
              strokeDasharray="65"
              strokeDashoffset={65 - branchProgress * 65}
              style={{
                transition:
                  'stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1) 80ms',
              }}
            />

            {/* Upper Twig */}
            <path
              d="M 139 124 Q 128 106 122 92"
              stroke="#775341"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              strokeDasharray="45"
              strokeDashoffset={45 - branchProgress * 45}
              style={{
                transition:
                  'stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1) 140ms',
              }}
            />
          </g>

          {/* Swaying Canopy & Blossoms */}
          <g className="pohon-sway" style={{ transformOrigin: '140px 140px' }}>
            {/* Foliage Canopy Clusters (Stage 2–3+) */}
            <g
              style={{
                opacity: pct >= 25 ? 1 : 0,
                transform: `scale(${canopyScale})`,
                transformOrigin: '140px 115px',
                transition: 'all 900ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Back darker sage clusters */}
              <circle cx="96" cy="116" r="28" fill="#5e8a64" />
              <circle cx="182" cy="112" r="27" fill="#5e8a64" />
              <circle cx="140" cy="82" r="34" fill="#57825d" />

              {/* Mid lush sage clusters */}
              <circle cx="114" cy="96" r="28" fill="#73a179" />
              <circle cx="164" cy="94" r="28" fill="#73a179" />
              <circle cx="140" cy="112" r="31" fill="#7aa880" />

              {/* Highlight top foliage */}
              <circle cx="132" cy="76" r="22" fill="#8fba95" opacity="0.9" />
              <circle cx="158" cy="88" r="18" fill="#9bc5a0" opacity="0.85" />
              <circle cx="104" cy="110" r="16" fill="#8fba95" opacity="0.85" />
            </g>

            {/* Blossoms (Stage 4–5: 70%–100%) */}
            <g
              style={{
                opacity: blossomScale,
                transform: `scale(${0.4 + blossomScale * 0.6})`,
                transformOrigin: '140px 102px',
                transition: 'all 850ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {[
                { cx: 112, cy: 86, r: 5.5, fill: '#f5b8cb' },
                { cx: 146, cy: 66, r: 6.5, fill: '#e57c9e' },
                { cx: 172, cy: 96, r: 5.5, fill: '#f5b8cb' },
                { cx: 96, cy: 118, r: 5, fill: '#e57c9e' },
                { cx: 132, cy: 108, r: 6, fill: '#fbd6e1' },
                { cx: 162, cy: 78, r: 5, fill: '#f5b8cb' },
                { cx: 122, cy: 68, r: 4.5, fill: '#f2c879' },
                { cx: 184, cy: 116, r: 5, fill: '#fbd6e1' },
                { cx: 152, cy: 116, r: 4.5, fill: '#f2c879' },
              ].map((b, idx) => (
                <g key={idx}>
                  <circle cx={b.cx} cy={b.cy} r={b.r} fill={b.fill} />
                  <circle cx={b.cx} cy={b.cy} r={b.r * 0.35} fill="#fff8f2" />
                </g>
              ))}
            </g>
          </g>

          {/* Radiant Floating Light Motes at 100% */}
          {pct === 100 && (
            <g>
              <circle
                cx="78"
                cy="84"
                r="2.5"
                fill="#e5b96f"
                className="pohon-mote"
              />
              <circle
                cx="204"
                cy="78"
                r="2"
                fill="#be416a"
                className="pohon-mote-delayed"
              />
              <circle
                cx="140"
                cy="42"
                r="2.5"
                fill="#e5b96f"
                className="pohon-mote"
              />
              <circle
                cx="92"
                cy="144"
                r="2"
                fill="#e88ca7"
                className="pohon-mote-delayed"
              />
            </g>
          )}
        </svg>
      </div>

      <p className="mt-2 text-center text-xs leading-relaxed text-[#6c5260]">
        {stage.subtitle}
      </p>
    </div>
  );
}
