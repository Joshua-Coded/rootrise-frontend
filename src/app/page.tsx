"use client";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LuArrowRight, LuBadgeCheck, LuFileCheck, LuHandCoins, LuLandmark, LuMessageSquare, LuPhone, LuShieldCheck, LuSprout, LuUsers,
} from "react-icons/lu";
import {
  Badge, Box, Button, Container, Flex, Grid, Heading, HStack, Icon, Image, SimpleGrid, Stack, Text, VStack,
} from "@chakra-ui/react";
import { AfricaMap } from "@/components/AfricaMap";
import { Reveal, TerraceArt, TopoPattern } from "@/components/art";
import { CountrySelect, Flag } from "@/components/geo";
import { ActivityFeed } from "@/components/journey";
import { ProjectCard } from "@/components/ProjectCard";
import { Eyebrow, Section, SiteLayout } from "@/components/ui";
import { api } from "@/lib/api";
import { AFRICAN_CODES, countryName } from "@/lib/countries";
import { compactMoney, shortHash } from "@/lib/format";

const PATHS = [
  {
    icon: LuHandCoins,
    who: 'Investors',
    title: 'Back a verified farm',
    steps: ['Pick a country and a project', 'Pledge in the local currency', 'Follow every step on the record'],
    cta: { label: 'Explore projects', href: '/projects' },
    tone: 'brand',
  },
  {
    icon: LuSprout,
    who: 'Farmers',
    title: 'Raise funds for your farm',
    steps: ['Create an account, or ask a field agent', 'Get verified once', 'Request funding for your next season'],
    cta: { label: 'Create an account', href: '/register' },
    tone: 'ochre',
  },
  {
    icon: LuUsers,
    who: 'Field agents',
    title: 'Bring your community in',
    steps: ['Register farmers with their consent', 'Submit their documents', 'Request funding on their behalf'],
    cta: { label: 'How agents work', href: '/how-it-works' },
    tone: 'earth',
  },
  {
    icon: LuLandmark,
    who: 'Governments & partners',
    title: 'Oversee with confidence',
    steps: ['Review projects in your area', 'Approve with a recorded reason', 'Audit the full public history'],
    cta: { label: 'See the public record', href: '/verify' },
    tone: 'ink',
  },
] as const;

const TONE = {
  brand: { bg: 'brand.50', fg: 'brand.700', ring: 'brand.200' },
  ochre: { bg: 'ochre.50', fg: 'ochre.600', ring: 'ochre.200' },
  earth: { bg: 'earth.50', fg: 'earth.500', ring: 'earth.100' },
  ink: { bg: 'ink.100', fg: 'ink.700', ring: 'ink.200' },
};

const STEPS = [
  { icon: LuBadgeCheck, title: 'Verify', body: 'A field agent or the farmer submits identity and farm documents. An administrator verifies them once.' },
  { icon: LuSprout, title: 'Request', body: 'The farmer, or their agent, describes what the money is for, how much is needed and by when.' },
  { icon: LuLandmark, title: 'Approve', body: 'An administrator or government official reviews the project before it opens to investors.' },
  { icon: LuHandCoins, title: 'Fund & deliver', body: 'Payments are confirmed with their reference, and funds go to the farmer once the goal is met.' },
];

