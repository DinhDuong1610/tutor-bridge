import type { ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { colors, radius, shadows, spacing } from "./theme";

/**
 * A white paper sheet on the cream screen, v2 `PC / Paper Card` (Figma 166:2987, #278): holds a form or
 * a group of rows. Its edge and shadow are decoration; what it holds carries the meaning.
 */
export function PaperCard({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.card,
    boxShadow: shadows.paper,
  },
});
