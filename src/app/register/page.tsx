"use client";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { LuBadgeCheck, LuHandCoins, LuLandmark, LuSprout, LuUsers } from "react-icons/lu";
import {
  Alert, AlertIcon, Box, Button, FormControl, FormErrorMessage, FormHelperText, FormLabel, HStack, Icon, Input, Link, SimpleGrid,
  Text, useToast, VStack,
} from "@chakra-ui/react";
import { AuthLayout } from "@/components/AuthLayout";
import { CountrySelect, PhoneField } from "@/components/geo";
import { useAuth } from "@/context/AuthContext";
import { RegisterInput } from "@/lib/api";
import { countryName, isAfrican, isValidFor } from "@/lib/countries";
import { roleHome } from "@/lib/format";

const ROLES = [
  { value: 'INVESTOR' as const, icon: LuHandCoins, title: 'I want to invest', body: 'From anywhere in the world' },
  { value: 'FARMER' as const, icon: LuSprout, title: 'I am a farmer', body: 'In any African country' },
  { value: 'FIELD_AGENT' as const, icon: LuUsers, title: 'Community agent', body: 'Needs admin approval' },
  { value: 'EXTENSION_OFFICER' as const, icon: LuBadgeCheck, title: 'Extension officer', body: 'Needs admin approval' },
  { value: 'GOVERNMENT_OFFICIAL' as const, icon: LuLandmark, title: 'Ministry official', body: 'Needs admin approval' },
];

