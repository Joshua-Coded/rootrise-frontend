"use client";

import NextLink from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  LuBadgeCheck, LuCircleCheck, LuCircleX, LuFileText, LuHandCoins, LuLandmark, LuRefreshCw, LuSprout, LuUserPlus, LuWallet,
} from "react-icons/lu";
import { Box, Button, Flex, HStack, Icon, Progress, Text, VStack } from "@chakra-ui/react";
import { api, AuditEvent, ProjectStatus } from "@/lib/api";
import { ACTION_LABEL, money, timeAgo } from "@/lib/format";

// components/journey.tsx - pieces that show people where things stand and what happens next

const LIFECYCLE = [
  { key: 'PENDING', label: 'Submitted', hint: 'Waiting for review' },
  { key: 'APPROVED', label: 'Approved', hint: 'Open for pledges' },
  { key: 'FUNDED', label: 'Funded', hint: 'Goal reached' },
  { key: 'COMPLETED', label: 'Delivered', hint: 'Funds sent to farmer' },
] as const;

/** The four stages of a project, with the current one highlighted. Failed and rejected projects say so. */
export function LifecycleStepper({ status, dark }: { status: ProjectStatus; dark?: boolean }) {
  const ended = status === 'FAILED' || status === 'REJECTED';
  const reached = ended ? (status === 'FAILED' ? 1 : 0) : LIFECYCLE.findIndex((s) => s.key === status);
  const line = dark ? 'whiteAlpha.300' : 'border.subtle';

  return (
    <Box>
      <Flex align="flex-start">
        {LIFECYCLE.map((step, i) => {
          const done = i < reached || (i === reached && status === 'COMPLETED');
          const current = i === reached && !ended && status !== 'COMPLETED';
          const failedHere = ended && i === reached;
          return (
            <Flex key={step.key} flex={1} direction="column" align="center" position="relative">
              {i > 0 && (
                <Box position="absolute" top="13px" right="50%" w="100%" h="2px" bg={i <= reached && !(ended && i === reached) ? 'brand.500' : line} />
              )}
              <Flex
                w={7}
                h={7}
                borderRadius="full"
                align="center"
                justify="center"
                position="relative"
                zIndex={1}
                bg={failedHere ? 'red.500' : done ? 'brand.600' : current ? 'ochre.400' : dark ? 'brand.800' : 'bg.surface'}
                border="2px solid"
                borderColor={failedHere ? 'red.500' : done ? 'brand.600' : current ? 'ochre.400' : line}
                boxShadow={current ? '0 0 0 5px rgba(222,154,53,0.25)' : undefined}
              >
                {failedHere ? <Icon as={LuCircleX} color="white" boxSize={4} /> : done ? <Icon as={LuCircleCheck} color="white" boxSize={4} /> : (
                  <Text fontSize="xs" fontWeight={700} color={current ? 'ink.900' : dark ? 'ink.400' : 'text.muted'}>{i + 1}</Text>
                )}
              </Flex>
              <Text mt={2} fontSize="xs" fontWeight={700} color={dark ? 'white' : 'text.primary'} textAlign="center">
                {failedHere ? (status === 'FAILED' ? 'Closed' : 'Not approved') : step.label}
              </Text>
              <Text fontSize="10px" color={dark ? 'ink.400' : 'text.muted'} textAlign="center" display={{ base: 'none', sm: 'block' }}>
                {failedHere ? (status === 'FAILED' ? 'Refunds issued' : 'See reviewer note') : step.hint}
              </Text>
            </Flex>
          );
        })}
      </Flex>
    </Box>
  );
}

const ACTION_ICON: Record<string, IconType> = {
  USER_REGISTERED: LuUserPlus,
  FARMER_REGISTERED_BY_AGENT: LuUserPlus,
  APPLICATION_SUBMITTED: LuFileText,
  APPLICATION_APPROVED: LuBadgeCheck,
  PROJECT_SUBMITTED: LuSprout,
  PROJECT_APPROVED: LuLandmark,
  PROJECT_FUNDED: LuCircleCheck,
  FUNDS_RELEASED: LuWallet,
  PLEDGE_CREATED: LuHandCoins,
  PAYMENT_CONFIRMED: LuCircleCheck,
  PLEDGE_REFUNDED: LuRefreshCw,
};

const PUBLIC_FEED = new Set(Object.keys(ACTION_ICON));

const FIRST_DECISIONS = [
  { icon: LuBadgeCheck, label: 'First farmer verified', hint: 'Identity and farm documents checked' },
  { icon: LuLandmark, label: 'First project approved', hint: 'Opens to investors anywhere' },
  { icon: LuHandCoins, label: 'First payment confirmed', hint: 'Recorded with its reference' },
  { icon: LuWallet, label: 'First funds sent to a farmer', hint: 'Payout reference on the record' },
];