function Hero() {
  const router = useRouter();
  const [country, setCountry] = useState<string | undefined>();
  const { data: verification } = useQuery({ queryKey: ['verify'], queryFn: api.verify });
  const chain = verification?.chain;

  return (
    <Box position="relative" bg="brand.900" overflow="hidden" minH={{ lg: 'calc(100vh - 64px)' }} display="flex" alignItems="center">
      {/* Photo on the right, fading into the green */}
      <Box position="absolute" inset={0} left={{ base: 0, lg: '42%' }}>
        <Image src="/images/rwanda-farmers.png" alt="" w="full" h="full" objectFit="cover" objectPosition="center 30%" opacity={{ base: 0.25, lg: 0.9 }} />
        <Box position="absolute" inset={0} bgGradient={{ base: 'linear(to-b, rgba(12,36,24,0.6), brand.900)', lg: 'linear(to-r, brand.900 0%, rgba(12,36,24,0.55) 35%, rgba(12,36,24,0.1) 70%, rgba(12,36,24,0.35) 100%)' }} />
      </Box>
      <TopoPattern />
      <Box position="absolute" top="-200px" left="-160px" w="600px" h="600px" borderRadius="full" bg="ochre.400" opacity={0.12} filter="blur(100px)" pointerEvents="none" />

      <Container maxW="7xl" position="relative" py={{ base: 14, md: 20 }}>
        <Grid templateColumns={{ base: '1fr', lg: '1.15fr 0.85fr' }} gap={{ base: 12, lg: 16 }} alignItems="center">
          <VStack align="start" spacing={7}>
            <HStack spacing={2} bg="whiteAlpha.100" border="1px solid" borderColor="whiteAlpha.200" borderRadius="full" pl={2} pr={4} py={1.5} backdropFilter="blur(8px)">
              <HStack spacing={-1.5}>
                {['NG', 'KE', 'GH', 'RW', 'ZA'].map((code) => (
                  <Box key={code} borderRadius="full" overflow="hidden" border="2px solid" borderColor="brand.900" w={5} h={5}>
                    <Image src={`/flags/${code}.svg`} alt="" w="full" h="full" objectFit="cover" />
                  </Box>
                ))}
              </HStack>
              <Text fontSize="xs" fontWeight={600} color="ink.100">Open to farmers in all {AFRICAN_CODES.length} African countries</Text>
            </HStack>

            <Heading as="h1" color="white" fontSize={{ base: '4xl', md: '6xl', xl: '72px' }} lineHeight={1.02} letterSpacing="-0.035em">
              Fund the farmers feeding Africa.{' '}
              <Text as="span" color="ochre.300" fontStyle="italic">Verify every step.</Text>
            </Heading>
            <Text fontSize={{ base: 'lg', md: 'xl' }} color="ink.200" lineHeight="tall" maxW="xl">
              RootRise connects verified smallholder farmers with investors anywhere in the world. Farmers join through field
              agents with any phone, and every approval and payment lands on a public record no one can rewrite.
            </Text>

            {/* The main way in: pick a country, see its projects */}
            <Box w="full" maxW="xl" bg="white" borderRadius="2xl" p={2} boxShadow="0 30px 60px rgba(0,0,0,0.35)">
              <Stack direction={{ base: 'column', sm: 'row' }} spacing={2}>
                <Box flex={1}>
                  <CountrySelect value={country} onChange={setCountry} allowAll size="lg" variant="ghost" placeholder="Where do you want to make a difference?" />
                </Box>
                <Button
                  size="lg"
                  rightIcon={<Icon as={LuArrowRight} />}
                  onClick={() => router.push(country ? `/projects?country=${country}` : '/projects')}
                >
                  Explore projects
                </Button>
              </Stack>
            </Box>
            <HStack spacing={6} color="ink.300" fontSize="sm" flexWrap="wrap" rowGap={2}>
              <Text>Are you a farmer?</Text>
              <Button as={NextLink} href="/register" variant="link" color="ochre.300" rightIcon={<Icon as={LuArrowRight} />}>Get verified</Button>
              <Button as={NextLink} href="/how-it-works" variant="link" color="ochre.300" rightIcon={<Icon as={LuArrowRight} />}>How it works</Button>
            </HStack>
          </VStack>

          {/* Live activity from the public log */}
          <Box
            bg="rgba(12, 36, 24, 0.72)"
            backdropFilter="blur(16px)"
            border="1px solid"
            borderColor="whiteAlpha.200"
            borderRadius="3xl"
            p={6}
            boxShadow="0 40px 80px rgba(0,0,0,0.35)"
            w="full"
            maxW="md"
            justifySelf={{ lg: 'end' }}
          >
            <HStack justify="space-between" mb={4}>
              <HStack spacing={2}>
                <Box position="relative" w={2.5} h={2.5}>
                  <Box position="absolute" inset={0} borderRadius="full" bg="green.300" />
                  <Box position="absolute" inset={0} borderRadius="full" bg="green.300" animation="ping 1.8s cubic-bezier(0,0,0.2,1) infinite" sx={{ '@keyframes ping': { '75%, 100%': { transform: 'scale(2.4)', opacity: 0 } } }} />
                </Box>
                <Text color="white" fontWeight={700} fontSize="sm">Live on RootRise</Text>
              </HStack>
              <Text fontSize="xs" color="ink.400">Public record</Text>
            </HStack>
            <ActivityFeed limit={5} dark />
            <Flex mt={4} pt={4} borderTop="1px solid" borderColor="whiteAlpha.100" align="center" gap={3}>
              <Icon as={LuShieldCheck} color={chain && !chain.valid ? 'red.300' : 'ochre.300'} boxSize={5} />
              <Box flex={1}>
                <Text fontSize="sm" color="white" fontWeight={600}>
                  {!chain ? 'Checking the record…' : chain.valid ? `${chain.events.toLocaleString()} decisions, all intact` : 'Record check failed'}
                </Text>
                {chain && chain.events > 0 && <Text fontSize="xs" color="ink.400" fontFamily="mono">head {shortHash(chain.headHash)}</Text>}
              </Box>
              <Button as={NextLink} href="/verify" size="xs" variant="unstyled" display="inline-flex" px={3} h={7} borderRadius="full" color="white" bg="whiteAlpha.200" _hover={{ bg: 'whiteAlpha.300' }}>Verify</Button>
            </Flex>
          </Box>
        </Grid>
      </Container>
    </Box>
  );
}

