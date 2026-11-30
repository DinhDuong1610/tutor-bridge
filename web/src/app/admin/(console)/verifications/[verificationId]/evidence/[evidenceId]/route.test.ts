import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (name === "tb_session" ? { name, value: "t".repeat(43) } : undefined) }),
  headers: async () => new Headers(),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));

const { GET } = await import("./route");

const VERIFICATION = "2d9e6b50-4c73-4caf-9c65-8f3b2e4d1032";
const EVIDENCE = "4f108d72-6e95-4ecb-9e87-a14d406f3254";
const URL_OF = (query: string) => `http://localhost:3000/admin/verifications/${VERIFICATION}/evidence/${EVIDENCE}${query}`;
const context = { params: Promise.resolve({ verificationId: VERIFICATION, evidenceId: EVIDENCE }) };

/** getAdminSession answers 200; the evidence read answers as given. */
function api(evidence: () => Response) {
  const fetch = vi.fn(async (request: Request) =>
    new URL(request.url).pathname.endsWith("/admin/session") ? new Response("{}", { status: 200 }) : evidence(),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

describe("evidence download (readAssignedEvidence)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("checks the session, then streams the file as a download that is never cached", async () => {
    const fetch = api(() => new Response(new Uint8Array([37, 80, 68, 70]), { status: 200, headers: { "Content-Type": "application/octet-stream" } }));

    const response = await GET(new NextRequest(URL_OF("?n=2&type=pdf")), context);

    expect(response.status).toBe(200);
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(new Uint8Array([37, 80, 68, 70]));
    expect(response.headers.get("Content-Type")).toBe("application/pdf");
    expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="minh-chung-2.pdf"');
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    const paths = fetch.mock.calls.map(([request]) => new URL(request.url).pathname);
    expect(paths).toEqual(["/api/v1/admin/session", `/api/v1/admin/verifications/${VERIFICATION}/evidence/${EVIDENCE}`]);
  });

  it("an unknown type or number is never trusted: a plain binary download", async () => {
    api(() => new Response(new Uint8Array([1]), { status: 200 }));
    const response = await GET(new NextRequest(URL_OF('?n=<x>&type=html')), context);
    expect(response.headers.get("Content-Type")).toBe("application/octet-stream");
    expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="minh-chung-1"');
  });

  it.each([403, 404])("a %i from the API is a bare 404, without the API's details", async (status) => {
    api(() => new Response(JSON.stringify({ title: "secret detail" }), { status, headers: { "Content-Type": "application/problem+json" } }));
    const response = await GET(new NextRequest(URL_OF("")), context);
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("Không tìm thấy minh chứng.");
  });

  it("a 401 from the read sends the admin to the session-expired route", async () => {
    api(() => new Response("{}", { status: 401, headers: { "Content-Type": "application/problem+json" } }));
    const response = await GET(new NextRequest(URL_OF("")), context);
    expect(response.status).toBe(307);
    expect(response.headers.get("Location")).toBe("http://localhost:3000/admin/session-expired");
  });
});
