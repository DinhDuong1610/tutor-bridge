import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "./theme";

type Props = {
  title: string;
  /** "01": only for sections that are a real sequence, such as steps (08-chong-ai-slop.md). */
  index?: string;
  /** Short text at the end of the row, such as "1 học sinh". */
  meta?: string;
};

/**
 * A section heading with a thin rule, v2 `RH_*` rows (Figma 166:3011, 166:3080, #278). The title is
 * written in sentence case, not the frame's capitals: `02-nen-thiet-ke.md` keeps text out of all caps,
 * and screen readers may spell capitals out.
 */
export function SectionHeader({ title, index, meta }: Props) {
  return (
    <View style={styles.row}>
      {index ? (
        <View style={styles.index} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={styles.indexText}>{index}</Text>
        </View>
      ) : null}
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={styles.rule} />
      {meta ? <Text style={styles.meta}>{meta}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  index: { paddingHorizontal: spacing.xs, borderRadius: radius.full, backgroundColor: colors.accentSurface },
  // primary on accentSurface: 4.64:1.
  indexText: { ...typography.badge, color: colors.primary },
  title: { ...typography.label, color: colors.text, flexShrink: 1 },
  rule: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.divider },
  meta: { ...typography.badge, color: colors.textMuted },
});
