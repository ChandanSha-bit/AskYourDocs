import React from 'react';

export type GokuMode = 'idle' | 'running' | 'ultra';

interface GokuBotProps {
  mode: GokuMode;
  /** increment to retrigger the Ultra Instinct burst */
  ultraKey?: number;
}

/**
 * Tiny pixel-art Goku (14 x 18 grid) that lives inside the composer.
 * - running: sprints in place while the input has text
 * - ultra:   flashes into Ultra Instinct when a message is sent
 */
const SPRITE: string[] = [
  '...H......H...',
  '..H.H.HH.H.H..',
  '.HHHHHHHHHHHH.',
  '.HHHHHHHHHHHH.',
  '.HHSSSSSSSSHH.',
  '.HSSSSSSSSSSH.',
  '.HSSWSSSSWSSH.',
  '.HSSESSSSESSH.',
  '.HSSSSMMSSSSH.',
  '..SSSSSSSSSS..',
  '...SSSSSSSS...',
  '..DGGGBBGGGD..',
  '..SGGGBBGGGS..',
  '..BGGGGGGGGB..',
  '...BBBBBBBB...',
  '...GGGGGGGG...',
];

const COLS = 14;
const ROWS = 18;
const SPARK = 'M0 -1.5 L0.45 -0.45 L1.5 0 L0.45 0.45 L0 1.5 L-0.45 0.45 L-1.5 0 L-0.45 -0.45 Z';

function buildPalette(isUltra: boolean): Record<string, string> {
  return {
    H: isUltra ? '#DCE7F7' : '#231F1C',
    S: '#F7C9A2',
    W: '#FFFFFF',
    E: isUltra ? '#6FA3EC' : '#231F1C',
    M: '#7A4A35',
    G: '#F28B30',
    D: '#D9711F',
    B: '#2F5FAD',
    K: '#2B3557',
  };
}

export const GokuBot: React.FC<GokuBotProps> = ({ mode, ultraKey = 0 }) => {
  if (mode === 'idle') return null;

  const isUltra = mode === 'ultra';
  const isRunning = mode === 'running';
  const colors = buildPalette(isUltra);

  return (
    <div
      key={isUltra ? `ultra-${ultraKey}` : 'running'}
      className="relative flex items-center justify-center shrink-0 mb-1 pointer-events-none select-none"
      aria-hidden="true"
    >
      {isUltra && (
        <>
          <div className="pointer-events-none absolute -inset-3 rounded-full goku-ui-aura" />
          <span className="goku-ring" />
          <span className="goku-ring goku-ring-delay" />
          <span className="goku-ui-tag absolute -top-[18px] left-1/2 -translate-x-1/2 z-10 px-1.5 py-[1px] rounded-full bg-white/95 border border-[#c9d8f0] shadow-[0_1px_5px_rgba(120,150,210,0.3)]">
            <span className="block goku-ui-label font-display text-[8px] font-bold uppercase tracking-[0.2em] whitespace-nowrap">
              Ultra Instinct
            </span>
          </span>
        </>
      )}

      {isRunning && (
        <span className="goku-dust">
          <i />
          <i />
          <i />
        </span>
      )}

      <svg
        viewBox={`0 0 ${COLS} ${ROWS}`}
        shapeRendering="crispEdges"
        className={`relative block ${isUltra ? 'h-9 w-7 goku-ui-svg' : 'h-[27px] w-[21px] goku-bob'}`}
      >
        {/* Transformation sparkles */}
        {isUltra && (
          <>
            <g transform="translate(1.2 3.6)">
              <path className="goku-spark spark-1" d={SPARK} fill="#FFFFFF" />
            </g>
            <g transform="translate(12.6 4.4)">
              <path className="goku-spark spark-2" d={SPARK} fill="#CFE2FF" />
            </g>
            <g transform="translate(0.9 11.6)">
              <path className="goku-spark spark-3" d={SPARK} fill="#CFE2FF" />
            </g>
            <g transform="translate(13 12.2)">
              <path className="goku-spark spark-4" d={SPARK} fill="#FFFFFF" />
            </g>
          </>
        )}

        {/* Base sprite */}
        {SPRITE.map((row, y) =>
          row.split('').map((cell, x) =>
            cell === '.' ? null : (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width={1.03}
                height={1.03}
                fill={colors[cell]}
              />
            )
          )
        )}

        {/* Boots (animated while running) */}
        <g className={isRunning ? 'goku-leg goku-leg-l' : undefined}>
          <rect x={3} y={16} width={3} height={2} fill={colors.K} />
        </g>
        <g className={isRunning ? 'goku-leg goku-leg-r' : undefined}>
          <rect x={8} y={16} width={3} height={2} fill={colors.K} />
        </g>
      </svg>
    </div>
  );
};
