import { extendTheme, ThemeConfig } from "@chakra-ui/react";

// lib/theme.ts - RootRise design system
// Palette taken from African hill farms: terrace green, ochre, earth and a warm paper background.

const config: ThemeConfig = {
  initialColorMode: 'light',
  useSystemColorMode: false,
};

const colors = {
  // Terrace green - primary actions, headings on light backgrounds
  brand: {
    50: '#EEF5F0',
    100: '#D5E7DB',
    200: '#ADCFB9',
    300: '#7FB291',
    400: '#4F906A',
    500: '#2F7350',
    600: '#235D40',
    700: '#1B4A33',
    800: '#143826',
    900: '#0C2418',
  },
  // Ochre - highlights and calls to attention, used sparingly
  ochre: {
    50: '#FDF6EA',
    100: '#F9E6C6',
    200: '#F2CD8E',
    300: '#E9B25A',
    400: '#DE9A35',
    500: '#C9801D',
    600: '#A66615',
    700: '#804E12',
    800: '#5C380E',
    900: '#3A2309',
  },
  // Earth - secondary accents
  earth: {
    50: '#F7F1EC',
    100: '#EADBCF',
    300: '#BF9675',
    500: '#8A5A3B',
    700: '#5A3824',
  },
  // Warm neutrals for text, borders and surfaces
  ink: {
    50: '#FAF8F4',
    100: '#F3EFE7',
    200: '#E6E0D4',
    300: '#CFC7B8',
    400: '#A39B8C',
    500: '#7A7366',
    600: '#5B554A',
    700: '#3F3A32',
    800: '#2A2721',
    900: '#1A1814',
  },
};

const semanticTokens = {
  colors: {
    'bg.canvas': 'ink.50',
    'bg.surface': 'white',
    'bg.subtle': 'ink.100',
    'bg.inverse': 'brand.900',
    'text.primary': 'ink.900',
    'text.secondary': 'ink.600',
    'text.muted': 'ink.500',
    'text.inverse': 'ink.50',
    'border.subtle': 'ink.200',
    'border.strong': 'ink.300',
    accent: 'ochre.500',
  },
};

const fonts = {
  heading: 'var(--font-display), Georgia, serif',
  body: 'var(--font-body), system-ui, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
};

