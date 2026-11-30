"use client";
import NextLink from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LuArrowLeft, LuCalendar, LuClock, LuLandmark, LuQuote, LuShare2, LuShieldCheck, LuUsers } from "react-icons/lu";
import {
  Alert, AlertIcon, Badge, Box, Button, Container, Flex, FormControl, FormHelperText, FormLabel, Grid, Heading, HStack, Icon, Input,
  InputGroup, InputRightAddon, SimpleGrid, Text, useToast, VStack,
} from "@chakra-ui/react";
import { ProjectArt, TopoPattern } from "@/components/art";
import { AuditTimeline } from "@/components/AuditTimeline";
import { Flag } from "@/components/geo";
import { LifecycleStepper } from "@/components/journey";
import { ProjectCard } from "@/components/ProjectCard";
import { TrustPanel } from "@/components/showcase";
import { FundingRing } from "@/components/rings";
import { EmptyState, IconTile, Loading, Panel, SiteLayout } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { api, Project } from "@/lib/api";
import { countryName } from "@/lib/countries";
import { daysLeft, formatDate, isPast, money, PROJECT_STATUS } from "@/lib/format";

// Three quick amounts sized to the goal, rounded to a clean figure
function quickAmounts(goal: number, remaining: number) {
  const round = (v: number) => {
    const magnitude = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1);
    return Math.max(1, Math.round(v / magnitude) * magnitude);
  };
  return [...new Set([0.05, 0.15, 0.4].map((share) => round(goal * share)))].filter((v) => v <= remaining);
}

