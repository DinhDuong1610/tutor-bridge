import { NextResponse, type NextRequest } from "next/server";
import { adminApi } from "@/shared/api/server";
import { verifyAdminSession, SESSION_EXPIRED_PATH } from "@/shared/session/verify";

/** The three types an evidence file can have (AssignedEvidence.mediaType), by the extension AD04 links with. */
const TYPES: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png" };

/**
 * readAssignedEvidence for AD04, through this server: the browser never calls the API (ADR-0010) and never
 * gets an object key or a long-lived link. The API checks the session, VERIFY and the assignment on every
 * read; the file is always a download, never shown inline, and never cached.
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/admin/verifications/[verificationId]/evidence/[evidenceId]">) {
  const { verificationId, evidenceId } = await params;
  await verifyAdminSession();
  const { data, response } = await (await adminApi()).GET("/admin/verifications/{verificationId}/evidence/{evidenceId}", {
    params: { path: { verificationId, evidenceId } },
    parseAs: "stream",
  });
  if (response.status === 401) {
    return NextResponse.redirect(new URL(SESSION_EXPIRED_PATH, request.url));
  }
  if (!response.ok || !data) {
    // Not assigned, not found or the store failed: say nothing more than the status (AC-UC03-03).
    const status = response.status === 403 || response.status === 404 ? 404 : 502;
    return new NextResponse(status === 404 ? "Không tìm thấy minh chứng." : "Không tải được minh chứng.", {
      status,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" },
    });
  }
  const extension = request.nextUrl.searchParams.get("type") ?? "";
  const number = /^[0-9]{1,2}$/.test(request.nextUrl.searchParams.get("n") ?? "") ? request.nextUrl.searchParams.get("n") : "1";
  const type = TYPES[extension];
  return new NextResponse(data, {
    headers: {
      "Content-Type": type ?? "application/octet-stream",
      "Content-Disposition": `attachment; filename="minh-chung-${number}${type ? `.${extension}` : ""}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
