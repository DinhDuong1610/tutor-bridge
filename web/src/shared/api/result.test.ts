import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));

const { load, loadWithEtag, runCommand } = await import("./result");

const PROBLEM = {
  type: "urn:tutorbridge:problem:VALIDATION_FAILED",
  title: "Dữ liệu chưa hợp lệ.",
  status: 422,
  code: "VALIDATION_FAILED",
  detail: "Dữ liệu chưa hợp lệ.",
  traceId: "0123456789abcdef0123456789abcdef",
  fields: [{ path: "reason", message: "Nhập lý do." }],
};

function answer(status: number, error?: unknown, data?: unknown) {
  return Promise.resolve({ data, error, response: new Response(null, { status }) });
}

describe("loadWithEtag", () => {
  const withEtag = (etag: string | null) =>
    Promise.resolve({ data: { id: "v1" }, error: undefined, response: new Response(null, { status: 200, headers: etag ? { ETag: etag } : {} }) });

  it("returns the data with the ETag of its revision, as the server sent it", async () => {
    expect(await loadWithEtag(withEtag('"3"'))).toEqual({ status: "ok", data: { data: { id: "v1" }, etag: '"3"' } });
  });

  it("refuses an answer without an ETag instead of guessing one", async () => {
    expect(await loadWithEtag(withEtag(null))).toEqual({ status: "error" });
  });

  it("passes a failed read on like load", async () => {
    expect(await loadWithEtag(answer(404, PROBLEM))).toMatchObject({ status: "not-found" });
  });
});

describe("load", () => {
  it("returns the data of a successful read", async () => {
    expect(await load(answer(200, undefined, { items: [] }))).toEqual({ status: "ok", data: { items: [] } });
  });

  it.each([
    [403, "forbidden"],
    [404, "not-found"],
    [429, "rate-limited"],
    [500, "error"],
  ])("turns %i into the %s state", async (status, state) => {
    expect((await load(answer(status, { ...PROBLEM, status }))).status).toBe(state);
  });

  it("treats a lost connection as an error state", async () => {
    expect(await load(Promise.reject(new TypeError("fetch failed")))).toEqual({ status: "error" });
  });

  it("ends the session on a 401", async () => {
    await expect(load(answer(401, { ...PROBLEM, status: 401 }))).rejects.toThrow("REDIRECT /admin/session-expired");
  });
});

describe("runCommand", () => {
  it("confirms a successful write", async () => {
    expect(await runCommand(answer(201, undefined, { id: "x" }))).toEqual({ state: "confirmed", data: { id: "x" } });
  });

  it("returns the problem title and field messages of a failed write", async () => {
    expect(await runCommand(answer(422, PROBLEM))).toEqual({
      state: "failed",
      title: "Dữ liệu chưa hợp lệ.",
      fields: { reason: "Nhập lý do." },
      kind: "invalid",
      code: "VALIDATION_FAILED",
    });
  });

  it("tells a stale revision (412) apart, so a form can lock until it reloads", async () => {
    const stale = { ...PROBLEM, status: 412, code: "VERSION_CONFLICT", title: "Dữ liệu đã thay đổi.", fields: undefined };
    expect(await runCommand(answer(412, stale))).toMatchObject({ state: "failed", kind: "stale", code: "VERSION_CONFLICT" });
  });

  it("treats a lost connection or a gateway page as an unknown outcome", async () => {
    expect(await runCommand(Promise.reject(new TypeError("fetch failed")))).toEqual({ state: "unknown" });
    expect(await runCommand(answer(502, "<html>Bad gateway</html>"))).toEqual({ state: "unknown" });
  });

  it.each([500, 503])(
    "treats a %i with a problem body as an unknown outcome, since the write may have committed (#83)",
    async (status) => {
      const problem = { ...PROBLEM, status, code: "INTERNAL_ERROR", title: "Hệ thống gặp lỗi.", fields: undefined };
      expect(await runCommand(answer(status, problem))).toEqual({ state: "unknown" });
    },
  );

  it.each([400, 409, 412, 422, 429])("keeps a %i with a problem body as a known failure", async (status) => {
    expect((await runCommand(answer(status, { ...PROBLEM, status }))).state).toBe("failed");
  });

  it("ends the session on a 401", async () => {
    await expect(runCommand(answer(401, { ...PROBLEM, status: 401 }))).rejects.toThrow("REDIRECT /admin/session-expired");
  });
});
