import { Box, HStack, Text } from "@chakra-ui/react";

// The RootRise mark: a seedling rising from a root line
export function LogoMark({ size = 9, inverse = false }: { size?: number; inverse?: boolean }) {
  return (
    <Box
      w={size}
      h={size}
      borderRadius="xl"
      bg={inverse ? 'ochre.300' : 'brand.700'}
      display="flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
    >
      <svg viewBox="0 0 64 64" width="62%" height="62%" aria-hidden="true">
        <path
          d="M32 52V28m0 0c0-8 6-14 14-14 0 8-6 14-14 14Zm0 7c0-7-5-12-12-12 0 7 5 12 12 12Z"
          stroke={inverse ? '#143826' : '#E9B25A'}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Box>
  );
}

export const COMPANY_NAME = 'RootRise Africa Technologies';

// Wordmark: "RootRise" with "Africa Technologies" set small beneath it
export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <HStack spacing={2.5} aria-label={COMPANY_NAME}>
      <LogoMark inverse={inverse} />
      <Box lineHeight={1}>
        <Text fontFamily="heading" fontSize="xl" fontWeight={600} letterSpacing="-0.02em" color={inverse ? 'white' : 'brand.800'} lineHeight={1}>
          RootRise
        </Text>
        <Text fontSize="9px" fontWeight={700} letterSpacing="0.16em" textTransform="uppercase" color={inverse ? 'ochre.300' : 'ochre.600'} mt="3px">
          Africa Technologies
        </Text>
      </Box>
    </HStack>
  );
}
