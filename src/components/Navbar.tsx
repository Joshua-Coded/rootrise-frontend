"use client";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LuLayoutDashboard, LuLogOut, LuMenu, LuSettings } from "react-icons/lu";
import {
  Avatar,
  Box,
  Button,
  Container,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  HStack,
  Icon,
  IconButton,
  Link,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Text,
  useDisclosure,
  VStack,
} from "@chakra-ui/react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABEL, roleHome } from "@/lib/format";

const NAV_ITEMS = [
  { label: 'Projects', href: '/projects' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Verify records', href: '/verify' },
  { label: 'About', href: '/about' },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { profile, logout, isLoading } = useAuth();

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const home = profile ? roleHome(profile.role) : '/dashboard';

  const signOut = () => {
    logout();
    router.push('/');
  };

  return (
    <Box
      as="header"
      position="sticky"
      top={0}
      zIndex={1000}
      bg="rgba(250, 248, 244, 0.85)"
      backdropFilter="saturate(180%) blur(12px)"
      borderBottom="1px solid"
      borderColor="border.subtle"
    >
      <Container maxW="7xl">
        <Flex h={16} align="center" justify="space-between">
          <Link as={NextLink} href="/" _hover={{ textDecoration: 'none' }} aria-label="Imbuto home">
            <Logo />
          </Link>

          <HStack as="nav" spacing={1} display={{ base: 'none', md: 'flex' }}>
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                as={NextLink}
                href={item.href}
                px={3.5}
                py={2}
                borderRadius="full"
                fontSize="sm"
                fontWeight={600}
                color={isActive(item.href) ? 'brand.800' : 'text.secondary'}
                bg={isActive(item.href) ? 'brand.50' : 'transparent'}
                _hover={{ color: 'brand.800', textDecoration: 'none', bg: 'bg.subtle' }}
              >
                {item.label}
              </Link>
            ))}
          </HStack>

          <HStack spacing={2}>
            {!isLoading && !profile && (
              <HStack spacing={2} display={{ base: 'none', md: 'flex' }}>
                <Button as={NextLink} href="/login" variant="ghost" size="sm" color="text.primary">Sign in</Button>
                <Button as={NextLink} href="/register" size="sm">Get started</Button>
              </HStack>
            )}
            {profile && (
              <Menu placement="bottom-end">
                <MenuButton as={Button} variant="ghost" size="sm" px={2} display={{ base: 'none', md: 'inline-flex' }}>
                  <HStack spacing={2}>
                    <Avatar size="xs" name={`${profile.firstName} ${profile.lastName}`} bg="brand.700" color="white" />
                    <Text fontSize="sm" color="text.primary">{profile.firstName}</Text>
                  </HStack>
                </MenuButton>
                <MenuList borderRadius="xl" borderColor="border.subtle" boxShadow="soft" py={2}>
                  <Box px={3} pb={2}>
                    <Text fontWeight={600} fontSize="sm">{profile.firstName} {profile.lastName}</Text>
                    <Text fontSize="xs" color="text.muted">{ROLE_LABEL[profile.role]}</Text>
                  </Box>
                  <MenuDivider />
                  <MenuItem icon={<Icon as={LuLayoutDashboard} />} onClick={() => router.push(home)} fontSize="sm">My workspace</MenuItem>
                  <MenuItem icon={<Icon as={LuSettings} />} onClick={() => router.push('/account')} fontSize="sm">Account settings</MenuItem>
                  <MenuItem icon={<Icon as={LuLogOut} />} onClick={signOut} fontSize="sm">Sign out</MenuItem>
                </MenuList>
              </Menu>
            )}
            <IconButton
              display={{ base: 'flex', md: 'none' }}
              onClick={onOpen}
              variant="ghost"
              aria-label="Open menu"
              icon={<Icon as={LuMenu} boxSize={5} />}
            />
          </HStack>
        </Flex>
      </Container>

      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent bg="bg.canvas">
          <DrawerCloseButton />
          <DrawerHeader><Logo /></DrawerHeader>
          <DrawerBody>
            <VStack align="stretch" spacing={1}>
              {NAV_ITEMS.map((item) => (
                <Button
                  key={item.href}
                  as={NextLink}
                  href={item.href}
                  onClick={onClose}
                  variant="ghost"
                  justifyContent="flex-start"
                  color={isActive(item.href) ? 'brand.800' : 'text.primary'}
                >
                  {item.label}
                </Button>
              ))}
              <Box pt={4}>
                {profile ? (
                  <VStack align="stretch" spacing={2}>
                    <Button as={NextLink} href={home} onClick={onClose}>My workspace</Button>
                    <Button as={NextLink} href="/account" onClick={onClose} variant="outline">Account settings</Button>
                    <Button variant="outline" onClick={() => { onClose(); signOut(); }}>Sign out</Button>
                  </VStack>
                ) : (
                  <VStack align="stretch" spacing={2}>
                    <Button as={NextLink} href="/register" onClick={onClose}>Get started</Button>
                    <Button as={NextLink} href="/login" onClick={onClose} variant="outline">Sign in</Button>
                  </VStack>
                )}
              </Box>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
}
