"use client";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { IconType } from "react-icons";
import {
  LuClipboardList, LuDownload, LuFileCheck, LuFileText, LuGlobe, LuHandCoins, LuLayoutDashboard, LuLink, LuShieldCheck, LuSprout, LuUserPlus, LuUsers,
} from "react-icons/lu";
import {
  Badge, Box, Button, ButtonGroup, Container, Divider, Flex, Grid, Heading, HStack, Icon, Image, Input, Link, Modal, ModalBody, ModalCloseButton,
  ModalContent, ModalHeader, ModalOverlay, Select, SimpleGrid, Table, TableContainer, Tbody,
  Td, Text, Textarea, Th, Thead, Tr, VStack,
} from "@chakra-ui/react";
import { Countries } from "@/components/admin/Countries";
import { Overview } from "@/components/admin/Overview";
import { RoleRequests, Stakeholders } from "@/components/admin/Stakeholders";
import { useAction } from "@/components/admin/useAction";
import { EmptyState, HeaderArt, Loading, StatTile, PageHeader, Panel, RequireRole, SiteLayout, StatusBadge } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { Application, api, Pledge, Project, UserRole } from "@/lib/api";
import { Flag } from "@/components/geo";
import { countryName, formatPhone } from "@/lib/countries";
import { downloadCsv } from "@/lib/csv";
import { formatDate, formatDateTime, isPast, money, PLEDGE_STATUS, PROJECT_STATUS, ROLE_LABEL, shortHash } from "@/lib/format";

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Box>
      <Text fontSize="xs" color="text.muted">{label}</Text>
      <Text fontSize="sm" fontWeight={500}>{value || '—'}</Text>
    </Box>
  );
}

function ApplicationCard({ application, canDecide }: { application: Application; canDecide: boolean }) {
  const { token } = useAuth();
  const action = useAction();
  const [note, setNote] = useState('');
  const farmer = application.farmer!;
  const viaAgent = application.submittedBy && application.submittedBy.id !== farmer.id;

  return (
    <Panel>
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={6}>
        <VStack align="stretch" spacing={4}>
          <HStack justify="space-between">
            <Heading size="md">{farmer.firstName} {farmer.lastName}</Heading>
            <Text fontSize="xs" color="text.muted">{formatDate(application.createdAt)}</Text>
          </HStack>
          <SimpleGrid columns={2} spacing={3}>
            <Field label="Phone" value={formatPhone(farmer.phoneNumber)} />
            <Field label="Mobile money" value={farmer.mobileMoneyAccount ? formatPhone(farmer.mobileMoneyAccount) : null} />
            <Field label="Location" value={<HStack spacing={1.5} as="span"><Flag code={farmer.country} size={4} /><span>{farmer.location ? `${farmer.location}, ` : ''}{countryName(farmer.country)}</span></HStack>} />
            <Field label="Farm" value={[application.farmSizeHectares && `${application.farmSizeHectares} ha`, application.crops].filter(Boolean).join(' · ')} />
            <Field label="Submitted by" value={viaAgent ? `${application.submittedBy!.firstName} ${application.submittedBy!.lastName} (community agent)` : 'The farmer'} />
            <Field label="Consent recorded" value={farmer.consentRecordedAt ? formatDate(farmer.consentRecordedAt) : farmer.email ? 'Self-registered' : 'No'} />
          </SimpleGrid>
        </VStack>
        <VStack align="stretch" spacing={4}>
          <Box>
            <Text fontSize="xs" color="text.muted" mb={2}>Documents</Text>
            <VStack align="stretch" spacing={2}>
              {application.documents.map((url, i) => (
                <Link key={url} href={url} isExternal display="flex" alignItems="center" gap={3} bg="bg.subtle" borderRadius="lg" p={2} pr={3} fontSize="sm" _hover={{ bg: 'brand.50', textDecoration: 'none' }}>
                  {/\.(png|jpe?g|webp|gif)(\?|$)/i.test(url) ? (
                    <Image src={url} alt={`Document ${i + 1}`} w={12} h={12} objectFit="cover" borderRadius="md" fallback={<Flex w={12} h={12} align="center" justify="center"><Icon as={LuFileText} color="brand.600" /></Flex>} />
                  ) : (
                    <Flex w={12} h={12} borderRadius="md" bg="bg.surface" align="center" justify="center"><Icon as={LuFileText} boxSize={5} color="brand.600" /></Flex>
                  )}
                  <Box>
                    <Text fontWeight={600}>Document {i + 1}</Text>
                    <Text fontSize="xs" color="text.muted">Opens in a new tab</Text>
                  </Box>
                </Link>
              ))}
            </VStack>
          </Box>
          {canDecide && (
            <VStack align="stretch" spacing={3}>
              <Textarea size="sm" rows={2} placeholder="Note for the record (required to decline)" value={note} onChange={(e) => setNote(e.target.value)} />
              <ButtonGroup size="sm">
                <Button
                  isLoading={action.isPending}
                  onClick={() => action.mutate({ label: `${farmer.firstName} verified`, run: () => api.approveApplication(token!, application.id, note || undefined) })}
                >
                  Verify farmer
                </Button>
                <Button
                  variant="outline"
                  colorScheme="red"
                  isDisabled={!note.trim()}
                  isLoading={action.isPending}
                  onClick={() => action.mutate({ label: 'Verification declined', run: () => api.rejectApplication(token!, application.id, note) })}
                >
                  Decline
                </Button>
              </ButtonGroup>
            </VStack>
          )}
        </VStack>
      </Grid>
    </Panel>
  );
}

