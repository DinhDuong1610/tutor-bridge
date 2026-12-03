import { Pressable, StyleSheet, Text } from "react-native";
import { colors, minTouchSize, typography } from "./theme";

type Props = {
  title: string;
  onPress: () => void;
  /** Where the link sits in its row: centered under a form, or at the end, as "Quên mật khẩu?". */
  align?: "center" | "start" | "end";
};

/**
 * A text link that does something on this screen or goes to another one, v2 "Đăng ký ngay", "Quên
 * mật khẩu?" (Figma 166:2998, 166:3003, #278). It is a button for screen readers, with a 48 point
 * target, and its words stay those of the approved screen.
 */
export function LinkButton({ title, onPress, align = "center" }: Props) {
  const alignSelf = align === "center" ? "center" : align === "start" ? "flex-start" : "flex-end";
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={[styles.link, { alignSelf }]}>
      {({ pressed }) => <Text style={[styles.text, pressed && styles.pressed]}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: minTouchSize, minWidth: minTouchSize, justifyContent: "center" },
  // primary on background: 4.91:1, on card: 5.37:1.
  text: { ...typography.bodyStrong, color: colors.primary, textAlign: "center" },
  pressed: { textDecorationLine: "underline" },
});