/** The latest public decisions, refreshed every few seconds. Shows nothing personal. */
export function ActivityFeed({ limit = 6, dark }: { limit?: number; dark?: boolean }) {
  const { data } = useQuery({
    queryKey: ['activity'],
    queryFn: () => api.auditEvents({ limit: '40' }),
    refetchInterval: 15_000,
  });
  const events = (data ?? []).filter((e) => PUBLIC_FEED.has(e.action) && e.action !== 'USER_REGISTERED').slice(0, limit);

  // Before the first decision, show what will be recorded here, clearly marked as waiting
  if (events.length === 0) {
    return (
      <VStack align="stretch" spacing={0}>
        {FIRST_DECISIONS.map((row, i) => (
          <HStack key={row.label} spacing={3} py={2.5} borderTop={i === 0 ? undefined : '1px solid'} borderColor={dark ? 'whiteAlpha.100' : 'border.subtle'}>
            <Flex w={8} h={8} borderRadius="lg" border="1px dashed" borderColor={dark ? 'whiteAlpha.300' : 'border.strong'} align="center" justify="center" flexShrink={0}>
              <Icon as={row.icon} boxSize={4} color={dark ? 'ink.400' : 'text.muted'} />
            </Flex>
            <Box flex={1} minW={0}>
              <Text fontSize="sm" fontWeight={600} color={dark ? 'ink.200' : 'text.secondary'} noOfLines={1}>{row.label}</Text>
              <Text fontSize="xs" color={dark ? 'ink.400' : 'text.muted'}>{row.hint}</Text>
            </Box>
            <Text fontSize="10px" fontWeight={700} letterSpacing="0.06em" textTransform="uppercase" color={dark ? 'ink.400' : 'text.muted'}>Waiting</Text>
          </HStack>
        ))}
      </VStack>
    );
  }

  return (
    <VStack align="stretch" spacing={0}>
      {events.map((event, i) => (
        <HStack key={event.seq} spacing={3} py={2.5} borderTop={i === 0 ? undefined : '1px solid'} borderColor={dark ? 'whiteAlpha.100' : 'border.subtle'}>
          <Flex w={8} h={8} borderRadius="lg" bg={dark ? 'whiteAlpha.100' : 'brand.50'} align="center" justify="center" flexShrink={0}>
            <Icon as={ACTION_ICON[event.action] ?? LuCircleCheck} boxSize={4} color={dark ? 'ochre.300' : 'brand.700'} />
          </Flex>
          <Box flex={1} minW={0}>
            <Text fontSize="sm" fontWeight={600} color={dark ? 'white' : 'text.primary'} noOfLines={1}>
              {ACTION_LABEL[event.action] ?? event.action}
              {amountOf(event) && <Text as="span" fontWeight={500} color={dark ? 'ochre.200' : 'brand.700'}> · {amountOf(event)}</Text>}
            </Text>
            <Text fontSize="xs" color={dark ? 'ink.400' : 'text.muted'}>Entry #{event.seq} · {timeAgo(event.createdAt)}</Text>
          </Box>
        </HStack>
      ))}
    </VStack>
  );
}

function amountOf(event: AuditEvent) {
  const data = event.data as { amount?: number; currency?: string };
  return typeof data.amount === 'number' && data.currency ? money(data.amount, data.currency) : null;
}

/** A short checklist of what to do next, with the first open item highlighted. */
export function NextSteps({ steps }: {
  steps: { title: string; description: string; done: boolean; action?: ReactNode }[];
}) {
  const completed = steps.filter((s) => s.done).length;
  const nextIndex = steps.findIndex((s) => !s.done);

  return (
    <Box bg="bg.surface" border="1px solid" borderColor="border.subtle" borderRadius="2xl" p={{ base: 5, md: 7 }}>
      <HStack justify="space-between" mb={2}>
        <Text fontFamily="heading" fontSize="xl">{nextIndex === -1 ? 'You are all set' : 'Your next steps'}</Text>
        <Text fontSize="sm" color="text.muted" className="tabular">{completed} of {steps.length} done</Text>
      </HStack>
      <Progress value={(completed / steps.length) * 100} size="xs" mb={5} />
      <VStack align="stretch" spacing={3}>
        {steps.map((step, i) => {
          const isNext = i === nextIndex;
          return (
            <HStack
              key={step.title}
              align="start"
              spacing={4}
              p={4}
              borderRadius="xl"
              bg={isNext ? 'ochre.50' : 'transparent'}
              border="1px solid"
              borderColor={isNext ? 'ochre.200' : 'transparent'}
            >
              <Flex w={7} h={7} borderRadius="full" flexShrink={0} align="center" justify="center" bg={step.done ? 'brand.600' : isNext ? 'ochre.400' : 'bg.subtle'}>
                {step.done ? <Icon as={LuCircleCheck} color="white" boxSize={4} /> : <Text fontSize="xs" fontWeight={700} color={isNext ? 'ink.900' : 'text.muted'}>{i + 1}</Text>}
              </Flex>
              <Box flex={1}>
                <Text fontWeight={600} color={step.done ? 'text.muted' : 'text.primary'} textDecoration={step.done ? 'line-through' : undefined}>{step.title}</Text>
                {!step.done && <Text fontSize="sm" color="text.secondary" mt={0.5}>{step.description}</Text>}
                {isNext && step.action && <Box mt={3}>{step.action}</Box>}
              </Box>
            </HStack>
          );
        })}
      </VStack>
    </Box>
  );
}

export function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return <Button as={NextLink} href={href} size="sm">{children}</Button>;
}
