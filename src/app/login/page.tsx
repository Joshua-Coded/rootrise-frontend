"use client";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertIcon, Button, FormControl, FormErrorMessage, FormLabel, Input, Link, Text, VStack } from "@chakra-ui/react";
import { AuthLayout } from "@/components/AuthLayout";
import { useAuth } from "@/context/AuthContext";
import { roleHome } from "@/lib/format";

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>();

  const onSubmit = async ({ email, password }: LoginForm) => {
    setError(null);
    try {
      const profile = await login(email, password);
      router.push(roleHome(profile.role));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your RootRise account.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <VStack spacing={5} align="stretch">
          {error && <Alert status="error" borderRadius="xl"><AlertIcon />{error}</Alert>}
          <FormControl isInvalid={Boolean(errors.email)}>
            <FormLabel>Email</FormLabel>
            <Input type="email" autoComplete="email" size="lg" {...register('email', { required: 'Enter your email' })} />
            <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
          </FormControl>
          <FormControl isInvalid={Boolean(errors.password)}>
            <FormLabel>Password</FormLabel>
            <Input type="password" autoComplete="current-password" size="lg" {...register('password', { required: 'Enter your password' })} />
            <FormErrorMessage>{errors.password?.message}</FormErrorMessage>
          </FormControl>
          <Button type="submit" size="lg" isLoading={isSubmitting}>Sign in</Button>
          <Text fontSize="sm" color="text.secondary" textAlign="center">
            New to RootRise? <Link as={NextLink} href="/register" color="brand.700" fontWeight={600}>Create an account</Link>
          </Text>
          <Text fontSize="xs" color="text.muted" textAlign="center">
            Farmers registered by a field agent do not need to sign in. They receive updates by SMS and can dial the RootRise USSD code.
          </Text>
        </VStack>
      </form>
    </AuthLayout>
  );
}
