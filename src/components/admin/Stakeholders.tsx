"use client";
import { useDeferredValue, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LuCheck, LuDownload, LuEllipsisVertical, LuSearch, LuX } from "react-icons/lu";
import {
  Badge, Box, Button, ButtonGroup, Flex, Heading, HStack, Icon, IconButton, Input, InputGroup, InputLeftElement, Menu, MenuButton,
  MenuDivider, MenuGroup, MenuItem, MenuList, Select, SimpleGrid, Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr, VStack,
} from "@chakra-ui/react";
import { CountrySelect, Flag } from "@/components/geo";
import { EmptyState, Loading, Panel } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { api, Profile, RoleStatus, UserFilter, UserRole } from "@/lib/api";
import { countryName, formatPhone } from "@/lib/countries";
import { formatDate, ROLE_LABEL } from "@/lib/format";
import { STAKEHOLDER_ROLES } from "./Overview";
import { useAction } from "./useAction";

const STATUS_BADGE: Record<RoleStatus, { label: string; colorScheme: string }> = {
  ACTIVE: { label: 'Approved', colorScheme: 'green' },
  PENDING: { label: 'Waiting for approval', colorScheme: 'yellow' },
  REJECTED: { label: 'Declined', colorScheme: 'red' },
};

// The menu of actions an admin can take on one account. Nothing here deletes data.
function AccountActions({ user }: { user: Profile }) {
  const { token, profile } = useAuth();
  const action = useAction();
  const name = `${user.firstName} ${user.lastName}`;
  if (user.id === profile?.id) return <Text fontSize="xs" color="text.muted">You</Text>;
  return (
    <Menu placement="bottom-end" isLazy>
      <MenuButton as={IconButton} icon={<Icon as={LuEllipsisVertical} />} variant="ghost" size="sm" aria-label={`Actions for ${name}`} isDisabled={action.isPending} />
      <MenuList fontSize="sm">
        {user.roleStatus === 'PENDING' && (
          <>
            <MenuItem icon={<Icon as={LuCheck} />} onClick={() => action.mutate({ label: `${name} approved as ${ROLE_LABEL[user.role].toLowerCase()}`, run: () => api.approveRoleRequest(token!, user.id) })}>
              Approve {ROLE_LABEL[user.role].toLowerCase()} request
            </MenuItem>
            <MenuItem icon={<Icon as={LuX} />} color="red.600" onClick={() => action.mutate({ label: `${name}'s request declined`, run: () => api.rejectRoleRequest(token!, user.id) })}>
              Decline request
            </MenuItem>
            <MenuDivider />
          </>
        )}
        <MenuGroup title="Change role">
          {STAKEHOLDER_ROLES.filter((r) => r !== user.role || user.roleStatus !== 'ACTIVE').map((role) => (
            <MenuItem key={role} pl={6} onClick={() => action.mutate({ label: `${name} is now ${ROLE_LABEL[role].toLowerCase()}`, run: () => api.setRole(token!, user.id, role) })}>
              {ROLE_LABEL[role]}
            </MenuItem>
          ))}
        </MenuGroup>
        <MenuDivider />
        {user.isActive ? (
          <MenuItem color="red.600" onClick={() => action.mutate({ label: `${name} deactivated`, run: () => api.setActive(token!, user.id, false) })}>
            Deactivate account
          </MenuItem>
        ) : (
          <MenuItem onClick={() => action.mutate({ label: `${name} reactivated`, run: () => api.setActive(token!, user.id, true) })}>
            Reactivate account
          </MenuItem>
        )}
      </MenuList>
    </Menu>
  );
}

