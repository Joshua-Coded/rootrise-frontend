import NextLink from "next/link";
import { LuUsers } from "react-icons/lu";
import { Badge, Box, Heading, HStack, Icon, LinkBox, LinkOverlay, Progress, Text, VStack } from "@chakra-ui/react";
import { ProjectArt } from "@/components/art";
import { Flag } from "@/components/geo";
import type { Project } from "@/lib/api";
import { countryName } from "@/lib/countries";
import { daysLeft, money, PROJECT_STATUS, progressPercent } from "@/lib/format";

/** A wide feature card for one project: landscape on the left, story and progress on the right. */
export function ProjectSpotlight({ project }: { project: Project }) {
  const percent = progressPercent(project.totals.paid, project.fundingGoal);
  const status = PROJECT_STATUS[project.status];
  return (
    <LinkBox
      as="article"
      display="grid"
      gridTemplateColumns={{ base: '1fr', md: '1fr 1fr' }}
      bg="bg.surface"
      border="1px solid"
      borderColor="border.subtle"
      borderRadius="3xl"
      overflow="hidden"
      role="group"
      transition="all 0.25s ease"
      _hover={{ boxShadow: 'soft', borderColor: 'brand.200' }}
    >
      <Box position="relative" minH={{ base: '200px', md: '320px' }} overflow="hidden">
        <ProjectArt seed={project.id} src={project.imageUrl} position="absolute" inset={0} w="full" h="full" transition="transform 0.8s ease" _groupHover={{ transform: 'scale(1.04)' }} />
        <HStack position="absolute" top={4} left={4} spacing={2}>
          <Text fontSize="xs" fontWeight={700} bg="ochre.300" color="ink.900" px={3} py={1} borderRadius="full">Spotlight</Text>
          <Badge colorScheme={status.color} variant="solid">{status.label}</Badge>
        </HStack>
      </Box>
      <VStack align="stretch" spacing={5} p={{ base: 6, md: 10 }} justify="center">
        <HStack spacing={2} fontSize="sm" color="text.muted">
          <Flag code={project.country} size={5} />
          <Text>{project.farmer.firstName} · {project.farmer.location ? `${project.farmer.location}, ` : ''}{countryName(project.country)}</Text>
        </HStack>
        <Heading as="h3" fontSize={{ base: '2xl', md: '3xl' }} lineHeight={1.15}>
          <LinkOverlay as={NextLink} href={`/projects/${project.id}`}>{project.title}</LinkOverlay>
        </Heading>
        <Text color="text.secondary" noOfLines={3} lineHeight="tall">{project.description}</Text>
        <Box>
          <HStack justify="space-between" mb={2} className="tabular">
            <Text fontFamily="heading" fontSize="2xl">{money(project.totals.paid, project.currency)}</Text>
            <Text color="text.muted" fontSize="sm">{percent.toFixed(0)}% of {money(project.fundingGoal, project.currency)}</Text>
          </HStack>
          <Progress value={percent} size="sm" />
          <HStack justify="space-between" mt={3} fontSize="sm" color="text.muted">
            <HStack spacing={1.5}><Icon as={LuUsers} boxSize={3.5} /><Text>{project.totals.backers} backers</Text></HStack>
            <Text color="ochre.600" fontWeight={600}>{daysLeft(project.deadline)} days left</Text>
          </HStack>
        </Box>
      </VStack>
    </LinkBox>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  const percent = progressPercent(project.totals.paid, project.fundingGoal);
  const open = project.status === 'APPROVED';
  const status = PROJECT_STATUS[project.status];

  return (
    <LinkBox
      as="article"
      bg="bg.surface"
      border="1px solid"
      borderColor="border.subtle"
      borderRadius="2xl"
      overflow="hidden"
      transition="all 0.25s ease"
      role="group"
      _hover={{ borderColor: 'brand.200', boxShadow: 'soft', transform: 'translateY(-3px)' }}
    >
      <Box position="relative" h="150px" overflow="hidden">
        <ProjectArt seed={project.id} src={project.imageUrl} w="full" h="full" transition="transform 0.6s ease" _groupHover={{ transform: 'scale(1.04)' }} />
        <HStack position="absolute" top={3} left={3} right={3} justify="space-between">
          <Text fontSize="xs" fontWeight={700} bg="whiteAlpha.900" color="text.primary" px={2.5} py={1} borderRadius="full" className="tabular">
            No. {project.number}
          </Text>
          <Badge colorScheme={status.color} variant="solid" boxShadow="sm">{status.label}</Badge>
        </HStack>
      </Box>

      <VStack align="stretch" spacing={4} p={6}>
        <VStack align="start" spacing={2}>
          <Heading as="h3" fontSize="xl" lineHeight={1.25} noOfLines={2} minH="3.1rem">
            <LinkOverlay as={NextLink} href={`/projects/${project.id}`}>{project.title}</LinkOverlay>
          </Heading>
          <HStack spacing={4} color="text.muted" fontSize="sm">
            <HStack spacing={1.5} minW={0}>
              <Flag code={project.country} size={4} />
              <Text noOfLines={1}>{project.farmer.firstName} · {project.farmer.location ? `${project.farmer.location}, ` : ''}{countryName(project.country)}</Text>
            </HStack>
            <HStack spacing={1.5}>
              <Icon as={LuUsers} boxSize={3.5} />
              <Text>{project.totals.backers}</Text>
            </HStack>
          </HStack>
        </VStack>

        <Box>
          <Progress value={percent} size="sm" mb={3} aria-label={`${percent.toFixed(0)}% funded`} />
          <HStack justify="space-between" fontSize="sm" className="tabular">
            <Text>
              <Text as="span" fontWeight={700}>{money(project.totals.paid, project.currency)}</Text>
              <Text as="span" color="text.muted"> of {project.fundingGoal.toLocaleString('en-US')}</Text>
            </Text>
            <Text color={open ? 'ochre.600' : 'text.muted'} fontWeight={open ? 600 : 400}>
              {open ? `${daysLeft(project.deadline)} days left` : `${percent.toFixed(0)}%`}
            </Text>
          </HStack>
        </Box>
      </VStack>
    </LinkBox>
  );
}
