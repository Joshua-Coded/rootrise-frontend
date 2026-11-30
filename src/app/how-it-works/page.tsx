"use client";
import NextLink from "next/link";
import { useState } from "react";
import type { IconType } from "react-icons";
import {
  LuArrowRight, LuBadgeCheck, LuClipboardCheck, LuEye, LuFileText, LuHandCoins, LuLandmark, LuMessageSquare, LuPhone, LuReceipt,
  LuRefreshCw, LuSearch, LuShieldCheck, LuSprout, LuUserPlus, LuUsers, LuWallet,
} from "react-icons/lu";
import {
  Accordion, AccordionButton, AccordionIcon, AccordionItem, AccordionPanel, Box, Button, Container, Flex, Grid, Heading, HStack, Icon,
  SimpleGrid, Text, VStack,
} from "@chakra-ui/react";
import { Reveal, TopoPattern } from "@/components/art";
import { LifecycleStepper } from "@/components/journey";
import { SmsThread } from "@/components/showcase";
import { Eyebrow, HeaderArt, PageHeader, Section, SiteLayout } from "@/components/ui";

type Step = { icon: IconType; title: string; body: string };

const ROLES: { key: string; label: string; icon: IconType; intro: string; steps: Step[]; cta: { label: string; href: string } }[] = [
  {
    key: 'farmer',
    label: 'Farmers',
    icon: LuSprout,
    intro: 'From your first conversation with a field agent to money arriving on your phone.',
    steps: [
      { icon: LuUserPlus, title: 'Join through an agent, or online', body: 'A field agent registers you in person and records your consent. With a smartphone, you can sign up yourself.' },
      { icon: LuFileText, title: 'Share your documents once', body: 'A national ID and a land or cooperative certificate. A photo from any camera phone is enough.' },
      { icon: LuBadgeCheck, title: 'Get verified', body: 'An administrator reviews your documents. You get an SMS with the decision, and the reason if it is a no.' },
      { icon: LuSprout, title: 'Request funding', body: 'Say what you need, how much in your local currency, and by when. A reviewer approves it before investors see it.' },
      { icon: LuWallet, title: 'Receive the money', body: 'When confirmed payments reach your goal, the funds are sent to you and the reference is recorded.' },
    ],
    cta: { label: 'Create a farmer account', href: '/register' },
  },
  {
    key: 'investor',
    label: 'Investors',
    icon: LuHandCoins,
    intro: 'Back verified farms anywhere in Africa, and see exactly what happens to your money.',
    steps: [
      { icon: LuSearch, title: 'Choose a country and a project', body: 'Every project belongs to a verified farmer and was approved before it opened.' },
      { icon: LuHandCoins, title: 'Pledge in the local currency', body: 'Pledge any amount up to what is still needed. You can cancel until you pay.' },
      { icon: LuReceipt, title: 'Pay, and see it confirmed', body: 'RootRise confirms your transfer against its reference and records it in the public log.' },
      { icon: LuEye, title: 'Follow every step', body: 'Approval, funding and payout all appear on the project’s public history.' },
      { icon: LuRefreshCw, title: 'Refunded if it falls short', body: 'If a project misses its goal by the deadline, every paid pledge is refunded and recorded.' },
    ],
    cta: { label: 'Explore projects', href: '/projects' },
  },
  {
    key: 'agent',
    label: 'Field agents',
    icon: LuUsers,
    intro: 'Cooperative officers and extension workers who bring farmers without smartphones on board.',
    steps: [
      { icon: LuUserPlus, title: 'Register a farmer', body: 'Name, country, phone number and district, after explaining RootRise and recording their consent.' },
      { icon: LuClipboardCheck, title: 'Request verification', body: 'Upload the farmer’s documents. Reviewers see them alongside the farmer’s details.' },
      { icon: LuSprout, title: 'Request funding for them', body: 'Once the farmer is verified, describe the project and the amount in their currency.' },
      { icon: LuMessageSquare, title: 'Keep them informed', body: 'Farmers get SMS updates automatically, and can dial the USSD code at any time.' },
    ],
    cta: { label: 'Sign in as an agent', href: '/login' },
  },
  {
    key: 'reviewer',
    label: 'Reviewers',
    icon: LuLandmark,
    intro: 'Administrators and government officials who decide what goes ahead, on the record.',
    steps: [
      { icon: LuBadgeCheck, title: 'Verify farmers', body: 'Administrators check documents and decide. Declines always carry a written reason.' },
      { icon: LuLandmark, title: 'Approve projects', body: 'Administrators or government officials approve or decline each project before it opens.' },
      { icon: LuReceipt, title: 'Confirm money', body: 'Every payment, payout and refund is confirmed with its transfer reference.' },
      { icon: LuShieldCheck, title: 'Leave a permanent trail', body: 'Each decision is recorded with the reviewer’s role and the time, and can never be edited.' },
    ],
    cta: { label: 'See the public record', href: '/verify' },
  },
];

