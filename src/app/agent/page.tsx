"use client";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LuSearch, LuUserPlus } from "react-icons/lu";
import {
  Button, Checkbox, Container, FormControl, FormErrorMessage, FormLabel, Grid, HStack, Icon, Input, InputGroup, InputLeftElement, Modal, ModalBody,
  ModalCloseButton, ModalContent, ModalHeader, ModalOverlay, SimpleGrid, Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr,
  useToast, VStack,
} from "@chakra-ui/react";
import { ApplicationForm, ProjectForm } from "@/components/forms";
import { FarmerProgress } from "@/components/showcase";
import { EmptyState, HeaderArt, Loading, PageHeader, Panel, RequireRole, SiteLayout, StatusBadge } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { AgentFarmer, api, FarmerInput } from "@/lib/api";
import { CountrySelect, Flag, PhoneField } from "@/components/geo";
import { countryName, formatPhone, isAfrican, isValidFor } from "@/lib/countries";
import { APPLICATION_STATUS, PROJECT_STATUS } from "@/lib/format";


function RegisterFarmer() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { token, profile } = useAuth();
  const { register, control, handleSubmit, reset, watch, formState: { errors } } = useForm<FarmerInput>({
    defaultValues: { consentConfirmed: false, phoneNumber: '', mobileMoneyAccount: '', country: profile?.country && isAfrican(profile.country) ? profile.country : '' },
  });
  const country = watch('country');

  const create = useMutation({
    mutationFn: (input: FarmerInput) => {
      const cleaned = Object.fromEntries(Object.entries(input).filter(([, v]) => v !== '')) as unknown as FarmerInput;
      return api.registerFarmer(token!, cleaned);
    },
    onSuccess: (farmer) => {
      toast({ status: 'success', title: `${farmer.firstName} is registered`, description: 'They will receive a welcome SMS.' });
      // Agents usually register several farmers in the same country, so keep it selected
      reset({ consentConfirmed: false, phoneNumber: '', mobileMoneyAccount: '', country: farmer.country, firstName: '', lastName: '', location: '' });
      queryClient.invalidateQueries({ queryKey: ['my-farmers'] });
    },
    onError: (e: Error) => toast({ status: 'error', title: 'Could not register', description: e.message, isClosable: true }),
  });

  return (
    <form onSubmit={handleSubmit((input) => create.mutate(input))} noValidate>
      <VStack align="stretch" spacing={4}>
        <SimpleGrid columns={2} spacing={3}>
          <FormControl isInvalid={Boolean(errors.firstName)}>
            <FormLabel>First name</FormLabel>
            <Input {...register('firstName', { required: 'Required', maxLength: 50 })} />
            <FormErrorMessage>{errors.firstName?.message}</FormErrorMessage>
          </FormControl>
          <FormControl isInvalid={Boolean(errors.lastName)}>
            <FormLabel>Last name</FormLabel>
            <Input {...register('lastName', { required: 'Required', maxLength: 50 })} />
            <FormErrorMessage>{errors.lastName?.message}</FormErrorMessage>
          </FormControl>
        </SimpleGrid>
        <FormControl isInvalid={Boolean(errors.country)}>
          <FormLabel>Country</FormLabel>
          <Controller
            control={control}
            name="country"
            rules={{ required: 'Choose the farmer’s country' }}
            render={({ field }) => <CountrySelect value={field.value || undefined} onChange={(code) => field.onChange(code ?? '')} isInvalid={Boolean(errors.country)} />}
          />
          <FormErrorMessage>{errors.country?.message}</FormErrorMessage>
        </FormControl>
        <FormControl isInvalid={Boolean(errors.phoneNumber)}>
          <FormLabel>Farmer’s phone number</FormLabel>
          <Controller
            control={control}
            name="phoneNumber"
            rules={{ required: 'Required', validate: (v) => (country && isValidFor(country, v)) || 'Enter a valid number for the country' }}
            render={({ field }) => <PhoneField country={country} value={field.value} onChange={field.onChange} isInvalid={Boolean(errors.phoneNumber)} />}
          />
          <FormErrorMessage>{errors.phoneNumber?.message}</FormErrorMessage>
        </FormControl>
        <FormControl isInvalid={Boolean(errors.mobileMoneyAccount)}>
          <FormLabel>Mobile money <Text as="span" color="text.muted" fontWeight={400}>(if different)</Text></FormLabel>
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
          <Input {...register('location', { maxLength: 100 })} />
        </FormControl>
        <FormControl isInvalid={Boolean(errors.consentConfirmed)}>
          <Checkbox colorScheme="brand" alignItems="start" {...register('consentConfirmed', { validate: (v) => v === true || 'The farmer must agree before you register them' })}>
            <Text fontSize="sm" color="text.secondary" mt={-0.5}>
              I explained Imbuto to this farmer, and they agreed to be registered and for reviewers to see their details.
            </Text>
          </Checkbox>
          <FormErrorMessage>{errors.consentConfirmed?.message}</FormErrorMessage>
        </FormControl>
        <Button type="submit" leftIcon={<Icon as={LuUserPlus} />} isLoading={create.isPending}>Register farmer</Button>
      </VStack>
    </form>
  );
}

type Action = { kind: 'apply' | 'project'; farmer: AgentFarmer } | null;

function farmerStatus(farmer: AgentFarmer) {
  if (farmer.farmerVerifiedAt) return APPLICATION_STATUS.APPROVED;
  if (farmer.latestApplication) return APPLICATION_STATUS[farmer.latestApplication.status];
  return { label: 'Not yet applied', color: 'gray' };
}

