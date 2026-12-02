"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LuFileText, LuX } from "react-icons/lu";
import {
  Alert, AlertIcon, Button, FormControl, FormErrorMessage, FormHelperText, FormLabel, HStack, Icon, IconButton, Image, Input, InputGroup, InputRightAddon,
  Link, SimpleGrid, Text, Textarea, useToast, VStack,
} from "@chakra-ui/react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { countryName, currencyFor } from "@/lib/countries";
import { money } from "@/lib/format";
import { uploadDocument, UploadUnavailableError } from "@/lib/upload";

const MAX_DOCUMENTS = 3;

// Request verification for a farmer. `farmerId` is set when a community agent applies for someone.
export function ApplicationForm({ farmerId, onDone }: { farmerId?: string; onDone?: () => void }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const [documents, setDocuments] = useState<string[]>([]);
  const [link, setLink] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadOff, setUploadOff] = useState(false);
  const [farmSize, setFarmSize] = useState('');
  const [crops, setCrops] = useState('');

  const submit = useMutation({
    mutationFn: () =>
      api.submitApplication(token!, {
        farmerId,
        documents,
        farmSizeHectares: farmSize ? Number(farmSize) : undefined,
        crops: crops || undefined,
      }),
    onSuccess: () => {
      toast({ status: 'success', title: 'Verification requested', description: 'An administrator will review the documents.' });
      queryClient.invalidateQueries();
      onDone?.();
    },
    onError: (e: Error) => toast({ status: 'error', title: 'Could not submit', description: e.message, isClosable: true }),
  });

  const addFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadDocument(file);
      setDocuments((d) => [...d, url]);
    } catch (e) {
      if (e instanceof UploadUnavailableError) setUploadOff(true);
      toast({ status: 'warning', title: 'Upload unavailable', description: (e as Error).message, isClosable: true });
    } finally {
      setUploading(false);
    }
  };

  const addLink = () => {
    try {
      const url = new URL(link);
      if (url.protocol !== 'https:') throw new Error();
      setDocuments((d) => [...d, url.toString()]);
      setLink('');
    } catch {
      toast({ status: 'warning', title: 'Enter a full link starting with https://' });
    }
  };

  return (
    <VStack align="stretch" spacing={5}>
      <Text fontSize="sm" color="text.secondary">
        Add 1 to 3 documents that show identity and the farm, such as a national ID and a land or cooperative certificate.
        Reviewers see them next to the farmer&apos;s contact details. They are never published.
      </Text>

      {documents.length > 0 && (
        <VStack align="stretch" spacing={2}>
          {documents.map((url, i) => (
            <HStack key={url} justify="space-between" bg="bg.subtle" borderRadius="lg" px={3} py={2}>
              <HStack spacing={2} minW={0}>
                <Icon as={LuFileText} color="brand.600" />
                <Link href={url} isExternal fontSize="sm" noOfLines={1}>Document {i + 1}</Link>
              </HStack>
              <IconButton aria-label="Remove document" size="xs" variant="ghost" icon={<Icon as={LuX} />} onClick={() => setDocuments(documents.filter((_, j) => j !== i))} />
            </HStack>
          ))}
        </VStack>
      )}

      {documents.length < MAX_DOCUMENTS && (
        <SimpleGrid columns={{ base: 1, md: uploadOff ? 1 : 2 }} spacing={4}>
          {!uploadOff && (
            <FormControl>
              <FormLabel>Upload a photo or PDF</FormLabel>
              <Input type="file" accept="image/*,application/pdf" p={1.5} isDisabled={uploading}
                onChange={(e) => { addFile(e.target.files?.[0]); e.target.value = ''; }} />
              <FormHelperText>{uploading ? 'Uploading…' : 'Taken with any camera phone is fine'}</FormHelperText>
            </FormControl>
          )}
          <FormControl>
            <FormLabel>Or paste a link</FormLabel>
            <HStack>
              <Input placeholder="https://…" value={link} onChange={(e) => setLink(e.target.value)} />
              <Button variant="outline" onClick={addLink} isDisabled={!link}>Add</Button>
            </HStack>
          </FormControl>
        </SimpleGrid>
      )}

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
        <FormControl>
          <FormLabel>Farm size</FormLabel>
          <InputGroup>
            <Input type="number" step="0.1" min={0} value={farmSize} onChange={(e) => setFarmSize(e.target.value)} />
            <InputRightAddon>hectares</InputRightAddon>
          </InputGroup>
        </FormControl>
        <FormControl>
          <FormLabel>Main crops or livestock</FormLabel>
          <Input placeholder="e.g. maize, beans" value={crops} onChange={(e) => setCrops(e.target.value)} maxLength={200} />
        </FormControl>
      </SimpleGrid>

      <Button alignSelf="start" onClick={() => submit.mutate()} isDisabled={documents.length === 0 || uploading} isLoading={submit.isPending}>
        Request verification
      </Button>
    </VStack>
  );
}

interface ProjectFields {
  title: string;
  description: string;
  fundingGoal: number;
  durationDays: number;
  imageUrl: string;
}

