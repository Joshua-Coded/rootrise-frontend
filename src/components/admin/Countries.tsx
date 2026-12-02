"use client";
import { useDeferredValue, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LuGlobe, LuLock, LuSearch, LuSprout } from "react-icons/lu";
import {
  Badge, Button, ButtonGroup, Checkbox, Flex, HStack, Icon, Input, InputGroup, InputLeftElement, SimpleGrid, Switch, Table, TableContainer,
  Tbody, Td, Text, Th, Thead, Tr, VStack,
} from "@chakra-ui/react";
import { Flag } from "@/components/geo";
import { Loading, Panel, StatTile } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { countryName } from "@/lib/countries";
import { formatDate } from "@/lib/format";
import { useAction } from "./useAction";

// Admins choose where Imbuto takes new farm projects. Closing a country never stops projects already approved there.
export function Countries() {
  const { token } = useAuth();
  const action = useAction();
  const { data, isLoading } = useQuery({ queryKey: ['admin-countries'], queryFn: () => api.adminCountries(token!) });
  const [view, setView] = useState<'all' | 'open' | 'closed'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const q = useDeferredValue(search.trim().toLowerCase());

  if (isLoading || !data) return <Loading />;

  const open = data.filter((c) => c.isOpen);
  const rows = data
    .filter((c) => view === 'all' || (view === 'open') === c.isOpen)
    .filter((c) => !q || countryName(c.country).toLowerCase().includes(q) || c.country.toLowerCase() === q)
    .sort((a, b) => countryName(a.country).localeCompare(countryName(b.country)));
  const allSelected = rows.length > 0 && rows.every((c) => selected.has(c.country));

  const toggle = (code: string) => {
    const next = new Set(selected);
    if (next.has(code)) next.delete(code);
    else next.add(code);
    setSelected(next);
  };
  const setOpen = (countries: string[], isOpen: boolean) => {
    const what = countries.length === 1 ? countryName(countries[0]) : `${countries.length} countries`;
    action.mutate(
      { label: `${what} ${isOpen ? 'opened' : 'closed'} to new projects`, run: () => api.setCountriesOpen(token!, countries, isOpen) },
      { onSuccess: () => setSelected(new Set()) },
    );
  };

  return (
    <VStack align="stretch" spacing={6}>
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
        <StatTile icon={LuGlobe} label="Open to new projects" value={open.length.toString()} hint={`of ${data.length} countries`} />
        <StatTile icon={LuLock} tone="ink" label="Closed" value={(data.length - open.length).toString()} />
        <StatTile icon={LuSprout} tone="ochre" label="Farmers in closed countries" value={data.filter((c) => !c.isOpen).reduce((n, c) => n + c.farmers, 0).toLocaleString()} hint="They can sign up and wait" />
      </SimpleGrid>

      <Panel>
        <Text fontSize="sm" color="text.secondary">
          In an open country, farmers can submit projects and reviewers can approve them. In a closed country, people can still sign up,
          but new projects are refused. Projects already approved keep running, and every change is recorded in the audit log.
        </Text>
      </Panel>

      <Flex gap={3} wrap="wrap" align="center">
        <ButtonGroup size="sm" isAttached variant="outline">
          {(['all', 'open', 'closed'] as const).map((v) => (
            <Button key={v} variant={view === v ? 'solid' : 'outline'} onClick={() => setView(v)} textTransform="capitalize">{v}</Button>
          ))}
        </ButtonGroup>
        <InputGroup size="sm" maxW="260px">
          <InputLeftElement pointerEvents="none"><Icon as={LuSearch} color="text.muted" /></InputLeftElement>
          <Input placeholder="Find a country" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Find a country" />
        </InputGroup>
        {selected.size > 0 && (
          <HStack spacing={2} ml={{ md: 'auto' }}>
            <Text fontSize="sm" color="text.muted">{selected.size} selected</Text>
            <Button size="sm" isLoading={action.isPending} onClick={() => setOpen([...selected], true)}>Open selected</Button>
            <Button size="sm" variant="outline" colorScheme="red" isLoading={action.isPending} onClick={() => setOpen([...selected], false)}>Close selected</Button>
          </HStack>
        )}
      </Flex>

      <Panel p={0} overflow="hidden">
        <TableContainer>
          <Table size="sm">
            <Thead>
              <Tr>
                <Th w={8}>
                  <Checkbox isChecked={allSelected} aria-label="Select every country shown"
                    onChange={() => setSelected(allSelected ? new Set() : new Set(rows.map((c) => c.country)))} />
                </Th>
                <Th>Country</Th>
                <Th isNumeric>Farmers</Th>
                <Th isNumeric>Waiting for review</Th>
                <Th isNumeric>Live projects</Th>
                <Th>New projects</Th>
              </Tr>
            </Thead>
            <Tbody>
              {rows.map((c) => (
                <Tr key={c.country}>
                  <Td><Checkbox isChecked={selected.has(c.country)} onChange={() => toggle(c.country)} aria-label={`Select ${countryName(c.country)}`} /></Td>
                  <Td>
                    <HStack spacing={2}>
                      <Flag code={c.country} size={4} />
                      <Text fontWeight={600}>{countryName(c.country)}</Text>
                      <Text fontSize="xs" color="text.muted">{c.currency}</Text>
                    </HStack>
                  </Td>
                  <Td isNumeric className="tabular">{c.farmers.toLocaleString()}</Td>
                  <Td isNumeric className="tabular">{c.pendingProjects.toLocaleString()}</Td>
                  <Td isNumeric className="tabular">{c.liveProjects.toLocaleString()}</Td>
                  <Td>
                    <HStack spacing={3}>
                      <Switch colorScheme="green" isChecked={c.isOpen} isDisabled={action.isPending}
                        onChange={() => setOpen([c.country], !c.isOpen)} aria-label={`${c.isOpen ? 'Close' : 'Open'} ${countryName(c.country)}`} />
                      <Badge colorScheme={c.isOpen ? 'green' : 'gray'}>{c.isOpen ? 'Open' : 'Closed'}</Badge>
                      {c.updatedAt && <Text fontSize="xs" color="text.muted">since {formatDate(c.updatedAt)}</Text>}
                    </HStack>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </TableContainer>
        {rows.length === 0 && <Text p={6} fontSize="sm" color="text.muted">No countries match.</Text>}
      </Panel>
    </VStack>
  );
}
