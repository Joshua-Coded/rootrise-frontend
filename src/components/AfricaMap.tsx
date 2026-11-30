"use client";

import { geoMercator, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { useEffect, useMemo, useState } from "react";
import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { Flag } from "@/components/geo";
import type { CountryStats } from "@/lib/api";
import { countryName } from "@/lib/countries";

type CountryFeature = Feature<Geometry, { code: string | null; name: string }>;

const WIDTH = 520;
const HEIGHT = 560;

/**
 * Africa, with each country shaded by how many verified farmers it has. Hover for details;
 * clicking a country calls `onSelect` (for example, to open its projects).
 */
export function AfricaMap({ stats, onSelect, selected }: {
  stats: CountryStats[];
  onSelect?: (code: string) => void;
  selected?: string;
}) {
  const [geo, setGeo] = useState<FeatureCollection<Geometry, { code: string | null; name: string }> | null>(null);
  const [hover, setHover] = useState<{ code: string; x: number; y: number } | null>(null);

  useEffect(() => {
    fetch('/africa.geo.json').then((r) => r.json()).then(setGeo).catch(() => setGeo(null));
  }, []);

  const byCode = useMemo(() => new Map(stats.map((s) => [s.country, s])), [stats]);
  const max = Math.max(1, ...stats.map((s) => s.verifiedFarmers));

  const paths = useMemo(() => {
    if (!geo) return [];
    const projection = geoMercator().fitExtent([[12, 12], [WIDTH - 12, HEIGHT - 12]], geo);
    const path = geoPath(projection);
    return (geo.features as CountryFeature[]).map((f) => {
      const [cx, cy] = path.centroid(f);
      return { code: f.properties.code, name: f.properties.name, d: path(f) ?? '', cx, cy };
    });
  }, [geo]);

  // Light sand for countries without activity; deepening greens as verified farmers grow
  const fill = (code: string | null) => {
    if (!code) return '#E6E0D4';
    const s = byCode.get(code);
    if (!s || (s.verifiedFarmers === 0 && s.openProjects === 0)) return code === selected ? '#D5E7DB' : '#EFE9DD';
    const t = Math.sqrt(s.verifiedFarmers / max);
    const stops = ['#ADCFB9', '#7FB291', '#4F906A', '#2F7350', '#1B4A33'];
    return stops[Math.min(stops.length - 1, Math.floor(t * (stops.length - 1) + 0.5))];
  };

  const hovered = hover ? byCode.get(hover.code) : undefined;

  return (
    <Box position="relative" w="full" maxW="520px" mx="auto">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" role="img" aria-label="Map of Africa showing where RootRise farmers are verified">
        {paths.map((p, i) => (
          <path
            key={`${p.code ?? p.name}-${i}`}
            d={p.d}
            fill={fill(p.code)}
            stroke={p.code && p.code === selected ? '#C9801D' : '#FAF8F4'}
            strokeWidth={p.code && p.code === selected ? 2 : 0.8}
            style={{ cursor: p.code && onSelect ? 'pointer' : 'default', transition: 'fill 0.2s' }}
            onMouseMove={(e) => {
              if (!p.code) return;
              const box = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
              setHover({ code: p.code, x: e.clientX - box.left, y: e.clientY - box.top });
            }}
            onMouseLeave={() => setHover(null)}
            onClick={() => p.code && onSelect?.(p.code)}
          >
            <title>{p.code ? countryName(p.code) : p.name}</title>
          </path>
        ))}
        {/* A pulse on every country with verified farmers */}
        {paths
          .filter((p) => p.code && (byCode.get(p.code)?.verifiedFarmers ?? 0) > 0 && Number.isFinite(p.cx))
          .map((p) => (
            <g key={`pulse-${p.code}`} pointerEvents="none">
              <circle cx={p.cx} cy={p.cy} r="4" fill="#E9B25A" />
              <circle cx={p.cx} cy={p.cy} r="4" fill="none" stroke="#E9B25A" strokeWidth="2">
                <animate attributeName="r" from="4" to="16" dur="2.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.9" to="0" dur="2.2s" repeatCount="indefinite" />
              </circle>
            </g>
          ))}
      </svg>

      {hover && (
        <Box
          position="absolute"
          left={`${hover.x}px`}
          top={`${hover.y}px`}
          transform="translate(-50%, calc(-100% - 14px))"
          bg="ink.900"
          color="white"
          borderRadius="lg"
          px={3}
          py={2}
          pointerEvents="none"
          boxShadow="lg"
          whiteSpace="nowrap"
          zIndex={2}
        >
          <HStack spacing={2} mb={hovered ? 1 : 0}>
            <Flag code={hover.code} size={4} />
            <Text fontSize="sm" fontWeight={700}>{countryName(hover.code)}</Text>
          </HStack>
          {hovered ? (
            <VStack align="start" spacing={0} fontSize="xs" color="ink.300">
              <Text>{hovered.verifiedFarmers} verified {hovered.verifiedFarmers === 1 ? 'farmer' : 'farmers'}</Text>
              <Text>{hovered.openProjects} open · {hovered.fundedProjects} funded</Text>
            </VStack>
          ) : (
            <Text fontSize="xs" color="ink.300">Open for farmers to join</Text>
          )}
        </Box>
      )}
    </Box>
  );
}