// Request funding for a verified farmer. `farmerId` is set when a community agent creates it.
export function ProjectForm({ farmerId, country, onDone }: { farmerId?: string; country: string; onDone?: () => void }) {
  const currency = currencyFor(country);
  const toast = useToast();
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<ProjectFields>({ defaultValues: { durationDays: 30 } });
  const goal = watch('fundingGoal');
  const imageUrl = watch('imageUrl');
  const [uploading, setUploading] = useState(false);
  // Projects are only taken in countries Imbuto has opened
  const { data: stats } = useQuery({ queryKey: ['stats'], queryFn: api.stats });
  const countryClosed = Boolean(stats?.openCountries && !stats.openCountries.includes(country));

  const addPhoto = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      setValue('imageUrl', await uploadDocument(file), { shouldValidate: true });
    } catch (e) {
      toast({ status: 'warning', title: 'Upload unavailable', description: e instanceof UploadUnavailableError ? 'Paste a link to the photo instead.' : (e as Error).message, isClosable: true });
    } finally {
      setUploading(false);
    }
  };

  const create = useMutation({
    mutationFn: (fields: ProjectFields) => api.createProject(token!, { ...fields, imageUrl: fields.imageUrl?.trim() || undefined, farmerId }),
    onSuccess: () => {
      toast({ status: 'success', title: 'Project submitted', description: 'It opens to investors once it is approved.' });
      reset();
      queryClient.invalidateQueries();
      onDone?.();
    },
    onError: (e: Error) => toast({ status: 'error', title: 'Could not submit', description: e.message, isClosable: true }),
  });

  return (
    <form onSubmit={handleSubmit((fields) => create.mutate(fields))} noValidate>
      <VStack align="stretch" spacing={5}>
        {countryClosed && (
          <Alert status="info" borderRadius="xl">
            <AlertIcon />
            Imbuto is not taking new projects in {countryName(country)} yet. You can still prepare one; it can be submitted once the country opens.
          </Alert>
        )}
        <FormControl isInvalid={Boolean(errors.title)}>
          <FormLabel>Title</FormLabel>
          <Input placeholder="e.g. Drip irrigation for two hectares of maize" {...register('title', { required: 'Give the project a title', minLength: { value: 5, message: 'At least 5 characters' }, maxLength: 120 })} />
          <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
        </FormControl>
        <FormControl isInvalid={Boolean(errors.description)}>
          <FormLabel>What the money is for</FormLabel>
          <Textarea rows={4} placeholder="What will be bought, how it helps the farm, and when." {...register('description', { required: 'Describe the project', minLength: { value: 20, message: 'At least 20 characters' }, maxLength: 2000 })} />
          <FormErrorMessage>{errors.description?.message}</FormErrorMessage>
        </FormControl>
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
          <FormControl isInvalid={Boolean(errors.fundingGoal)}>
            <FormLabel>Amount needed</FormLabel>
            <InputGroup>
              <Input type="number" inputMode="numeric" {...register('fundingGoal', { valueAsNumber: true, required: 'Required', min: { value: 100, message: `At least ${money(100, currency)}` }, validate: (v) => Number.isInteger(v) || 'Whole amounts only' })} />
              <InputRightAddon>{currency}</InputRightAddon>
            </InputGroup>
            <FormHelperText>{goal ? money(goal, currency) : `In ${currency}, the farmer’s local currency`}</FormHelperText>
            <FormErrorMessage>{errors.fundingGoal?.message}</FormErrorMessage>
          </FormControl>
          <FormControl isInvalid={Boolean(errors.durationDays)}>
            <FormLabel>Funding period</FormLabel>
            <InputGroup>
              <Input type="number" {...register('durationDays', { valueAsNumber: true, min: { value: 1, message: '1 to 365 days' }, max: { value: 365, message: '1 to 365 days' } })} />
              <InputRightAddon>days</InputRightAddon>
            </InputGroup>
            <FormErrorMessage>{errors.durationDays?.message}</FormErrorMessage>
          </FormControl>
        </SimpleGrid>
        <FormControl isInvalid={Boolean(errors.imageUrl)}>
          <FormLabel>Photo <Text as="span" color="text.muted" fontWeight={400}>(optional)</Text></FormLabel>
          <HStack spacing={3} align="start">
            {imageUrl && !errors.imageUrl && <Image src={imageUrl} alt="" w="64px" h="48px" objectFit="cover" borderRadius="md" flexShrink={0} />}
            <Input placeholder="https://… or upload a photo of the farm" {...register('imageUrl', { validate: (v) => !v || /^https:\/\/\S+$/.test(v.trim()) || 'Use a link starting with https://' })} />
            <Button as="label" variant="outline" flexShrink={0} isLoading={uploading} cursor="pointer">
              Upload
              <input type="file" accept="image/*" hidden onChange={(e) => addPhoto(e.target.files?.[0])} />
            </Button>
          </HStack>
          <FormHelperText>A photo of the farm or what the money will buy helps investors decide.</FormHelperText>
          <FormErrorMessage>{errors.imageUrl?.message}</FormErrorMessage>
        </FormControl>
        <Button type="submit" alignSelf="start" isLoading={create.isPending} isDisabled={countryClosed}>Submit for approval</Button>
      </VStack>
    </form>
  );
}
