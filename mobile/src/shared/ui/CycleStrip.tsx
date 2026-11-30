import { StyleSheet, Text, View } from "react-native";
import { colors, radius, shadows, spacing, typography } from "./theme";

/** How a session shows in its week, as `SessionCard` shows it (CL02). */
export type CycleMark = "scheduled" | "past" | "cancelled";

type Props = {
  /** "8 buổi trong 28 ngày, 2 buổi mỗi tuần, từ 18/11 đến 15/12/2026". */
  heading: string;
  caption: string;
} & (
  | {
      /** Sessions needed in each of the 4 blocks of 7 days (BR04: the same number every week, at most 3). */
      perWeek: number;
      marks?: never;
    }
  | {
      /** The sessions of a class in `Tuần 1`–`Tuần 4`, one mark each (CL01). */
      marks: readonly (readonly CycleMark[])[];
      perWeek?: never;
    }
);

const MARK_WORDS: Record<Exclude<CycleMark, "scheduled">, string> = { past: "đã qua", cancelled: "đã hủy" };

/** "Tuần 1, 2 buổi", with the ones past or cancelled counted: "Tuần 1, 2 buổi, 1 đã qua". */
function weekLabel(week: number, marks: readonly CycleMark[]): string {
  const extra = (["past", "cancelled"] as const)
    .map((kind) => [kind, marks.filter((mark) => mark === kind).length] as const)
    .filter(([, count]) => count > 0)
    .map(([kind, count]) => `${count} ${MARK_WORDS[kind]}`);
  return [`Tuần ${week}, ${marks.length} buổi`, ...extra].join(", ");
}

/** A stamp of the board: a number on a mark, its size kept at 24 unless the text needs more. */
function Stamp({ style, number, textStyle }: { style: object; number: number; textStyle: object }) {
  return (
    <View style={[styles.stamp, style]}>
      <Text maxFontSizeMultiplier={1.3} style={[styles.stampText, textStyle]}>
        {number}
      </Text>
    </View>
  );
}

/**
 * v2 `CycleStampBoard` (Figma 87:165, #278), the `CycleStrip` of `03-thanh-phan.md`: the 28 days of a
 * cycle as `Tuần 1`–`Tuần 4` tiles on a paper card, one numbered stamp per session. PH05 shows only how
 * many sessions each week needs, as dashed `accent` rings; the times come with the offer (PH08), so
 * CL01 passes the class's sessions as `marks`: a solid `primary` stamp for a session set, a muted one
 * once it is over, an empty ring when cancelled (`03`: past and cancelled differ in shape). Figma's
 * green "confirmed" stamp is not drawn: the app has no confirmed state for a session in Lát 1, and
 * data wins over the design (#278, decision 3). Each week is read out as "Tuần 1, 2 buổi", not left
 * to the stamps.
 */
export function CycleStrip({ heading, perWeek, marks, caption }: Props) {
  const weeks = marks ?? [1, 2, 3, 4].map(() => Array.from({ length: perWeek }, () => "needed" as const));
  const numbers = weeks.map((_, week) => weeks.slice(0, week).reduce((sum, w) => sum + w.length, 0));
  return (
    <View style={styles.strip}>
      <Text style={styles.heading}>{heading}</Text>
      <View style={styles.weeks}>
        {[1, 2, 3, 4].map((week) => (
          <View
            key={week}
            accessible
            accessibilityLabel={marks ? weekLabel(week, marks[week - 1] ?? []) : `Tuần ${week}, ${perWeek} buổi`}
            style={styles.week}
          >
            <Text style={styles.weekLabel}>{`Tuần ${week}`}</Text>
            <View style={styles.rings}>
              {(weeks[week - 1] ?? []).map((mark, index) => (
                <Stamp key={index} number={numbers[week - 1] + index + 1} style={styles[mark]} textStyle={stampText[mark]} />
              ))}
            </View>
          </View>
        ))}
      </View>
      <Text style={styles.caption}>{caption}</Text>
    </View>
  );
}

const stampText = StyleSheet.create({
  // primary on card: 5.37:1.
  needed: { color: colors.primary },
  // onPrimary on primary: 5.37:1; on textMuted: 6.39:1.
  scheduled: { color: colors.onPrimary },
  past: { color: colors.onPrimary },
  cancelled: { color: colors.textMuted, textDecorationLine: "line-through" },
});

const styles = StyleSheet.create({
  strip: {
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    boxShadow: shadows.stackedPaper,
  },
  heading: { ...typography.bodyStrong, color: colors.text },
  weeks: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  week: {
    flexGrow: 1,
    flexBasis: 64,
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.background,
  },
  weekLabel: { ...typography.badge, color: colors.textMuted },
  rings: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: spacing.xs },
  stamp: { minWidth: 24, minHeight: 24, paddingHorizontal: spacing.xs, alignItems: "center", justifyContent: "center", borderRadius: radius.full },
  stampText: { ...typography.badge, fontVariant: ["tabular-nums"] },
  // The accent ring is decoration beside the number and the week's spoken label (accent 3.29:1 on card).
  needed: { borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.accent, backgroundColor: colors.card },
  scheduled: { backgroundColor: colors.primary },
  past: { backgroundColor: colors.textMuted },
  cancelled: { borderWidth: 1.5, borderColor: colors.textMuted, backgroundColor: colors.card },
  caption: { ...typography.badge, color: colors.textMuted },
});