export default function AgentPage() {
  const { token, profile } = useAuth();
  const [action, setAction] = useState<Action>(null);
  const [search, setSearch] = useState("");
  const { data: farmers, isLoading } = useQuery({
    queryKey: ['my-farmers'],
    queryFn: () => api.myFarmers(token!),
    enabled: Boolean(token && (profile?.role === 'FIELD_AGENT' || profile?.role === 'ADMIN')),
  });

  const list = farmers ?? [];
  const term = search.trim().toLowerCase();
  const shown = term
    ? list.filter((f) => `${f.firstName} ${f.lastName} ${f.phoneNumber} ${f.location ?? ''} ${countryName(f.country)}`.toLowerCase().includes(term))
    : list;
  const verified = list.filter((f) => f.farmerVerifiedAt).length;
  const pending = list.filter((f) => !f.farmerVerifiedAt && f.latestApplication?.status === 'PENDING').length;

  return (
    <SiteLayout>
      <RequireRole roles={['FIELD_AGENT', 'ADMIN']}>
        <PageHeader
          art={<HeaderArt seed="field-agent-farmers" />}
          crumbs={[{ label: 'Community agent console' }]}
          eyebrow="Community agent"
          title="Your farmers"
          description="Register farmers who do not have a smartphone, then request verification and funding on their behalf. Every action is recorded under your name."
          stats={[
            { label: 'Registered by you', value: list.length },
            { label: 'Verified', value: verified },
            { label: 'Awaiting review', value: pending },
            { label: 'Projects requested', value: list.reduce((n, f) => n + f.projects.length, 0) },
          ]}
        />
        <Container maxW="7xl" py={10}>
          <Grid templateColumns={{ base: '1fr', lg: '380px 1fr' }} gap={8} alignItems="start">
            <Panel title="Register a farmer" subtitle="Takes two minutes. The farmer gets a welcome SMS." position={{ lg: 'sticky' }} top={24} borderTop="4px solid" borderTopColor="brand.600">
              <RegisterFarmer />
            </Panel>

            <VStack align="stretch" spacing={6}>
              <HStack spacing={3}>
                <InputGroup>
                  <InputLeftElement pointerEvents="none"><Icon as={LuSearch} color="text.muted" /></InputLeftElement>
                  <Input placeholder="Search by name, phone or district" value={search} onChange={(e) => setSearch(e.target.value)} bg="bg.surface" />
                </InputGroup>
              </HStack>

              <Panel p={0} overflow="hidden">
                {isLoading ? <Loading /> : list.length === 0 ? (
                  <EmptyState title="No farmers yet" description="Farmers you register appear here, with their verification and projects." />
                ) : (
                  <TableContainer>
                    <Table>
                      <Thead><Tr><Th>Farmer</Th><Th>Progress</Th><Th>Projects</Th><Th /></Tr></Thead>
                      <Tbody>
                        {shown.map((farmer) => (
                          <Tr key={farmer.id}>
                            <Td>
                              <Text fontWeight={600}>{farmer.firstName} {farmer.lastName}</Text>
                              <HStack spacing={1.5} fontSize="xs" color="text.muted">
                                <Flag code={farmer.country} size={3.5} />
                                <Text>{formatPhone(farmer.phoneNumber)} · {farmer.location ? `${farmer.location}, ` : ''}{countryName(farmer.country)}</Text>
                              </HStack>
                            </Td>
                            <Td>
                              <VStack align="start" spacing={2}>
                                <FarmerProgress
                                  verified={Boolean(farmer.farmerVerifiedAt)}
                                  applied={Boolean(farmer.latestApplication)}
                                  requested={farmer.projects.length > 0}
                                  funded={farmer.projects.some((p) => p.status === 'FUNDED' || p.status === 'COMPLETED')}
                                />
                                <StatusBadge tone={farmerStatus(farmer)} />
                              </VStack>
                            </Td>
                            <Td>
                              {farmer.projects.length === 0 ? <Text color="text.muted" fontSize="sm">—</Text> : (
                                <VStack align="start" spacing={1}>
                                  {farmer.projects.map((p) => (
                                    <HStack key={p.id} spacing={2}>
                                      <Text fontSize="sm" className="tabular">No. {p.number}</Text>
                                      <StatusBadge tone={PROJECT_STATUS[p.status]} />
                                    </HStack>
                                  ))}
                                </VStack>
                              )}
                            </Td>
                            <Td textAlign="right">
                              {farmer.farmerVerifiedAt ? (
                                <Button size="sm" onClick={() => setAction({ kind: 'project', farmer })}>Request funding</Button>
                              ) : farmer.latestApplication?.status !== 'PENDING' ? (
                                <Button size="sm" variant="outline" onClick={() => setAction({ kind: 'apply', farmer })}>Request verification</Button>
                              ) : null}
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </TableContainer>
                )}
              </Panel>
            </VStack>
          </Grid>
        </Container>

        <Modal isOpen={Boolean(action)} onClose={() => setAction(null)} size="2xl" scrollBehavior="inside">
          <ModalOverlay />
          <ModalContent borderRadius="2xl">
            <ModalHeader fontFamily="heading" fontWeight={500}>
              {action?.kind === 'apply' ? 'Request verification' : 'Request funding'} for {action?.farmer.firstName} {action?.farmer.lastName}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={8}>
              {action?.kind === 'apply' && <ApplicationForm farmerId={action.farmer.id} onDone={() => setAction(null)} />}
              {action?.kind === 'project' && <ProjectForm farmerId={action.farmer.id} country={action.farmer.country} onDone={() => setAction(null)} />}
            </ModalBody>
          </ModalContent>
        </Modal>
      </RequireRole>
    </SiteLayout>
  );
}
