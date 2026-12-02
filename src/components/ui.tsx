"use client";

import NextLink from "next/link";
import { ReactNode } from "react";
import type { IconType } from "react-icons";
import { LuChevronRight, LuLock } from "react-icons/lu";
import { TerraceArt, TopoPattern } from "@/components/art";
import { Badge, Box, Button, Container, Flex, Heading, HStack, Icon, Link, Spinner, Stack, Text, VStack } from "@chakra-ui/react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/format";

// components/ui.tsx - layout and building blocks shared across pages

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <Flex direction="column" minH="100vh">
      <Navbar />
      <Box as="main" flex={1}>{children}</Box>
      <Footer />
    </Flex>
  );
}

export function Eyebrow({ children, color = 'ochre.600' }: { children: ReactNode; color?: string }) {
  return (
    <Text fontSize="xs" fontWeight={700} letterSpacing="0.12em" textTransform="uppercase" color={color}>
      {children}
    </Text>
  );
}

export interface HeaderStat {
  label: string;
  value: ReactNode;
}

/**
 * The header every inner page opens with: dark band, contour texture, a landscape filling the right side,
 * optional breadcrumbs, actions and live stat chips.
 */
export function PageHeader({ eyebrow, title, description, actions, art, stats, crumbs, children }: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  art?: ReactNode;
  stats?: HeaderStat[];
  crumbs?: { label: string; href?: string }[];
  children?: ReactNode;
}) {
  return (
    <Box position="relative" bg="brand.900" overflow="hidden">
      {/* Landscape on the right, fading into the green */}
      <Box
        position="absolute"
        top={0}
        right={0}
        bottom={0}
        w={{ base: '100%', md: '60%' }}
        opacity={{ base: 0.18, md: 0.95 }}
      >
        {art ?? <TerraceArt seed={typeof title === 'string' ? title : 'header'} w="full" h="full" />}
        <Box position="absolute" inset={0} bgGradient="linear(to-t, rgba(12,36,24,0.55), transparent 40%)" />
      </Box>
      {/* A soft wash so the landscape melts into the green instead of starting at a hard edge */}
      <Box position="absolute" inset={0} bgGradient={{ base: 'none', md: 'linear(to-r, brand.900 40%, rgba(12,36,24,0.85) 52%, rgba(12,36,24,0.35) 68%, transparent 85%)' }} pointerEvents="none" />
      <TopoPattern />
      <Box position="absolute" top="-160px" left="-120px" w="480px" h="480px" borderRadius="full" bg="ochre.400" opacity={0.1} filter="blur(80px)" pointerEvents="none" />

      <Container maxW="7xl" position="relative" pt={{ base: 8, md: 10 }} pb={{ base: 10, md: 14 }}>
        {crumbs && (
          <HStack spacing={1.5} mb={8} fontSize="sm" color="ink.400" flexWrap="wrap">
            <Link as={NextLink} href="/" _hover={{ color: 'white' }}>Home</Link>
            {crumbs.map((crumb) => (
              <HStack key={crumb.label} spacing={1.5}>
                <Icon as={LuChevronRight} boxSize={3.5} />
                {crumb.href ? (
                  <Link as={NextLink} href={crumb.href} _hover={{ color: 'white' }}>{crumb.label}</Link>
                ) : (
                  <Text color="ink.200">{crumb.label}</Text>
                )}
              </HStack>
            ))}
          </HStack>
        )}
        <VStack align="start" spacing={5} maxW={{ base: 'full', md: '58%' }} pt={crumbs ? 0 : { base: 4, md: 8 }}>
          {eyebrow && (typeof eyebrow === 'string' ? <Eyebrow color="ochre.300">{eyebrow}</Eyebrow> : eyebrow)}
          <Heading as="h1" fontSize={{ base: '4xl', md: '6xl' }} color="white" letterSpacing="-0.03em" lineHeight={1.02}>{title}</Heading>
          {description && <Text color="ink.200" fontSize={{ base: 'md', md: 'xl' }} lineHeight="tall" maxW="2xl">{description}</Text>}
          {actions && <Stack direction={{ base: 'column', sm: 'row' }} spacing={3} pt={2}>{actions}</Stack>}
        </VStack>
        {stats && stats.length > 0 && (
          <Flex mt={{ base: 8, md: 12 }} gap={3} flexWrap="wrap">
            {stats.map((stat) => (
              <Box
                key={stat.label}
                bg="whiteAlpha.100"
                border="1px solid"
                borderColor="whiteAlpha.200"
                backdropFilter="blur(10px)"
                borderRadius="xl"
                px={5}
                py={3.5}
                minW="150px"
              >
                <Text fontFamily="heading" fontSize={{ base: 'xl', md: '2xl' }} color="white" lineHeight={1.1} className="tabular" whiteSpace="nowrap">{stat.value}</Text>
                <Text fontSize="xs" color="ink.300" mt={1}>{stat.label}</Text>
              </Box>
            ))}
          </Flex>
        )}
        {children}
      </Container>
    </Box>
  );
}

