import { z } from "zod";

/** VerificationDecisionInput without the ids the page supplies; limits from the contract and AD04. */
export const decisionForm = z.object({
  result: z.enum(["VERIFIED", "NEEDS_INFO", "REJECTED"], { message: "Chọn một kết quả." }),
  scope: z.string().trim().min(1, "Nhập phạm vi đã kiểm (1–200 ký tự).").max(200, "Phạm vi tối đa 200 ký tự."),
  reason: z.string().trim().min(1, "Nhập lý do (1–2.000 ký tự).").max(2000, "Lý do tối đa 2.000 ký tự."),
});
export type DecisionForm = z.infer<typeof decisionForm>;
