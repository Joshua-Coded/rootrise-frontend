"use client";
import NextLink from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { LuCircleAlert, LuCircleCheck } from "react-icons/lu";
import { Button, Container, Flex, Heading, Icon, Text, VStack } from "@chakra-ui/react";
import { Loading, Panel, SiteLayout } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

// Target of the link in the verification email (backend VERIFICATION_URL)
function VerifyEmail() {
  const token = useSearchParams().get('token');
  const { refresh } = useAuth();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!token) {
      setResult({ ok: false, message: 'This link has no verification token.' });
      return;
    }
    api.verifyEmail(token)
      .then(({ message }) => {
        setResult({ ok: true, message });
        refresh();
      })
      .catch((error) => setResult({ ok: false, message: error.message }));
  }, [token, refresh]);

  if (!result) return <Loading />;
  return (
    <Panel textAlign="center" p={{ base: 8, md: 12 }}>
      <VStack spacing={4}>
        <Flex w={14} h={14} borderRadius="full" bg={result.ok ? 'brand.50' : 'red.50'} align="center" justify="center">
          <Icon as={result.ok ? LuCircleCheck : LuCircleAlert} boxSize={7} color={result.ok ? 'brand.600' : 'red.500'} />
        </Flex>
        <Heading size="lg">{result.ok ? 'Email confirmed' : 'We could not confirm your email'}</Heading>
        <Text color="text.secondary">{result.message}</Text>
        <Button as={NextLink} href="/dashboard">Go to my workspace</Button>
      </VStack>
    </Panel>
  );
}

export default function VerifyEmailPage() {
  return (
    <SiteLayout>
      <Container maxW="lg" py={20}>
        <Suspense fallback={<Loading />}>
          <VerifyEmail />
        </Suspense>
      </Container>
    </SiteLayout>
  );
}