// Everyone except investors works on the ground, so must be in an African country
const inAfricaOnly = (role: RegisterInput['role']) => role !== 'INVESTOR';

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();
  const { register: registerAccount } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const { register, control, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<RegisterInput>({
    defaultValues: { role: 'INVESTOR', phoneNumber: '', mobileMoneyAccount: '' },
  });
  const role = watch('role');
  const country = watch('country');

  const chooseRole = (value: RegisterInput['role']) => {
    setValue('role', value);
    // Only investors may be outside Africa; clear a non-African country picked as an investor
    if (inAfricaOnly(value) && country && !isAfrican(country)) setValue('country', '' as string);
  };

  const onSubmit = async (input: RegisterInput) => {
    setError(null);
    // The API rejects empty optional fields, so leave them out
    const cleaned = Object.fromEntries(Object.entries(input).filter(([, v]) => v !== '')) as unknown as RegisterInput;
    try {
      const message = await registerAccount(cleaned);
      toast({ title: 'Welcome to Imbuto', description: message, status: 'success', duration: 8000, isClosable: true });
      router.push(roleHome(cleaned.role));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="It takes a minute. Your contact details stay private.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <VStack spacing={5} align="stretch">
          {error && <Alert status="error"><AlertIcon />{error}</Alert>}

          <SimpleGrid columns={{ base: 2, sm: 3 }} spacing={3}>
            {ROLES.map((option) => {
              const selected = role === option.value;
              return (
                <Box
                  key={option.value}
                  as="button"
                  type="button"
                  onClick={() => chooseRole(option.value)}
                  textAlign="left"
                  p={4}
                  borderRadius="xl"
                  border="2px solid"
                  borderColor={selected ? 'brand.600' : 'border.subtle'}
                  bg={selected ? 'brand.50' : 'bg.surface'}
                  transition="all 0.15s"
                  aria-pressed={selected}
                >
                  <Icon as={option.icon} boxSize={5} color={selected ? 'brand.700' : 'text.muted'} mb={2} />
                  <Text fontWeight={700} fontSize="sm">{option.title}</Text>
                  <Text fontSize="xs" color="text.muted">{option.body}</Text>
                </Box>
              );
            })}
          </SimpleGrid>

          <HStack spacing={3} align="start">
            <FormControl isInvalid={Boolean(errors.firstName)}>
              <FormLabel>First name</FormLabel>
              <Input autoComplete="given-name" {...register('firstName', { required: 'Required', maxLength: 50 })} />
              <FormErrorMessage>{errors.firstName?.message}</FormErrorMessage>
            </FormControl>
            <FormControl isInvalid={Boolean(errors.lastName)}>
              <FormLabel>Last name</FormLabel>
              <Input autoComplete="family-name" {...register('lastName', { required: 'Required', maxLength: 50 })} />
              <FormErrorMessage>{errors.lastName?.message}</FormErrorMessage>
            </FormControl>
          </HStack>

          <FormControl isInvalid={Boolean(errors.email)}>
            <FormLabel>Email</FormLabel>
            <Input type="email" autoComplete="email" {...register('email', { required: 'Required' })} />
            <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={Boolean(errors.country)}>
            <FormLabel>{role === 'FARMER' ? 'Country where you farm' : 'Country'}</FormLabel>
            <Controller
              control={control}
              name="country"
              rules={{ required: 'Choose your country', validate: (v) => !inAfricaOnly(role) || isAfrican(v) || 'Only investors can be outside Africa' }}
              render={({ field }) => (
                <CountrySelect
                  value={field.value || undefined}
                  onChange={(code) => field.onChange(code ?? '')}
                  scope={inAfricaOnly(role) ? 'africa' : 'world'}
                  isInvalid={Boolean(errors.country)}
                />
              )}
            />
            <FormErrorMessage>{errors.country?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={Boolean(errors.phoneNumber)}>
            <FormLabel>Phone number</FormLabel>
            <Controller
              control={control}
              name="phoneNumber"
              rules={{ required: 'Required', validate: (v) => (country && isValidFor(country, v)) || `Enter a valid ${country ? countryName(country) : ''} number` }}
              render={({ field }) => <PhoneField country={country} value={field.value} onChange={field.onChange} isInvalid={Boolean(errors.phoneNumber)} />}
            />
            {!errors.phoneNumber && <FormHelperText>Used for SMS updates about your projects or pledges.</FormHelperText>}
            <FormErrorMessage>{errors.phoneNumber?.message}</FormErrorMessage>
          </FormControl>

          {role === 'FARMER' && (
            <>
              <FormControl isInvalid={Boolean(errors.mobileMoneyAccount)}>
                <FormLabel>Mobile money number <Text as="span" color="text.muted" fontWeight={400}>(if different)</Text></FormLabel>
                <Controller
                  control={control}
                  name="mobileMoneyAccount"
                  rules={{ validate: (v) => !v || (country && isValidFor(country, v)) || 'Enter a valid number' }}
                  render={({ field }) => <PhoneField country={country} value={field.value ?? ''} onChange={field.onChange} />}
                />
                <FormErrorMessage>{errors.mobileMoneyAccount?.message}</FormErrorMessage>
              </FormControl>
              <FormControl>
                <FormLabel>District or region</FormLabel>
                <Input placeholder="e.g. Nakuru, Ashanti, Nyagatare" {...register('location', { maxLength: 100 })} />
              </FormControl>
            </>
          )}

          <FormControl isInvalid={Boolean(errors.password)}>
            <FormLabel>Password</FormLabel>
            <Input type="password" autoComplete="new-password" {...register('password', { required: 'Required', minLength: { value: 8, message: 'At least 8 characters' } })} />
            <FormErrorMessage>{errors.password?.message}</FormErrorMessage>
          </FormControl>

          <Button type="submit" size="lg" isLoading={isSubmitting}>Create account</Button>
          <Text fontSize="sm" color="text.secondary" textAlign="center">
            Already have an account? <Link as={NextLink} href="/login" color="brand.700" fontWeight={600}>Sign in</Link>
          </Text>
          <Text fontSize="xs" color="text.muted" textAlign="center">
            Community agents, extension officers and ministry officials can use their tools once an Imbuto administrator approves them.
          </Text>
        </VStack>
      </form>
    </AuthLayout>
  );
}