// The landscape for a page header, unique to its seed
export function HeaderArt({ seed }: { seed: string }) {
  return <TerraceArt seed={seed} w="full" h="full" />;
}

export function Section({ children, py = { base: 16, md: 24 }, bg }: { children: ReactNode; py?: object | number; bg?: string }) {
  return (
    <Box as="section" py={py} bg={bg}>
      <Container maxW="7xl">{children}</Container>
    </Box>
  );
}

/**
 * A surface card. With `title`, it gets a consistent header row (title, optional subtitle and action).
 */
export function Panel({ children, p = { base: 5, md: 7 }, title, subtitle, action, ...rest }: {
  children: ReactNode;
  p?: object | number;
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
} & Record<string, unknown>) {
  return (
    <Box bg="bg.surface" border="1px solid" borderColor="border.subtle" borderRadius="2xl" p={p} boxShadow="0 1px 2px rgba(26,24,20,0.03)" {...rest}>
      {title && (
        <HStack justify="space-between" align="start" mb={6} spacing={4}>
          <Box>
            <Heading size="md">{title}</Heading>
            {subtitle && <Text fontSize="sm" color="text.muted" mt={1}>{subtitle}</Text>}
          </Box>
          {action}
        </HStack>
      )}
      {children}
    </Box>
  );
}

export function StatusBadge({ tone }: { tone: { label: string; color: string } }) {
  return <Badge colorScheme={tone.color}>{tone.label}</Badge>;
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <VStack spacing={3} py={12} px={6} textAlign="center" border="1px dashed" borderColor="border.strong" borderRadius="2xl" bg="bg.surface">
      <Box w="140px" h="80px" borderRadius="xl" overflow="hidden" mb={2} boxShadow="soft">
        <TerraceArt seed={title} w="full" h="full" />
      </Box>
      <Heading size="md">{title}</Heading>
      {description && <Text color="text.secondary" maxW="md">{description}</Text>}
      {action}
    </VStack>
  );
}

export function Loading() {
  return (
    <Flex justify="center" py={16}>
      <Spinner color="brand.600" thickness="3px" />
    </Flex>
  );
}

const TONES = {
  green: { bg: 'brand.50', fg: 'brand.700' },
  ochre: { bg: 'ochre.50', fg: 'ochre.600' },
  earth: { bg: 'earth.50', fg: 'earth.500' },
  ink: { bg: 'ink.100', fg: 'ink.600' },
};

export function Metric({ label, value, hint, icon, tone = 'green' }: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: IconType;
  tone?: keyof typeof TONES;
}) {
  return (
    <VStack align="start" spacing={1}>
      {icon && (
        <Flex w={10} h={10} borderRadius="xl" bg={TONES[tone].bg} align="center" justify="center" mb={2}>
          <Icon as={icon} boxSize={5} color={TONES[tone].fg} />
        </Flex>
      )}
      <Text fontSize="sm" color="text.muted">{label}</Text>
      <Text fontFamily="heading" fontSize={{ base: 'xl', md: '2xl' }} fontWeight={500} className="tabular" lineHeight={1.15} whiteSpace="nowrap">{value}</Text>
      {hint && <Text fontSize="xs" color="text.muted">{hint}</Text>}
    </VStack>
  );
}

const TILE = {
  green: { bg: 'linear(135deg, brand.50, white)', ring: 'brand.100', fg: 'brand.700', glow: 'brand.200' },
  ochre: { bg: 'linear(135deg, ochre.50, white)', ring: 'ochre.100', fg: 'ochre.600', glow: 'ochre.200' },
  earth: { bg: 'linear(135deg, earth.50, white)', ring: 'earth.100', fg: 'earth.500', glow: 'earth.100' },
  ink: { bg: 'linear(135deg, ink.100, white)', ring: 'ink.200', fg: 'ink.700', glow: 'ink.200' },
};

