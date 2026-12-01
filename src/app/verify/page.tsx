"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LuCircleAlert, LuCircleCheck, LuCopy, LuDownload, LuExternalLink, LuShieldCheck } from "react-icons/lu";
import {
  Badge, Box, Button, Code, Container, Flex, Grid, Heading, HStack, Icon, Link, Select, Table, TableContainer, Tbody, Td, Text, Th,
  Thead, Tr, useClipboard, VStack,
} from "@chakra-ui/react";
import { TopoPattern } from "@/components/art";
import { AuditTimeline } from "@/components/AuditTimeline";
import { ChainStrip } from "@/components/showcase";
import { Loading, PageHeader, Panel, SiteLayout } from "@/components/ui";
import { api, API_URL } from "@/lib/api";
import { formatDateTime, shortHash } from "@/lib/format";

const EXPLORERS: Record<number, string> = {
  1: 'https://etherscan.io',
  11155111: 'https://sepolia.etherscan.io',
};

// A complete, dependency-free verifier anyone can run with Node 18+
const SCRIPT = `// verify-imbuto.mjs - run with: node verify-imbuto.mjs
import { createHash } from 'node:crypto';

const API = '${API_URL}';
const canonical = (v) => v === null || typeof v !== 'object' ? JSON.stringify(v)
  : Array.isArray(v) ? \`[\${v.map(canonical).join(',')}]\`
  : \`{\${Object.keys(v).filter((k) => v[k] !== undefined).sort()
      .map((k) => \`\${JSON.stringify(k)}:\${canonical(v[k])}\`).join(',')}}\`;

const events = (await (await fetch(\`\${API}/audit/events?limit=500\`)).json()).reverse();
let prev = '0'.repeat(64);
for (const e of events) {
  const hash = createHash('sha256').update(canonical({
    seq: e.seq, createdAt: e.createdAt, actorId: e.actorId, actorRole: e.actorRole,
    action: e.action, entityType: e.entityType, entityId: e.entityId, data: e.data, prevHash: prev,
  })).digest('hex');
  if (e.prevHash !== prev || hash !== e.hash) throw new Error(\`Entry \${e.seq} does not match\`);
  prev = e.hash;
}
console.log(\`All \${events.length} entries verified. Head: \${prev}\`);`;

