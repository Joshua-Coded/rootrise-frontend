"use client";

import { useMemo, useRef, useState } from "react";
import { LuCheck, LuChevronDown, LuGlobe, LuSearch } from "react-icons/lu";
import {
  Box, Button, Flex, HStack, Icon, Image, Input, InputGroup, InputLeftAddon, InputLeftElement, Popover, PopoverBody, PopoverContent,
  PopoverTrigger, Text, useDisclosure, VStack,
} from "@chakra-ui/react";
import { AFRICAN_CODES, AFRICAN_COUNTRIES, ALL_COUNTRY_CODES, callingCode, countryName, isValidFor, REGIONS, toE164 } from "@/lib/countries";

// components/geo.tsx - country flags, a searchable country picker and an international phone field

export function Flag({ code, size = 5 }: { code: string; size?: number }) {
  return (
    <Image
      src={`/flags/${code}.svg`}
      alt=""
      // In rem, because Chakra reads fractional numbers as pixels; flags are 3:2
      w={`${size * 0.25}rem`}
      h={`${size * 0.25 * (2 / 3)}rem`}
      borderRadius="2px"
      objectFit="cover"
      boxShadow="0 0 0 1px rgba(0,0,0,0.08)"
      flexShrink={0}
      display="inline-block"
    />
  );
}

export function CountryLabel({ code, muted }: { code: string; muted?: boolean }) {
  return (
    <HStack spacing={2} display="inline-flex">
      <Flag code={code} size={4} />
      <Text as="span" color={muted ? 'text.muted' : undefined}>{countryName(code)}</Text>
    </HStack>
  );
}

/**
 * Searchable country picker. `scope="africa"` lists the 54 African countries grouped by region;
 * `scope="world"` lists every country. With `allowAll`, an "All countries" option clears the value.
 */
