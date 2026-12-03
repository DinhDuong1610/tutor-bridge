import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, type IconName } from "./Icon";
import { colors, fonts, minTouchSize, radius, shadows, spacing, typography } from "./theme";

export type NavigationTab = {
  key: string;
  label: string;
  icon: IconName;
  /** Unread count for the badge (PH01: "Số chưa đọc trên 99 hiện 99+"). No badge when 0 or absent. */
  unread?: number;
};

type Props = {
  tabs: NavigationTab[];
  selectedKey: string;
  onSelect: (key: string) => void;
};

// OP-22 (Đính, 12/11/2026): the tab labels stop growing at 1.3x, so five labels fit a 360 dp screen at
// 200% text. Đính added the badge count on 22/11/2026 (#95): fully scaled it covers the icon, and the
// tab's accessible name still reads the whole count. Every other text still scales fully.
const TAB_TEXT_MAX_SCALE = 1.3;

const badgeText = (unread: number) => (unread > 99 ? "99+" : String(unread));

/**
 * Bottom tab bar, v2 `FloatingPaperDock` (Figma 87:222, #278): a white paper dock floating above the
 * screen edge. The selected tab has a `primary` icon and label and a short `accent` mark under the
 * label, so it differs by more than colour; other tabs are `textMuted`. The unread badge is `primary`
 * (Figma's orange dot) and still shows the count PH01 asks for. Figma's raised round "Lớp học" button in
 * the middle depends on which tabs a role has, which #205 decides with the screens that use the bar.
 */
export function NavigationBar({ tabs, selectedKey, onSelect }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.dockArea, { paddingBottom: insets.bottom + DOCK_GAP }]}>
      <View accessibilityRole="tablist" style={styles.dock}>
        {tabs.map((tab) => {
          const selected = tab.key === selectedKey;
          const unread = tab.unread ?? 0;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              // 05-dieu-huong-luong.md: the badge reads "3 thông báo chưa đọc" after the tab name.
              accessibilityLabel={unread > 0 ? `${tab.label}, ${badgeText(unread)} thông báo chưa đọc` : tab.label}
              onPress={() => onSelect(tab.key)}
              style={styles.tab}
            >
              <View style={styles.indicator}>
                <Icon name={tab.icon} color={selected ? colors.primary : colors.textMuted} />
                {unread > 0 ? (
                  <View style={styles.badge}>
                    <Text maxFontSizeMultiplier={TAB_TEXT_MAX_SCALE} style={styles.badgeText}>
                      {badgeText(unread)}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text
                maxFontSizeMultiplier={TAB_TEXT_MAX_SCALE}
                style={[styles.label, selected ? styles.labelSelected : null]}
              >
                {tab.label}
              </Text>
              <View testID={`tab-mark-${tab.key}`} style={[styles.mark, selected && styles.markSelected]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// The dock floats 12 above the screen edge, or above the safe area when there is one, and 12 from the sides.
const DOCK_GAP = spacing.sm + spacing.xs;

const styles = StyleSheet.create({
  dockArea: { paddingHorizontal: DOCK_GAP, paddingTop: spacing.xs },
  dock: {
    flexDirection: "row",
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    // Figma 87:222 rounds the dock by 24; `lg` is the nearest step of the scale.
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.card,
    boxShadow: shadows.float,
  },
  tab: { flex: 1, minHeight: minTouchSize, alignItems: "center", gap: spacing.xs },
  // The 24 icon in a 40×28 box; the badge sits on its top right corner.
  indicator: { width: 40, height: 28, alignItems: "center", justifyContent: "center" },
  badge: {
    position: "absolute",
    top: -2,
    left: 24,
    minWidth: 16,
    // minHeight, not height: up to 1.3x the digits grow and the badge grows with them.
    minHeight: 16,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.full,
    // onPrimary on primary: 5.37:1.
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  // The digits sit in the 16 high badge; "99+" widens it through the padding.
  badgeText: { ...typography.badge, color: colors.onPrimary },
  label: { ...typography.caption, color: colors.textMuted, textAlign: "center" },
  // Same size as the other labels, only heavier, so the row does not shift when the tab changes.
  labelSelected: { fontFamily: fonts.bold, color: colors.primary },
  mark: { width: 16, height: 3, borderRadius: radius.full },
  // A shape as well as a colour marks the selected tab (accent 3.29:1 on card, enough for a non-text mark).
  markSelected: { backgroundColor: colors.accent },
});