const FAQ = [
  { q: 'Do farmers need a smartphone or a crypto wallet?', a: 'No. Field agents register farmers and act for them. Farmers get updates by SMS and can check their status by dialling the RootRise USSD code on any phone. Nobody needs a crypto wallet.' },
  { q: 'Which countries and currencies are supported?', a: 'Farmers in all 54 African countries can register, and each project is raised in the farmer’s local currency, such as KES, NGN, GHS or ZAR. Investors can join from anywhere in the world.' },
  { q: 'What happens if a project does not reach its goal?', a: 'After the deadline an administrator closes the project. Unpaid pledges lapse automatically, and every paid pledge is refunded. Each refund is recorded with its reference.' },
  { q: 'What exactly is published in the public log?', a: 'Which decision was made, about which record, by which role, when, and any amounts or payment references. Names, phone numbers and documents are never published.' },
  { q: 'Why should I trust the log?', a: 'Every entry includes a SHA-256 fingerprint of the entry before it, and the database refuses edits and deletions. The latest fingerprint is published to a public blockchain. Changing any past entry would break every fingerprint after it, and anyone can check this on the verify page.' },
  { q: 'How are payments made today?', a: 'In this phase, investors pledge on RootRise and pay by transfer, and an administrator confirms each payment with its reference. Direct mobile money collection and payouts are next on the roadmap.' },
];

function RoleJourney() {
  const [active, setActive] = useState(ROLES[0].key);
  const role = ROLES.find((r) => r.key === active)!;

  return (
    <Box>
      {/* Role switcher */}
      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={3} mb={10}>
        {ROLES.map((r) => {
          const selected = r.key === active;
          return (
            <HStack
              key={r.key}
              as="button"
              onClick={() => setActive(r.key)}
              spacing={3}
              p={4}
              borderRadius="2xl"
              border="2px solid"
              borderColor={selected ? 'brand.600' : 'border.subtle'}
              bg={selected ? 'brand.700' : 'bg.surface'}
              color={selected ? 'white' : 'text.primary'}
              transition="all 0.2s"
              _hover={{ borderColor: selected ? 'brand.600' : 'brand.200' }}
              aria-pressed={selected}
            >
              <Flex w={10} h={10} borderRadius="xl" bg={selected ? 'whiteAlpha.200' : 'brand.50'} align="center" justify="center" flexShrink={0}>
                <Icon as={r.icon} boxSize={5} color={selected ? 'ochre.200' : 'brand.700'} />
              </Flex>
              <Text fontWeight={700} textAlign="left">{r.label}</Text>
            </HStack>
          );
        })}
      </SimpleGrid>

      <Grid templateColumns={{ base: '1fr', lg: '0.8fr 1.2fr' }} gap={{ base: 8, lg: 16 }} alignItems="start">
        <VStack align="start" spacing={5} position={{ lg: 'sticky' }} top={28}>
          <Eyebrow>For {role.label.toLowerCase()}</Eyebrow>
          <Heading fontSize={{ base: '3xl', md: '4xl' }}>{role.intro}</Heading>
          <Button as={NextLink} href={role.cta.href} rightIcon={<Icon as={LuArrowRight} />}>{role.cta.label}</Button>
        </VStack>
        <VStack align="stretch" spacing={0} key={role.key}>
          {role.steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.06}>
              <HStack align="stretch" spacing={5}>
                <VStack spacing={0}>
                  <Flex w={12} h={12} borderRadius="full" bg="brand.700" align="center" justify="center" flexShrink={0} boxShadow="0 0 0 6px var(--chakra-colors-bg-canvas)">
                    <Icon as={step.icon} color="ochre.200" boxSize={5} />
                  </Flex>
                  {i < role.steps.length - 1 && <Box w="2px" flex={1} bgGradient="linear(to-b, brand.200, brand.100)" />}
                </VStack>
                <Box pb={9} pt={1} flex={1}>
                  <Text fontSize="xs" fontFamily="mono" color="text.muted">Step {i + 1}</Text>
                  <Heading as="h3" fontSize="xl" mt={1} mb={2}>{step.title}</Heading>
                  <Text color="text.secondary" lineHeight="tall">{step.body}</Text>
                </Box>
              </HStack>
            </Reveal>
          ))}
        </VStack>
      </Grid>
    </Box>
  );
}

