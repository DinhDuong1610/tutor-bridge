import type { ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { colors, radius, shadows, spacing } from "./theme";

/**
 * A white paper sheet on the cream screen, v2 `PC / Paper Card` (Figma 166:2987, #278): holds a form or
 * a group of rows. Its edge and shadow are decoration; what it holds carries the meaning.
 */
export function PaperCard({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[paperCardStyle, styles.card, style]}>{children}</View>;
}

/**
 * The paper look alone, for a card that is itself a Pressable or keeps its own padding (PH06, PH09). Spread
 * it into a style; a muted card sets `backgroundColor: colors.surface` and `boxShadow: "none"` after it.
 */
export const paperCardStyle = {
  borderRadius: radius.lg,
  borderWidth: 1,
  borderColor: colors.divider,
  backgroundColor: colors.card,
  boxShadow: shadows.paper,
} as const;

const styles = StyleSheet.create({
  card: { gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md },
});
