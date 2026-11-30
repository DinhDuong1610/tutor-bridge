// GS01 Trang chủ gia sư (UC03, UC07; FR-05). Thiết kế: docs/design/ui/screens/GS01.md, v2 (Đính, 17/11/2026).
// TB-14b: chỉ phần có API đã merge (hồ sơ, xác minh, lịch rảnh). Khối đề nghị, buổi sắp tới, thông báo
// và thanh tab ẩn tới khi Issue của chúng merge (Đính, #14, 15/11/2026, câu 1 và 2).
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "@/shared/ui/Button";
import { Icon } from "@/shared/ui/Icon";
import { PaperCard } from "@/shared/ui/PaperCard";
import { QueryScreen } from "@/shared/ui/QueryScreen";
import { SectionHeader } from "@/shared/ui/SectionHeader";
import { colors, radius, spacing, typography } from "@/shared/ui/theme";
import { useTutorHome } from "../api";
import { TaskCard } from "../components/TaskCard";
import { deriveTutorHome, type TaskTarget, type Visibility } from "../derive";

type Props = {
  onOpen: (target: TaskTarget) => void;
  /** Temporary way in to AUTH06 until the Account tab exists (#205), as on PH01. */
  onSecurity: () => void;
  /** Temporary way in to COM01 until the tab bar exists (#205), as on PH01. */
  onNotifications: () => void;
  /** Temporary way in to GS05 until #205 adds the tab bar (Đính, #72). */
  onOffers: () => void;
  /** For tests; the screen uses the device clock otherwise. */
  now?: () => Date;
};

export function TutorHomeScreen({ onOpen, onSecurity, onNotifications, onOffers, now = () => new Date() }: Props) {
  const home = useTutorHome();
  return (
    <QueryScreen
      title="Tổng quan"
      query={home}
      footer={
        <View style={styles.footer}>
          <Button variant="secondary" title="Đề nghị nhận lớp" onPress={onOffers} />
          <Button variant="secondary" title="Thông báo" onPress={onNotifications} />
          <Button variant="secondary" title="Bảo mật" onPress={onSecurity} />
        </View>
      }
    >
      {(data) => {
        const { tasks, visibility, visibilityFirst } = deriveTutorHome(data, now());
        const listing = <Listing visibility={visibility} />;
        return (
          <ScrollView contentContainerStyle={styles.content}>
            {/* No API returns the tutor's own name yet (TB-14 Q2), so the greeting is the one PH01 uses. */}
            <Text style={styles.greeting}>Chào bạn</Text>
            {visibilityFirst ? listing : null}
            {tasks.length > 0 ? (
              <View style={styles.section}>
                {/* v2 ruled section heading (Figma 90:580, #278). */}
                <SectionHeader title="Việc cần làm" />
                {tasks.map((task) => (
                  <TaskCard key={`${task.kind}-${task.title}`} task={task} onOpen={onOpen} />
                ))}
              </View>
            ) : null}
            {visibilityFirst ? null : listing}
          </ScrollView>
        );
      }}
    </QueryScreen>
  );
}

/** Block "Hồ sơ khi phụ huynh tìm": always says why parents cannot find the tutor yet (GS01, Phải thấy). */
function Listing({ visibility }: { visibility: Visibility }) {
  return (
    <View style={styles.section}>
      <SectionHeader title="Hồ sơ khi phụ huynh tìm" />
      <PaperCard>
        {visibility.kind === "verified" ? (
          <View style={styles.verified}>
            <Icon name="check_circle" color={colors.success} size={16} />
            <Text style={styles.verifiedText}>{`Đã xác minh: ${visibility.scope}`}</Text>
          </View>
        ) : null}
        {/* "Chưa xuất hiện" reads as a missing step, so it is muted; the other two state facts. */}
        <Text style={visibility.kind === "hidden" ? styles.muted : styles.text}>{visibility.message}</Text>
      </PaperCard>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.md },
  footer: { gap: spacing.sm },
  greeting: { ...typography.heading, color: colors.text },
  section: { gap: spacing.sm },
  // v2 verified pill, as GS02 (Figma 166:3172): icon and words on successSurface (success 5.79:1 on it).
  verified: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    flexShrink: 1,
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: radius.full,
    backgroundColor: colors.successSurface,
  },
  verifiedText: { ...typography.label, color: colors.success, flexShrink: 1 },
  text: { ...typography.body, color: colors.text },
  muted: { ...typography.body, color: colors.textMuted },
});
