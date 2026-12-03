import { formatDateTime } from "@tutorbridge/shared";
import type { IconName } from "@/shared/ui/Icon";
import type { StatusTone } from "@/shared/ui/StatusLabel";
import type { Offer } from "./api";
import { remaining } from "./status";

/** The label of a received offer, as the GS05 frames write it from the tutor's side. */
export function receivedLabel(offer: Pick<Offer, "state" | "reasonCode">): { label: string; tone: StatusTone; icon: IconName } {
  switch (offer.state) {
    case "PENDING":
      return { label: "Đang chờ bạn trả lời", tone: "info", icon: "schedule" };
    case "ACCEPTED":
      return { label: "Đã chốt lớp", tone: "success", icon: "check_circle" };
    case "REJECTED":
      return { label: "Bạn đã từ chối", tone: "neutral", icon: "edit" };
    case "EXPIRED":
      return { label: "Đã hết hạn", tone: "warning", icon: "warning" };
    case "CANCELLED":
      if (offer.reasonCode === "NEED_CLOSED") return { label: "Đã kết thúc", tone: "neutral", icon: "edit" };
      if (offer.reasonCode === "PARENT_CANCELLED") return { label: "Phụ huynh đã hủy", tone: "neutral", icon: "edit" };
      return { label: "Đã hủy", tone: "neutral", icon: "edit" };
  }
}

/** The tutor's own reasons, "Lý do bạn chọn: …" of the GS05 list. */
const OWN_REASONS: Record<string, string> = {
  NOT_AVAILABLE: "không còn rảnh các giờ này",
  DECLINED: "không nhận lớp này",
  OTHER: "lý do khác",
};

/**
 * Why an offer ended without the tutor's answer. The contract has no time of a cancel, so the parent's cancel
 * has none (as PH09, Đính #72); a need closed with another tutor uses Đính's sentence of 29/11 (#72). A code
 * the app does not know gets no line.
 */
export function endedLine(offer: Pick<Offer, "state" | "reasonCode">): string | null {
  if (offer.state !== "CANCELLED") return null;
  if (offer.reasonCode === "PARENT_CANCELLED") return "Phụ huynh đã hủy đề nghị này.";
  if (offer.reasonCode === "NEED_CLOSED") return "Đã kết thúc vì phụ huynh đã chốt lớp với gia sư khác.";
  return null;
}

/** The line of a GS05 list card; null when the frame has none (a class: its card leads to it). */
export function receivedLine(offer: Offer, now: Date): string | null {
  switch (offer.state) {
    case "PENDING":
      return `Hết hạn lúc ${formatDateTime(offer.expiresAt)} (${remaining(offer.expiresAt, now)}).`;
    case "ACCEPTED":
      return null;
    case "REJECTED": {
      const reason = offer.reasonCode ? OWN_REASONS[offer.reasonCode] : undefined;
      return reason ? `Lý do bạn chọn: ${reason}.` : null;
    }
    case "EXPIRED":
      return `Hết hạn lúc ${formatDateTime(offer.expiresAt)}, bạn chưa trả lời.`;
    case "CANCELLED":
      return endedLine(offer);
  }
}
