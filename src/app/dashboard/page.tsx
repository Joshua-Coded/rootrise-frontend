"use client";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert, AlertIcon, Box, Button, Container, Grid, Heading, HStack, Link, SimpleGrid, Text,
  useToast, VStack,
} from "@chakra-ui/react";
import { LuCircleCheck, LuClock, LuSprout, LuWallet } from "react-icons/lu";
import { ProjectArt } from "@/components/art";
import { ApplicationForm, ProjectForm } from "@/components/forms";
import { Flag } from "@/components/geo";
import { LinkButton, NextSteps } from "@/components/journey";
import { ProjectCard } from "@/components/ProjectCard";
import { EmptyState, HeaderArt, Loading, StatTile, PageHeader, Panel, RequireRole, SiteLayout, StatusBadge } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { api, Pledge, Profile } from "@/lib/api";
import { countryName } from "@/lib/countries";
import { APPLICATION_STATUS, formatDate, money, PLEDGE_STATUS, roleHome } from "@/lib/format";

// Totals per currency; amounts in different currencies are never added together
function totalsByCurrency(pledges: Pledge[], status: Pledge['status']) {
  const totals = new Map<string, number>();
  for (const p of pledges.filter((x) => x.status === status)) {
    const currency = p.project?.currency ?? '';
    totals.set(currency, (totals.get(currency) ?? 0) + p.amount);
  }
  return [...totals.entries()].map(([currency, amount]) => money(amount, currency));
}

