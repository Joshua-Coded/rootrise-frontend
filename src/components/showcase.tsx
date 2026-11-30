"use client";

import NextLink from "next/link";
import { LuArrowRight, LuBadgeCheck, LuCircleCheck, LuLandmark, LuLink2, LuReceipt, LuShieldCheck } from "react-icons/lu";
import { Box, Flex, HStack, Icon, Text, Tooltip, VStack } from "@chakra-ui/react";
import { Flag } from "@/components/geo";
import type { AuditEvent, CountryStats, UserRole } from "@/lib/api";
import { countryName } from "@/lib/countries";
import { ACTION_LABEL, ROLE_LABEL, shortHash, timeAgo } from "@/lib/format";

// components/showcase.tsx - visual pieces that turn real records into something people can read at a glance

/** The most recent entries of the audit log as linked blocks, each pointing at the one before it. */
export function ChainStrip({ events, dark }: { events: AuditEvent[]; dark?: boolean }) {
  const blocks = [...events].sort((a, b) => a.seq - b.seq).slice(-4);
  if (blocks.length === 0) return null;
  const border = dark ? 'whiteAlpha.200' : 'border.subtle';

  return (
    <Flex gap={0} align="stretch" overflowX="auto" pb={2}>
      {blocks.map((block, i) => {
        const latest = i === blocks.length - 1;
        return (
          <Flex key={block.seq} align="center" flexShrink={0}>
            {i > 0 && (
              <Flex direction="column" align="center" px={2} color={dark ? 'ochre.300' : 'brand.500'}>
                <Icon as={LuLink2} boxSize={4} />
                <Box w="28px" h="2px" bg="currentColor" opacity={0.5} mt={1} />
              </Flex>
            )}
            <Box
              w="210px"
              p={4}
              borderRadius="xl"
              bg={dark ? (latest ? 'whiteAlpha.200' : 'whiteAlpha.100') : latest ? 'brand.50' : 'bg.surface'}
              border="1px solid"
              borderColor={latest ? (dark ? 'ochre.300' : 'brand.300') : border}
            >
              <HStack justify="space-between" mb={2}>
                <Text fontFamily="mono" fontSize="xs" color={dark ? 'ochre.300' : 'brand.700'} fontWeight={700}>#{block.seq}</Text>
                <Text fontSize="10px" color={dark ? 'ink.400' : 'text.muted'}>{timeAgo(block.createdAt)}</Text>
              </HStack>
              <Text fontSize="sm" fontWeight={600} color={dark ? 'white' : 'text.primary'} noOfLines={1}>{ACTION_LABEL[block.action] ?? block.action}</Text>
              <Tooltip label={block.hash} hasArrow>
                <Text fontFamily="mono" fontSize="10px" color={dark ? 'ink.300' : 'text.muted'} mt={2}>hash {shortHash(block.hash)}</Text>
              </Tooltip>
              <Text fontFamily="mono" fontSize="10px" color={dark ? 'ink.400' : 'text.muted'}>prev {shortHash(block.prevHash)}</Text>
            </Box>
          </Flex>
        );
      })}
    </Flex>
  );
}

/** Four dots for where a farmer is: registered, verified, funding requested, funded. */
export function FarmerProgress({ verified, applied, requested, funded }: { verified: boolean; applied: boolean; requested: boolean; funded: boolean }) {
  const steps = [
    { label: 'Registered', done: true },
    { label: verified ? 'Verified' : applied ? 'In review' : 'Not verified', done: verified, current: applied && !verified },
    { label: 'Funding requested', done: requested },
    { label: 'Funded', done: funded },
  ];
  return (
    <HStack spacing={0} align="center">
      {steps.map((step, i) => (
        <HStack key={i} spacing={0}>
          {i > 0 && <Box w={{ base: 3, md: 6 }} h="2px" bg={step.done ? 'brand.500' : 'border.subtle'} />}
          <Tooltip label={step.label} hasArrow>
            <Box
              w={3}
              h={3}
              borderRadius="full"
              bg={step.done ? 'brand.600' : step.current ? 'ochre.400' : 'bg.subtle'}
              border="2px solid"
              borderColor={step.done ? 'brand.600' : step.current ? 'ochre.400' : 'border.strong'}
            />
          </Tooltip>
        </HStack>
      ))}
    </HStack>
  );
}

/** A scrollable row of countries with activity, each linking to its projects. */
export function CountryStrip({ stats, selected, onSelect }: { stats: CountryStats[]; selected?: string; onSelect: (code: string | undefined) => void }) {
  const active = stats.filter((s) => s.openProjects > 0 || s.fundedProjects > 0 || s.verifiedFarmers > 0);
  if (active.length === 0) return null;
  return (
    <HStack spacing={2} overflowX="auto" pb={1}>
      {active.map((s) => {
        const isSelected = selected === s.country;
        return (
          <HStack
            key={s.country}
            as="button"
            onClick={() => onSelect(isSelected ? undefined : s.country)}
            spacing={2.5}
            px={3.5}
            py={2}
            borderRadius="full"
            border="1px solid"
            borderColor={isSelected ? 'brand.600' : 'border.subtle'}
            bg={isSelected ? 'brand.50' : 'bg.surface'}
            flexShrink={0}
            transition="all 0.15s"
            _hover={{ borderColor: 'brand.300' }}
          >
            <Flag code={s.country} size={5} />
            <Text fontSize="sm" fontWeight={600}>{countryName(s.country)}</Text>
            <Text fontSize="xs" color="text.muted" className="tabular">{s.openProjects} open</Text>
          </HStack>
        );
      })}
    </HStack>
  );
}

