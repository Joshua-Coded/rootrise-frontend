"use client";
import NextLink from "next/link";
import { LuArrowRight, LuEye, LuHandshake, LuQuote, LuSprout, LuUsers } from "react-icons/lu";
import { Box, Button, Container, Flex, Grid, Heading, HStack, Icon, Image, SimpleGrid, Stack, Text, VStack } from "@chakra-ui/react";
import { Reveal, TerraceArt, TopoPattern } from "@/components/art";
import { Eyebrow, PageHeader, Section, SiteLayout } from "@/components/ui";

// Facts about how the platform is built, rather than outside statistics
const FACTS = [
  { number: '54', label: 'African countries where farmers can register' },
  { number: 'Local', label: 'currency for every project, from KES to NGN to ZAR' },
  { number: 'Any phone', label: 'farmers follow progress by SMS and USSD' },
  { number: 'Every', label: 'approval, payment and payout on the public record' },
];

const VALUES = [
  { icon: LuSprout, title: 'Farmers first', body: 'Designed around farmers with basic phones, not around the people who already have access to finance.' },
  { icon: LuEye, title: 'Open by default', body: 'Decisions are recorded where anyone can inspect them. Personal details stay private; the decisions do not.' },
  { icon: LuHandshake, title: 'Earned trust', body: 'We would rather prove than promise. Every approval and every payment can be traced through the public log.' },
  { icon: LuUsers, title: 'People on the ground', body: 'Field agents and cooperatives are part of the system, because trust in rural finance is built in person.' },
];

const PHASES = [
  {
    label: 'Built',
    title: 'Verified funding with a public record',
    points: ['Farmer verification with document review', 'Field agent onboarding with recorded consent', 'Project approval by administrators and officials', 'Tamper-evident log anchored on-chain'],
  },
  {
    label: 'Next',
    title: 'Money and access at scale',
    points: ['Mobile money collections and payouts', 'Live USSD short codes with mobile networks', 'Pilots with farmer cooperatives'],
  },
  {
    label: 'Later',
    title: 'Records that open doors',
    points: ['Repayment and performance histories', 'Reputation built from verified records', 'Data that lenders and partners can rely on'],
  },
];

