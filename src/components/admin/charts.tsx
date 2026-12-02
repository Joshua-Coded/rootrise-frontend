"use client";
import { ReactNode } from "react";
import { Box, Flex, HStack, Text, Tooltip, VisuallyHidden, VStack } from "@chakra-ui/react";

// Single-series charts for the admin overview: one hue, values written beside each mark,
// a tooltip on hover and a hidden table for screen readers.

export interface BarDatum {
  key: string;
  label: ReactNode;
  value: number;
  hint?: string;
}

// Horizontal bars: label, bar with a rounded data-end, value
export function BarList({ data, caption, empty = 'No data yet', onSelect }: {
  data: BarDatum[];
  caption: string;
  empty?: string;
  onSelect?: (key: string) => void;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (data.every((d) => d.value === 0)) {
    return <Text fontSize="sm" color="text.muted">{empty}</Text>;
  }
  return (
    <Box>
      <VStack align="stretch" spacing={2.5} aria-hidden={onSelect ? undefined : true}>
        {data.map((d) => (
          <Tooltip key={d.key} label={d.hint ?? `${d.value.toLocaleString()}`} placement="top" hasArrow openDelay={150}>
            <HStack
              spacing={3}
              py={0.5}
              borderRadius="md"
              _hover={{ bg: 'bg.subtle' }}
              cursor={onSelect ? 'pointer' : 'default'}
              onClick={onSelect ? () => onSelect(d.key) : undefined}
              {...(onSelect && {
                role: 'button',
                tabIndex: 0,
                'aria-label': d.hint ?? `${d.key}: ${d.value}`,
                onKeyDown: (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && onSelect(d.key),
                _focusVisible: { boxShadow: 'outline' },
              })}
            >
              <Box w={{ base: '120px', md: '150px' }} flexShrink={0} fontSize="sm" color="text.secondary" noOfLines={1}>{d.label}</Box>
              <Box flex={1} h="10px" position="relative">
                <Box
                  position="absolute"
                  left={0}
                  top={0}
                  bottom={0}
                  w={`${Math.max(d.value > 0 ? 2 : 0, (d.value / max) * 100)}%`}
                  bg="brand.500"
                  borderRightRadius="4px"
                />
              </Box>
              <Text w="56px" textAlign="right" fontSize="sm" fontWeight={600} className="tabular">{d.value.toLocaleString()}</Text>
            </HStack>
          </Tooltip>
        ))}
      </VStack>
      <VisuallyHidden>
        <table>
          <caption>{caption}</caption>
          <tbody>
            {data.map((d) => (
              <tr key={d.key}><th scope="row">{d.hint ?? d.key}</th><td>{d.value}</td></tr>
            ))}
          </tbody>
        </table>
      </VisuallyHidden>
    </Box>
  );
}

// Vertical columns over time, anchored to the baseline, with the first and last dates labelled
export function ColumnChart({ data, caption, height = 140 }: { data: { key: string; label: string; value: number }[]; caption: string; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <Box>
      <HStack align="end" spacing="2px" h={`${height}px`} borderBottom="1px solid" borderColor="border.subtle" aria-hidden="true">
        {data.map((d) => (
          <Tooltip key={d.key} label={`${d.label}: ${d.value.toLocaleString()}`} placement="top" hasArrow openDelay={100}>
            <Flex flex={1} h="full" align="end" cursor="default" role="group">
              <Box
                w="full"
                h={`${(d.value / max) * 100}%`}
                minH={d.value > 0 ? '3px' : 0}
                bg="brand.500"
                borderTopRadius="4px"
                _groupHover={{ bg: 'brand.700' }}
              />
            </Flex>
          </Tooltip>
        ))}
      </HStack>
      {data.length > 0 && (
        <HStack justify="space-between" mt={1.5} fontSize="xs" color="text.muted" aria-hidden="true">
          <Text>{data[0].label}</Text>
          <Text>Peak {max.toLocaleString()} a week</Text>
          <Text>{data[data.length - 1].label}</Text>
        </HStack>
      )}
      <VisuallyHidden>
        <table>
          <caption>{caption}</caption>
          <tbody>
            {data.map((d) => (
              <tr key={d.key}><th scope="row">{d.label}</th><td>{d.value}</td></tr>
            ))}
          </tbody>
        </table>
      </VisuallyHidden>
    </Box>
  );
}
