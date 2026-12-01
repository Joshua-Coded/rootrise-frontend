import { Box, HStack, Text } from "@chakra-ui/react";

// Stand-in for the Imbuto mark until a logo exists. Replace this box with the real logo.
export function LogoMark({ size = 9, inverse = false }: { size?: number; inverse?: boolean }) {
  return (
    <Box
      w={size}
      h={size}
      borderRadius="xl"
      border="2px dashed"
      borderColor={inverse ? 'whiteAlpha.600' : 'ink.300'}
      display="flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      role="img"
      aria-label="Imbuto logo placeholder"
      title="Logo placeholder"
    >
      <Text fontSize="8px" fontWeight={700} letterSpacing="0.08em" textTransform="uppercase" color={inverse ? 'whiteAlpha.700' : 'ink.500'}>
        Logo
      </Text>
    </Box>
  );
}

export const COMPANY_NAME = 'Imbuto Technologies Ltd';

// Wordmark: logo placeholder plus "Imbuto"
export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <HStack spacing={2.5} aria-label="Imbuto">
      <LogoMark inverse={inverse} />
      <Text fontFamily="heading" fontSize="xl" fontWeight={600} letterSpacing="-0.02em" color={inverse ? 'white' : 'brand.800'} lineHeight={1}>
        Imbuto
      </Text>
    </HStack>
  );
}
