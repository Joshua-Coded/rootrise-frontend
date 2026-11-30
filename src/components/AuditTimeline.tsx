"use client";

import { useState } from "react";
import type { IconType } from "react-icons";
import {
  LuBadgeCheck, LuCircleCheck, LuCircleX, LuFileText, LuHandCoins, LuLandmark, LuRefreshCw, LuSprout, LuUserCog, LuUserPlus, LuWallet,
} from "react-icons/lu";
import { Box, Button, Flex, HStack, Icon, Text, Tooltip, VStack } from "@chakra-ui/react";
import type { AuditEvent, UserRole } from "@/lib/api";
import { ACTION_LABEL, formatDate, money, ROLE_LABEL, shortHash } from "@/lib/format";

// Icon and colour for each kind of decision
const STYLE: Record<string, { icon: IconType; bg: string; fg: string }> = {
  USER_REGISTERED: { icon: LuUserPlus, bg: 'ink.100', fg: 'ink.600' },
  FARMER_REGISTERED_BY_AGENT: { icon: LuUserPlus, bg: 'ink.100', fg: 'ink.600' },
  ROLE_CHANGED: { icon: LuUserCog, bg: 'ink.100', fg: 'ink.600' },
  APPLICATION_SUBMITTED: { icon: LuFileText, bg: 'brand.50', fg: 'brand.600' },
  APPLICATION_APPROVED: { icon: LuBadgeCheck, bg: 'brand.100', fg: 'brand.700' },
  APPLICATION_REJECTED: { icon: LuCircleX, bg: 'red.50', fg: 'red.500' },
  PROJECT_SUBMITTED: { icon: LuSprout, bg: 'ochre.50', fg: 'ochre.600' },
  PROJECT_APPROVED: { icon: LuLandmark, bg: 'ochre.100', fg: 'ochre.700' },
  PROJECT_REJECTED: { icon: LuCircleX, bg: 'red.50', fg: 'red.500' },
  PROJECT_FUNDED: { icon: LuCircleCheck, bg: 'brand.100', fg: 'brand.700' },
  FUNDS_RELEASED: { icon: LuWallet, bg: 'brand.700', fg: 'ochre.200' },
  PROJECT_FAILED: { icon: LuCircleX, bg: 'red.50', fg: 'red.500' },
  PLEDGES_LAPSED: { icon: LuRefreshCw, bg: 'ink.100', fg: 'ink.600' },
  PLEDGE_CREATED: { icon: LuHandCoins, bg: 'earth.50', fg: 'earth.500' },
  PAYMENT_CONFIRMED: { icon: LuCircleCheck, bg: 'earth.100', fg: 'earth.700' },
  PLEDGE_CANCELLED: { icon: LuCircleX, bg: 'ink.100', fg: 'ink.500' },
  PLEDGE_REFUNDED: { icon: LuRefreshCw, bg: 'earth.100', fg: 'earth.700' },
};
const FALLBACK = { icon: LuCircleCheck, bg: 'ink.100', fg: 'ink.600' };

function chips(event: AuditEvent) {
  const data = event.data as Record<string, unknown>;
  const currency = typeof data.currency === 'string' ? data.currency : '';
  const amount = (value: number) => (currency ? money(value, currency) : value.toLocaleString('en-US'));
  const out: { label: string; mono?: boolean; strong?: boolean }[] = [];
  if (typeof data.amount === 'number') out.push({ label: amount(data.amount), strong: true });
  if (typeof data.fundingGoal === 'number') out.push({ label: `goal ${amount(data.fundingGoal)}`, strong: true });
  if (typeof data.paymentReference === 'string') out.push({ label: `ref ${data.paymentReference}`, mono: true });
  if (typeof data.payoutReference === 'string') out.push({ label: `payout ${data.payoutReference}`, mono: true });
  if (typeof data.refundReference === 'string') out.push({ label: `refund ${data.refundReference}`, mono: true });
  return { chips: out, note: typeof data.note === 'string' && data.note ? data.note : null };
}