function StatsBand() {
  const { data } = useQuery({ queryKey: ['stats'], queryFn: api.stats });
  const top = data?.paidByCurrency[0];
  const items = [
    { label: 'Verified farmers', value: data ? data.verifiedFarmers.toLocaleString() : '—' },
    { label: 'Countries with farmers', value: data ? `${data.activeCountries} of ${AFRICAN_CODES.length}` : '—' },
    { label: 'Projects fully funded', value: data ? data.fundedProjects.toLocaleString() : '—' },
    {
      label: data && data.paidByCurrency.length > 1 ? `Confirmed payments, +${data.paidByCurrency.length - 1} more currencies` : 'Confirmed payments',
      value: top ? compactMoney(top.amount, top.currency) : '0',
    },
  ];
  return (
    <Container maxW="7xl" position="relative" mt={{ base: -6, md: -10 }} zIndex={2}>
      <SimpleGrid columns={{ base: 2, md: 4 }} bg="bg.surface" border="1px solid" borderColor="border.subtle" borderRadius="2xl" boxShadow="soft" overflow="hidden">
        {items.map((item, i) => (
          <VStack
            key={item.label}
            align="start"
            spacing={1}
            p={{ base: 5, md: 7 }}
            borderStyle="solid"
            borderColor="border.subtle"
            borderLeftWidth={{ base: i % 2 ? '1px' : 0, md: i ? '1px' : 0 }}
            borderTopWidth={{ base: i > 1 ? '1px' : 0, md: 0 }}
          >
            <Text fontFamily="heading" fontSize={{ base: '2xl', md: '4xl' }} lineHeight={1} className="tabular" whiteSpace="nowrap">{item.value}</Text>
            <Text fontSize="sm" color="text.muted">{item.label}</Text>
          </VStack>
        ))}
      </SimpleGrid>
      <Text fontSize="xs" color="text.muted" mt={3} textAlign="right">Live from the platform. Amounts are never added across currencies.</Text>
    </Container>
  );
}