export default function VerifyPage() {
  const [entityType, setEntityType] = useState('');
  const { onCopy, hasCopied } = useClipboard(SCRIPT);
  const { data: verification, isLoading } = useQuery({ queryKey: ['verify'], queryFn: api.verify });
  const { data: events } = useQuery({
    queryKey: ['audit-events', entityType],
    queryFn: () => api.auditEvents({ entityType: entityType || undefined, limit: '50' }),
  });
  const { data: latest } = useQuery({ queryKey: ['audit-latest'], queryFn: () => api.auditEvents({ limit: '4' }) });

  const chain = verification?.chain;
  const anchoring = verification?.anchoring;
  const explorer = anchoring?.chainId ? EXPLORERS[anchoring.chainId] : undefined;
  const lastAnchor = verification?.anchors[0];

  return (
    <SiteLayout>
      <PageHeader
        crumbs={[{ label: 'Verify records' }]}
        eyebrow="Public record"
        title="Don’t trust us. Check."
        description={anchoring?.enabled
          ? 'Every decision on Imbuto is written to an append-only, hash-chained log. This page re-checks the whole chain each time it loads and compares it with fingerprints published on a public blockchain.'
          : 'Every decision on Imbuto is written to an append-only, hash-chained log. This page re-checks the whole chain each time it loads.'}
        stats={chain ? [
          { label: 'Entries in the log', value: chain.events.toLocaleString() },
          { label: 'Integrity', value: chain.valid ? 'Intact' : `Broken at #${chain.brokenAtSeq}` },
          ...(anchoring?.enabled ? [{ label: 'Last on-chain anchor', value: lastAnchor ? `#${lastAnchor.seq}` : 'Pending' }] : []),
        ] : undefined}
        actions={
          <>
            <Button as="a" href={`${API_URL}/audit/events?limit=500`} download="imbuto-audit-log.json" target="_blank" variant="accent" leftIcon={<Icon as={LuDownload} />}>
              Download the log
            </Button>
            <Button as="a" href="#verify-yourself" variant="light">Verify it yourself</Button>
          </>
        }
      />

      <Container maxW="7xl" py={10}>
        {isLoading && <Loading />}
        {chain && (
          <VStack align="stretch" spacing={8}>
            {/* Live verdict with the latest real blocks */}
            <Box position="relative" overflow="hidden" borderRadius="3xl" bg={chain.valid ? 'brand.900' : 'red.700'} p={{ base: 6, md: 10 }}>
              <TopoPattern />
              <Grid position="relative" templateColumns={{ base: '1fr', lg: 'auto 1fr' }} gap={8} alignItems="center">
                <Flex w={20} h={20} borderRadius="3xl" bg="whiteAlpha.200" align="center" justify="center" position="relative">
                  <Box position="absolute" inset={0} borderRadius="3xl" border="2px solid" borderColor={chain.valid ? 'ochre.300' : 'white'} opacity={0.5}
                    animation="pulseRing 2.4s ease-out infinite" sx={{ '@keyframes pulseRing': { '0%': { transform: 'scale(1)', opacity: 0.5 }, '100%': { transform: 'scale(1.35)', opacity: 0 } } }} />
                  <Icon as={chain.valid ? LuShieldCheck : LuCircleAlert} boxSize={10} color={chain.valid ? 'ochre.300' : 'white'} />
                </Flex>
                <VStack align="start" spacing={2}>
                  <Heading color="white" fontSize={{ base: '2xl', md: '4xl' }}>
                    {chain.valid ? 'The record is intact.' : `The record is broken at entry ${chain.brokenAtSeq}.`}
                  </Heading>
                  <Text color="ink.200" fontSize="lg">
                    {chain.valid
                      ? `All ${chain.events.toLocaleString()} entries were re-hashed just now, and every one still points at the entry before it.`
                      : 'An entry no longer matches its fingerprint. Please report this to Imbuto.'}
                  </Text>
                </VStack>
              </Grid>
              {latest && latest.length > 0 && (
                <Box position="relative" mt={8}>
                  <Text fontSize="xs" fontWeight={700} letterSpacing="0.1em" textTransform="uppercase" color="ochre.300" mb={3}>The latest blocks</Text>
                  <ChainStrip events={latest} dark />
                </Box>
              )}
            </Box>

            <Grid templateColumns={{ base: '1fr', lg: anchoring?.enabled ? '1.15fr 0.85fr' : '1fr' }} gap={8} alignItems="start">
              {/* Blockchain anchors are shown only when the server has anchoring switched on */}
              {anchoring?.enabled && (
              <Panel
                title="Blockchain anchors"
                subtitle="Each anchor publishes the chain head to the ImbutoAnchor contract, where it can never be changed."
                action={anchoring?.contractAddress && explorer ? (
                  <Link href={`${explorer}/address/${anchoring.contractAddress}`} isExternal fontSize="sm" color="brand.700" whiteSpace="nowrap">
                    Contract <Icon as={LuExternalLink} boxSize={3} />
                  </Link>
                ) : undefined}
              >
                {verification!.anchors.length === 0 ? (
                  <Box p={5} borderRadius="xl" bg="bg.subtle">
                    <Text fontSize="sm" color="text.secondary">No anchors published yet. The first one will appear here.</Text>
                  </Box>
                ) : (
                  <TableContainer>
                    <Table size="sm">
                      <Thead><Tr><Th>Entry</Th><Th>Fingerprint</Th><Th>Published</Th><Th>Matches</Th></Tr></Thead>
                      <Tbody>
                        {verification!.anchors.map((anchor) => (
                          <Tr key={anchor.seq}>
                            <Td className="tabular">#{anchor.seq}</Td>
                            <Td fontFamily="mono" fontSize="xs">
                              {anchor.txHash && explorer ? <Link href={`${explorer}/tx/${anchor.txHash}`} isExternal color="brand.700">{shortHash(anchor.hash)}</Link> : shortHash(anchor.hash)}
                            </Td>
                            <Td fontSize="xs">{formatDateTime(anchor.createdAt)}</Td>
                            <Td>
                              {anchor.matchesLog && anchor.onChain !== false
                                ? <Badge colorScheme="green"><HStack spacing={1}><Icon as={LuCircleCheck} /><Text>{anchor.onChain ? 'Log & chain' : 'Log'}</Text></HStack></Badge>
                                : <Badge colorScheme="red">Mismatch</Badge>}
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </TableContainer>
                )}
              </Panel>
              )}

              <Panel title="How the chain works">
                <VStack align="stretch" spacing={4}>
                  {[
                    { n: 1, t: 'Every decision becomes an entry', b: 'Who acted, their role, what happened, and amounts or payment references. Never names or phone numbers.' },
                    { n: 2, t: 'Each entry seals the previous one', b: 'Its SHA-256 fingerprint includes the previous fingerprint, so editing the past breaks everything after it.' },
                    { n: 3, t: 'The database refuses edits', b: 'A database rule rejects any change or deletion of entries, even from administrators.' },
                    anchoring?.enabled
                      ? { n: 4, t: 'The head goes on-chain', b: 'The latest fingerprint is published to a blockchain contract that only ever moves forward.' }
                      : { n: 4, t: 'Anyone can re-check it', b: 'Download the log and re-run every fingerprint with the script below.' },
                  ].map((step) => (
                    <HStack key={step.n} align="start" spacing={3}>
                      <Flex w={7} h={7} borderRadius="full" bg="brand.700" color="ochre.200" align="center" justify="center" flexShrink={0} fontSize="xs" fontWeight={700}>{step.n}</Flex>
                      <Box>
                        <Text fontWeight={600} fontSize="sm">{step.t}</Text>
                        <Text fontSize="sm" color="text.muted">{step.b}</Text>
                      </Box>
                    </HStack>
                  ))}
                </VStack>
              </Panel>
            </Grid>

            <Box id="verify-yourself" scrollMarginTop="96px">
              <Panel
                title="Verify it yourself in one minute"
                subtitle="Save this as verify-imbuto.mjs and run it with Node.js. It downloads the public log and re-computes every fingerprint, independently of this website."
                action={<Button size="sm" variant="outline" leftIcon={<Icon as={hasCopied ? LuCircleCheck : LuCopy} />} onClick={onCopy}>{hasCopied ? 'Copied' : 'Copy script'}</Button>}
              >
                <Box as="pre" bg="ink.900" color="ink.100" borderRadius="xl" p={5} overflowX="auto" fontSize="xs" lineHeight={1.7} fontFamily="mono">
                  <Code bg="transparent" color="inherit" whiteSpace="pre" display="block">{SCRIPT}</Code>
                </Box>
              </Panel>
            </Box>

            <Panel
              title="Latest decisions"
              subtitle="Ids, statuses, amounts and references only. Names and phone numbers are never published."
              action={
                <Select maxW="210px" size="sm" value={entityType} onChange={(e) => setEntityType(e.target.value)} aria-label="Filter decisions">
                  <option value="">Everything</option>
                  <option value="FarmerApplication">Farmer verification</option>
                  <option value="Project">Projects</option>
                  <option value="Pledge">Pledges & payments</option>
                  <option value="User">Accounts</option>
                </Select>
              }
            >
              {events && events.length > 0 ? <AuditTimeline events={events} /> : <Text color="text.muted" fontSize="sm">No entries yet.</Text>}
            </Panel>
          </VStack>
        )}
      </Container>
    </SiteLayout>
  );
}
