import { formatDateTime } from "@tutorbridge/shared";
import { StyleSheet, Text, View } from "react-native";
import { useStudentCalendar } from "@/features/calendar/api";
import { useParentOffers, useTutorNamesOf, type Offer } from "@/features/offers/api";
import { offerLabel, remaining } from "@/features/offers/status";
import { Button } from "@/shared/ui/Button";
import { LinkButton } from "@/shared/ui/LinkButton";
import { PaperCard } from "@/shared/ui/PaperCard";
import { StatusLabel } from "@/shared/ui/StatusLabel";
import { QueryBody } from "@/shared/ui/QueryScreen";
import { SectionHeader } from "@/shared/ui/SectionHeader";
import { colors, spacing, typography } from "@/shared/ui/theme";
import { useNeeds } from "../api";
import { knownFreeTime } from "../freeTime";
import { homeDraftCard, type Need } from "../summary";
import { NeedCardView } from "./NeedCardView";

type Props = {
  student: { id: string; displayName: string };
  /** PH04 for a new need of this child. */
  onCreateNeed: () => void;
  /** PH04 for this draft. */
  onContinueNeed: (needId: string) => void;
  /** PH09's offer screen for a waiting offer ("Xem đề nghị"). */
  onOpenOffer: (offerId: string) => void;
  /** For tests; "còn 2 ngày" counts from the device clock otherwise. */
  now?: Date;
};

/**
 * PH01's need block (Đính, 22/11/2026: made in #70): the frame "Con chưa có nhu cầu" when the child has no need
 * yet, or "Việc đang chờ": the child's offers waiting for a tutor (PH01 "Đề nghị chờ", Đính, #14 Q2,
 * 01/12/2026), then the draft (PH01 "Nhu cầu nháp"). Keyed by the child, so changing child reloads the block for
 * that child (AC-UC02-01).
 */
export function HomeNeeds({ student, onCreateNeed, onContinueNeed, onOpenOffer, now = new Date() }: Props) {
  const needs = useNeeds(student.id);
  const calendar = useStudentCalendar(student.id);
  const freeTime = knownFreeTime(calendar);
  // listOffers has no child filter (#70 Q1): the child's offers are those of the child's needs. A failed read of
  // the offers, even after an earlier one loaded, leaves their cards out (Đính, #14 review; INV-06 after a 403);
  // PH09 shows the offers and their errors.
  const offersRead = useParentOffers();
  const offers = offersRead.isError ? [] : (offersRead.offers ?? []);
  const needIds = new Set((needs.data?.pages ?? []).flatMap((page) => page.items.map((need) => need.id)));
  const waiting = offers
    .filter((offer) => offer.state === "PENDING" && needIds.has(offer.needId))
    .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  const tutorNames = useTutorNamesOf(waiting.map((offer) => offer.tutorId));
  return (
    <QueryBody query={needs}>
      {(data) => {
        const loaded: Need[] = data.pages.flatMap((page) => page.items);
        if (loaded.length === 0) {
          return (
            <PaperCard>
              <Text accessibilityRole="header" style={styles.heading}>
                {`${student.displayName} chưa có nhu cầu học kèm.`}
              </Text>
              <Text style={styles.body}>
                Nhập mục tiêu, ngân sách mỗi buổi và giờ rảnh của con. Hệ thống lọc gia sư đáp ứng đủ điều kiện để bạn chọn.
              </Text>
              <Button title="Tạo nhu cầu học kèm" onPress={onCreateNeed} />
            </PaperCard>
          );
        }
        // A child has at most one need that is not closed (#16 Q4).
        const draft = loaded.find((need) => need.status === "DRAFT");
        if (!draft && waiting.length === 0) return null;
        return (
          <View style={styles.block}>
            {/* v2 ruled section heading (Figma 139:1092, #278). */}
            <SectionHeader title="Việc đang chờ" />
            {waiting.map((offer) => (
              <WaitingOffer key={offer.id} offer={offer} tutorName={tutorNames.get(offer.tutorId)} now={now} onOpen={onOpenOffer} />
            ))}
            {draft ? (
              <NeedCardView card={homeDraftCard(draft, freeTime)} onAction={(action) => action.kind === "edit" && onContinueNeed(action.needId)} />
            ) : null}
          </View>
        );
      }}
    </QueryBody>
  );
}

/**
 * PH01 "Đề nghị chờ": "Đề nghị gửi Nguyễn Thị Lan. Hết hạn lúc 18:00 20/11/2026 (còn 2 ngày). Chưa giữ chỗ cho
 * tới khi gia sư chấp nhận." A tutor whose name cannot be read leaves "gửi {gia sư}" out.
 */
function WaitingOffer({ offer, tutorName, now, onOpen }: { offer: Offer; tutorName?: string; now: Date; onOpen: (offerId: string) => void }) {
  return (
    <PaperCard style={styles.offer}>
      <StatusLabel {...offerLabel(offer)} />
      <Text style={styles.offerTitle}>{tutorName ? `Đề nghị gửi ${tutorName}` : "Đề nghị"}</Text>
      <Text style={styles.body}>
        {`Hết hạn lúc ${formatDateTime(offer.expiresAt)} (${remaining(offer.expiresAt, now)}). Chưa giữ chỗ cho tới khi gia sư chấp nhận.`}
      </Text>
      <LinkButton title="Xem đề nghị" align="start" onPress={() => onOpen(offer.id)} />
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.md },
  offer: { gap: spacing.xs },
  offerTitle: { ...typography.bodyStrong, color: colors.text },
  heading: { ...typography.heading, color: colors.text },
  body: { ...typography.body, color: colors.textMuted },
});
