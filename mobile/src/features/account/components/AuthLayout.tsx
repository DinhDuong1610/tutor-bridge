import type { ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BrandMark } from "@/shared/ui/BrandMark";
import { colors, radius, spacing, typography } from "@/shared/ui/theme";

type Props = {
  /** The screen's name, read out as its header. Wording of the approved screen, not the v2 greeting. */
  title: string;
  /** One sentence under the title. */
  lead?: string;
  /** Reads the title out when it appears, for a result that replaces the screen (AUTH02 verified). */
  announceTitle?: boolean;
  children: ReactNode;
};

/**
 * The frame of the account screens before sign-in (AUTH01–AUTH05), v2 `BrandHeader` and `Body`
 * (Figma 166:2903, 166:2979, #278): the brand and the title on a paper band with a rounded lower
 * edge, then the content on the cream screen. The band scrolls with the content, so a 200% title
 * never covers the form.
 */
export function AuthLayout({ title, lead, announceTitle = false, children }: Props) {
  return (
    // Below the status bar and the notch, as the approved frames place the title.
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.band}>
          <BrandMark />
          <View accessibilityLiveRegion={announceTitle ? "polite" : "none"} style={styles.titles}>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            {lead ? <Text style={styles.lead}>{lead}</Text> : null}
          </View>
        </View>
        <View style={styles.body}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, backgroundColor: colors.background },
  band: {
    gap: spacing.sm,
    padding: spacing.md,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  titles: { gap: spacing.xs },
  title: { ...typography.title, color: colors.text },
  // textMuted on surface: 5.44:1.
  lead: { ...typography.body, color: colors.textMuted },
  body: { flexGrow: 1, gap: spacing.md, paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.lg },
});