/** A phone-style SMS thread, using the messages RootRise actually sends. */
export function SmsThread({ name = 'Amina' }: { name?: string }) {
  const messages = [
    { text: `Welcome to RootRise, ${name}! Peter Otieno registered you. Dial the RootRise code at any time to check your status.`, time: 'Mon 09:12' },
    { text: `RootRise: congratulations ${name}, you are now a verified farmer and can request funding.`, time: 'Wed 15:40' },
    { text: 'RootRise: project #14 "Shared milk cooling tank" is approved and open for funding.', time: 'Fri 11:05' },
    { text: 'RootRise: project #14 is fully funded! Funds will be sent to you soon.', time: '3 weeks later' },
  ];
  return (
    <Box w="full" maxW="320px" mx="auto" bg="ink.800" borderRadius="36px" p={3} boxShadow="0 30px 60px rgba(26,24,20,0.3)">
      <Box bg="#F2EFE8" borderRadius="28px" overflow="hidden">
        <Flex align="center" justify="center" direction="column" py={3} bg="#E8E3D8" borderBottom="1px solid" borderColor="ink.200">
          <Flex w={8} h={8} borderRadius="full" bg="brand.700" align="center" justify="center" mb={1}>
            <Text color="ochre.200" fontSize="xs" fontWeight={700}>RR</Text>
          </Flex>
          <Text fontSize="xs" fontWeight={700} color="ink.800">RootRise</Text>
        </Flex>
        <VStack align="stretch" spacing={3} p={4} minH="330px">
          {messages.map((m) => (
            <Box key={m.time}>
              <Text fontSize="10px" color="ink.500" textAlign="center" mb={1}>{m.time}</Text>
              <Box bg="white" borderRadius="18px" borderBottomLeftRadius="4px" px={3.5} py={2.5} maxW="90%" boxShadow="0 1px 1px rgba(0,0,0,0.06)">
                <Text fontSize="13px" color="ink.800" lineHeight={1.45}>{m.text}</Text>
              </Box>
            </Box>
          ))}
        </VStack>
      </Box>
    </Box>
  );
}

/** Why a project can be trusted, derived from its own public history. */
export function TrustPanel({ projectEvents, pledgeEvents }: { projectEvents: AuditEvent[]; pledgeEvents: AuditEvent[] }) {
  const approval = projectEvents.find((e) => e.action === 'PROJECT_APPROVED');
  const payments = pledgeEvents.filter((e) => e.action === 'PAYMENT_CONFIRMED');
  const released = projectEvents.find((e) => e.action === 'FUNDS_RELEASED');

  const items = [
    { icon: LuBadgeCheck, done: true, title: 'Farmer verified', body: 'Identity and farm documents were reviewed before this project could be submitted.' },
    {
      icon: LuLandmark,
      done: Boolean(approval),
      title: approval ? `Approved by ${ROLE_LABEL[approval.actorRole as UserRole]?.toLowerCase() ?? 'a reviewer'}` : 'Awaiting approval',
      body: approval ? `Recorded as entry #${approval.seq}, ${timeAgo(approval.createdAt)}.` : 'An administrator or government official must approve it first.',
    },
    {
      icon: LuReceipt,
      done: payments.length > 0,
      title: payments.length ? `${payments.length} payment${payments.length > 1 ? 's' : ''} confirmed with references` : 'No payments confirmed yet',
      body: 'Pledges only count once the transfer reference is checked and recorded.',
    },
    {
      icon: LuCircleCheck,
      done: Boolean(released),
      title: released ? 'Funds delivered to the farmer' : 'Funds held until the goal is met',
      body: released ? `Payout recorded as entry #${released.seq}.` : 'Money goes to the farmer only once confirmed payments reach the goal.',
    },
  ];

  return (
    <VStack align="stretch" spacing={4}>
      {items.map((item) => (
        <HStack key={item.title} align="start" spacing={3.5}>
          <Flex w={9} h={9} borderRadius="lg" bg={item.done ? 'brand.50' : 'bg.subtle'} align="center" justify="center" flexShrink={0}>
            <Icon as={item.icon} boxSize={5} color={item.done ? 'brand.700' : 'text.muted'} />
          </Flex>
          <Box>
            <Text fontWeight={600} fontSize="sm" color={item.done ? 'text.primary' : 'text.secondary'}>{item.title}</Text>
            <Text fontSize="xs" color="text.muted" lineHeight="tall">{item.body}</Text>
          </Box>
        </HStack>
      ))}
      <HStack as={NextLink} href="/verify" spacing={2} pt={2} color="brand.700" fontSize="sm" fontWeight={600}>
        <Icon as={LuShieldCheck} />
        <Text>Check the whole record yourself</Text>
        <Icon as={LuArrowRight} />
      </HStack>
    </VStack>
  );
}