function PledgeBox({ project }: { project: Project }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { token, profile } = useAuth();
  const [amount, setAmount] = useState('');

  const remaining = project.fundingGoal - project.totals.paid - project.totals.pledged;
  const value = Number(amount);
  const error =
    !amount ? null
      : !Number.isInteger(value) || value < 1 ? 'Enter a whole amount'
      : value > remaining ? `Only ${money(Math.max(remaining, 0), project.currency)} is still needed`
      : null;

  const pledge = useMutation({
    mutationFn: () => api.pledge(token!, project.id, value),
    onSuccess: () => {
      setAmount('');
      queryClient.invalidateQueries();
      toast({
        status: 'success',
        title: 'Pledge recorded',
        description: 'We will contact you with payment details. It counts towards the goal once the payment is confirmed.',
        duration: 8000,
        isClosable: true,
      });
    },
    onError: (e: Error) => toast({ status: 'error', title: 'Could not pledge', description: e.message, isClosable: true }),
  });

  if (!profile) {
    return (
      <VStack align="stretch" spacing={3}>
        <Heading size="md">Support this project</Heading>
        <Text color="text.secondary" fontSize="sm">Sign in with an investor account to pledge. Investors can join from anywhere in the world.</Text>
        <Button as={NextLink} href="/login">Sign in to pledge</Button>
        <Button as={NextLink} href="/register" variant="outline">Create an account</Button>
      </VStack>
    );
  }
  if (profile.role !== 'INVESTOR') {
    return <Text fontSize="sm" color="text.secondary">Pledges are made from investor accounts.</Text>;
  }
  if (remaining <= 0) {
    return <Text fontSize="sm" color="text.secondary">This project is fully pledged. Pledges count once payments are confirmed.</Text>;
  }

  return (
    <VStack align="stretch" spacing={4}>
      <Heading size="md">Support this project</Heading>
      <FormControl isInvalid={Boolean(error)}>
        <FormLabel>Pledge amount</FormLabel>
        <InputGroup size="lg">
          <Input type="number" inputMode="numeric" min={1} placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <InputRightAddon>{project.currency}</InputRightAddon>
        </InputGroup>
        <FormHelperText color={error ? 'red.600' : 'text.muted'}>{error ?? `Up to ${money(remaining, project.currency)} is still needed.`}</FormHelperText>
      </FormControl>
      <HStack spacing={2} flexWrap="wrap">
        {quickAmounts(project.fundingGoal, remaining).map((v) => (
          <Button key={v} size="sm" variant="outline" onClick={() => setAmount(String(v))}>{v.toLocaleString('en-US')}</Button>
        ))}
        <Button size="sm" variant="outline" onClick={() => setAmount(String(remaining))}>All remaining</Button>
      </HStack>
      <Button size="lg" onClick={() => pledge.mutate()} isDisabled={!amount || Boolean(error)} isLoading={pledge.isPending}>
        {value > 0 && !error ? `Pledge ${money(value, project.currency)}` : 'Pledge'}
      </Button>
      <Text fontSize="xs" color="text.muted" lineHeight="tall">
        A pledge is a commitment. RootRise confirms each payment with its transfer reference before it counts, and refunds paid
        pledges if the project does not reach its goal.
      </Text>
    </VStack>
  );
}

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const { data: project, isLoading, error } = useQuery({ queryKey: ['project', id, token], queryFn: () => api.project(id, token) });
  const { data: events } = useQuery({
    queryKey: ['project-events', id],
    queryFn: () => api.auditEvents({ entityType: 'Project', entityId: id }),
    enabled: Boolean(project),
  });
  // Pledge events carry the project id in their data
  const { data: pledgeEvents } = useQuery({
    queryKey: ['pledge-events'],
    queryFn: () => api.auditEvents({ entityType: 'Pledge', limit: '500' }),
    enabled: Boolean(project),
  });
  const { data: related } = useQuery({
    queryKey: ['projects', 'APPROVED', project?.country],
    queryFn: () => api.projects({ status: 'APPROVED', country: project!.country }),
    enabled: Boolean(project),
  });
  const toast = useToast();
  const copyLink = () => {
    navigator.clipboard?.writeText(window.location.href).then(
      () => toast({ status: 'success', title: 'Link copied', duration: 2000 }),
      () => toast({ status: 'warning', title: 'Could not copy the link' }),
    );
  };

  if (isLoading) return <SiteLayout><Loading /></SiteLayout>;
  if (error || !project) {
    return (
      <SiteLayout>
        <Container maxW="3xl" py={20}>
          <EmptyState title="Project not found" description="It may not exist, or it is not public yet." action={<Button as={NextLink} href="/projects">All projects</Button>} />
        </Container>
      </SiteLayout>
    );
  }

  const open = project.status === 'APPROVED' && !isPast(project.deadline);

  return (
    <SiteLayout>
      <Box position="relative" bg="brand.900" overflow="hidden">
        <TopoPattern />
        <Container maxW="7xl" pt={{ base: 8, md: 10 }} pb={{ base: 10, md: 14 }} position="relative">
          <Button as={NextLink} href={`/projects?country=${project.country}`} variant="ghost" size="sm" leftIcon={<Icon as={LuArrowLeft} />} ml={-3} mb={6} color="ink.200" _hover={{ bg: 'whiteAlpha.100' }}>
            Projects in {countryName(project.country)}
          </Button>
          <Grid templateColumns={{ base: '1fr', lg: '1.3fr 0.7fr' }} gap={10} alignItems="center">
            <Box>
              <HStack spacing={3} mb={4}>
                <Badge colorScheme={PROJECT_STATUS[project.status].color} variant="solid">{PROJECT_STATUS[project.status].label}</Badge>
                <Text fontSize="sm" color="ink.300" className="tabular">Project No. {project.number}</Text>
              </HStack>
              <Heading as="h1" fontSize={{ base: '3xl', md: '5xl' }} color="white">{project.title}</Heading>
              <HStack spacing={5} mt={5} color="ink.200" fontSize="sm" flexWrap="wrap" rowGap={2}>
                <HStack spacing={2}><Flag code={project.country} size={5} /><Text>{project.farmer.firstName}{project.farmer.location ? `, ${project.farmer.location}` : ''}, {countryName(project.country)}</Text></HStack>
                <HStack spacing={1.5}><Icon as={LuShieldCheck} color="ochre.300" /><Text>Verified farmer</Text></HStack>
                <HStack spacing={1.5}><Icon as={LuCalendar} /><Text>{isPast(project.deadline) ? 'Closed' : 'Closes'} {formatDate(project.deadline)}</Text></HStack>
                <HStack spacing={1.5}><Icon as={LuUsers} /><Text>{project.totals.backers} {project.totals.backers === 1 ? 'backer' : 'backers'}</Text></HStack>
              </HStack>
            </Box>
            <Box display={{ base: 'none', lg: 'block' }} h="220px" borderRadius="2xl" overflow="hidden" border="1px solid" borderColor="whiteAlpha.200" boxShadow="0 24px 60px rgba(0,0,0,0.35)">
              <ProjectArt seed={project.id} src={project.imageUrl} w="full" h="full" />
            </Box>
          </Grid>
          <Box mt={10} p={{ base: 4, md: 6 }} bg="whiteAlpha.50" border="1px solid" borderColor="whiteAlpha.100" borderRadius="2xl">
            <LifecycleStepper status={project.status} dark />
          </Box>
        </Container>
      </Box>

      <Container maxW="7xl" py={{ base: 8, md: 12 }}>
        <Grid templateColumns={{ base: '1fr', lg: '1fr 400px' }} gap={8} alignItems="start">
          <VStack align="stretch" spacing={8}>
            <Panel title="Funding" subtitle="Only confirmed payments count toward the goal." action={
              <HStack spacing={4} fontSize="sm" color="text.muted" flexShrink={0}>
                <HStack spacing={1.5}><Icon as={LuUsers} /><Text>{project.totals.backers} backers</Text></HStack>
                {project.status === 'APPROVED' && <HStack spacing={1.5} color="ochre.600" fontWeight={600}><Icon as={LuClock} /><Text>{daysLeft(project.deadline)} days left</Text></HStack>}
              </HStack>
            }>
              <FundingRing paid={project.totals.paid} pledged={project.totals.pledged} goal={project.fundingGoal} currency={project.currency} />
            </Panel>

            {/* The farmer's own words, set as a story */}
            <Box position="relative" borderRadius="2xl" overflow="hidden" bg="bg.surface" border="1px solid" borderColor="border.subtle">
              <Box position="absolute" left={0} top={0} bottom={0} w="6px" bgGradient="linear(to-b, ochre.400, brand.500)" />
              <Box py={{ base: 6, md: 9 }} pr={{ base: 6, md: 9 }} pl={{ base: 10, md: 14 }}>
                <HStack spacing={3} mb={5}>
                  <IconTile icon={LuQuote} tone="ochre" />
                  <Box>
                    <Heading size="md">What the funds are for</Heading>
                    <Text fontSize="sm" color="text.muted">In {project.farmer.firstName}’s words, as submitted</Text>
                  </Box>
                </HStack>
                <Text fontFamily="heading" fontSize={{ base: 'xl', md: '2xl' }} lineHeight={1.45} color="text.primary" whiteSpace="pre-line" letterSpacing="-0.01em">
                  {project.description}
                </Text>
                {project.reviewNote && (
                  <HStack align="start" spacing={3} mt={7} p={4} borderRadius="xl" bg="brand.50">
                    <Icon as={LuLandmark} color="brand.700" mt={0.5} />
                    <Box>
                      <Text fontSize="xs" fontWeight={700} letterSpacing="0.08em" textTransform="uppercase" color="brand.700">Reviewer note</Text>
                      <Text mt={1}>{project.reviewNote}</Text>
                    </Box>
                  </HStack>
                )}
              </Box>
            </Box>

            <Panel>
              <HStack justify="space-between" mb={6} align="start">
                <VStack align="start" spacing={1}>
                  <Heading size="md">Public history</Heading>
                  <Text fontSize="sm" color="text.muted">Every step, sealed in the tamper-evident log.</Text>
                </VStack>
                <Button as={NextLink} href="/verify" size="sm" variant="outline">Verify the log</Button>
              </HStack>
              {events && events.length > 0 ? <AuditTimeline events={events} /> : <Text color="text.muted" fontSize="sm">No events yet.</Text>}
            </Panel>
          </VStack>

          <VStack position={{ lg: 'sticky' }} top={24} align="stretch" spacing={6}>
            <Panel boxShadow={open ? 'soft' : undefined} borderTop={open ? '4px solid' : undefined} borderTopColor="ochre.400">
              {open ? (
                <PledgeBox project={project} />
              ) : (
                <Alert status={project.status === 'FAILED' ? 'warning' : 'info'} variant="subtle">
                  <AlertIcon />
                  <Text fontSize="sm">
                    {project.status === 'PENDING' && 'This project is being reviewed and is not open yet.'}
                    {project.status === 'APPROVED' && 'The deadline has passed. An administrator will close this project.'}
                    {project.status === 'FUNDED' && 'Fully funded. Funds are being sent to the farmer.'}
                    {project.status === 'COMPLETED' && `Funds were delivered to the farmer${project.releasedAt ? ` on ${formatDate(project.releasedAt)}` : ''}.`}
                    {project.status === 'FAILED' && 'This project closed without reaching its goal. Paid pledges are being refunded.'}
                    {project.status === 'REJECTED' && 'This project was not approved.'}
                  </Text>
                </Alert>
              )}
            </Panel>

            <Panel title="About the farmer">
              <HStack spacing={4} mb={4}>
                <Flex w={14} h={14} borderRadius="2xl" bg="brand.700" align="center" justify="center" flexShrink={0}>
                  <Text fontFamily="heading" fontSize="2xl" color="ochre.200">{project.farmer.firstName.charAt(0)}</Text>
                </Flex>
                <Box>
                  <Text fontWeight={700} fontSize="lg">{project.farmer.firstName}</Text>
                  <HStack spacing={2} fontSize="sm" color="text.muted">
                    <Flag code={project.country} size={4} />
                    <Text>{project.farmer.location ? `${project.farmer.location}, ` : ''}{countryName(project.country)}</Text>
                  </HStack>
                </Box>
              </HStack>
              <HStack spacing={2} p={3} borderRadius="lg" bg="brand.50" fontSize="sm" color="brand.800">
                <Icon as={LuShieldCheck} />
                <Text>Verified by RootRise. Contact details stay private.</Text>
              </HStack>
            </Panel>

            <Panel title="Why you can trust this project">
              <TrustPanel
                projectEvents={events ?? []}
                pledgeEvents={(pledgeEvents ?? []).filter((e) => (e.data as { projectId?: string }).projectId === project.id)}
              />
            </Panel>

            <Button variant="outline" leftIcon={<Icon as={LuShare2} />} onClick={copyLink}>Copy link to share</Button>
          </VStack>
        </Grid>

        {related && related.filter((p) => p.id !== project.id).length > 0 && (
          <Box mt={16}>
            <HStack justify="space-between" mb={6}>
              <HStack spacing={3}>
                <Flag code={project.country} size={6} />
                <Heading size="lg">More projects in {countryName(project.country)}</Heading>
              </HStack>
              <Button as={NextLink} href={`/projects?country=${project.country}`} variant="outline" size="sm">See all</Button>
            </HStack>
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
              {related.filter((p) => p.id !== project.id).slice(0, 3).map((p) => <ProjectCard key={p.id} project={p} />)}
            </SimpleGrid>
          </Box>
        )}
      </Container>
    </SiteLayout>
  );
}
