import { formatDateTime } from "@tutorbridge/shared";
import { StyleSheet, Text, View } from "react-native";
import { LinkButton } from "@/shared/ui/LinkButton";
import { PaperCard } from "@/shared/ui/PaperCard";
import { SectionHeader } from "@/shared/ui/SectionHeader";
import { colors, spacing, typography } from "@/shared/ui/theme";
import { useNotifications } from "../api";
import { eventTitle, type InboxRole } from "../eventTitle";

/** PH01 frame 18:2 shows the newest unread ones; three at most, as "Buổi sắp tới". */
const LIMIT = 3;

/**
 * Block "Thông báo mới" of PH01 and GS01 (Đính, #14 Q2, 01/12/2026): the newest unread notifications of the
 * first inbox page, each in COM01's words ("Chưa đọc, {giờ ngày}"), and "Xem tất cả thông báo" to COM01. The
 * block marks nothing read: reading happens on COM01. Nothing unread, or a read that fails, leaves the block out;
 * COM01 stays the place for the whole inbox and its errors.
 */
export function HomeNotifications({ role, onNotifications }: { role: InboxRole; onNotifications: () => void }) {
  const inbox = useNotifications();
  const unread = (inbox.data?.pages[0]?.items ?? []).filter((notification) => !notification.read).slice(0, LIMIT);
  if (unread.length === 0) return null;
  return (
    <View style={styles.section}>
      <SectionHeader title="Thông báo mới" />
      <PaperCard style={styles.card}>
        {unread.map((notification) => (
          <View key={notification.id} style={styles.row}>
            {/* The dot repeats "Chưa đọc", so state never rests on colour alone. */}
            <View style={styles.dot} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
            <View style={styles.text}>
              <Text style={styles.title}>{eventTitle(role, notification.eventType)}</Text>
              <Text style={styles.meta}>{`Chưa đọc, ${formatDateTime(notification.createdAt)}`}</Text>
            </View>
          </View>
        ))}
        <LinkButton title="Xem tất cả thông báo" align="start" onPress={onNotifications} />
      </PaperCard>
    </View>
  );
}

const DOT = 8;

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  card: { gap: spacing.sm },
  row: { flexDirection: "row", gap: spacing.sm, alignItems: "flex-start" },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: colors.primary, marginTop: spacing.sm },
  text: { flex: 1, gap: spacing.xs },
  title: { ...typography.bodyStrong, color: colors.text },
  meta: { ...typography.caption, color: colors.textMuted },
});
