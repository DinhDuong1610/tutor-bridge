// PH02 Hồ sơ các con: danh sách (UC02, FR-03). Thiết kế: docs/design/ui/screens/PH02.md
import { useQueryClient } from "@tanstack/react-query";
import type { components } from "@tutorbridge/api-client";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "@/shared/ui/Button";
import { Icon } from "@/shared/ui/Icon";
import { Notice } from "@/shared/ui/Notice";
import { PaperCard } from "@/shared/ui/PaperCard";
import { QueryScreen } from "@/shared/ui/QueryScreen";
import { StickyActionBar } from "@/shared/ui/StickyActionBar";
import { colors, minTouchSize, radius, spacing, typography } from "@/shared/ui/theme";
import { savedStudentKey, useStudents } from "../api";

type Student = components["schemas"]["Student"];

type Props = {
  onBack: () => void;
  onAdd: () => void;
  onEdit: (studentId: string) => void;
  /** Id of the profile just saved. Its name is read from the list, never passed in the route. */
  savedId?: string;
};

const LEAD = "Mỗi thao tác tìm gia sư, lịch và lớp đều gắn với một con. Chỉ bạn quản lý các hồ sơ này.";

export function StudentsScreen({ onBack, onAdd, onEdit, savedId }: Props) {
  const students = useStudents();
  const queryClient = useQueryClient();
  // Confirmed by the server when it was created, so the notice shows even if the list fails to reload.
  const confirmed = savedId ? queryClient.getQueryData<Student>(savedStudentKey(savedId)) : undefined;

  return (
    // No `empty` on QueryScreen: the empty state keeps the lead and has its own action bar.
    <QueryScreen title="Hồ sơ các con" onBack={onBack} query={students}>
      {(data) => {
        const items = data.pages.flatMap((page) => page.items);
        // The list holds the latest name when it loaded; otherwise the profile the server confirmed.
        const saved = (savedId ? items.find((item) => item.id === savedId) : undefined) ?? confirmed;
        const header = (
          <>
            {saved ? <Notice tone="success" message={`Đã lưu hồ sơ ${saved.displayName}.`} /> : null}
            <Text style={styles.lead}>{LEAD}</Text>
          </>
        );

        if (items.length === 0) {
          return (
            <View style={styles.fill}>
              <ScrollView contentContainerStyle={styles.content}>
                {header}
                <Notice tone="info" message="Chưa có hồ sơ con nào. Tạo hồ sơ cho con để bắt đầu tìm gia sư." />
              </ScrollView>
              <StickyActionBar>
                <Button title="Thêm hồ sơ con" onPress={onAdd} />
              </StickyActionBar>
            </View>
          );
        }

        return (
          <ScrollView contentContainerStyle={styles.list}>
            {header}
            {items.map((student) => (
              <StudentCard key={student.id} student={student} onEdit={() => onEdit(student.id)} />
            ))}
            {students.hasNextPage ? (
              <Button
                variant="secondary"
                title="Xem thêm"
                busy={students.isFetchingNextPage}
                onPress={() => void students.fetchNextPage()}
              />
            ) : null}
            <AddSlot title="Thêm hồ sơ con" onPress={onAdd} />
          </ScrollView>
        );
      }}
    </QueryScreen>
  );
}

/**
 * Name up to 2 lines and goal up to 3 lines, then cut; the full text is in the edit screen (PH02).
 * v2 `ChildCard` (Figma 166:3084, #278): a paper card, the edit action as a cream tile under a rule.
 * The frame's progress ring, "Đang học", tutor and "Xem nhu cầu" need class data a `Student` does not
 * have, so they are left out (#278 decision 3).
 */
function StudentCard({ student, onEdit }: { student: Student; onEdit: () => void }) {
  const goal = student.shortGoal?.trim() ?? "";
  return (
    <PaperCard style={styles.card}>
      <View style={styles.cardText}>
        <Text style={styles.name} numberOfLines={2}>
          {student.displayName}
        </Text>
        <Text style={styles.muted}>Lớp {student.grade}</Text>
        <Text style={styles.body} numberOfLines={3}>
          {goal === "" ? "Chưa ghi mục tiêu." : `Mục tiêu: ${goal}`}
        </Text>
      </View>
      <View style={styles.rule} />
      {/* The visible text is the same on every card; the accessible name says whose profile it opens. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Sửa hồ sơ ${student.displayName}`}
        onPress={onEdit}
        style={({ pressed }) => [styles.edit, pressed && styles.editPressed]}
      >
        <Text style={styles.editText}>Sửa hồ sơ</Text>
      </Pressable>
    </PaperCard>
  );
}

/** v2 `AddSlot` (Figma 166:3103): a dashed paper slot that adds one more profile. */
function AddSlot({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.addSlot, pressed && styles.addSlotPressed]}
    >
      <Icon name="add" color={colors.primary} size={20} />
      <Text style={styles.addText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Lets the action bar reach the screen edges inside QueryScreen's padding.
  fill: { flex: 1, marginHorizontal: -spacing.md, marginBottom: -spacing.md },
  content: { gap: spacing.md, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  list: { gap: spacing.md, paddingBottom: spacing.md },
  lead: { ...typography.body, color: colors.textMuted },
  card: { gap: 11, paddingVertical: 14 },
  cardText: { gap: spacing.xs },
  name: { ...typography.heading, color: colors.text },
  muted: { ...typography.caption, color: colors.textMuted },
  body: { ...typography.body, color: colors.text },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.divider },
  edit: {
    minHeight: minTouchSize,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.background,
  },
  editPressed: { backgroundColor: colors.surface },
  // text on background: 12.96:1.
  editText: { ...typography.bodyStrong, color: colors.text },
  addSlot: {
    minHeight: minTouchSize,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.accent,
    backgroundColor: colors.card,
  },
  addSlotPressed: { backgroundColor: colors.accentSurface },
  // primary on card: 5.37:1.
  addText: { ...typography.bodyStrong, color: colors.primary },
});