function InvestorDashboard({ profile }: { profile: Profile }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const { data: pledges, isLoading } = useQuery({ queryKey: ['my-pledges'], queryFn: () => api.myPledges(token!) });
  const { data: openProjects } = useQuery({ queryKey: ['projects', 'APPROVED', 'all'], queryFn: () => api.projects({ status: 'APPROVED' }) });

  const cancel = useMutation({
    mutationFn: (id: string) => api.cancelPledge(token!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-pledges'] });
      toast({ status: 'success', title: 'Pledge cancelled' });
    },
    onError: (e: Error) => toast({ status: 'error', title: 'Could not cancel', description: e.message }),
  });

  if (isLoading) return <Loading />;
  const list = pledges ?? [];
  const paid = totalsByCurrency(list, 'PAID');
  const awaiting = totalsByCurrency(list, 'PLEDGED');
  const active = list.filter((p) => p.status !== 'CANCELLED');
  const backed = new Set(active.map((p) => p.projectId)).size;
  // Portfolio grouped by country, with totals kept per currency
  const byCountry = [...active.reduce((map, p) => {
    const country = p.project?.country ?? '';
    const entry = map.get(country) ?? { country, currency: p.project?.currency ?? '', amount: 0, projects: new Set<string>() };
    entry.amount += p.amount;
    entry.projects.add(p.projectId);
    return map.set(country, entry);
  }, new Map<string, { country: string; currency: string; amount: number; projects: Set<string> }>()).values()];
  const recommended = (openProjects ?? []).filter((p) => !active.some((pl) => pl.projectId === p.id)).slice(0, 3);

  return (
    <VStack align="stretch" spacing={8}>
      <Grid templateColumns={{ base: '1fr', lg: '1fr 1.2fr' }} gap={8} alignItems="start">
        <NextSteps
          steps={[
            { title: 'Create your account', description: '', done: true },
            { title: 'Confirm your email', description: `We sent a link to ${profile.email}.`, done: profile.emailVerified },
            {
              title: 'Back your first project',
              description: 'Choose a verified farm in any African country and pledge in its local currency.',
              done: list.length > 0,
              action: <LinkButton href="/projects">Explore projects</LinkButton>,
            },
            {
              title: 'Complete your first payment',
              description: 'Imbuto contacts you with payment details. Once the transfer is confirmed, it counts toward the goal.',
              done: list.some((p) => p.status === 'PAID' || p.status === 'REFUNDED'),
            },
          ]}
        />
        <SimpleGrid columns={2} spacing={4}>
          <StatTile icon={LuCircleCheck} label="Paid" value={paid[0] ?? '0'} hint={paid.length > 1 ? `+ ${paid.slice(1).join(', ')}` : undefined} />
          <StatTile icon={LuClock} tone="ochre" label="Awaiting payment" value={awaiting[0] ?? '0'} hint={awaiting.length > 1 ? `+ ${awaiting.slice(1).join(', ')}` : undefined} />
          <StatTile icon={LuSprout} tone="ink" label="Projects backed" value={backed} />
          <StatTile icon={LuWallet} tone="earth" label="Countries supported" value={new Set(list.filter((p) => p.status !== 'CANCELLED').map((p) => p.project?.country)).size} />
        </SimpleGrid>
      </Grid>

      {byCountry.length > 0 && (
        <Panel title="Your portfolio across Africa" subtitle="What you have committed, by country. Each total stays in its own currency.">
          <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={4}>
            {byCountry.map((c) => (
              <Box key={c.country} p={5} borderRadius="xl" border="1px solid" borderColor="border.subtle" bg="bg.canvas" position="relative" overflow="hidden">
                <HStack spacing={3} mb={3}>
                  <Flag code={c.country} size={7} />
                  <Text fontWeight={700}>{countryName(c.country)}</Text>
                </HStack>
                <Text fontFamily="heading" fontSize="2xl" className="tabular">{money(c.amount, c.currency)}</Text>
                <Text fontSize="xs" color="text.muted">{c.projects.size} project{c.projects.size > 1 ? 's' : ''}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Panel>
      )}

      <Panel>
        <HStack justify="space-between" mb={6}>
          <Heading size="md">Your pledges</Heading>
          <Button as={NextLink} href="/projects" size="sm" variant="outline">Find projects</Button>
        </HStack>
        {list.length === 0 ? (
          <EmptyState title="No pledges yet" description="Browse open projects and back a verified farm." action={<Button as={NextLink} href="/projects">Explore projects</Button>} />
        ) : (
          <VStack align="stretch" spacing={3}>
            {list.map((pledge) => (
              <Grid
                key={pledge.id}
                templateColumns={{ base: '64px 1fr', md: '72px 1fr auto auto' }}
                gap={{ base: 3, md: 5 }}
                alignItems="center"
                p={3}
                pr={{ base: 3, md: 5 }}
                borderRadius="xl"
                border="1px solid"
                borderColor="border.subtle"
                bg="bg.canvas"
                transition="all 0.15s"
                _hover={{ borderColor: 'brand.200', bg: 'bg.surface' }}
              >
                <Box w={{ base: '64px', md: '72px' }} h={{ base: '48px', md: '54px' }} borderRadius="lg" overflow="hidden">
                  <ProjectArt seed={pledge.projectId} src={pledge.project?.imageUrl} w="full" h="full" />
                </Box>
                <Box minW={0}>
                  <Link as={NextLink} href={`/projects/${pledge.projectId}`} fontWeight={600} noOfLines={1}>{pledge.project?.title}</Link>
                  <HStack spacing={2} fontSize="xs" color="text.muted" mt={0.5}>
                    {pledge.project?.country && <Flag code={pledge.project.country} size={4} />}
                    <Text>{pledge.project?.country ? countryName(pledge.project.country) : ''} · {formatDate(pledge.createdAt)}</Text>
                    {(pledge.refundReference ?? pledge.paymentReference) && (
                      <Text fontFamily="mono" display={{ base: 'none', md: 'block' }}>· ref {pledge.refundReference ?? pledge.paymentReference}</Text>
                    )}
                  </HStack>
                </Box>
                <VStack align={{ base: 'start', md: 'end' }} spacing={1} gridColumn={{ base: '2', md: 'auto' }}>
                  <Text fontFamily="heading" fontSize="lg" className="tabular" whiteSpace="nowrap">{money(pledge.amount, pledge.project?.currency ?? '')}</Text>
                  <StatusBadge tone={PLEDGE_STATUS[pledge.status]} />
                </VStack>
                <Box gridColumn={{ base: '2', md: 'auto' }} minW={{ md: '64px' }} textAlign="right">
                  {pledge.status === 'PLEDGED' && (
                    <Button size="xs" variant="ghost" colorScheme="red" isLoading={cancel.isPending && cancel.variables === pledge.id} onClick={() => cancel.mutate(pledge.id)}>
                      Cancel
                    </Button>
                  )}
                </Box>
              </Grid>
            ))}
          </VStack>
        )}
      </Panel>

      {recommended.length > 0 && (
        <Box>
          <HStack justify="space-between" mb={6}>
            <Box>
              <Heading size="lg">Projects you might back next</Heading>
              <Text color="text.muted" fontSize="sm" mt={1}>Open now, and not yet in your portfolio.</Text>
            </Box>
            <Button as={NextLink} href="/projects" variant="outline" size="sm">See all</Button>
          </HStack>
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            {recommended.map((project) => <ProjectCard key={project.id} project={project} />)}
          </SimpleGrid>
        </Box>
      )}
    </VStack>
  );
}

function FarmerDashboard({ profile }: { profile: Profile }) {
  const { token } = useAuth();
  const { data: applications, isLoading } = useQuery({ queryKey: ['my-applications'], queryFn: () => api.myApplications(token!) });
  const { data: projects } = useQuery({
    queryKey: ['my-projects', profile.id],
    queryFn: () => api.projects({ farmerId: profile.id }, token),
    enabled: Boolean(profile.farmerVerifiedAt),
  });

  if (isLoading) return <Loading />;
  const latest = applications?.[0];
  const verified = Boolean(profile.farmerVerifiedAt);
  const pending = latest?.status === 'PENDING';

  return (
    <VStack align="stretch" spacing={8}>
      <Grid templateColumns={{ base: '1fr', lg: '0.9fr 1.1fr' }} gap={8} alignItems="start">
        <NextSteps
          steps={[
            { title: 'Create your account', description: '', done: true },
            {
              title: 'Get verified',
              description: pending ? 'Your documents are with a reviewer. You will get an SMS with the decision.' : 'Send your ID and farm documents for review. You only do this once.',
              done: verified,
            },
            {
              title: 'Request funding',
              description: 'Describe what you need, how much, and by when. A reviewer approves it before investors see it.',
              done: (projects ?? []).length > 0,
            },
            {
              title: 'Receive your funds',
              description: 'When confirmed payments reach your goal, the money is sent to you and the reference is recorded.',
              done: (projects ?? []).some((p) => p.status === 'COMPLETED'),
            },
          ]}
        />

        <Panel>
          {!verified && pending && (
            <VStack align="start" spacing={3}>
              <StatusBadge tone={APPLICATION_STATUS.PENDING} />
              <Heading size="md">Your verification is being reviewed</Heading>
              <Text color="text.secondary">Submitted {formatDate(latest!.createdAt)} with {latest!.documents.length} document(s).</Text>
            </VStack>
          )}
          {!verified && !pending && (
            <VStack align="stretch" spacing={6}>
              <Heading size="md">Get verified</Heading>
              {latest?.status === 'REJECTED' && (
                <Alert status="warning"><AlertIcon /><Text fontSize="sm">Your last request was not approved: {latest.reviewNote}. You can apply again.</Text></Alert>
              )}
              <ApplicationForm />
            </VStack>
          )}
          {verified && (
            <VStack align="stretch" spacing={6}>
              <HStack justify="space-between">
                <Heading size="md">Request funding</Heading>
                <HStack spacing={2} fontSize="sm" color="text.muted"><Flag code={profile.country} size={4} /><Text>{countryName(profile.country)}</Text></HStack>
              </HStack>
              <ProjectForm country={profile.country} />
            </VStack>
          )}
        </Panel>
      </Grid>

      {verified && (
        <Box>
          <Heading size="md" mb={4}>Your projects</Heading>
          {projects && projects.length > 0 ? (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
              {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
            </SimpleGrid>
          ) : (
            <Text color="text.muted">No projects yet. Your first request will appear here.</Text>
          )}
        </Box>
      )}
    </VStack>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { profile } = useAuth();
  const isStaff = profile && !['INVESTOR', 'FARMER'].includes(profile.role);

  useEffect(() => {
    if (profile && isStaff) router.replace(roleHome(profile.role));
  }, [profile, isStaff, router]);

  return (
    <SiteLayout>
      <RequireRole roles={['INVESTOR', 'FARMER', 'FIELD_AGENT', 'GOVERNMENT_OFFICIAL', 'EXTENSION_OFFICER', 'ADMIN']}>
        {profile && !isStaff && (
          <>
            <PageHeader
              art={<HeaderArt seed={profile.id} />}
              crumbs={[{ label: 'My workspace' }]}
              eyebrow={
                <HStack spacing={2}>
                  <Flag code={profile.country} size={5} />
                  <Text fontSize="xs" fontWeight={700} letterSpacing="0.12em" textTransform="uppercase" color="ochre.300">
                    {profile.role === 'INVESTOR' ? 'Investor' : 'Farmer'} · {countryName(profile.country)}
                  </Text>
                </HStack>
              }
              title={`Welcome back, ${profile.firstName}`}
              description={profile.role === 'INVESTOR' ? 'Your pledges and payments, and what to do next.' : 'Your verification, your funding requests, and what to do next.'}
              actions={profile.role === 'INVESTOR'
                ? <Button as={NextLink} href="/projects" variant="accent" size="lg">Explore projects</Button>
                : <Button as={NextLink} href="/how-it-works" variant="light" size="lg">How funding works</Button>}
            />
            <Container maxW="7xl" py={10}>
              {profile.role === 'INVESTOR' ? <InvestorDashboard profile={profile} /> : <FarmerDashboard profile={profile} />}
            </Container>
          </>
        )}
        {isStaff && <Loading />}
      </RequireRole>
    </SiteLayout>
  );
}