export default function HowItWorksPage() {
  return (
    <SiteLayout>
      <PageHeader
        art={<HeaderArt seed="how-it-works-journey" />}
        crumbs={[{ label: 'How it works' }]}
        eyebrow="How it works"
        title="From the field to funded, step by step."
        description="RootRise pairs people on the ground with records anyone can check. Pick who you are to see your journey."
        stats={[
          { label: 'African countries', value: '54' },
          { label: 'Stages per project', value: '4' },
          { label: 'Decisions on the record', value: 'All' },
        ]}
      />

      <Section>
        <RoleJourney />
      </Section>

      {/* The life of a project */}
      <Box bg="brand.900" position="relative" overflow="hidden" py={{ base: 16, md: 24 }}>
        <TopoPattern />
        <Container maxW="7xl" position="relative">
          <VStack spacing={4} textAlign="center" mb={12}>
            <Eyebrow color="ochre.300">The life of a project</Eyebrow>
            <Heading color="white" fontSize={{ base: '3xl', md: '5xl' }} maxW="3xl">Four stages. Everyone can see which one a project is in.</Heading>
          </VStack>
          <Box maxW="4xl" mx="auto" p={{ base: 5, md: 8 }} bg="whiteAlpha.50" border="1px solid" borderColor="whiteAlpha.100" borderRadius="3xl">
            <LifecycleStepper status="FUNDED" dark />
          </Box>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} maxW="4xl" mx="auto" mt={6}>
            <Box p={5} borderRadius="2xl" bg="whiteAlpha.100" color="ink.200">
              <Text fontWeight={700} color="white" mb={1}>If the goal is met</Text>
              <Text fontSize="sm">Funds are sent to the farmer and the payout reference is published.</Text>
            </Box>
            <Box p={5} borderRadius="2xl" bg="whiteAlpha.100" color="ink.200">
              <Text fontWeight={700} color="white" mb={1}>If the deadline passes first</Text>
              <Text fontSize="sm">The project closes, unpaid pledges lapse and paid pledges are refunded on the record.</Text>
            </Box>
          </SimpleGrid>
        </Container>
      </Box>

      {/* Access without a smartphone */}
      <Section>
        <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={{ base: 12, lg: 20 }} alignItems="center">
          <VStack align="start" spacing={6}>
            <Eyebrow>Works on any phone</Eyebrow>
            <Heading fontSize={{ base: '3xl', md: '5xl' }}>Every update, by text message.</Heading>
            <Text color="text.secondary" fontSize="lg" lineHeight="tall">
              Farmers don’t need data or an app. RootRise texts them at every step, and they can dial a USSD code to check where
              things stand.
            </Text>
            <VStack align="stretch" spacing={3} w="full">
              {[
                { icon: LuUsers, title: 'Field agents', body: 'Onboarding and paperwork happen in person, recorded under the agent’s name.' },
                { icon: LuMessageSquare, title: 'SMS at every step', body: 'Registered, verified, approved, funded, paid: each one triggers a text.' },
                { icon: LuPhone, title: 'USSD on demand', body: 'Dial the code to see verification status and project progress.' },
              ].map((item) => (
                <HStack key={item.title} align="start" spacing={4} p={5} bg="bg.surface" border="1px solid" borderColor="border.subtle" borderRadius="xl">
                  <Flex w={10} h={10} borderRadius="lg" bg="ochre.50" align="center" justify="center" flexShrink={0}><Icon as={item.icon} color="ochre.600" boxSize={5} /></Flex>
                  <Box>
                    <Text fontWeight={700}>{item.title}</Text>
                    <Text fontSize="sm" color="text.secondary">{item.body}</Text>
                  </Box>
                </HStack>
              ))}
            </VStack>
          </VStack>
          <Box position="relative">
            <Box position="absolute" inset="8% 10%" borderRadius="full" bg="brand.100" filter="blur(50px)" />
            <Box position="relative">
              <SmsThread />
              <Text fontSize="xs" color="text.muted" textAlign="center" mt={4}>Illustration using the messages RootRise sends</Text>
            </Box>
          </Box>
        </Grid>
      </Section>

      <Section bg="bg.surface">
        <Grid templateColumns={{ base: '1fr', lg: '0.7fr 1.3fr' }} gap={{ base: 8, lg: 20 }} alignItems="start">
          <VStack align="start" spacing={3} position={{ lg: 'sticky' }} top={28}>
            <Eyebrow>Questions</Eyebrow>
            <Heading fontSize={{ base: '3xl', md: '4xl' }}>Good to know</Heading>
            <Text color="text.secondary">Still unsure? Every answer here can be checked against the public record.</Text>
          </VStack>
          <Accordion allowToggle defaultIndex={[0]}>
            {FAQ.map((item) => (
              <AccordionItem key={item.q} borderColor="border.subtle">
                <AccordionButton py={5} px={0} _hover={{ bg: 'transparent' }}>
                  <Text flex={1} textAlign="left" fontWeight={600} fontSize="lg">{item.q}</Text>
                  <AccordionIcon />
                </AccordionButton>
                <AccordionPanel px={0} pb={6} color="text.secondary" lineHeight="tall">{item.a}</AccordionPanel>
              </AccordionItem>
            ))}
          </Accordion>
        </Grid>
      </Section>

      <Container maxW="7xl" mt={24}>
        <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ md: 'center' }} gap={6} bg="brand.900" borderRadius="3xl" p={{ base: 8, md: 12 }} position="relative" overflow="hidden">
          <TopoPattern />
          <Heading fontSize={{ base: '2xl', md: '3xl' }} color="white" maxW="xl" position="relative">Ready to see it in action?</Heading>
          <HStack spacing={3} position="relative">
            <Button as={NextLink} href="/projects" variant="accent" size="lg">Explore projects</Button>
            <Button as={NextLink} href="/verify" variant="light" size="lg">Verify records</Button>
          </HStack>
        </Flex>
      </Container>
    </SiteLayout>
  );
}