const components = {
  Heading: {
    baseStyle: {
      color: 'text.primary',
      fontWeight: 500,
      letterSpacing: '-0.02em',
      lineHeight: 1.1,
      // Even line lengths, so big headlines never end on a single orphaned word
      textWrap: 'balance',
    },
  },
  Text: {
    baseStyle: { color: 'inherit' },
  },
  Button: {
    baseStyle: {
      fontWeight: 600,
      borderRadius: 'full',
      letterSpacing: '-0.005em',
    },
    sizes: {
      lg: { h: 14, px: 8, fontSize: 'md' },
      md: { h: '44px', px: 6, fontSize: 'sm' },
      sm: { h: 9, px: 4, fontSize: 'sm' },
    },
    variants: {
      solid: (props: { colorScheme: string }) =>
        props.colorScheme === 'brand'
          ? {
              bg: 'brand.700',
              color: 'white',
              _hover: { bg: 'brand.800', _disabled: { bg: 'brand.700' } },
              _active: { bg: 'brand.900' },
            }
          : {},
      outline: (props: { colorScheme: string }) =>
        props.colorScheme === 'brand'
          ? { borderColor: 'border.strong', color: 'text.primary', bg: 'bg.surface', _hover: { bg: 'bg.subtle' } }
          : {},
      accent: {
        bg: 'ochre.400',
        color: 'ink.900',
        _hover: { bg: 'ochre.300' },
        _active: { bg: 'ochre.500' },
      },
      light: {
        bg: 'white',
        color: 'brand.800',
        _hover: { bg: 'ink.100' },
      },
    },
    defaultProps: { colorScheme: 'brand' },
  },
  Card: {
    baseStyle: {
      container: {
        bg: 'bg.surface',
        borderRadius: '2xl',
        border: '1px solid',
        borderColor: 'border.subtle',
        boxShadow: 'none',
      },
    },
  },
  Input: {
    variants: {
      outline: {
        field: {
          bg: 'bg.surface',
          borderColor: 'border.subtle',
          borderRadius: 'xl',
          _hover: { borderColor: 'border.strong' },
          _focusVisible: { borderColor: 'brand.500', boxShadow: '0 0 0 1px var(--chakra-colors-brand-500)' },
        },
        addon: { borderRadius: 'xl', bg: 'bg.subtle', borderColor: 'border.subtle', color: 'text.secondary' },
      },
    },
    defaultProps: { variant: 'outline' },
  },
  Select: {
    variants: {
      outline: {
        field: { bg: 'bg.surface', borderColor: 'border.subtle', borderRadius: 'xl', _hover: { borderColor: 'border.strong' } },
      },
    },
  },
  Textarea: {
    variants: {
      outline: {
        bg: 'bg.surface',
        borderColor: 'border.subtle',
        borderRadius: 'xl',
        _hover: { borderColor: 'border.strong' },
        _focusVisible: { borderColor: 'brand.500', boxShadow: '0 0 0 1px var(--chakra-colors-brand-500)' },
      },
    },
  },
  FormLabel: {
    baseStyle: { fontSize: 'sm', fontWeight: 600, color: 'text.primary', mb: 1.5 },
  },
  Badge: {
    baseStyle: {
      borderRadius: 'full',
      px: 2.5,
      py: 0.5,
      textTransform: 'none',
      fontWeight: 600,
      fontSize: 'xs',
      letterSpacing: 0,
    },
    defaultProps: { variant: 'subtle' },
  },
  Progress: {
    baseStyle: {
      track: { borderRadius: 'full', bg: 'ink.100' },
      filledTrack: { borderRadius: 'full', bg: 'brand.500' },
    },
  },
  Tabs: {
    variants: {
      line: {
        tablist: { borderColor: 'border.subtle' },
        tab: {
          fontWeight: 600,
          color: 'text.muted',
          _selected: { color: 'brand.700', borderColor: 'brand.700' },
        },
      },
    },
  },
  Table: {
    variants: {
      simple: {
        th: { color: 'text.muted', borderColor: 'border.subtle', textTransform: 'none', letterSpacing: 0, fontSize: 'xs', fontWeight: 600 },
        td: { borderColor: 'border.subtle' },
      },
    },
  },
  Divider: {
    baseStyle: { borderColor: 'border.subtle', opacity: 1 },
  },
  // Alerts in the brand palette instead of Chakra's default blue and orange
  Alert: {
    baseStyle: { container: { borderRadius: 'xl', fontSize: 'sm' } },
    variants: {
      subtle: (props: { status?: string }) => {
        const tones: Record<string, { bg: string; border: string; icon: string }> = {
          info: { bg: 'brand.50', border: 'brand.100', icon: 'brand.600' },
          success: { bg: 'brand.50', border: 'brand.100', icon: 'brand.600' },
          warning: { bg: 'ochre.50', border: 'ochre.100', icon: 'ochre.600' },
          error: { bg: 'red.50', border: 'red.100', icon: 'red.500' },
          loading: { bg: 'brand.50', border: 'brand.100', icon: 'brand.600' },
        };
        const tone = tones[props.status ?? 'info'] ?? tones.info;
        return {
          container: { bg: tone.bg, border: '1px solid', borderColor: tone.border, color: 'text.primary' },
          icon: { color: tone.icon },
          spinner: { color: tone.icon },
        };
      },
    },
  },
};

const styles = {
  global: {
    'html, body': {
      bg: 'bg.canvas',
      color: 'text.primary',
      WebkitFontSmoothing: 'antialiased',
    },
    '::selection': { bg: 'ochre.200' },
  },
};

export const theme = extendTheme({
  config,
  colors,
  semanticTokens,
  fonts,
  components,
  styles,
  radii: { '2xl': '1.25rem', '3xl': '1.75rem' },
  shadows: {
    outline: '0 0 0 3px rgba(47, 115, 80, 0.35)',
    soft: '0 1px 2px rgba(26, 24, 20, 0.04), 0 8px 24px rgba(26, 24, 20, 0.06)',
  },
});
