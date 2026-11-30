// GS05 Chi tiết, chấp nhận và từ chối đề nghị (#72 PR 3). Route of GS05.md.
import { router, useLocalSearchParams } from "expo-router";
import { ReceivedOfferScreen } from "@/features/offers/screens/ReceivedOfferScreen";

export default function GS05DetailRoute() {
  const { offerId } = useLocalSearchParams<{ offerId: string }>();
  return (
    <ReceivedOfferScreen
      offerId={offerId}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/tutor/offers"))}
      onOpenClass={(classId) => router.push({ pathname: "/tutor/classes/[classId]", params: { classId } })}
      onOffers={() => router.dismissTo("/tutor/offers")}
    />
  );
}
