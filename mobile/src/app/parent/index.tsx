// PH01 Trang chủ phụ huynh. The role area's layout already requires a PARENT session.
import { useRouter } from "expo-router";
import { ParentHomeScreen } from "@/features/home/screens/ParentHomeScreen";

export default function ParentHomeRoute() {
  const router = useRouter();
  return (
    <ParentHomeScreen
      onAddStudent={() => router.push("/parent/account/students/new")}
      onManageStudents={() => router.push("/parent/account/students")}
      onCreateNeed={() => router.push("/parent/needs/new")}
      onContinueNeed={(needId) => router.push({ pathname: "/parent/needs/[needId]/edit", params: { needId } })}
      onNotifications={() => router.push("/parent/notifications")}
      onClassSessions={(classId) => router.push({ pathname: "/parent/classes/[classId]/sessions", params: { classId } })}
      onOpenOffer={(offerId) => router.push({ pathname: "/parent/offers/[offerId]", params: { offerId } })}
    />
  );
}