export function CountrySelect({ value, onChange, scope = 'africa', allowAll, placeholder = 'Choose a country', size = 'md', variant = 'default', isInvalid }: {
  value?: string;
  onChange: (code: string | undefined) => void;
  scope?: 'africa' | 'world';
  allowAll?: boolean;
  placeholder?: string;
  size?: 'md' | 'lg';
  variant?: 'default' | 'ghost';
  isInvalid?: boolean;
}) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const groups = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matches = (code: string) => !term || countryName(code).toLowerCase().includes(term) || code.toLowerCase() === term;
    if (scope === 'world') {
      const african = AFRICAN_CODES.filter(matches).sort((a, b) => countryName(a).localeCompare(countryName(b)));
      const rest = ALL_COUNTRY_CODES.filter((c) => !AFRICAN_COUNTRIES[c] && matches(c)).sort((a, b) => countryName(a).localeCompare(countryName(b)));
      return [{ title: 'Africa', codes: african }, { title: 'Rest of the world', codes: rest }].filter((g) => g.codes.length);
    }
    return REGIONS.map((region) => ({
      title: `${region} Africa`,
      codes: AFRICAN_CODES.filter((c) => AFRICAN_COUNTRIES[c].region === region && matches(c)).sort((a, b) => countryName(a).localeCompare(countryName(b))),
    })).filter((g) => g.codes.length);
  }, [query, scope]);

  const choose = (code: string | undefined) => {
    onChange(code);
    setQuery('');
    onClose();
  };

  return (
    <Popover isOpen={isOpen} onOpen={onOpen} onClose={onClose} placement="bottom-start" initialFocusRef={searchRef} isLazy>
      <PopoverTrigger>
        <Button
          variant="outline"
          size={size}
          w="full"
          justifyContent="space-between"
          fontWeight={500}
          borderRadius="xl"
          borderColor={isInvalid ? 'red.400' : variant === 'ghost' ? 'transparent' : 'border.subtle'}
          bg={variant === 'ghost' ? 'transparent' : 'bg.surface'}
          _hover={{ borderColor: 'border.strong' }}
          rightIcon={<Icon as={LuChevronDown} color="text.muted" />}
          aria-label="Country"
        >
          {value ? (
            <HStack spacing={2.5} minW={0}>
              <Flag code={value} />
              <Text noOfLines={1}>{countryName(value)}</Text>
            </HStack>
          ) : (
            <HStack spacing={2.5} color="text.muted">
              <Icon as={LuGlobe} />
              <Text>{allowAll ? 'All countries' : placeholder}</Text>
            </HStack>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent w="320px" borderRadius="xl" borderColor="border.subtle" boxShadow="soft" overflow="hidden">
        <PopoverBody p={0}>
          <Box p={2} borderBottom="1px solid" borderColor="border.subtle">
            <InputGroup size="sm">
              <InputLeftElement pointerEvents="none"><Icon as={LuSearch} color="text.muted" /></InputLeftElement>
              <Input ref={searchRef} placeholder="Search countries" value={query} onChange={(e) => setQuery(e.target.value)} borderRadius="lg" />
            </InputGroup>
          </Box>
          <Box maxH="320px" overflowY="auto" py={1}>
            {allowAll && !query && (
              <CountryOption label="All countries" selected={!value} onClick={() => choose(undefined)} icon={<Icon as={LuGlobe} color="text.muted" boxSize={4} />} />
            )}
            {groups.map((group) => (
              <Box key={group.title}>
                <Text px={3} pt={3} pb={1} fontSize="10px" fontWeight={700} letterSpacing="0.1em" textTransform="uppercase" color="text.muted">{group.title}</Text>
                {group.codes.map((code) => (
                  <CountryOption key={code} label={countryName(code)} selected={value === code} onClick={() => choose(code)} icon={<Flag code={code} />} />
                ))}
              </Box>
            ))}
            {groups.length === 0 && <Text px={3} py={4} fontSize="sm" color="text.muted">No country matches “{query}”.</Text>}
          </Box>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
}

function CountryOption({ label, selected, onClick, icon }: { label: string; selected: boolean; onClick: () => void; icon: React.ReactNode }) {
  return (
    <Flex
      as="button"
      type="button"
      w="full"
      align="center"
      gap={3}
      px={3}
      py={2}
      fontSize="sm"
      textAlign="left"
      bg={selected ? 'brand.50' : 'transparent'}
      _hover={{ bg: 'bg.subtle' }}
      onClick={onClick}
    >
      {icon}
      <Text flex={1} noOfLines={1}>{label}</Text>
      {selected && <Icon as={LuCheck} color="brand.600" />}
    </Flex>
  );
}

/**
 * Phone number for a given country: shows the dialling code, accepts the number the local way
 * ("0712 345 678"), and reports the international form ("+254712345678") through `onChange`.
 */
export function PhoneField({ country, value, onChange, placeholder, isInvalid }: {
  country?: string;
  value: string;
  onChange: (e164: string) => void;
  placeholder?: string;
  isInvalid?: boolean;
}) {
  const prefix = country ? callingCode(country) : '';
  // Show what was typed after the dialling code
  const local = value && prefix && value.startsWith(prefix) ? value.slice(prefix.length) : value.replace(/^\+/, '');
  const valid = Boolean(country && value && isValidFor(country, value));

  return (
    <VStack align="stretch" spacing={1}>
      <InputGroup>
        <InputLeftAddon minW="84px" justifyContent="center" gap={2}>
          {country ? <><Flag code={country} size={4} /><Text fontSize="sm">{prefix}</Text></> : <Text fontSize="sm">+</Text>}
        </InputLeftAddon>
        <Input
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={placeholder ?? (country ? 'Phone number' : 'Choose a country first')}
          isDisabled={!country}
          isInvalid={isInvalid}
          value={local}
          onChange={(e) => onChange(country ? toE164(country, e.target.value) : '')}
        />
      </InputGroup>
      {value && country && (
        <Text fontSize="xs" color={valid ? 'brand.600' : 'text.muted'}>
          {valid ? `Will be saved as ${value}` : `Not yet a valid ${countryName(country)} number`}
        </Text>
      )}
    </VStack>
  );
}
