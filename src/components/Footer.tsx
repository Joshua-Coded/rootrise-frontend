import NextLink from "next/link";
import { LuArrowUpRight, LuShieldCheck } from "react-icons/lu";
import { Box, Button, Container, Divider, Grid, HStack, Icon, Image, Link, SimpleGrid, Stack, Text, VStack } from "@chakra-ui/react";
import { TopoPattern } from "@/components/art";
import { COMPANY_NAME, Logo } from "@/components/Logo";

const COLUMNS = [
  {
    title: 'Platform',
    links: [
      { label: 'Explore projects', href: '/projects' },
      { label: 'How it works', href: '/how-it-works' },
      { label: 'Verify records', href: '/verify' },
    ],
  },
  {
    title: 'Get started',
    links: [
      { label: 'Invest in a farm', href: '/register' },
      { label: 'Apply as a farmer', href: '/register' },
      { label: 'Sign in', href: '/login' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', href: '/about' },
      { label: 'Our roadmap', href: '/about' },
    ],
  },
];

// A sample of the countries Imbuto serves, for the flag row
const FLAGS = ['NG', 'KE', 'GH', 'ET', 'RW', 'ZA', 'UG', 'TZ', 'SN', 'CI', 'ZM', 'MW', 'EG', 'MA', 'CM', 'BW'];

export function Footer() {
  return (
    <Box as="footer" bg="brand.900" color="ink.300" mt={24} position="relative" overflow="hidden">
      <TopoPattern color="rgba(255,255,255,0.05)" />
      <Container maxW="7xl" position="relative" pt={{ base: 14, md: 20 }} pb={10}>
        {/* Closing statement */}
        <Grid templateColumns={{ base: '1fr', lg: '1.2fr 0.8fr' }} gap={10} alignItems="end" pb={{ base: 12, md: 16 }}>
          <VStack align="start" spacing={5}>
            <Text fontFamily="heading" fontSize={{ base: '3xl', md: '5xl' }} color="white" lineHeight={1.1} letterSpacing="-0.02em" maxW="2xl">
              Verified funding for the farmers feeding Africa.
            </Text>
            <HStack spacing={2} flexWrap="wrap" rowGap={2}>
              {FLAGS.map((code) => (
                <Box key={code} w={6} h={4} borderRadius="3px" overflow="hidden" boxShadow="0 0 0 1px rgba(255,255,255,0.12)">
                  <Image src={`/flags/${code}.svg`} alt="" w="full" h="full" objectFit="cover" />
                </Box>
              ))}
              <Text fontSize="xs" color="ink.400" pl={1}>and 38 more</Text>
            </HStack>
          </VStack>
          <Stack direction={{ base: 'column', sm: 'row' }} spacing={3} justify={{ lg: 'flex-end' }}>
            <Button as={NextLink} href="/projects" variant="accent" size="lg">Explore projects</Button>
            <Button as={NextLink} href="/verify" variant="outline" size="lg" color="white" bg="transparent" borderColor="whiteAlpha.300" _hover={{ bg: 'whiteAlpha.100' }} leftIcon={<Icon as={LuShieldCheck} />}>
              Verify the record
            </Button>
          </Stack>
        </Grid>

        <Divider borderColor="whiteAlpha.200" />

        <Stack direction={{ base: 'column', lg: 'row' }} spacing={12} justify="space-between" py={{ base: 12, md: 14 }}>
          <VStack align="start" spacing={4} maxW="sm">
            <Logo inverse />
            <Text fontSize="sm" lineHeight="tall">
              Imbuto connects smallholder farmers with capital providers. Every approval and payment is written to a public
              log that anyone can re-check.
            </Text>
          </VStack>
          <SimpleGrid columns={{ base: 2, md: 3 }} spacing={{ base: 8, md: 20 }}>
            {COLUMNS.map((column) => (
              <VStack key={column.title} align="start" spacing={3}>
                <Text fontSize="xs" fontWeight={700} letterSpacing="0.1em" textTransform="uppercase" color="ochre.300">{column.title}</Text>
                {column.links.map((link) => (
                  <Link key={link.label} as={NextLink} href={link.href} fontSize="sm" color="ink.200" display="inline-flex" alignItems="center" gap={1} role="group" _hover={{ color: 'white', textDecoration: 'none' }}>
                    {link.label}
                    <Icon as={LuArrowUpRight} boxSize={3} opacity={0} transform="translate(-2px, 2px)" transition="all 0.15s" _groupHover={{ opacity: 1, transform: 'none' }} />
                  </Link>
                ))}
              </VStack>
            ))}
          </SimpleGrid>
        </Stack>

        {/* Oversized wordmark */}
        <Text
          fontFamily="heading"
          fontSize={{ base: '22vw', lg: '220px' }}
          lineHeight={0.8}
          letterSpacing="-0.05em"
          color="transparent"
          sx={{ WebkitTextStroke: '1px rgba(233, 178, 90, 0.28)' }}
          userSelect="none"
          aria-hidden="true"
          whiteSpace="nowrap"
          mb={8}
        >
          Imbuto
        </Text>

        <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" fontSize="xs" color="ink.400" spacing={2}>
          <Text>© {new Date().getFullYear()} {COMPANY_NAME}, Kigali, Rwanda</Text>
          <Text>Every project is raised in its farmer’s local currency.</Text>
        </Stack>
      </Container>
    </Box>
  );
}
