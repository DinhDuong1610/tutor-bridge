import { Stack } from "expo-router";
import { View } from "react-native";
import { RoleTabBar } from "@/features/navigation/RoleTabBar";
import { RequireRole } from "@/shared/session/RequireRole";

// Tutor area (GS screens), only for a TUTOR session. The tab bar sits under the stack, on the root screen of each
// tab (#205).
export default function TutorLayout() {
  return (
    <RequireRole role="TUTOR">
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }} />
        <RoleTabBar role="TUTOR" />
      </View>
    </RequireRole>
  );
}
