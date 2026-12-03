import { Box, HStack, Text } from "@chakra-ui/react";

// The Imbuto mark: a seed splitting open with a green shoot. Same artwork as src/app/icon.svg.
export function LogoMark({ size = 9, inverse = false }: { size?: number; inverse?: boolean }) {
  return (
    <Box as="svg" viewBox="0 0 512 512" w={size} h={size} flexShrink={0} role="img" aria-label="Imbuto logo">
      {/* On dark backgrounds a faint outline keeps the green tile visible */}
      <rect width="512" height="512" rx="116" fill="#1B4A33" stroke={inverse ? 'rgba(250,248,244,0.3)' : 'none'} strokeWidth={inverse ? 12 : 0} />
      <path d="M256 236 C 256 200, 258 172, 264 146" fill="none" stroke="#FAF8F4" strokeWidth="16" strokeLinecap="round" />
      <path d="M262 156 C 268 112, 318 88, 366 96 C 360 142, 314 168, 262 156 Z" fill="#FAF8F4" />
      <path d="M258 186 C 246 152, 206 138, 168 148 C 180 184, 220 198, 258 186 Z" fill="#9FC7AE" />
      <path d="M256 224 C 336 262, 352 374, 256 424 C 160 374, 176 262, 256 224 Z" fill="#E9B25A" />
      <path d="M256 250 C 238 300, 238 360, 256 398" fill="none" stroke="#1B4A33" strokeWidth="12" strokeLinecap="round" />
    </Box>
  );
}

export const COMPANY_NAME = 'Imbuto Technologies Ltd';

// Wordmark: the mark plus "Imbuto"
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
