import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors, minTouchSize, radius, shadows, spacing, typography } from "./theme";

type Props = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  /** While a command is being sent: shows progress and ignores presses. */
  busy?: boolean;
  disabled?: boolean;
};

/** How far a tactile button sinks when pressed: the height of its paper edge (Figma 87:248). */
const PRESS_DEPTH = { primary: 3, secondary: 2.5 } as const;

/**
 * Figma v2 `Tactile Buttons` (87:248, #278): a paper button with a 3 px edge underneath. Primary is
 * `primary` with `onPrimary` text; secondary is `secondarySurface` with `text`. Pressed, the button
 * sinks onto its edge (moves down by the edge height and loses the edge), and a primary button also
 * turns `primaryPressed`. Neither turns see-through. A long label or 200% text wraps inside the button
 * (`10-ra-soat-nen-08-11.md`, P1). A disabled or busy button is flat: `surface` background, `border`
 * edge, `textMuted` text, no paper edge, also not see-through (Đính, 22/11/2026, #95).
 */
export function Button({ title, onPress, variant = "primary", busy = false, disabled = false }: Props) {
  const inactive = busy || disabled;
  const primary = variant === "primary";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => buttonStyle(variant, pressed, inactive)}
    >
      {busy ? <ActivityIndicator color={colors.textMuted} /> : null}
      <Text style={[styles.text, { color: textColor(primary, inactive) }]}>{title}</Text>
    </Pressable>
  );
}

function textColor(primary: boolean, inactive: boolean) {
  if (inactive) return colors.textMuted;
  return primary ? colors.onPrimary : colors.text;
}

/** The look of the button for a press state; exported so the pressed look can be tested. */
export function buttonStyle(variant: "primary" | "secondary", pressed: boolean, inactive: boolean) {
  const primary = variant === "primary";
  if (inactive) return [styles.base, styles.inactive];
  return [
    styles.base,
    primary ? styles.primary : styles.secondary,
    pressed && { transform: [{ translateY: PRESS_DEPTH[variant] }], boxShadow: "none" },
    pressed && primary && styles.primaryPressed,
  ];
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    // The paper edge sits below the button, so leave room for it in the layout.
    marginBottom: PRESS_DEPTH.primary,
    borderRadius: radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  // onPrimary on primary: 5.37:1 (02-nen-thiet-ke.md, Mobile v2).
  primary: { backgroundColor: colors.primary, boxShadow: shadows.tactilePrimary },
  // onPrimary on primaryPressed: 7.29:1.
  primaryPressed: { backgroundColor: colors.primaryPressed },
  // text on secondarySurface: 11.40:1.
  secondary: { backgroundColor: colors.secondarySurface, boxShadow: shadows.tactileSecondary },
  // textMuted on surface: 5.44:1; the border edge on surface: 3.53:1 (3:1 asked for edges).
  inactive: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  text: { ...typography.bodyStrong, flexShrink: 1, textAlign: "center" },
});