function VerificationTab({ canDecide }: { canDecide: boolean }) {
  const { token } = useAuth();
  const { data, isLoading } = useQuery({ queryKey: ['applications', 'PENDING'], queryFn: () => api.applications(token!, 'PENDING') });
  if (isLoading) return <Loading />;
  if (!data?.length) return <EmptyState title="No farmers waiting" description="New verification requests from farmers and community agents appear here." />;
  return (
    <VStack align="stretch" spacing={4}>
      {!canDecide && <Text fontSize="sm" color="text.muted">Administrators and extension officers verify farmers. You can review the queue.</Text>}
      {data.map((application) => <ApplicationCard key={application.id} application={application} canDecide={canDecide} />)}
    </VStack>
  );
}

function ReferenceAction({ label, placeholder, onSubmit, isLoading, colorScheme = 'brand' }: {
  label: string;
  placeholder: string;
  onSubmit: (reference: string) => void;
  isLoading: boolean;
  colorScheme?: string;
}) {
  const [reference, setReference] = useState('');
  return (
    <HStack spacing={2} justify="end">
      <Input size="sm" maxW="170px" placeholder={placeholder} value={reference} onChange={(e) => setReference(e.target.value)} />
      <Button size="sm" colorScheme={colorScheme} isDisabled={reference.trim().length < 3} isLoading={isLoading} onClick={() => onSubmit(reference.trim())}>{label}</Button>
    </HStack>
  );
}

