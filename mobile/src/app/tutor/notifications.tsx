// COM01 Hộp thông báo. The role area's layout already requires a TUTOR session.
import { useRouter } from "expo-router";
import { NotificationsScreen } from "@/features/notifications/screens/NotificationsScreen";

export default function NotificationsRoute() {
  const router = useRouter();
  return (
    <NotificationsScreen
      role="TUTOR"
      onOpenClass={(classId) => router.push({ pathname: "/tutor/classes/[classId]", params: { classId } })}
      onOpenOffer={(offerId) => router.push({ pathname: "/tutor/offers/[offerId]", params: { offerId } })}
    />
  );
}
