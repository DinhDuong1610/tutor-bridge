/**
 * The title of a notification, by the reader's role and the event type. Wording is verbatim from
 * docs/design/ui/screens/COM01.md. A title never names the child, the price or other private data
 * (UC15): the event type alone decides it.
 *
 * The event types are those PR #237 delivers. `eventType` is a free string in the contract; Đính approved
 * this table on 03/12/2026 (#74).
 */
export type InboxRole = "PARENT" | "TUTOR";

const TITLES: Record<InboxRole, ReadonlyMap<string, string>> = {
  PARENT: new Map([
    ["OFFER_REJECTED", "Gia sư đã trả lời đề nghị của bạn"],
    ["CLASS_CREATED", "Lớp học đã được chốt"],
    ["OFFER_EXPIRED", "Một đề nghị của bạn đã hết hạn"],
  ]),
  TUTOR: new Map([
    ["OFFER_SENT", "Bạn có đề nghị nhận lớp mới"],
    ["OFFER_CANCELLED", "Phụ huynh đã hủy một đề nghị"],
    ["CLASS_CREATED", "Lớp học đã được chốt"],
    // Figma has no tutor wording for an expired offer: Đính chose this one, in the tutor's voice (#74, 28/11/2026).
    ["OFFER_EXPIRED", "Một đề nghị nhận lớp đã hết hạn"],
  ]),
};

// An event type the app does not know yet still shows and can be marked read (Đính, #74, 28/11/2026).
export const UNKNOWN_EVENT_TITLE = "Bạn có thông báo mới";

export function eventTitle(role: InboxRole, eventType: string): string {
  return TITLES[role].get(eventType) ?? UNKNOWN_EVENT_TITLE;
}