// CSV of exactly the rows on screen. Values are quoted so commas in names stay in their column.
function downloadCsv(users: Profile[]) {
  const header = ['First name', 'Last name', 'Email', 'Phone', 'Country', 'Role', 'Role status', 'Account', 'Joined', 'Last sign-in'];
  const rows = users.map((u) => [
    u.firstName, u.lastName, u.email ?? '', u.phoneNumber, countryName(u.country), ROLE_LABEL[u.role], STATUS_BADGE[u.roleStatus].label,
    u.isActive ? 'Active' : 'Deactivated', u.createdAt.slice(0, 10), u.lastLogin?.slice(0, 10) ?? '',
  ]);
  const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `imbuto-stakeholders-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function Stakeholders({ initialRole }: { initialRole?: UserRole }) {
  const { token } = useAuth();
  const [role, setRole] = useState<UserRole | undefined>(initialRole);
  const [search, setSearch] = useState('');
  const [roleStatus, setRoleStatus] = useState<RoleStatus | ''>('');
  const [active, setActive] = useState<'' | 'true' | 'false'>('');
  const [country, setCountry] = useState<string | undefined>();
  const q = useDeferredValue(search.trim());

  const filter: UserFilter = { role, q: q || undefined, roleStatus: roleStatus || undefined, active: active || undefined, country };
  const { data: users, isLoading } = useQuery({ queryKey: ['users', filter], queryFn: () => api.listUsers(token!, filter), enabled: Boolean(token) });

  return (
    <VStack align="stretch" spacing={5}>
      {/* Stakeholder type */}
      <Box overflowX="auto" pb={1}>
        <ButtonGroup size="sm" variant="outline" spacing={2}>
          <Button variant={!role ? 'solid' : 'outline'} onClick={() => setRole(undefined)}>Everyone</Button>
          {STAKEHOLDER_ROLES.map((r) => (
            <Button key={r} variant={role === r ? 'solid' : 'outline'} onClick={() => setRole(r)} whiteSpace="nowrap">{ROLE_LABEL[r]}s</Button>
          ))}
        </ButtonGroup>
      </Box>

      {/* Filters in one row */}
      <SimpleGrid columns={{ base: 1, md: 2, xl: 4 }} spacing={3}>
        <InputGroup size="md">
          <InputLeftElement pointerEvents="none"><Icon as={LuSearch} color="text.muted" /></InputLeftElement>
          <Input placeholder="Search name, email or phone" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search stakeholders" />
        </InputGroup>
        <Select value={roleStatus} onChange={(e) => setRoleStatus(e.target.value as RoleStatus | '')} aria-label="Approval status">
          <option value="">Any approval status</option>
          <option value="ACTIVE">Approved</option>
          <option value="PENDING">Waiting for approval</option>
          <option value="REJECTED">Declined</option>
        </Select>
        <Select value={active} onChange={(e) => setActive(e.target.value as '' | 'true' | 'false')} aria-label="Account status">
          <option value="">Active and deactivated</option>
          <option value="true">Active accounts</option>
          <option value="false">Deactivated accounts</option>
        </Select>
        <CountrySelect value={country} onChange={setCountry} scope="world" allowAll placeholder="Any country" />
      </SimpleGrid>

      <Panel p={0} overflow="hidden">
        <Flex px={{ base: 5, md: 6 }} py={4} justify="space-between" align="center" gap={3} flexWrap="wrap" borderBottom="1px solid" borderColor="border.subtle">
          <Box>
            <Heading size="sm">{role ? `${ROLE_LABEL[role]}s` : 'All stakeholders'}</Heading>
            <Text fontSize="xs" color="text.muted">
              {users ? `${users.length.toLocaleString()} ${users.length === 1 ? 'person' : 'people'}${users.length === 500 ? ' (first 500, refine the search)' : ''}` : 'Loading'}
            </Text>
          </Box>
          <Button size="sm" variant="outline" leftIcon={<Icon as={LuDownload} />} isDisabled={!users?.length} onClick={() => users && downloadCsv(users)}>
            Export CSV
          </Button>
        </Flex>
        {isLoading ? <Box p={6}><Loading /></Box> : !users?.length ? (
          <Box p={6}><EmptyState title="Nobody matches" description="Try another stakeholder type, status or search." /></Box>
        ) : (
          <TableContainer>
            <Table size="sm">
              <Thead>
                <Tr><Th>Name</Th><Th>Contact</Th><Th>Role</Th><Th>Status</Th><Th>Joined</Th><Th /></Tr>
              </Thead>
              <Tbody>
                {users.map((user) => (
                  <Tr key={user.id} opacity={user.isActive ? 1 : 0.6}>
                    <Td>
                      <Text fontWeight={600}>{user.firstName} {user.lastName}</Text>
                      <HStack spacing={1.5} fontSize="xs" color="text.muted"><Flag code={user.country} size={3.5} /><Text>{countryName(user.country)}</Text></HStack>
                    </Td>
                    <Td fontSize="xs" color="text.secondary">
                      <Text>{user.email ?? 'No email (registered by an agent)'}</Text>
                      <Text>{formatPhone(user.phoneNumber)}</Text>
                    </Td>
                    <Td fontSize="sm">{ROLE_LABEL[user.role]}</Td>
                    <Td>
                      <VStack align="start" spacing={1}>
                        <Badge colorScheme={STATUS_BADGE[user.roleStatus].colorScheme}>{STATUS_BADGE[user.roleStatus].label}</Badge>
                        {!user.isActive && <Badge colorScheme="gray">Deactivated</Badge>}
                      </VStack>
                    </Td>
                    <Td fontSize="xs">{formatDate(user.createdAt)}</Td>
                    <Td textAlign="right"><AccountActions user={user} /></Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </TableContainer>
        )}
      </Panel>
    </VStack>
  );
}

// People who asked to join as a community agent, extension officer or ministry official
export function RoleRequests() {
  const { token } = useAuth();
  const action = useAction();
  const { data: users, isLoading } = useQuery({
    queryKey: ['users', { roleStatus: 'PENDING' }],
    queryFn: () => api.listUsers(token!, { roleStatus: 'PENDING' }),
    enabled: Boolean(token),
  });
  if (isLoading) return <Loading />;
  if (!users?.length) {
    return <EmptyState title="No requests waiting" description="People who sign up as a community agent, extension officer or ministry official appear here for approval." />;
  }
  return (
    <VStack align="stretch" spacing={4}>
      <Text fontSize="sm" color="text.muted">Approving gives the person their tools straight away. Every decision is recorded in the public log.</Text>
      {users.map((user) => {
        const name = `${user.firstName} ${user.lastName}`;
        return (
          <Panel key={user.id}>
            <Flex justify="space-between" align={{ base: 'start', md: 'center' }} gap={4} direction={{ base: 'column', md: 'row' }}>
              <VStack align="start" spacing={1}>
                <HStack spacing={3}>
                  <Heading size="sm">{name}</Heading>
                  <Badge colorScheme="yellow">{ROLE_LABEL[user.role]}</Badge>
                </HStack>
                <Text fontSize="sm" color="text.secondary">
                  <Flag code={user.country} size={3.5} /> {countryName(user.country)} · {user.email ?? 'No email'} · {formatPhone(user.phoneNumber)}
                </Text>
                <Text fontSize="xs" color="text.muted">
                  Requested {formatDate(user.roleRequestedAt ?? user.createdAt)} · email {user.emailVerified ? 'verified' : 'not verified yet'}
                </Text>
              </VStack>
              <ButtonGroup size="sm">
                <Button leftIcon={<Icon as={LuCheck} />} isLoading={action.isPending}
                  onClick={() => action.mutate({ label: `${name} approved as ${ROLE_LABEL[user.role].toLowerCase()}`, run: () => api.approveRoleRequest(token!, user.id) })}>
                  Approve
                </Button>
                <Button variant="outline" colorScheme="red" leftIcon={<Icon as={LuX} />} isLoading={action.isPending}
                  onClick={() => action.mutate({ label: `${name}'s request declined`, run: () => api.rejectRoleRequest(token!, user.id) })}>
                  Decline
                </Button>
              </ButtonGroup>
            </Flex>
          </Panel>
        );
      })}
    </VStack>
  );
}