function Paths() {
  return (
    <Section>
      <VStack spacing={3} mb={12} textAlign="center">
        <Eyebrow>Choose your path</Eyebrow>
        <Heading fontSize={{ base: '3xl', md: '5xl' }} maxW="3xl">Whoever you are, you know exactly what to do next.</Heading>
      </VStack>
      <SimpleGrid columns={{ base: 1, md: 2, xl: 4 }} spacing={5}>
        {PATHS.map((path, i) => {
          const tone = TONE[path.tone];
          return (
            <Reveal key={path.who} delay={i * 0.08} h="full">
              <VStack
                align="stretch"
                spacing={5}
                h="full"
                p={7}
                bg="bg.surface"
                border="1px solid"
                borderColor="border.subtle"
                borderRadius="2xl"
                transition="all 0.25s"
                _hover={{ borderColor: tone.ring, boxShadow: 'soft', transform: 'translateY(-4px)' }}
              >
                <Flex w={12} h={12} borderRadius="xl" bg={tone.bg} align="center" justify="center">
                  <Icon as={path.icon} boxSize={6} color={tone.fg} />
                </Flex>
                <Box>
                  <Text fontSize="xs" fontWeight={700} letterSpacing="0.1em" textTransform="uppercase" color={tone.fg}>{path.who}</Text>
                  <Heading as="h3" fontSize="2xl" mt={1}>{path.title}</Heading>
                </Box>
                <VStack align="stretch" spacing={2.5} flex={1}>
                  {path.steps.map((step, n) => (
                    <HStack key={step} spacing={3} align="start">
                      <Flex w={5} h={5} borderRadius="full" bg="bg.subtle" align="center" justify="center" flexShrink={0} mt={0.5}>
                        <Text fontSize="10px" fontWeight={700} color="text.muted">{n + 1}</Text>
                      </Flex>
                      <Text fontSize="sm" color="text.secondary">{step}</Text>
                    </HStack>
                  ))}
                </VStack>
                <Button as={NextLink} href={path.cta.href} variant="outline" rightIcon={<Icon as={LuArrowRight} />}>{path.cta.label}</Button>
              </VStack>
            </Reveal>
          );
        })}
      </SimpleGrid>
    </Section>
  );
}

function MapSection() {
  const router = useRouter();
  const { data } = useQuery({ queryKey: ['stats'], queryFn: api.stats });
  const active = (data?.byCountry ?? []).filter((c) => c.verifiedFarmers > 0 || c.openProjects > 0);

  return (
    <Box bg="bg.surface" borderY="1px solid" borderColor="border.subtle" py={{ base: 16, md: 24 }} position="relative" overflow="hidden">
      <TopoPattern color="rgba(47, 115, 80, 0.05)" />
      <Container maxW="7xl" position="relative">
        <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={{ base: 10, lg: 20 }} alignItems="center">
          <Reveal>
            <AfricaMap stats={data?.byCountry ?? []} onSelect={(code) => router.push(`/projects?country=${code}`)} />
            <HStack justify="center" spacing={5} mt={4} fontSize="xs" color="text.muted">
              <HStack spacing={1.5}><Box w={3} h={3} borderRadius="sm" bg="#EFE9DD" border="1px solid" borderColor="border.subtle" /><Text>Open to join</Text></HStack>
              <HStack spacing={1.5}><Box w={3} h={3} borderRadius="sm" bg="brand.300" /><Text>Verified farmers</Text></HStack>
              <HStack spacing={1.5}><Box w={3} h={3} borderRadius="full" bg="ochre.300" /><Text>Active now</Text></HStack>
            </HStack>
          </Reveal>
          <VStack align="start" spacing={6}>
            <Eyebrow>Across the continent</Eyebrow>
            <Heading fontSize={{ base: '3xl', md: '5xl' }}>One platform. Fifty-four countries. Every currency local.</Heading>
            <Text color="text.secondary" fontSize="lg" lineHeight="tall">
              A maize farmer in Malawi and a dairy cooperative in Kenya raise funds the same way, each in their own currency, with
              the same public record behind them. Tap a country on the map to see its projects.
            </Text>
            {active.length > 0 ? (
              <VStack align="stretch" spacing={2} w="full">
                {active.slice(0, 5).map((c) => (
                  <HStack
                    key={c.country}
                    as={NextLink}
                    href={`/projects?country=${c.country}`}
                    justify="space-between"
                    p={3.5}
                    borderRadius="xl"
                    border="1px solid"
                    borderColor="border.subtle"
                    bg="bg.canvas"
                    _hover={{ borderColor: 'brand.300', bg: 'brand.50' }}
                    transition="all 0.15s"
                  >
                    <HStack spacing={3}>
                      <Flag code={c.country} size={6} />
                      <Text fontWeight={600}>{countryName(c.country)}</Text>
                    </HStack>
                    <HStack spacing={2}>
                      <Badge colorScheme="green">{c.verifiedFarmers} verified</Badge>
                      {c.openProjects > 0 && <Badge colorScheme="yellow">{c.openProjects} open</Badge>}
                      <Icon as={LuArrowRight} color="text.muted" />
                    </HStack>
                  </HStack>
                ))}
              </VStack>
            ) : (
              <Box p={5} borderRadius="xl" bg="ochre.50" border="1px solid" borderColor="ochre.100">
                <Text fontWeight={600}>Be the first verified farmer in your country.</Text>
                <Text fontSize="sm" color="text.secondary">Registration is open across Africa.</Text>
              </Box>
            )}
          </VStack>
        </Grid>
      </Container>
    </Box>
  );
}

