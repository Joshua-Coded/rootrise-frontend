"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LuSearch, LuX } from "react-icons/lu";
import { Box, Button, Container, HStack, Icon, Input, InputGroup, InputLeftElement, Select, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { CountrySelect, Flag } from "@/components/geo";
import { ProjectCard, ProjectSpotlight } from "@/components/ProjectCard";
import { CountryStrip } from "@/components/showcase";
import { EmptyState, HeaderArt, Loading, PageHeader, SiteLayout } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { api, ProjectStatus } from "@/lib/api";
import { countryName, isAfrican } from "@/lib/countries";
import { progressPercent } from "@/lib/format";

const FILTERS: { label: string; status?: ProjectStatus }[] = [
  { label: 'Open now', status: 'APPROVED' },
  { label: 'Fully funded', status: 'FUNDED' },
  { label: 'Delivered', status: 'COMPLETED' },
  { label: 'Closed', status: 'FAILED' },
  { label: 'All' },
];

function Projects() {
  const router = useRouter();
  const params = useSearchParams();
  const { token } = useAuth();
  const country = isAfrican(params.get('country')) ? params.get('country')! : undefined;
  const [filter, setFilter] = useState<ProjectStatus | undefined>('APPROVED');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const setCountry = (code: string | undefined) => router.replace(code ? `/projects?country=${code}` : '/projects', { scroll: false });

  const { data: projects, isLoading, error } = useQuery({
    queryKey: ['projects', filter ?? 'all', country ?? 'all', token],
    queryFn: () => api.projects({ status: filter, country }, token),
  });
  const { data: stats } = useQuery({ queryKey: ['stats'], queryFn: api.stats });
  const countryStats = stats?.byCountry.find((c) => c.country === country);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const matched = (projects ?? []).filter(
      (p) => !term || p.title.toLowerCase().includes(term) || (p.farmer.location ?? '').toLowerCase().includes(term),
    );
    return [...matched].sort((a, b) => {
      if (sortBy === 'deadline') return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      if (sortBy === 'progress') return progressPercent(b.totals.paid, b.fundingGoal) - progressPercent(a.totals.paid, a.fundingGoal);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [projects, search, sortBy]);

  // Feature the open project closest to its goal, when browsing open projects without a search
  const spotlight = filter === 'APPROVED' && !search && visible.length >= 3
    ? [...visible].sort((a, b) => progressPercent(b.totals.paid, b.fundingGoal) - progressPercent(a.totals.paid, a.fundingGoal))[0]
    : undefined;

  return (
    <>
      <PageHeader
        art={<HeaderArt seed={country ?? 'projects-browse'} />}
        crumbs={country ? [{ label: 'Projects', href: '/projects' }, { label: countryName(country) }] : [{ label: 'Projects' }]}
        eyebrow={country ? <HStack spacing={2}><Flag code={country} size={5} /><Text fontSize="xs" fontWeight={700} letterSpacing="0.12em" textTransform="uppercase" color="ochre.300">{countryName(country)}</Text></HStack> : 'Projects across Africa'}
        title={country ? `Back a verified farm in ${countryName(country)}` : 'Back a verified farm'}
        description="Every project belongs to a farmer who has been verified, and was approved by an administrator or government official before opening. Each is raised in the farmer’s local currency."
        stats={
          country
            ? [
                { label: 'Verified farmers', value: countryStats?.verifiedFarmers ?? 0 },
                { label: 'Open now', value: countryStats?.openProjects ?? 0 },
                { label: 'Fully funded', value: countryStats?.fundedProjects ?? 0 },
              ]
            : stats
              ? [
                  { label: 'Open for pledges', value: stats.openProjects },
                  { label: 'Fully funded', value: stats.fundedProjects },
                  { label: 'Countries active', value: `${stats.activeCountries} of 54` },
                ]
              : undefined
        }
      />

      {/* Sticky filter bar so the way to narrow results is always in reach */}
      <Box position="sticky" top="64px" zIndex={10} bg="rgba(250, 248, 244, 0.92)" backdropFilter="blur(10px)" borderBottom="1px solid" borderColor="border.subtle">
        <Container maxW="7xl" py={4}>
          <Stack direction={{ base: 'column', lg: 'row' }} spacing={3} align={{ lg: 'center' }}>
            <Box w={{ base: 'full', lg: '260px' }} flexShrink={0}>
              <CountrySelect value={country} onChange={setCountry} allowAll />
            </Box>
            <HStack spacing={2} overflowX="auto" flex={1} pb={{ base: 1, lg: 0 }}>
              {FILTERS.map((f) => (
                <Button key={f.label} size="sm" variant={filter === f.status ? 'solid' : 'outline'} onClick={() => setFilter(f.status)} flexShrink={0}>
                  {f.label}
                </Button>
              ))}
            </HStack>
            <HStack spacing={3}>
              <InputGroup w={{ base: 'full', lg: '240px' }}>
                <InputLeftElement pointerEvents="none"><Icon as={LuSearch} color="text.muted" /></InputLeftElement>
                <Input placeholder="Search title or district" value={search} onChange={(e) => setSearch(e.target.value)} />
              </InputGroup>
              <Select w="160px" flexShrink={0} value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort projects">
                <option value="newest">Newest</option>
                <option value="deadline">Ending soon</option>
                <option value="progress">Most funded</option>
              </Select>
            </HStack>
          </Stack>
        </Container>
      </Box>

      <Container maxW="7xl" py={10}>
        {stats && (
          <Box mb={8}>
            <Text fontSize="xs" fontWeight={700} letterSpacing="0.1em" textTransform="uppercase" color="text.muted" mb={3}>Browse by country</Text>
            <CountryStrip stats={stats.byCountry} selected={country} onSelect={setCountry} />
          </Box>
        )}
        {country && (
          <HStack mb={6} spacing={2}>
            <Text color="text.muted" fontSize="sm">Showing projects in</Text>
            <Button size="xs" variant="outline" leftIcon={<Flag code={country} size={4} />} rightIcon={<Icon as={LuX} />} onClick={() => setCountry(undefined)}>
              {countryName(country)}
            </Button>
          </HStack>
        )}
        {spotlight && (
          <Box mb={8}>
            <ProjectSpotlight project={spotlight} />
          </Box>
        )}
        {isLoading && <Loading />}
        {error && <Text color="red.600">{(error as Error).message}</Text>}
        {!isLoading && !error && visible.length === 0 && (
          <EmptyState
            title={country ? `Nothing here yet in ${countryName(country)}` : 'Nothing here yet'}
            description={search ? 'No projects match your search.' : 'No projects have this status right now. Try another tab, or look at all countries.'}
            action={country ? <Button size="sm" variant="outline" onClick={() => setCountry(undefined)}>See all countries</Button> : undefined}
          />
        )}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {visible.filter((p) => p.id !== spotlight?.id).map((project) => <ProjectCard key={project.id} project={project} />)}
        </SimpleGrid>
        {visible.length > 0 && (
          <Text mt={10} fontSize="sm" color="text.muted" textAlign="center">
            Amounts raised count confirmed payments only. Pledges count once RootRise confirms the transfer.
          </Text>
        )}
      </Container>
    </>
  );
}

export default function ProjectsPage() {
  return (
    <SiteLayout>
      <Suspense fallback={<Loading />}>
        <Projects />
      </Suspense>
    </SiteLayout>
  );
}
