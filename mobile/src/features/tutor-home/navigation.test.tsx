import { renderRouter, screen, waitFor } from "expo-router/testing-library";
import { json, mockApi, problem } from "@/shared/test/mockApi";
import { clearStore, fakeSession, storeSession, storedSession } from "@/shared/test/session";
import { preloadRoutes } from "@/shared/test/preloadRoutes";

// Uses the real route tree, so the session handling of the foundation (watchSessionEnd) is real too.
// #123: compile the route tree before the first test, with its own timeout.
beforeAll(preloadRoutes, 120_000);

describe("GS01 with the session", () => {
  let server: ReturnType<typeof mockApi>;
  beforeEach(() => clearStore());
  afterEach(() => server.restore());

  it("ends the session on a 401 even when another read of GS01 fails first (Codex, #206 P1)", async () => {
    let answerVerification: (response: Response) => void = () => undefined;
    server = mockApi({
      // The 403 arrives first; the 401 comes after it.
      "GET /me/tutor-profile": () => problem(403, "ACCESS_UNAVAILABLE", "Không có quyền"),
      "GET /me/tutor-profile/verification": () => new Promise<Response>((resolve) => (answerVerification = resolve)),
      "GET /me/tutor-calendar": () => problem(404, "NOT_FOUND", "Không tìm thấy"),
      // "Buổi sắp tới" (#14) reads the tutor's classes on its own.
      "GET /me/classes": () => json(200, { items: [], nextCursor: null }),
      // GS01's offers in "Việc cần làm" and "Thông báo mới" (#14 Q2).
      "GET /me/offers": () => json(200, { items: [], nextCursor: null }),
      "GET /me/notifications": () => json(200, { items: [], nextCursor: null }),
    });
    storeSession(fakeSession("TUTOR"));
    await renderRouter("./src/app", { initialUrl: "/tutor" });
    // The profile, verification and calendar reads, and GS01's own lists of classes and offers; "Thông báo mới"
    // reads only once the home has loaded.
    await waitFor(() => expect(server.requests).toHaveLength(5));

    answerVerification(problem(401, "AUTHENTICATION_REQUIRED", "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."));

    expect(await screen.findByRole("header", { name: "Đăng nhập" })).toBeOnTheScreen();
    await waitFor(() => expect(storedSession()).toBeUndefined());
  });

  it("ends the session on a 401 while another read of GS01 is still waiting (Codex, #206 P1 lần 2)", async () => {
    server = mockApi({
      "GET /me/tutor-profile": () => problem(404, "NOT_FOUND", "Không tìm thấy"),
      "GET /me/tutor-profile/verification": () => problem(401, "AUTHENTICATION_REQUIRED", "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."),
      // The calendar never answers: the 401 must not wait for it.
      "GET /me/tutor-calendar": () => new Promise<Response>(() => undefined),
    });
    storeSession(fakeSession("TUTOR"));
    await renderRouter("./src/app", { initialUrl: "/tutor" });

    expect(await screen.findByRole("header", { name: "Đăng nhập" })).toBeOnTheScreen();
    await waitFor(() => expect(storedSession()).toBeUndefined());
  });
});