function HowItWorks() {
  return (
    <Section>
      <Grid templateColumns={{ base: '1fr', lg: '0.8fr 1.2fr' }} gap={{ base: 10, lg: 16 }} alignItems="start">
        <VStack align="start" spacing={4} position={{ lg: 'sticky' }} top={28}>
          <Eyebrow>How it works</Eyebrow>
          <Heading fontSize={{ base: '3xl', md: '5xl' }}>Four steps. Each one on the record.</Heading>
          <Text color="text.secondary" fontSize="lg" lineHeight="tall">
            Every project moves through the same stages, and every move is written to the public log with who made it and when.
          </Text>
          <Button as={NextLink} href="/how-it-works" variant="outline" rightIcon={<Icon as={LuArrowRight} />}>The full journey</Button>
        </VStack>
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
          {STEPS.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.08}>
              <Box p={7} bg="bg.surface" border="1px solid" borderColor="border.subtle" borderRadius="2xl" h="full" position="relative" overflow="hidden">
                <Text position="absolute" top={2} right={5} fontFamily="heading" fontSize="7xl" color="ink.100" lineHeight={1} userSelect="none">{i + 1}</Text>
                <Flex w={12} h={12} borderRadius="full" bg="brand.700" align="center" justify="center" position="relative">
                  <Icon as={step.icon} color="ochre.200" boxSize={5} />
                </Flex>
                <Heading as="h3" fontSize="2xl" mt={5} mb={2} position="relative">{step.title}</Heading>
                <Text color="text.secondary" lineHeight="tall" position="relative">{step.body}</Text>
              </Box>
            </Reveal>
          ))}
        </SimpleGrid>
      </Grid>
    </Section>
  );
}

const FIRST_STEPS = [
  { icon: LuSprout, tone: 'ochre', who: 'farmer', title: 'Farmers: get verified', body: 'Verify once, then request funding for your next season.', href: '/register' },
  { icon: LuUsers, tone: 'earth', who: 'agent', title: 'Field agents: register farmers', body: 'Bring farmers without smartphones onto the record, with their consent.', href: '/how-it-works' },
  { icon: LuHandCoins, tone: 'brand', who: 'investor', title: 'Investors: be ready to back them', body: 'Create an account now and pledge as soon as projects open.', href: '/register' },
] as const;

