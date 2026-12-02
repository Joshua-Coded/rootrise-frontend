"use client";
import { useQuery } from "@tanstack/react-query";
import { LuClock, LuHandCoins, LuSprout, LuUserCheck, LuUsers } from "react-icons/lu";
import { Box, Button, Grid, HStack, SimpleGrid, Text } from "@chakra-ui/react";
import { ActivityFeed } from "@/components/journey";
import { Flag } from "@/components/geo";
import { Loading, Panel, StatTile } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { AdminOverview, api, UserRole } from "@/lib/api";
import { countryName } from "@/lib/countries";
import { compactMoney, PROJECT_STATUS, ROLE_LABEL } from "@/lib/format";
import { BarList, ColumnChart } from "./charts";

// Stakeholders in the order the platform describes them, then administrators
export const STAKEHOLDER_ROLES: UserRole[] = ['FARMER', 'FIELD_AGENT', 'EXTENSION_OFFICER', 'INVESTOR', 'GOVERNMENT_OFFICIAL', 'ADMIN'];

const WEEKS = 12;

// The last WEEKS Monday-starting weeks (UTC, matching the database's date_trunc), with zero-filled gaps
function weeklySeries(rows: AdminOverview['users']['signupsByWeek']) {
  const byWeek = new Map(rows.map((r) => [r.week, r.count]));
  const now = new Date();
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - ((now.getUTCDay() + 6) % 7)));
  return Array.from({ length: WEEKS }, (_, i) => {
    const week = new Date(monday.getTime() - (WEEKS - 1 - i) * 7 * 24 * 60 * 60 * 1000);
    const key = week.toISOString().slice(0, 10);
    return { key, label: week.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), value: byWeek.get(key) ?? 0 };
  });
}

export function Overview({ onOpenStakeholders }: { onOpenStakeholders: (role?: UserRole) => void }) {
  const { token } = useAuth();
  const { data, isLoading } = useQuery({ queryKey: ['admin-overview'], queryFn: () => api.adminOverview(token!), enabled: Boolean(token) });
  if (isLoading || !data) return <Loading />;

  const approved = (role: UserRole) =>
    data.users.byRole.filter((r) => r.role === role && r.roleStatus === 'ACTIVE' && r.isActive).reduce((sum, r) => sum + r.count, 0);
  const pendingFor = (role: UserRole) =>
    data.users.byRole.filter((r) => r.role === role && r.roleStatus === 'PENDING').reduce((sum, r) => sum + r.count, 0);
  const statusCount = <T extends string>(rows: { status: T; count: number }[], status: T) => rows.find((r) => r.status === status)?.count ?? 0;
  const topPaid = data.paidByCurrency[0];

  return (
    <SimpleGrid columns={1} spacing={6}>
      <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={4}>
        <StatTile icon={LuUsers} label="Stakeholders" value={data.users.total.toLocaleString()}
          hint={data.users.deactivated ? `${data.users.deactivated} deactivated` : 'All accounts active'} />
        <StatTile icon={LuClock} tone="ochre" label="Role requests waiting" value={data.users.pendingRoleRequests.toLocaleString()}
          hint="Community agents, officers and officials" />
        <StatTile icon={LuSprout} tone="earth" label="Farmers awaiting verification" value={statusCount(data.applications, 'PENDING').toLocaleString()}
          hint={`${statusCount(data.applications, 'APPROVED').toLocaleString()} verified so far`} />
        <StatTile icon={LuHandCoins} tone="ink" label="Confirmed payments" value={topPaid ? compactMoney(topPaid.amount, topPaid.currency) : '0'}
          hint={data.paidByCurrency.length > 1 ? `+${data.paidByCurrency.length - 1} more currencies, never added together` : 'Across all projects'} />
      </SimpleGrid>

      <Grid templateColumns={{ base: '1fr', xl: '1fr 1fr' }} gap={6}>
        <Panel title="Stakeholders by type" subtitle="Approved, active accounts. Click a row to see the people."
          action={<Button size="sm" variant="outline" onClick={() => onOpenStakeholders()}>All stakeholders</Button>}>
          <BarList
            caption="Approved accounts by stakeholder type"
            onSelect={(role) => onOpenStakeholders(role as UserRole)}
            data={STAKEHOLDER_ROLES.map((role) => ({
              key: role,
              label: ROLE_LABEL[role],
              value: approved(role),
              hint: pendingFor(role)
                ? `${ROLE_LABEL[role]}: ${approved(role)} approved, ${pendingFor(role)} waiting for approval`
                : `${ROLE_LABEL[role]}: ${approved(role)} approved`,
            }))}
          />
        </Panel>

        <Panel title="New accounts per week" subtitle={`Every sign-up and agent registration, last ${WEEKS} weeks`}>
          <ColumnChart data={weeklySeries(data.users.signupsByWeek)} caption="New accounts per week" />
        </Panel>

        <Panel title="Projects by status">
          <BarList
            caption="Projects by status"
            data={(Object.keys(PROJECT_STATUS) as (keyof typeof PROJECT_STATUS)[]).map((status) => ({
              key: status,
              label: PROJECT_STATUS[status].label,
              value: statusCount(data.projects, status),
            }))}
            empty="No projects yet"
          />
        </Panel>

        <Panel title="Stakeholders by country" subtitle="Top countries by number of accounts">
          <BarList
            caption="Accounts by country"
            data={data.users.byCountry.slice(0, 8).map((c) => ({
              key: c.country,
              label: <HStack spacing={2} as="span"><Flag code={c.country} size={4} /><span>{countryName(c.country)}</span></HStack>,
              value: c.count,
              hint: `${countryName(c.country)}: ${c.count}`,
            }))}
          />
          {data.users.byCountry.length > 8 && (
            <Text fontSize="xs" color="text.muted" mt={3}>and {data.users.byCountry.length - 8} more countries</Text>
          )}
        </Panel>
      </Grid>

      <Panel title="Latest activity" subtitle="From the public log" action={<Button as="a" href="/verify" size="sm" variant="outline">Full log</Button>}>
        <ActivityFeed limit={8} />
      </Panel>

      <Text fontSize="xs" color="text.muted">
        <Box as="span" display="inline-flex" alignItems="center" gap={1}><LuUserCheck /> Live counts from the database.</Box> Names and contact details are only shown in the Stakeholders section.
      </Text>
    </SimpleGrid>
  );
}
