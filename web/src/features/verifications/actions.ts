"use server";

import { runCommand, type ActionResult } from "@/shared/api/result";
import { adminApi } from "@/shared/api/server";
import { decisionForm, type DecisionForm } from "./schemas";

export type DecisionInput = DecisionForm & { verificationId: string; profileVersionId: string; etag: string };
export type DecisionAnswer = ActionResult<{ status: string; scope: string }>;

/**
 * decideVerification (UC03) against the exact submitted version and the revision on screen: If-Match is
 * the record's ETag (INV-23) and the key comes from useServerCommand, so a retry reuses it (INV-20). The
 * server checks the assignment, VERIFY and self-review again (INV-05).
 */
export async function decideVerification(input: DecisionInput, idempotencyKey: string): Promise<DecisionAnswer> {
  const parsed = decisionForm.safeParse(input);
  if (!parsed.success) {
    return { state: "failed", title: "Dữ liệu chưa hợp lệ.", fields: {} };
  }
  const answer = await runCommand(
    (await adminApi()).POST("/admin/verifications/{verificationId}/decision", {
      params: {
        path: { verificationId: input.verificationId },
        header: { "Idempotency-Key": idempotencyKey, "If-Match": input.etag },
      },
      body: { profileVersionId: input.profileVersionId, ...parsed.data },
    }),
  );
  return answer.state === "confirmed" ? { state: "confirmed", data: { status: answer.data.status, scope: answer.data.scope } } : answer;
}
