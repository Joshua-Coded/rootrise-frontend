"use client";

import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { money } from "@/lib/format";

// components/rings.tsx - circular progress for a project's funding

/**
 * A ring showing confirmed payments (solid), pledges awaiting payment (lighter) and what is still needed,
 * with the confirmed percentage in the middle.
 */
export function FundingRing({ paid, pledged, goal, currency, size = 180 }: {
  paid: number;
  pledged: number;
  goal: number;
  currency: string;
  size?: number;
}) {
  const stroke = 14;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const paidShare = goal ? Math.min(1, paid / goal) : 0;
  const pledgedShare = goal ? Math.min(1 - paidShare, pledged / goal) : 0;
  const remaining = Math.max(0, goal - paid - pledged);

  return (
    <HStack spacing={{ base: 6, md: 10 }} align="center" flexWrap={{ base: 'wrap', md: 'nowrap' }}>
      <Box position="relative" w={`${size}px`} h={`${size}px`} flexShrink={0}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${Math.round(paidShare * 100)}% of the goal confirmed`}>
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F3EFE7" strokeWidth={stroke} />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="#E9B25A"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${(paidShare + pledgedShare) * c} ${c}`}
              opacity={pledgedShare > 0 ? 0.7 : 0}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="#2F7350"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${paidShare * c} ${c}`}
              style={{ transition: 'stroke-dasharray 0.8s ease' }}
            />
          </g>
        </svg>
        <VStack position="absolute" inset={0} justify="center" spacing={0}>
          <Text fontFamily="heading" fontSize="4xl" lineHeight={1} className="tabular">{Math.round(paidShare * 100)}%</Text>
          <Text fontSize="xs" color="text.muted">confirmed</Text>
        </VStack>
      </Box>

      <VStack align="stretch" spacing={4} flex={1} minW="220px">
        {[
          { color: '#2F7350', label: 'Confirmed payments', value: paid },
          { color: '#E9B25A', label: 'Pledged, awaiting payment', value: pledged },
          { color: '#E6E0D4', label: 'Still needed', value: remaining },
        ].map((row) => (
          <HStack key={row.label} justify="space-between" spacing={4}>
            <HStack spacing={3}>
              <Box w={3} h={3} borderRadius="full" bg={row.color} flexShrink={0} />
              <Text fontSize="sm" color="text.secondary">{row.label}</Text>
            </HStack>
            <Text fontWeight={700} className="tabular" whiteSpace="nowrap">{money(row.value, currency)}</Text>
          </HStack>
        ))}
        <Box h="1px" bg="border.subtle" />
        <HStack justify="space-between">
          <Text fontSize="sm" color="text.muted">Goal</Text>
          <Text fontFamily="heading" fontSize="xl" className="tabular">{money(goal, currency)}</Text>
        </HStack>
      </VStack>
    </HStack>
  );
}
