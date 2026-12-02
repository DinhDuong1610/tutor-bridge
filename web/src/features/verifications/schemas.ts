import { z } from "zod";

/** VerificationDecisionInput without the ids the page supplies; limits from the contract and AD04. */
export const decisionForm = z.object({
  result: z.enum(["VERIFIED", "NEEDS_INFO", "REJECTED"], { message: "Chọn một kết quả." }),
  scope: z.string().trim().min(1, "Nhập phạm vi đã kiểm (1–200 ký tự).").max(200, "Phạm vi tối đa 200 ký tự."),
  reason: z.string().trim().min(1, "Nhập lý do (1–2.000 ký tự).").max(2000, "Lý do tối đa 2.000 ký tự."),
});
export type DecisionForm = z.infer<typeof decisionForm>;

/** What the verifier must not let through to a parent before a class (BR07, INV-60). */
export const CONTACT_CHECK = "Mô tả không chứa thông tin liên hệ (số điện thoại, email, mạng xã hội)";
const CONTACT_FOUND = "Chỉ xác minh khi mô tả không có thông tin liên hệ. Có liên hệ thì chọn Yêu cầu bổ sung và ghi lý do.";

/**
 * The AD04 form: the decision plus the verifier's check of the description (#210, Đính 03/12/2026). The
 * check stays on this screen: the action sends only `decisionForm`, whose contract has no such field.
 */
export const decisionScreen = decisionForm.extend({ descriptionChecked: z.boolean() }).superRefine((values, ctx) => {
  if (values.result === "VERIFIED" && !values.descriptionChecked) {
    ctx.addIssue({ code: "custom", path: ["descriptionChecked"], message: CONTACT_FOUND });
  }
});
export type DecisionScreen = z.infer<typeof decisionScreen>;

/** The decision as the contract takes it, without the screen-only check. */
export function toDecision({ result, scope, reason }: DecisionScreen): DecisionForm {
  return { result, scope, reason };
}
