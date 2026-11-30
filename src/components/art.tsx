"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ReactNode, useId } from "react";
import { Box, BoxProps, Image } from "@chakra-ui/react";

// components/art.tsx - illustration and texture drawn in code, so pages have character without stock photos

// Small deterministic random generator, so the same seed always draws the same picture
function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PALETTES = [
  // morning terraces
  { sky: ['#FBF3E2', '#F3DDB1'], sun: '#E9B25A', hills: ['#9CC3A4', '#5E9A72', '#2F7350', '#1B4A33'], lines: 'rgba(255,255,255,0.28)' },
  // dry-season gold
  { sky: ['#FBF0DC', '#F2CD8E'], sun: '#C9801D', hills: ['#E2C27F', '#BF9B52', '#8A6A2E', '#5A3824'], lines: 'rgba(255,255,255,0.25)' },
  // tea hills
  { sky: ['#EEF5F0', '#D5E7DB'], sun: '#DE9A35', hills: ['#ADCFB9', '#7FB291', '#4F906A', '#235D40'], lines: 'rgba(255,255,255,0.3)' },
  // evening earth
  { sky: ['#F9E6C6', '#E9B25A'], sun: '#FDF6EA', hills: ['#BF9675', '#8A5A3B', '#5F7A4B', '#143826'], lines: 'rgba(255,255,255,0.22)' },
];

// A ridge line across the picture, rising and falling with the seed
function ridge(rand: () => number, base: number, amplitude: number, width: number) {
  const points = 5;
  const step = width / (points - 1);
  const ys = Array.from({ length: points }, () => base - rand() * amplitude);
  let d = `M0 ${ys[0].toFixed(1)}`;
  for (let i = 1; i < points; i++) {
    const x = i * step;
    const cx = x - step / 2;
    d += ` Q${cx.toFixed(1)} ${(Math.min(ys[i - 1], ys[i]) - amplitude * 0.35).toFixed(1)} ${x.toFixed(1)} ${ys[i].toFixed(1)}`;
  }
  return d;
}

/** Terraced hills at sunrise, unique to each `seed` (a project id, for example). */
export function TerraceArt({ seed, ...rest }: { seed: string } & BoxProps) {
  const id = useId().replace(/:/g, '');
  const rand = seeded(seed);
  const palette = PALETTES[Math.floor(rand() * PALETTES.length)];
  const W = 400;
  const H = 220;
  const sunX = 70 + rand() * 260;
  const sunY = 55 + rand() * 30;
  const layers = palette.hills.map((color, i) => {
    const base = 105 + i * 30;
    return { color, d: `${ridge(rand, base, 34 - i * 4, W)} L${W} ${H} L0 ${H} Z`, base };
  });

  return (
    <Box {...rest}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of terraced hills">
        <defs>
          <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.sky[0]} />
            <stop offset="100%" stopColor={palette.sky[1]} />
          </linearGradient>
          {layers.map((_, i) => (
            <pattern key={i} id={`rows-${id}-${i}`} width="18" height={7 + i * 2} patternUnits="userSpaceOnUse" patternTransform={`rotate(${-4 + rand() * 8})`}>
              <path d={`M0 ${3 + i} Q9 ${1 + i} 18 ${3 + i}`} stroke={palette.lines} strokeWidth={0.9 + i * 0.25} fill="none" />
            </pattern>
          ))}
        </defs>
        <rect width={W} height={H} fill={`url(#sky-${id})`} />
        <circle cx={sunX} cy={sunY} r="26" fill={palette.sun} opacity="0.9" />
        <circle cx={sunX} cy={sunY} r="40" fill={palette.sun} opacity="0.15" />
        {layers.map((layer, i) => (
          <g key={i}>
            <path d={layer.d} fill={layer.color} />
            {/* Terrace rows, as on hillsides from Rwanda to Ethiopia */}
            <path d={layer.d} fill={`url(#rows-${id}-${i})`} />
          </g>
        ))}
      </svg>
    </Box>
  );
}

/** Topographic contour lines, used as a texture behind dark sections and headers. */
export function TopoPattern({ color = 'rgba(255,255,255,0.07)', ...rest }: { color?: string } & BoxProps) {
  const id = useId().replace(/:/g, '');
  return (
    <Box position="absolute" inset={0} pointerEvents="none" overflow="hidden" aria-hidden="true" {...rest}>
      <svg width="100%" height="100%">
        <defs>
          <pattern id={`topo-${id}`} width="240" height="240" patternUnits="userSpaceOnUse">
            {[18, 36, 54, 72, 90, 108].map((r, i) => (
              <path
                key={r}
                d={`M${120 - r} 120 C${120 - r} ${120 - r * 0.9} ${120 + r * 0.7} ${120 - r * 1.1} ${120 + r} ${120 - r * 0.15} S${120 + r * 0.4} ${120 + r * 1.05} ${120 - r * 0.2} ${120 + r * 0.95} S${120 - r} ${120 + r * 0.3} ${120 - r} 120 Z`}
                fill="none"
                stroke={color}
                strokeWidth={i === 5 ? 1.4 : 1}
              />
            ))}
            <path d="M0 230 C60 210 120 245 240 222" fill="none" stroke={color} />
            <path d="M0 14 C80 30 150 -6 240 12" fill="none" stroke={color} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#topo-${id})`} />
      </svg>
    </Box>
  );
}

/** Fades content up as it scrolls into view. Respects reduced-motion settings. */
export function Reveal({ children, delay = 0, ...rest }: { children: ReactNode; delay?: number } & BoxProps) {
  const reduce = useReducedMotion();
  return (
    <Box
      as={motion.div}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      // framer-motion's transition prop, typed loosely because Chakra's Box shares the name
      {...({ transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] } } as Record<string, unknown>)}
      {...rest}
    >
      {children}
    </Box>
  );
}

/** A project's photo when it has one, otherwise its generated landscape. The art also shows while the photo loads. */
export function ProjectArt({ seed, src, ...rest }: { seed: string; src?: string | null } & BoxProps) {
  if (!src) return <TerraceArt seed={seed} {...rest} />;
  return (
    <Box overflow="hidden" {...rest}>
      <Image src={src} alt="" w="full" h="full" objectFit="cover" loading="lazy" fallback={<TerraceArt seed={seed} w="full" h="full" />} />
    </Box>
  );
}