const time = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/** The public history of decisions, newest first, grouped by day. Each entry shows the fingerprint that seals it. */
export function AuditTimeline({ events, initial = 10 }: { events: AuditEvent[]; initial?: number }) {
  const [shown, setShown] = useState(initial);
  const visible = events.slice(0, shown);

  // Group consecutive entries by calendar day
  const days: { day: string; items: AuditEvent[] }[] = [];
  for (const event of visible) {
    const day = formatDate(event.createdAt);
    if (days.at(-1)?.day !== day) days.push({ day, items: [] });
    days.at(-1)!.items.push(event);
  }

  return (
    <VStack align="stretch" spacing={6}>
      {days.map(({ day, items }) => (
        <Box key={day}>
          <HStack mb={3} spacing={3}>
            <Text fontSize="xs" fontWeight={700} letterSpacing="0.08em" textTransform="uppercase" color="text.muted" whiteSpace="nowrap">{day}</Text>
            <Box flex={1} h="1px" bg="border.subtle" />
          </HStack>
          <VStack align="stretch" spacing={0}>
            {items.map((event, index) => {
              const style = STYLE[event.action] ?? FALLBACK;
              const { chips: tags, note } = chips(event);
              return (
                <HStack key={event.seq} align="stretch" spacing={4}>
                  <VStack spacing={0} pt={1}>
                    <Flex w={9} h={9} borderRadius="xl" bg={style.bg} align="center" justify="center" flexShrink={0}>
                      <Icon as={style.icon} boxSize={4} color={style.fg} />
                    </Flex>
                    {index < items.length - 1 && <Box w="2px" flex={1} bg="border.subtle" my={1} borderRadius="full" />}
                  </VStack>
                  <Box flex={1} minW={0} pb={5}>
                    <HStack justify="space-between" align="start" spacing={3}>
                      <Box minW={0}>
                        <Text fontWeight={600} fontSize="sm">{ACTION_LABEL[event.action] ?? event.action}</Text>
                        <Text fontSize="xs" color="text.muted">
                          {time(event.createdAt)} · {event.actorRole ? `by ${ROLE_LABEL[event.actorRole as UserRole]?.toLowerCase() ?? event.actorRole}` : 'system'}
                        </Text>
                      </Box>
                      <Tooltip label={`Entry ${event.seq} · ${event.hash}`} hasArrow placement="top-end">
                        <HStack spacing={1.5} px={2} py={1} borderRadius="md" bg="bg.subtle" flexShrink={0} cursor="default">
                          <Text fontFamily="mono" fontSize="10px" color="brand.700" fontWeight={700}>#{event.seq}</Text>
                          <Text fontFamily="mono" fontSize="10px" color="text.muted" display={{ base: 'none', sm: 'block' }}>{shortHash(event.hash)}</Text>
                        </HStack>
                      </Tooltip>
                    </HStack>
                    {(tags.length > 0 || note) && (
                      <HStack spacing={2} mt={2} flexWrap="wrap" rowGap={2}>
                        {tags.map((tag) => (
                          <Text key={tag.label} fontSize="xs" px={2.5} py={1} borderRadius="full" bg={tag.strong ? 'brand.50' : 'bg.subtle'} color={tag.strong ? 'brand.800' : 'text.secondary'} fontWeight={tag.strong ? 700 : 500} fontFamily={tag.mono ? 'mono' : undefined}>
                            {tag.label}
                          </Text>
                        ))}
                        {note && <Text fontSize="sm" color="text.secondary" fontStyle="italic">“{note}”</Text>}
                      </HStack>
                    )}
                  </Box>
                </HStack>
              );
            })}
          </VStack>
        </Box>
      ))}
      {events.length > shown && (
        <Button variant="outline" size="sm" alignSelf="center" onClick={() => setShown(shown + 15)}>
          Show {Math.min(15, events.length - shown)} more of {events.length - shown}
        </Button>
      )}
    </VStack>
  );
}