function OpenProjects() {
  const { data: projects } = useQuery({ queryKey: ['projects', 'APPROVED'], queryFn: () => api.projects({ status: 'APPROVED' }) });
  const featured = (projects ?? []).slice(0, 3);
  return (
    <Box bg="bg.subtle" py={{ base: 16, md: 24 }}>
      <Container maxW="7xl">
        <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ md: 'end' }} mb={10} spacing={4}>
          <VStack align="start" spacing={3}>
            <Eyebrow>Open for pledges</Eyebrow>
            <Heading fontSize={{ base: '3xl', md: '4xl' }}>Projects you can back today</Heading>
          </VStack>
          <Button as={NextLink} href="/projects" variant="outline" rightIcon={<Icon as={LuArrowRight} />}>All projects</Button>
        </Stack>
        {featured.length > 0 ? (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            {featured.map((project, i) => <Reveal key={project.id} delay={i * 0.08}><ProjectCard project={project} /></Reveal>)}
          </SimpleGrid>
        ) : (
          <Grid templateColumns={{ base: '1fr', lg: '0.9fr 1.1fr' }} bg="bg.surface" border="1px solid" borderColor="border.subtle" borderRadius="3xl" overflow="hidden">
            <Box position="relative" minH={{ base: '220px', lg: 'auto' }} bg="brand.800">
              <TerraceArt seed="first-projects" position="absolute" inset={0} />
              <Box position="absolute" inset={0} bgGradient="linear(to-t, rgba(12,36,24,0.85), rgba(12,36,24,0.1))" />
              <VStack position="absolute" left={{ base: 6, md: 8 }} right={{ base: 6, md: 8 }} bottom={{ base: 6, md: 8 }} align="start" spacing={2}>
                <Badge bg="ochre.300" color="ink.900" borderRadius="full" px={3} py={1} textTransform="none" fontSize="xs">Opening across Africa</Badge>
                <Heading color="white" fontSize={{ base: '2xl', md: '3xl' }}>The first projects are yours to start.</Heading>
              </VStack>
            </Box>
            <Box p={{ base: 6, md: 10 }}>
              <Text color="text.secondary" fontSize="lg" lineHeight="tall" mb={6}>
                No project is open for pledges yet. Each one appears here the moment it is approved, with its goal in the farmer&apos;s own currency.
              </Text>
              <VStack align="stretch" spacing={3}>
                {FIRST_STEPS.map((step) => (
                  <HStack key={step.who} as={NextLink} href={step.href} spacing={4} p={4} border="1px solid" borderColor="border.subtle" borderRadius="xl" _hover={{ borderColor: 'brand.300', bg: 'brand.50' }} transition="all 0.15s">
                    <Flex w={10} h={10} borderRadius="lg" bg={TONE[step.tone].bg} align="center" justify="center" flexShrink={0}>
                      <Icon as={step.icon} color={TONE[step.tone].fg} boxSize={5} />
                    </Flex>
                    <Box flex={1} minW={0}>
                      <Text fontWeight={700}>{step.title}</Text>
                      <Text fontSize="sm" color="text.secondary">{step.body}</Text>
                    </Box>
                    <Icon as={LuArrowRight} color="text.muted" />
                  </HStack>
                ))}
              </VStack>
            </Box>
          </Grid>
        )}
      </Container>
    </Box>
  );
}

// A basic feature phone showing the real RootRise USSD menu
function FeaturePhone() {
  return (
    <Box w="220px" bg="ink.800" borderRadius="36px" p={3.5} pb={6} boxShadow="0 30px 60px rgba(26,24,20,0.3), inset 0 0 0 2px rgba(255,255,255,0.06)" mx="auto">
      <Box w={12} h={1.5} bg="ink.600" borderRadius="full" mx="auto" mb={3} />
      <Box bg="#C9DDB0" borderRadius="lg" p={3.5} h="200px" fontFamily="mono" fontSize="11px" color="#1F2A14" lineHeight={1.55} boxShadow="inset 0 2px 6px rgba(0,0,0,0.25)">
        <Text fontSize="10px" opacity={0.7} mb={2}>USSD</Text>
        <Text>Hello Amina! RootRise</Text>
        <Text>1. My verification</Text>
        <Text>2. My projects</Text>
        <Box borderTop="1px dashed" borderColor="rgba(31,42,20,0.4)" mt={3} pt={2}>
          <Text>#14 open for funding:</Text>
          <Text>180,000/250,000 KES</Text>
        </Box>
      </Box>
      <SimpleGrid columns={3} spacing={2} mt={4} px={1}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((key) => (
          <Flex key={key} h={7} bg="ink.700" borderRadius="md" align="center" justify="center">
            <Text fontSize="xs" color="ink.300" fontWeight={600}>{key}</Text>
          </Flex>
        ))}
      </SimpleGrid>
    </Box>
  );
}

