"use client";

import NextLink from "next/link";
import { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { LuBadgeCheck, LuGlobe, LuShieldCheck } from "react-icons/lu";
import { Box, Flex, Grid, Heading, HStack, Icon, Image, Link, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { TopoPattern } from "@/components/art";
import { Logo } from "@/components/Logo";
import { api } from "@/lib/api";

// Two-column layout for sign-in and registration: form on the left, a living brand panel on the right
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  const { data: stats } = useQuery({ queryKey: ['stats'], queryFn: api.stats });

  return (
    <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} minH="100vh">
      <Flex direction="column" px={{ base: 6, md: 16 }} py={8}>
        <Link as={NextLink} href="/" alignSelf="start" _hover={{ textDecoration: 'none' }}><Logo /></Link>
        <Flex flex={1} align="center" justify="center" py={10}>
          <VStack align="stretch" spacing={8} w="full" maxW="md">
            <VStack align="start" spacing={2}>
              <Heading as="h1" fontSize={{ base: '3xl', md: '4xl' }}>{title}</Heading>
              {subtitle && <Text color="text.secondary">{subtitle}</Text>}
            </VStack>
            {children}
          </VStack>
        </Flex>
      </Flex>

      <Box display={{ base: 'none', lg: 'block' }} position="relative" bg="brand.900" overflow="hidden">
        <Image src="/images/rwanda-farmers.png" alt="" position="absolute" inset={0} w="full" h="full" objectFit="cover" opacity={0.55} />
        <Box position="absolute" inset={0} bgGradient="linear(to-t, brand.900 15%, rgba(12,36,24,0.25) 65%, rgba(12,36,24,0.5))" />
        <TopoPattern />

        {stats && (
          <HStack position="absolute" top={10} right={10} spacing={3}>
            {[
              { value: stats.verifiedFarmers, label: 'verified farmers' },
              { value: stats.activeCountries, label: 'countries' },
            ].map((s) => (
              <Box key={s.label} bg="rgba(12,36,24,0.6)" backdropFilter="blur(10px)" border="1px solid" borderColor="whiteAlpha.200" borderRadius="xl" px={4} py={2.5}>
                <Text fontFamily="heading" fontSize="xl" color="white" lineHeight={1.1}>{s.value}</Text>
                <Text fontSize="xs" color="ink.300">{s.label}</Text>
              </Box>
            ))}
          </HStack>
        )}

        <VStack position="absolute" bottom={14} left={14} right={14} align="start" spacing={8}>
          <Text fontFamily="heading" fontSize="3xl" color="white" lineHeight={1.2} maxW="lg">
            “Every approval, every payment, on a record anyone can check.”
          </Text>
          <SimpleGrid columns={3} spacing={4} w="full">
            {[
              { icon: LuBadgeCheck, label: 'Every farmer verified' },
              { icon: LuShieldCheck, label: 'Tamper-evident record' },
              { icon: LuGlobe, label: '54 African countries' },
            ].map((item) => (
              <HStack key={item.label} spacing={2.5} color="ink.200" align="start">
                <Icon as={item.icon} color="ochre.300" boxSize={5} flexShrink={0} />
                <Text fontSize="sm" lineHeight="short">{item.label}</Text>
              </HStack>
            ))}
          </SimpleGrid>
        </VStack>
      </Box>
    </Grid>
  );
}