export default function AboutPage() {
  return (
    <SiteLayout>
      <PageHeader
        art={<Image src="/images/rwanda-farmers.png" alt="" w="full" h="full" objectFit="cover" objectPosition="center 30%" />}
        crumbs={[{ label: 'About' }]}
        eyebrow="Our mission"
        title="Finance that farmers can reach, and everyone can check."
        description="RootRise Africa Technologies connects verified farmers across Africa with people anywhere who want to fund them. We build the bridge, and we make every plank of it visible."
        actions={
          <>
            <Button as={NextLink} href="/projects" variant="accent" size="lg" rightIcon={<Icon as={LuArrowRight} />}>Explore projects</Button>
            <Button as={NextLink} href="/how-it-works" variant="light" size="lg">How it works</Button>
          </>
        }
      />

      {/* Mission statement */}
      <Section>
        <Grid templateColumns={{ base: '1fr', lg: '0.35fr 1fr' }} gap={{ base: 6, lg: 16 }} alignItems="start">
          <Flex w={16} h={16} borderRadius="2xl" bg="ochre.50" align="center" justify="center">
            <Icon as={LuQuote} boxSize={8} color="ochre.500" />
          </Flex>
          <Reveal>
            <Text fontFamily="heading" fontSize={{ base: '2xl', md: '4xl' }} lineHeight={1.3} letterSpacing="-0.02em">
              Smallholder farmers grow much of what Africa eats, yet capital rarely reaches the farm gate. When it does, nobody can
              easily see where it went. <Text as="span" color="brand.600">We think both problems have the same answer: put every decision
              where anyone can check it.</Text>
            </Text>
          </Reveal>
        </Grid>
      </Section>

      {/* Facts */}
      <Box bg="bg.surface" borderY="1px solid" borderColor="border.subtle">
        <Container maxW="7xl" py={{ base: 12, md: 16 }}>
          <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={0}>
            {FACTS.map((fact, i) => (
              <Reveal key={fact.label} delay={i * 0.06}>
                <VStack align="start" spacing={2} px={{ base: 0, lg: 8 }} py={{ base: 5, lg: 0 }} borderLeft={{ lg: i ? '1px solid' : 'none' }} borderColor="border.subtle" h="full">
                  <Text fontFamily="heading" fontSize={{ base: '4xl', md: '5xl' }} lineHeight={1} color="brand.700">{fact.number}</Text>
                  <Text color="text.secondary">{fact.label}</Text>
                </VStack>
              </Reveal>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* Challenge and approach */}
      <Section>
        <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={{ base: 10, lg: 16 }}>
          <Reveal>
            <Box p={{ base: 7, md: 10 }} borderRadius="3xl" bg="bg.surface" border="1px solid" borderColor="border.subtle" h="full">
              <Eyebrow>The challenge</Eyebrow>
              <Heading fontSize={{ base: '2xl', md: '3xl' }} mt={3} mb={5}>Capital rarely reaches the farm gate.</Heading>
              <VStack align="start" spacing={4} color="text.secondary" lineHeight="tall">
                <Text>Banks are often out of reach, loan processes are opaque, and many farmers have no smartphone or formal credit history.</Text>
                <Text>At the same time, people who want to fund sustainable agriculture have no reliable way to know that their money reached a real farmer, or what happened next.</Text>
              </VStack>
            </Box>
          </Reveal>
          <Reveal delay={0.08}>
            <Box p={{ base: 7, md: 10 }} borderRadius="3xl" bg="brand.900" color="white" position="relative" overflow="hidden" h="full">
              <TopoPattern />
              <Box position="relative">
                <Eyebrow color="ochre.300">Our approach</Eyebrow>
                <Heading fontSize={{ base: '2xl', md: '3xl' }} mt={3} mb={5} color="white">People to onboard, records to prove.</Heading>
                <VStack align="start" spacing={4} color="ink.200" lineHeight="tall">
                  <Text>Field agents register farmers in person and help them through verification. Reviewers approve each project before it opens to investors.</Text>
                  <Text>Every step, payment, payout and refund is written to an append-only log, sealed entry by entry and anchored on a public blockchain.</Text>
                </VStack>
                <Button as={NextLink} href="/verify" variant="accent" mt={6} rightIcon={<Icon as={LuArrowRight} />}>See the public record</Button>
              </Box>
            </Box>
          </Reveal>
        </Grid>
      </Section>

      {/* Values */}
      <Section bg="bg.surface">
        <VStack align="start" spacing={3} mb={12}>
          <Eyebrow>What we value</Eyebrow>
          <Heading fontSize={{ base: '3xl', md: '5xl' }}>Principles we build by</Heading>
        </VStack>
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={5}>
          {VALUES.map((value, i) => (
            <Reveal key={value.title} delay={i * 0.06}>
              <VStack align="start" spacing={4} p={7} h="full" borderRadius="2xl" border="1px solid" borderColor="border.subtle" bg="bg.canvas" transition="all 0.2s" _hover={{ borderColor: 'ochre.200', transform: 'translateY(-3px)' }}>
                <Flex w={12} h={12} borderRadius="xl" bg="ochre.50" align="center" justify="center">
                  <Icon as={value.icon} color="ochre.600" boxSize={6} />
                </Flex>
                <Heading as="h3" fontSize="xl">{value.title}</Heading>
                <Text color="text.secondary" lineHeight="tall">{value.body}</Text>
              </VStack>
            </Reveal>
          ))}
        </SimpleGrid>
      </Section>

      {/* Roadmap as a timeline */}
      <Section>
        <VStack align="start" spacing={3} mb={14}>
          <Eyebrow>Roadmap</Eyebrow>
          <Heading fontSize={{ base: '3xl', md: '5xl' }}>Where we are, and where we are going</Heading>
        </VStack>
        <Box position="relative">
          <Box display={{ base: 'none', lg: 'block' }} position="absolute" top="22px" left="22px" right="10%" h="3px" bg="border.subtle" />
          <Box display={{ base: 'none', lg: 'block' }} position="absolute" top="22px" left="22px" w="33%" h="3px" bg="brand.600" />
          <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={{ base: 8, lg: 8 }}>
            {PHASES.map((phase, i) => (
              <Reveal key={phase.label} delay={i * 0.1}>
                <VStack align="start" spacing={5}>
                  <Flex w={12} h={12} borderRadius="full" align="center" justify="center" bg={i === 0 ? 'brand.600' : 'bg.surface'} border="3px solid" borderColor={i === 0 ? 'brand.600' : 'border.strong'} position="relative" boxShadow="0 0 0 6px var(--chakra-colors-bg-canvas)">
                    <Text fontWeight={700} color={i === 0 ? 'white' : 'text.muted'}>{i + 1}</Text>
                  </Flex>
                  <Box p={7} borderRadius="2xl" bg={i === 0 ? 'brand.900' : 'bg.surface'} border="1px solid" borderColor={i === 0 ? 'brand.900' : 'border.subtle'} w="full" position="relative" overflow="hidden">
                    {i === 0 && <TopoPattern />}
                    <Box position="relative">
                      <Text fontSize="xs" fontWeight={700} letterSpacing="0.12em" textTransform="uppercase" color={i === 0 ? 'ochre.300' : 'ochre.600'}>{phase.label}</Text>
                      <Heading as="h3" fontSize="2xl" mt={2} mb={4} color={i === 0 ? 'white' : 'text.primary'}>{phase.title}</Heading>
                      <VStack align="start" spacing={2.5}>
                        {phase.points.map((point) => (
                          <HStack key={point} align="start" spacing={3}>
                            <Box w={1.5} h={1.5} borderRadius="full" bg={i === 0 ? 'ochre.300' : 'brand.500'} mt={2.5} flexShrink={0} />
                            <Text color={i === 0 ? 'ink.200' : 'text.secondary'}>{point}</Text>
                          </HStack>
                        ))}
                      </VStack>
                    </Box>
                  </Box>
                </VStack>
              </Reveal>
            ))}
          </SimpleGrid>
        </Box>
      </Section>

      <Container maxW="7xl">
        <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ md: 'center' }} spacing={6} bg="ochre.50" border="1px solid" borderColor="ochre.100" borderRadius="3xl" p={{ base: 8, md: 12 }} position="relative" overflow="hidden">
          <TerraceArt seed="about-cta" position="absolute" right={0} bottom={0} w={{ base: 0, lg: '400px' }} h="100%" opacity={0.35} style={{ maskImage: 'linear-gradient(to left, black 30%, transparent)', WebkitMaskImage: 'linear-gradient(to left, black 30%, transparent)' }} />
          <Heading fontSize={{ base: '2xl', md: '3xl' }} maxW="xl" position="relative">Help a verified farm grow, and watch every step.</Heading>
          <HStack spacing={3} position="relative">
            <Button as={NextLink} href="/projects" size="lg">Explore projects</Button>
            <Button as={NextLink} href="/register" size="lg" variant="outline">Create an account</Button>
          </HStack>
        </Stack>
      </Container>
    </SiteLayout>
  );
}