function Access() {
  return (
    <Section>
      <Grid templateColumns={{ base: '1fr', lg: '0.9fr 1.1fr' }} gap={{ base: 12, lg: 20 }} alignItems="center">
        <Box position="relative">
          <Box position="absolute" inset="10% 5%" borderRadius="full" bg="ochre.100" filter="blur(40px)" />
          <Box position="relative">
            <FeaturePhone />
            <Text fontSize="xs" color="text.muted" textAlign="center" mt={4}>Illustration of the USSD menu a farmer sees on any phone</Text>
          </Box>
        </Box>
        <VStack align="start" spacing={6}>
          <Eyebrow>Built for every farmer</Eyebrow>
          <Heading fontSize={{ base: '3xl', md: '5xl' }}>No smartphone? No problem.</Heading>
          <Text color="text.secondary" fontSize="lg" lineHeight="tall">
            Most smallholder farmers use basic phones. RootRise is designed around that: people do the onboarding, and updates
            arrive by text message.
          </Text>
          <VStack align="stretch" spacing={3} w="full">
            {[
              { icon: LuUsers, title: 'Field agents', body: 'Cooperative officers register farmers in person, record consent and submit documents.' },
              { icon: LuMessageSquare, title: 'SMS updates', body: 'A text when a farmer is verified, a project approved, funded and when money is sent.' },
              { icon: LuPhone, title: 'USSD on any phone', body: 'Dial a short code to check status. No data, no app, no smartphone.' },
            ].map((item) => (
              <HStack key={item.title} align="start" spacing={4} p={5} bg="bg.surface" border="1px solid" borderColor="border.subtle" borderRadius="xl">
                <Flex w={10} h={10} borderRadius="lg" bg="ochre.50" align="center" justify="center" flexShrink={0}>
                  <Icon as={item.icon} color="ochre.600" boxSize={5} />
                </Flex>
                <Box>
                  <Text fontWeight={700}>{item.title}</Text>
                  <Text fontSize="sm" color="text.secondary">{item.body}</Text>
                </Box>
              </HStack>
            ))}
          </VStack>
        </VStack>
      </Grid>
    </Section>
  );
}

function ChainVisual() {
  const blocks = [
    { seq: 41, action: 'Farmer verified', hash: '9f2c…a71e' },
    { seq: 42, action: 'Project approved', hash: '4be0…19c3' },
    { seq: 43, action: 'Payment confirmed', hash: 'd7a5…6f20' },
  ];
  return (
    <VStack spacing={0} align="stretch" maxW="sm" w="full" mx="auto">
      {blocks.map((block, i) => (
        <Box key={block.seq}>
          <Box bg="whiteAlpha.100" border="1px solid" borderColor="whiteAlpha.200" borderRadius="xl" p={4} backdropFilter="blur(6px)">
            <HStack justify="space-between">
              <Text fontSize="sm" fontWeight={600} color="white">{block.action}</Text>
              <Text fontFamily="mono" fontSize="xs" color="ochre.300">#{block.seq}</Text>
            </HStack>
            <Text fontFamily="mono" fontSize="xs" color="ink.300" mt={1}>
              {i === 0 ? 'prev 1c8d…03b9' : `prev ${blocks[i - 1].hash}`} → {block.hash}
            </Text>
          </Box>
          {i < blocks.length - 1 && <Box w="1px" h={5} bg="whiteAlpha.300" mx="auto" />}
        </Box>
      ))}
      <Box w="1px" h={5} bg="ochre.300" mx="auto" />
      <Box bg="ochre.300" color="brand.900" borderRadius="xl" p={4} textAlign="center">
        <Text fontSize="sm" fontWeight={700}>Anchored on a public blockchain</Text>
        <Text fontSize="xs" mt={0.5}>Head hash published, so history cannot be rewritten</Text>
      </Box>
      <Text fontSize="xs" color="ink.400" textAlign="center" mt={3}>Illustration of how entries link together</Text>
    </VStack>
  );
}