/** A coloured statistic tile: tinted surface, icon, large figure and an optional hint. */
export function StatTile({ label, value, hint, icon, tone = 'green' }: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: IconType;
  tone?: keyof typeof TILE;
}) {
  const t = TILE[tone];
  return (
    <Box position="relative" overflow="hidden" borderRadius="2xl" border="1px solid" borderColor={t.ring} bgGradient={t.bg} p={{ base: 5, md: 6 }}>
      <Box position="absolute" top="-40px" right="-40px" w="120px" h="120px" borderRadius="full" bg={t.glow} opacity={0.5} filter="blur(30px)" />
      <HStack justify="space-between" align="start" position="relative">
        <Text fontSize="sm" color="text.secondary" fontWeight={500}>{label}</Text>
        <Flex w={9} h={9} borderRadius="lg" bg="white" boxShadow="0 1px 2px rgba(0,0,0,0.06)" align="center" justify="center">
          <Icon as={icon} boxSize={5} color={t.fg} />
        </Flex>
      </HStack>
      <Text position="relative" fontFamily="heading" fontSize={{ base: '2xl', md: '3xl' }} lineHeight={1.1} mt={4} className="tabular" whiteSpace="nowrap">{value}</Text>
      {hint && <Text position="relative" fontSize="xs" color="text.muted" mt={1}>{hint}</Text>}
    </Box>
  );
}

/** A tinted icon tile, used beside headings and in lists */
export function IconTile({ icon, tone = 'green', size = 10 }: { icon: IconType; tone?: keyof typeof TONES; size?: number }) {
  return (
    <Flex w={size} h={size} borderRadius="xl" bg={TONES[tone].bg} align="center" justify="center" flexShrink={0}>
      <Icon as={icon} boxSize={size / 2} color={TONES[tone].fg} />
    </Flex>
  );
}

// Shows its children only to signed-in users with one of the roles; explains otherwise
export function RequireRole({ roles, children, allowPending = false }: { roles: UserRole[]; children: ReactNode; allowPending?: boolean }) {
  const { profile, isLoading } = useAuth();
  if (isLoading) return <Loading />;
  if (!profile || !roles.includes(profile.role)) {
    return (
      <Container maxW="lg" py={20}>
        <VStack spacing={4} textAlign="center">
          <Flex w={12} h={12} borderRadius="full" bg="brand.50" align="center" justify="center">
            <Icon as={LuLock} color="brand.700" boxSize={5} />
          </Flex>
          <Heading size="lg">{profile ? 'Not available for your account' : 'Sign in to continue'}</Heading>
          <Text color="text.secondary">
            {profile
              ? `This area is for ${roles.map((r) => ROLE_LABEL[r].toLowerCase()).join(' or ')} accounts. You are signed in as ${ROLE_LABEL[profile.role].toLowerCase()}.`
              : 'You need an Imbuto account to see this page.'}
          </Text>
          {!profile && <Button as={NextLink} href="/login">Sign in</Button>}
        </VStack>
      </Container>
    );
  }
  // A requested role works only once an admin approves it
  if (!allowPending && profile.roleStatus && profile.roleStatus !== 'ACTIVE') {
    const pending = profile.roleStatus === 'PENDING';
    return (
      <Container maxW="lg" py={20}>
        <VStack spacing={4} textAlign="center">
          <Flex w={12} h={12} borderRadius="full" bg="ochre.50" align="center" justify="center">
            <Icon as={LuLock} color="ochre.600" boxSize={5} />
          </Flex>
          <Heading size="lg">{pending ? 'Waiting for approval' : 'Request not approved'}</Heading>
          <Text color="text.secondary">
            {pending
              ? `Your request to join as ${ROLE_LABEL[profile.role].toLowerCase()} is with an Imbuto administrator. Your tools appear here once it is approved.`
              : `Your request to join as ${ROLE_LABEL[profile.role].toLowerCase()} was not approved. Contact an Imbuto administrator if you think this is a mistake.`}
          </Text>
        </VStack>
      </Container>
    );
  }
  return <>{children}</>;
}
