// GS05 Danh sách đề nghị nhận lớp (#72 PR 3). Route of GS05.md.
import { router } from "expo-router";
import { ReceivedOffersScreen } from "@/features/offers/screens/ReceivedOffersScreen";

export default function GS05ListRoute() {
  return (
    <ReceivedOffersScreen
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/tutor"))}
      onOpenOffer={(offerId) => router.push({ pathname: "/tutor/offers/[offerId]", params: { offerId } })}
      onOpenClass={(classId) => router.push({ pathname: "/tutor/classes/[classId]", params: { classId } })}
    />
  );
}