function ProjectDetails({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const { token } = useAuth();
  const { data } = useQuery({ queryKey: ['review-project', projectId], queryFn: () => api.reviewProject(token!, projectId) });
  return (
    <Modal isOpen onClose={onClose} size="2xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent borderRadius="2xl">
        <ModalHeader fontFamily="heading" fontWeight={500}>{data ? `No. ${data.number} · ${data.title}` : 'Project'}</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={8}>
          {!data ? <Loading /> : (
            <VStack align="stretch" spacing={6}>
              <Text color="text.secondary" whiteSpace="pre-line">{data.description}</Text>
              <SimpleGrid columns={{ base: 2, md: 3 }} spacing={4}>
                <Field label="Farmer" value={`${data.farmer.firstName} ${data.farmer.lastName}`} />
                <Field label="Phone" value={formatPhone(data.farmer.phoneNumber)} />
                <Field label="Mobile money" value={formatPhone(data.farmer.mobileMoneyAccount ?? data.farmer.phoneNumber)} />
                <Field label="Goal" value={money(data.fundingGoal, data.currency)} />
                <Field label="Deadline" value={formatDate(data.deadline)} />
                <Field label="Payout reference" value={data.payoutReference} />
              </SimpleGrid>
              <Divider />
              <Heading size="sm">Pledges</Heading>
              {data.pledges.length === 0 ? <Text fontSize="sm" color="text.muted">None yet.</Text> : (
                <TableContainer>
                  <Table size="sm">
                    <Thead><Tr><Th>Investor</Th><Th isNumeric>Amount</Th><Th>Status</Th><Th>Reference</Th></Tr></Thead>
                    <Tbody>
                      {data.pledges.map((p) => (
                        <Tr key={p.id}>
                          <Td>{p.investor?.firstName} {p.investor?.lastName}</Td>
                          <Td isNumeric className="tabular">{money(p.amount, data.currency)}</Td>
                          <Td><StatusBadge tone={PLEDGE_STATUS[p.status]} /></Td>
                          <Td fontFamily="mono" fontSize="xs">{p.paymentReference ?? '—'}</Td>
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </TableContainer>
              )}
            </VStack>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

function exportProjects(projects: Project[]) {
  downloadCsv(
    'projects',
    ['Number', 'Title', 'Status', 'Country', 'Currency', 'Goal', 'Paid', 'Pledged, not yet paid', 'Backers', 'Farmer first name', 'District', 'Submitted', 'Deadline', 'Reviewed', 'Funds released'],
    projects.map((p) => [
      p.number, p.title, PROJECT_STATUS[p.status].label, countryName(p.country), p.currency, p.fundingGoal, p.totals.paid, p.totals.pledged,
      p.totals.backers, p.farmer.firstName, p.farmer.location, p.createdAt.slice(0, 10), p.deadline.slice(0, 10), p.reviewedAt?.slice(0, 10), p.releasedAt?.slice(0, 10),
    ]),
  );
}

function ProjectsTab({ isAdmin }: { isAdmin: boolean }) {
  const { token } = useAuth();
  const action = useAction();
  const [view, setView] = useState<'action' | 'all'>('action');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [details, setDetails] = useState<string | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ['projects', 'review', token], queryFn: () => api.projects({}, token) });

  const needsAction = (p: Project) =>
    p.status === 'PENDING' || (isAdmin && (p.status === 'FUNDED' || (p.status === 'APPROVED' && isPast(p.deadline))));
  const list = (data ?? []).filter((p) => view === 'all' || needsAction(p));

  return (
    <VStack align="stretch" spacing={4}>
      <Flex gap={3} wrap="wrap" justify="space-between">
        <ButtonGroup size="sm" isAttached variant="outline">
          <Button variant={view === 'action' ? 'solid' : 'outline'} onClick={() => setView('action')}>Needs action</Button>
          <Button variant={view === 'all' ? 'solid' : 'outline'} onClick={() => setView('all')}>All projects</Button>
        </ButtonGroup>
        <Button size="sm" variant="outline" leftIcon={<Icon as={LuDownload} />} isDisabled={!data?.length} onClick={() => data && exportProjects(data)}>
          Export all as CSV
        </Button>
      </Flex>
      {isLoading ? <Loading /> : list.length === 0 ? (
        <EmptyState title="Nothing to review" description="Projects waiting for a decision, ready for payout or past their deadline show up here." />
      ) : (
        list.map((p) => (
          <Panel key={p.id}>
            <Grid templateColumns={{ base: '1fr', lg: '1fr auto' }} gap={6} alignItems="center">
              <VStack align="start" spacing={2}>
                <HStack spacing={3}>
                  <Text fontSize="xs" color="text.muted" className="tabular">No. {p.number}</Text>
                  <StatusBadge tone={PROJECT_STATUS[p.status]} />
                  {p.status === 'APPROVED' && isPast(p.deadline) && <Badge colorScheme="orange">Deadline passed</Badge>}
                </HStack>
                <Heading size="sm">{p.title}</Heading>
                <Text fontSize="sm" color="text.muted">
                  <Flag code={p.country} size={3.5} /> {p.farmer.firstName}, {p.farmer.location ? `${p.farmer.location}, ` : ''}{countryName(p.country)} · {money(p.totals.paid, p.currency)} of {money(p.fundingGoal, p.currency)} · closes {formatDate(p.deadline)}
                </Text>
                <Button size="xs" variant="link" color="brand.700" onClick={() => setDetails(p.id)}>Farmer details & pledges</Button>
              </VStack>
              <Box minW={{ lg: '360px' }}>
                {p.status === 'PENDING' && (
                  <VStack align="stretch" spacing={2}>
                    <Input size="sm" placeholder="Note (required to decline)" value={notes[p.id] ?? ''} onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })} />
                    <ButtonGroup size="sm" justifyContent="end">
                      {!isPast(p.deadline) && (
                        <Button isLoading={action.isPending} onClick={() => action.mutate({ label: `Project ${p.number} approved`, run: () => api.approveProject(token!, p.id, notes[p.id] || undefined) })}>
                          Approve
                        </Button>
                      )}
                      <Button variant="outline" colorScheme="red" isDisabled={!notes[p.id]?.trim()} isLoading={action.isPending}
                        onClick={() => action.mutate({ label: `Project ${p.number} declined`, run: () => api.rejectProject(token!, p.id, notes[p.id]) })}>
                        Decline
                      </Button>
                    </ButtonGroup>
                  </VStack>
                )}
                {isAdmin && p.status === 'FUNDED' && (
                  <ReferenceAction label="Mark funds sent" placeholder="Payout reference" isLoading={action.isPending}
                    onSubmit={(ref) => action.mutate({ label: `Funds released for project ${p.number}`, run: () => api.releaseProject(token!, p.id, ref) })} />
                )}
                {isAdmin && p.status === 'APPROVED' && isPast(p.deadline) && (
                  <HStack justify="end">
                    <Button size="sm" variant="outline" colorScheme="red" isLoading={action.isPending}
                      onClick={() => action.mutate({ label: `Project ${p.number} closed`, run: () => api.closeProject(token!, p.id) })}>
                      Close as not funded
                    </Button>
                  </HStack>
                )}
              </Box>
            </Grid>
          </Panel>
        ))
      )}
      {details && <ProjectDetails projectId={details} onClose={() => setDetails(null)} />}
    </VStack>
  );
}

// Every pledge in every state, for reconciling against mobile money and bank statements
async function exportPledges(token: string) {
  const pledges = await api.pledges(token);
  downloadCsv(
    'payments',
    ['Pledged on', 'Status', 'Investor', 'Investor email', 'Investor phone', 'Project number', 'Project', 'Country', 'Amount', 'Currency', 'Payment reference', 'Confirmed on', 'Refund reference', 'Refunded on'],
    pledges.map((p) => [
      p.createdAt.slice(0, 10), PLEDGE_STATUS[p.status].label, p.investor ? `${p.investor.firstName} ${p.investor.lastName}` : '', p.investor?.email,
      p.investor?.phoneNumber, p.project?.number, p.project?.title, p.project ? countryName(p.project.country) : '', p.amount, p.project?.currency,
      p.paymentReference, p.confirmedAt?.slice(0, 10), p.refundReference, p.refundedAt?.slice(0, 10),
    ]),
  );
}

function PaymentsTab() {
  const { token } = useAuth();
  const action = useAction();
  const { data: awaiting, isLoading } = useQuery({ queryKey: ['pledges', 'PLEDGED'], queryFn: () => api.pledges(token!, { status: 'PLEDGED' }) });
  const { data: paid } = useQuery({ queryKey: ['pledges', 'PAID'], queryFn: () => api.pledges(token!, { status: 'PAID' }) });
  const refundable = (paid ?? []).filter((p) => p.project?.status === 'FAILED');

  const row = (pledge: Pledge, kind: 'confirm' | 'refund') => (
    <Tr key={pledge.id}>
      <Td>
        <Text fontWeight={600}>{pledge.investor?.firstName} {pledge.investor?.lastName}</Text>
        <Text fontSize="xs" color="text.muted">{pledge.investor ? formatPhone(pledge.investor.phoneNumber) : ''}{pledge.investor?.email ? ` · ${pledge.investor.email}` : ''}</Text>
      </Td>
      <Td><Link as={NextLink} href={`/projects/${pledge.projectId}`} fontSize="sm">No. {pledge.project?.number} · {pledge.project?.title}</Link></Td>
      <Td isNumeric className="tabular" fontWeight={600}>{money(pledge.amount, pledge.project?.currency ?? '')}</Td>
      <Td>
        {kind === 'confirm' ? (
          <ReferenceAction label="Confirm payment" placeholder="Transfer reference" isLoading={action.isPending}
            onSubmit={(ref) => action.mutate({ label: 'Payment confirmed', run: () => api.confirmPledge(token!, pledge.id, ref) })} />
        ) : (
          <ReferenceAction label="Mark refunded" placeholder="Refund reference" colorScheme="red" isLoading={action.isPending}
            onSubmit={(ref) => action.mutate({ label: 'Refund recorded', run: () => api.refundPledge(token!, pledge.id, ref) })} />
        )}
      </Td>
    </Tr>
  );

  if (isLoading) return <Loading />;
  return (
    <VStack align="stretch" spacing={8}>
      <Button size="sm" variant="outline" alignSelf="end" leftIcon={<Icon as={LuDownload} />} isLoading={action.isPending}
        onClick={() => action.mutate({ label: 'Payments exported', run: () => exportPledges(token!) })}>
        Export all payments as CSV
      </Button>
      <Panel p={0} overflow="hidden">
        <Box p={6} pb={2}>
          <Heading size="sm">Awaiting payment</Heading>
          <Text fontSize="sm" color="text.muted">Confirm a pledge only once the money has arrived. The reference is published in the log.</Text>
        </Box>
        {awaiting?.length ? (
          <TableContainer><Table size="sm"><Thead><Tr><Th>Investor</Th><Th>Project</Th><Th isNumeric>Amount</Th><Th /></Tr></Thead><Tbody>{awaiting.map((p) => row(p, 'confirm'))}</Tbody></Table></TableContainer>
        ) : <Text p={6} pt={2} fontSize="sm" color="text.muted">No pledges awaiting payment.</Text>}
      </Panel>
      <Panel p={0} overflow="hidden">
        <Box p={6} pb={2}>
          <Heading size="sm">Refunds due</Heading>
          <Text fontSize="sm" color="text.muted">Paid pledges on projects that closed without reaching their goal.</Text>
        </Box>
        {refundable.length ? (
          <TableContainer><Table size="sm"><Thead><Tr><Th>Investor</Th><Th>Project</Th><Th isNumeric>Amount</Th><Th /></Tr></Thead><Tbody>{refundable.map((p) => row(p, 'refund'))}</Tbody></Table></TableContainer>
        ) : <Text p={6} pt={2} fontSize="sm" color="text.muted">No refunds due.</Text>}
      </Panel>
    </VStack>
  );
}

function IntegrityTab() {
  const { token } = useAuth();
  const action = useAction();
  const { data } = useQuery({ queryKey: ['verify'], queryFn: api.verify });
  if (!data) return <Loading />;
  const latest = data.anchors[0];
  return (
    <VStack align="stretch" spacing={6}>
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
        <StatTile icon={LuShieldCheck} label="Log status" value={data.chain.valid ? 'Intact' : `Broken at ${data.chain.brokenAtSeq}`} />
        <StatTile icon={LuFileCheck} tone="ink" label="Entries" value={data.chain.events.toLocaleString()} hint={data.chain.events ? `Head ${shortHash(data.chain.headHash)}` : undefined} />
        <StatTile icon={LuLink} tone="ochre" label="Last anchor" value={latest ? `Entry ${latest.seq}` : 'None'} hint={latest ? formatDateTime(latest.createdAt) : undefined} />
      </SimpleGrid>
      <Panel>
        <HStack justify="space-between" flexWrap="wrap" gap={4}>
          <VStack align="start" spacing={1}>
            <Heading size="sm">Outside copy of the log</Heading>
            <Text fontSize="sm" color="text.muted">
              {data.anchoring.canPublish
                ? 'Publishes the current head hash outside Imbuto, so the log can be checked against a copy the platform cannot change. The server can also do this on a schedule.'
                : 'Not switched on yet. The log is still chained and checked above. Publishing an outside copy is a later step.'}
            </Text>
          </VStack>
          <Button leftIcon={<Icon as={LuShieldCheck} />} isDisabled={!data.anchoring.canPublish} isLoading={action.isPending}
            onClick={() => action.mutate({ label: 'Anchor published', run: () => api.anchorNow(token!) })}>
            Publish anchor now
          </Button>
        </HStack>
      </Panel>
      <Button as={NextLink} href="/verify" variant="outline" alignSelf="start">Open the public verification page</Button>
    </VStack>
  );
}

type Section = 'overview' | 'stakeholders' | 'requests' | 'countries' | 'verification' | 'projects' | 'payments' | 'integrity';

const SECTIONS: { key: Section; label: string; icon: IconType; adminOnly: boolean }[] = [
  { key: 'overview', label: 'Overview', icon: LuLayoutDashboard, adminOnly: true },
  { key: 'stakeholders', label: 'Stakeholders', icon: LuUsers, adminOnly: true },
  { key: 'requests', label: 'Role requests', icon: LuUserPlus, adminOnly: true },
  { key: 'countries', label: 'Countries', icon: LuGlobe, adminOnly: true },
  { key: 'verification', label: 'Farmer verification', icon: LuSprout, adminOnly: false },
  { key: 'projects', label: 'Projects', icon: LuClipboardList, adminOnly: false },
  { key: 'payments', label: 'Payments', icon: LuHandCoins, adminOnly: true },
  { key: 'integrity', label: 'Integrity', icon: LuShieldCheck, adminOnly: true },
];

// A count bubble, so the work waiting is visible before opening a section
function CountBubble({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <Box as="span" minW={5} h={5} px={1.5} borderRadius="full" bg="ochre.400" color="ink.900" fontSize="xs" fontWeight={700} display="inline-flex" alignItems="center" justifyContent="center">
      {count}
    </Box>
  );
}

export default function AdminPage() {
  const { profile, token } = useAuth();
  const isAdmin = profile?.role === 'ADMIN';
  const isReviewer = isAdmin || profile?.role === 'GOVERNMENT_OFFICIAL' || profile?.role === 'EXTENSION_OFFICER';
  const canVerifyFarmers = isAdmin || profile?.role === 'EXTENSION_OFFICER';
  const active = profile?.roleStatus === 'ACTIVE';
  const sections = SECTIONS.filter((s) => isAdmin || !s.adminOnly);

  const [section, setSection] = useState<Section>('verification');
  const [stakeholderRole, setStakeholderRole] = useState<UserRole | undefined>();

  // Start on the section named in the URL hash, or the overview for admins
  useEffect(() => {
    if (!profile) return;
    const fromHash = window.location.hash.slice(1) as Section;
    setSection(sections.some((s) => s.key === fromHash) ? fromHash : isAdmin ? 'overview' : 'verification');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.role]);

  const go = (next: Section) => {
    setSection(next);
    window.history.replaceState(null, '', `#${next}`);
  };
  const openStakeholders = (role?: UserRole) => {
    setStakeholderRole(role);
    go('stakeholders');
  };

  // Queue sizes for the sidebar
  const ready = Boolean(token && active);
  const { data: pendingApps } = useQuery({ queryKey: ['applications', 'PENDING'], queryFn: () => api.applications(token!, 'PENDING'), enabled: ready && isReviewer });
  const { data: allProjects } = useQuery({ queryKey: ['projects', 'review', token], queryFn: () => api.projects({}, token), enabled: ready && isReviewer });
  const { data: awaitingPayments } = useQuery({ queryKey: ['pledges', 'PLEDGED'], queryFn: () => api.pledges(token!, { status: 'PLEDGED' }), enabled: ready && isAdmin });
  const { data: overview } = useQuery({ queryKey: ['admin-overview'], queryFn: () => api.adminOverview(token!), enabled: ready && isAdmin });
  const projectsToAct = (allProjects ?? []).filter((p) =>
    p.status === 'PENDING' || (isAdmin && (p.status === 'FUNDED' || (p.status === 'APPROVED' && isPast(p.deadline))))).length;
  const counts: Partial<Record<Section, number | undefined>> = {
    requests: overview?.users.pendingRoleRequests,
    verification: pendingApps?.length,
    projects: projectsToAct,
    payments: awaitingPayments?.length,
  };
  const current = sections.find((s) => s.key === section) ?? sections[0];

  return (
    <SiteLayout>
      <RequireRole roles={['ADMIN', 'GOVERNMENT_OFFICIAL', 'EXTENSION_OFFICER']}>
        <PageHeader
          art={<HeaderArt seed="review-console" />}
          crumbs={[{ label: isAdmin ? 'Admin dashboard' : 'Review console' }]}
          eyebrow={profile ? ROLE_LABEL[profile.role] : undefined}
          title={isAdmin ? 'Admin dashboard' : 'Review console'}
          description="Every decision you make here is recorded in the public log with your role and the time."
        />
        <Container maxW="7xl" py={{ base: 6, md: 10 }}>
          <Grid templateColumns={{ base: '1fr', lg: '230px 1fr' }} gap={{ base: 6, lg: 10 }} alignItems="start">
            {/* Sidebar on large screens, a picker on small ones */}
            <Box display={{ base: 'block', lg: 'none' }}>
              <Select value={current.key} onChange={(e) => go(e.target.value as Section)} aria-label="Admin section" size="lg">
                {sections.map((s) => <option key={s.key} value={s.key}>{s.label}{counts[s.key] ? ` (${counts[s.key]})` : ''}</option>)}
              </Select>
            </Box>
            <VStack as="nav" aria-label="Admin sections" display={{ base: 'none', lg: 'flex' }} align="stretch" spacing={1} position="sticky" top={24}>
              {sections.map((s) => {
                const selected = s.key === current.key;
                return (
                  <Button
                    key={s.key}
                    variant="ghost"
                    justifyContent="space-between"
                    fontWeight={selected ? 700 : 500}
                    bg={selected ? 'brand.50' : 'transparent'}
                    color={selected ? 'brand.800' : 'text.secondary'}
                    _hover={{ bg: selected ? 'brand.50' : 'bg.subtle' }}
                    aria-current={selected ? 'page' : undefined}
                    onClick={() => go(s.key)}
                  >
                    <HStack spacing={3}><Icon as={s.icon} boxSize={4} /><Text>{s.label}</Text></HStack>
                    <CountBubble count={counts[s.key]} />
                  </Button>
                );
              })}
            </VStack>

            <Box minW={0}>
              <Heading size="md" mb={5}>{current.label}</Heading>
              {current.key === 'overview' && <Overview onOpenStakeholders={openStakeholders} />}
              {current.key === 'stakeholders' && <Stakeholders key={stakeholderRole ?? 'all'} initialRole={stakeholderRole} />}
              {current.key === 'requests' && <RoleRequests />}
              {current.key === 'countries' && <Countries />}
              {current.key === 'verification' && <VerificationTab canDecide={canVerifyFarmers} />}
              {current.key === 'projects' && <ProjectsTab isAdmin={isAdmin} />}
              {current.key === 'payments' && <PaymentsTab />}
              {current.key === 'integrity' && <IntegrityTab />}
            </Box>
          </Grid>
        </Container>
      </RequireRole>
    </SiteLayout>
  );
}