function Verifiable() {
  return (
    <Box bg="brand.900" color="white" py={{ base: 16, md: 24 }} position="relative" overflow="hidden">
      <TopoPattern />
      <Box position="absolute" bottom="-200px" right="-100px" w="560px" h="560px" borderRadius="full" bg="ochre.400" opacity={0.1} filter="blur(80px)" />
      <Container maxW="7xl" position="relative">
        <Grid templateColumns={{ base: '1fr', lg: '1.1fr 0.9fr' }} gap={{ base: 12, lg: 20 }} alignItems="center">
          <VStack align="start" spacing={6}>
            <Eyebrow color="ochre.300">Verifiable by design</Eyebrow>
            <Heading fontSize={{ base: '3xl', md: '5xl' }} color="white">Every decision leaves a mark that cannot be erased.</Heading>
            <Text color="ink.300" fontSize="lg" lineHeight="tall">
              Each verification, approval, payment and payout becomes an entry in an append-only log. Every entry carries a
              fingerprint of the one before it, so changing anything in the past breaks everything after. The latest fingerprint
              is published to a public blockchain, where no one, including RootRise, can alter it.
            </Text>
            <HStack spacing={6} color="ink.200" flexWrap="wrap" rowGap={3}>
              <HStack spacing={2}><Icon as={LuFileCheck} color="ochre.300" /><Text fontSize="sm">Append-only database log</Text></HStack>
              <HStack spacing={2}><Icon as={LuShieldCheck} color="ochre.300" /><Text fontSize="sm">Open to anyone to verify</Text></HStack>
            </HStack>
            <Button as={NextLink} href="/verify" variant="accent" size="lg" rightIcon={<Icon as={LuArrowRight} />}>Verify the records yourself</Button>
          </VStack>
          <ChainVisual />
        </Grid>
      </Container>
    </Box>
  );
}

export default function HomePage() {
  return (
    <SiteLayout>
      <Hero />
      <StatsBand />
      <Paths />
      <MapSection />
      <HowItWorks />
      <OpenProjects />
      <Access />
      <Verifiable />
      <Container maxW="7xl" mt={24}>
        <Box bg="ochre.50" border="1px solid" borderColor="ochre.100" borderRadius="3xl" px={{ base: 6, md: 16 }} py={{ base: 12, md: 16 }} position="relative" overflow="hidden">
          <TerraceArt seed="grow-something" position="absolute" right={0} bottom={0} w={{ base: '0', lg: '440px' }} h="100%" opacity={0.4} style={{ maskImage: 'linear-gradient(to left, black 30%, transparent)', WebkitMaskImage: 'linear-gradient(to left, black 30%, transparent)' }} />
          <Stack direction={{ base: 'column', lg: 'row' }} justify="space-between" align={{ lg: 'center' }} spacing={8} position="relative">
            <VStack align="start" spacing={3} maxW="2xl">
              <Heading fontSize={{ base: '3xl', md: '4xl' }}>Grow something you can see.</Heading>
              <Text color="text.secondary" fontSize="lg">Back a verified farm anywhere in Africa, or start the verification process as a farmer.</Text>
            </VStack>
            <Stack direction={{ base: 'column', sm: 'row' }} spacing={3}>
              <Button as={NextLink} href="/register" size="lg">Create an account</Button>
              <Button as={NextLink} href="/projects" size="lg" variant="outline">Explore projects</Button>
            </Stack>
          </Stack>
        </Box>
      </Container>
    </SiteLayout>
  );
}
