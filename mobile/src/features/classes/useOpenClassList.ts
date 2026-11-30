import { useNavigation, useRouter } from "expo-router";

/**
 * After the parent chooses another child on CL01 or CL02, opens the class list without keeping the other
 * child's class screens in the history (Codex review of #295): "Quay lại" from the list never shows a class of
 * the child no longer being viewed.
 * - The list is the root of the stack (the Lớp học tab): go back down to it.
 * - The stack holds class screens only (opened from a link or a notification): drop them for the list.
 * - Another screen is the root (PH01, PH03): go back to it, then open the list above it.
 */
export function useOpenClassList() {
  const router = useRouter();
  const navigation = useNavigation();
  return () => {
    const root = navigation.getState()?.routes[0]?.name ?? "";
    if (root === "classes/index") {
      router.dismissTo("/parent/classes");
      return;
    }
    if (router.canDismiss()) router.dismissAll();
    if (root.startsWith("classes/")) router.replace("/parent/classes");
    else router.push("/parent/classes");
  };
}
