"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertIcon, Button, Container, FormControl, FormErrorMessage, FormHelperText, FormLabel, Input, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { HeaderArt, PageHeader, Panel, RequireRole, SiteLayout } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { api, UserRole } from "@/lib/api";
import { countryName, formatPhone } from "@/lib/countries";
import { ROLE_LABEL } from "@/lib/format";

const EVERY_ROLE = Object.keys(ROLE_LABEL) as UserRole[];

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

function ChangePassword() {
  const { token } = useAuth();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<PasswordForm>();

  const onSubmit = async ({ currentPassword, newPassword }: PasswordForm) => {
    setResult(null);
    try {
      await api.changePassword(token!, currentPassword, newPassword);
      reset();
      setResult({ ok: true, message: 'Password changed. Use the new one next time you sign in.' });
    } catch (e) {
      setResult({ ok: false, message: (e as Error).message });
    }
  };

  return (
    <Panel title="Change password" subtitle="You need your current password to set a new one.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <VStack spacing={5} align="stretch" maxW="md">
          {result && <Alert status={result.ok ? 'success' : 'error'} borderRadius="xl"><AlertIcon />{result.message}</Alert>}
          <FormControl isInvalid={Boolean(errors.currentPassword)}>
            <FormLabel>Current password</FormLabel>
            <Input type="password" autoComplete="current-password" {...register('currentPassword', { required: 'Enter your current password' })} />
            <FormErrorMessage>{errors.currentPassword?.message}</FormErrorMessage>
          </FormControl>
          <FormControl isInvalid={Boolean(errors.newPassword)}>
            <FormLabel>New password</FormLabel>
            <Input type="password" autoComplete="new-password" {...register('newPassword', {
              required: 'Choose a new password',
              minLength: { value: 8, message: 'Use at least 8 characters' },
              maxLength: { value: 100, message: 'Use at most 100 characters' },
            })} />
            {errors.newPassword ? <FormErrorMessage>{errors.newPassword.message}</FormErrorMessage> : <FormHelperText>At least 8 characters.</FormHelperText>}
          </FormControl>
          <FormControl isInvalid={Boolean(errors.confirmPassword)}>
            <FormLabel>Confirm new password</FormLabel>
            <Input type="password" autoComplete="new-password" {...register('confirmPassword', {
              validate: (value) => value === watch('newPassword') || 'The passwords do not match',
            })} />
            <FormErrorMessage>{errors.confirmPassword?.message}</FormErrorMessage>
          </FormControl>
          <Button type="submit" alignSelf="start" isLoading={isSubmitting}>Change password</Button>
        </VStack>
      </form>
    </Panel>
  );
}

export default function AccountPage() {
  const { profile } = useAuth();
  return (
    <SiteLayout>
      <RequireRole roles={EVERY_ROLE} allowPending>
        <PageHeader art={<HeaderArt seed="account" />} crumbs={[{ label: 'Account settings' }]} title="Account settings" />
        <Container maxW="4xl" py={{ base: 6, md: 10 }}>
          <VStack align="stretch" spacing={6}>
            {profile && (
              <Panel title="Your account">
                <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} fontSize="sm">
                  <Text><Text as="span" color="text.muted">Name: </Text>{profile.firstName} {profile.lastName}</Text>
                  <Text><Text as="span" color="text.muted">Email: </Text>{profile.email}</Text>
                  <Text><Text as="span" color="text.muted">Phone: </Text>{formatPhone(profile.phoneNumber)}</Text>
                  <Text><Text as="span" color="text.muted">Country: </Text>{countryName(profile.country)}</Text>
                  <Text><Text as="span" color="text.muted">Role: </Text>{ROLE_LABEL[profile.role]}</Text>
                </SimpleGrid>
              </Panel>
            )}
            <ChangePassword />
          </VStack>
        </Container>
      </RequireRole>
    </SiteLayout>
  );
}
