import { act, fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { json, mockApi, problem } from "@/shared/test/mockApi";
import { clearStore, fakeSession, storeSession, storedSession } from "@/shared/test/session";
import { preloadRoutes } from "@/shared/test/preloadRoutes";

// COM01 on the real route tree: the role areas, the temporary way in from PH01 and the session.
const INBOX = {
  items: [
    {
      id: "0b7c4f3e-2a51-4a8e-9a43-6d1f0c2b9e10",
      eventType: "CLASS_CREATED",
      targetType: "CLASS",
      targetId: "9f0e8d7c-6b5a-4c3d-8e2f-1a0b9c8d7e6f",
      targetVersion: "1",
      createdAt: "2026-11-17T14:02:00Z",
      read: false,
    },
  ],
  nextCursor: null,
};

// #123: compile the route tree before the first test, with its own timeout.
beforeAll(preloadRoutes, 120_000);

describe("COM01 routes", () => {
  let server: ReturnType<typeof mockApi>;
  beforeEach(() => clearStore());
  afterEach(() => server.restore());

  it("opens the parent's inbox from the Thông báo tab (#205)", async () => {
    server = mockApi({
      "GET /students": () => json(200, { items: [], nextCursor: null }),
      "GET /me/notifications": () => json(200, INBOX),
    });
    storeSession(fakeSession("PARENT"));
    await renderRouter("./src/app", { initialUrl: "/parent" });

    await act(async () => fireEvent.press(await screen.findByRole("tab", { name: /^Thông báo/ })));

    expect(screen).toHavePathname("/parent/notifications");
    expect(await screen.findByText("Lớp học đã được chốt")).toBeOnTheScreen();
    expect(server.unexpected).toEqual([]);
  });

  it("shows the tutor's inbox at the tutor route", async () => {
    server = mockApi({ "GET /me/notifications": () => json(200, { ...INBOX, items: [{ ...INBOX.items[0], eventType: "OFFER_SENT" }] }) });
    storeSession(fakeSession("TUTOR"));
    await renderRouter("./src/app", { initialUrl: "/tutor/notifications" });

    expect(await screen.findByText("Bạn có đề nghị nhận lớp mới")).toBeOnTheScreen();
  });

  // Fake class of the notification's target, as CL01 reads it.
  const CLASS = {
    id: INBOX.items[0].targetId,
    studentId: "7c2e9a14-3b6d-4f8e-a1c5-2d4b6e8f0a13",
    studentDisplayName: "Minh An",
    tutorId: "2d9e6b50-4c73-4caf-9c65-8f3b2e4d1032",
    revision: 1,
    state: "ACTIVE",
    priceVndSession: 375000,
    durationMinutes: 90,
    effectiveGoalVersionId: "4f108d72-6e95-4ecb-9e87-a14d406f3254",
    goal: "Củng cố hằng đẳng thức.",
  };
  const classReads = {
    "GET /classes/{classId}": () => json(200, CLASS),
    "GET /classes/{classId}/sessions": () => json(200, { items: [], nextCursor: null }),
  };

  it("marks the parent's class notification read, opens CL01 with the class, and comes back to the inbox", async () => {
    server = mockApi({
      "GET /me/notifications": () => json(200, INBOX),
      "POST /notifications/{notificationId}/read": () => json(200, { ...INBOX.items[0], read: true }),
      ...classReads,
      "GET /students": () =>
        json(200, { items: [{ id: CLASS.studentId, displayName: "Minh An", grade: 8, revision: 1, shortGoal: "" }], nextCursor: null }),
      "GET /tutors/{tutorId}/public-profile": () => json(404, {}),
    });
    storeSession(fakeSession("PARENT"));
    await renderRouter("./src/app", { initialUrl: "/parent/notifications" });

    await act(async () =>
      fireEvent.press(await screen.findByRole("button", { name: "Lớp học đã được chốt, Chưa đọc, 21:02 17/11/2026" })),
    );

    expect(await screen.findByText(CLASS.goal)).toBeOnTheScreen();
    expect(screen).toHavePathname(`/parent/classes/${CLASS.id}`);
    expect(server.requests.filter((r) => r.method === "POST")).toHaveLength(1);

    await act(async () => fireEvent.press(screen.getByRole("button", { name: "Quay lại" })));
    expect(screen).toHavePathname("/parent/notifications");
  });

  it("opens the tutor's class on CL01 from a class notification already read, without marking it", async () => {
    server = mockApi({
      "GET /me/notifications": () => json(200, { ...INBOX, items: [{ ...INBOX.items[0], read: true }] }),
      ...classReads,
    });
    storeSession(fakeSession("TUTOR"));
    await renderRouter("./src/app", { initialUrl: "/tutor/notifications" });

    await act(async () =>
      fireEvent.press(await screen.findByRole("button", { name: "Lớp học đã được chốt, Đã đọc, 21:02 17/11/2026" })),
    );

    expect(await screen.findByText(CLASS.goal)).toBeOnTheScreen();
    expect(screen).toHavePathname(`/tutor/classes/${CLASS.id}`);
    expect(server.requests.filter((r) => r.method === "POST")).toHaveLength(0);
    expect(server.unexpected).toEqual([]);
  });

  it("opens the parent's offer on PH09 from an offer notification, and comes back to the inbox", async () => {
    const OFFER_ID = "1d2e3f4a-5b6c-4d7e-8f9a-0b1c2d3e4f01";
    const note = { ...INBOX.items[0], eventType: "OFFER_REJECTED", targetType: "OFFER", targetId: OFFER_ID };
    const offer = {
      id: OFFER_ID,
      needId: "3d9e6b5a-4c73-4caf-9c65-8f3b2e4d1a32",
      needVersionId: "4e0f7c6b-5d84-4dba-8d76-9a4c3f5e2b43",
      revision: 2,
      state: "REJECTED",
      tutorId: CLASS.tutorId,
      goalSnapshot: "Toán 8, hằng đẳng thức và phân thức",
      durationMinutes: 90,
      frequencyPer7Days: 2,
      cycleStartDate: "2026-11-18",
      rateVnd60: 250000,
      priceVndSession: 375000,
      schedule: [{ start: "2026-11-18T11:00:00Z", end: "2026-11-18T12:30:00Z" }],
      sentAt: "2026-11-17T11:00:00Z",
      expiresAt: "2026-11-19T11:00:00Z",
      reasonCode: "NOT_AVAILABLE",
      classId: null,
    };
    server = mockApi({
      "GET /me/notifications": () => json(200, { ...INBOX, items: [note] }),
      "POST /notifications/{notificationId}/read": () => json(200, { ...note, read: true }),
      "GET /offers/{offerId}": () =>
        new Response(JSON.stringify(offer), { status: 200, headers: { "Content-Type": "application/json", ETag: '"2"' } }),
      "GET /students": () =>
        json(200, { items: [{ id: CLASS.studentId, displayName: "Minh An", grade: 8, revision: 1, shortGoal: "" }], nextCursor: null }),
      "GET /tutors/{tutorId}/public-profile": () => json(404, {}),
    });
    storeSession(fakeSession("PARENT"));
    await renderRouter("./src/app", { initialUrl: "/parent/notifications" });

    await act(async () =>
      fireEvent.press(await screen.findByRole("button", { name: "Gia sư đã trả lời đề nghị của bạn, Chưa đọc, 21:02 17/11/2026" })),
    );

    expect(await screen.findByText(`Mục tiêu: ${offer.goalSnapshot}`)).toBeOnTheScreen();
    expect(screen.getByText("Gia sư đã từ chối")).toBeOnTheScreen();
    expect(screen).toHavePathname(`/parent/offers/${OFFER_ID}`);
    expect(server.requests.filter((r) => r.method === "POST")).toHaveLength(1);

    await act(async () => fireEvent.press(screen.getByRole("button", { name: "Quay lại" })));
    expect(screen).toHavePathname("/parent/notifications");
  });

  it("opens the tutor's offer on GS05 from an offer notification, and comes back to the inbox", async () => {
    const OFFER_ID = "2e3f4a5b-6c7d-4e8f-9a0b-1c2d3e4f5a02";
    const note = { ...INBOX.items[0], eventType: "OFFER_SENT", targetType: "OFFER", targetId: OFFER_ID };
    const offer = {
      id: OFFER_ID,
      needId: "3d9e6b5a-4c73-4caf-9c65-8f3b2e4d1a32",
      needVersionId: "4e0f7c6b-5d84-4dba-8d76-9a4c3f5e2b43",
      revision: 1,
      state: "PENDING",
      tutorId: CLASS.tutorId,
      goalSnapshot: "Toán 8, hằng đẳng thức và phân thức",
      durationMinutes: 90,
      frequencyPer7Days: 2,
      cycleStartDate: "2026-11-18",
      rateVnd60: 250000,
      priceVndSession: 375000,
      schedule: [{ start: "2026-11-18T11:00:00Z", end: "2026-11-18T12:30:00Z" }],
      sentAt: "2026-11-17T11:00:00Z",
      expiresAt: "2026-11-19T11:00:00Z",
      reasonCode: null,
      classId: null,
    };
    server = mockApi({
      "GET /me/notifications": () => json(200, { ...INBOX, items: [note] }),
      "POST /notifications/{notificationId}/read": () => json(200, { ...note, read: true }),
      "GET /offers/{offerId}": () =>
        new Response(JSON.stringify(offer), { status: 200, headers: { "Content-Type": "application/json", ETag: '"1"' } }),
    });
    storeSession(fakeSession("TUTOR"));
    await renderRouter("./src/app", { initialUrl: "/tutor/notifications" });

    await act(async () =>
      fireEvent.press(await screen.findByRole("button", { name: "Bạn có đề nghị nhận lớp mới, Chưa đọc, 21:02 17/11/2026" })),
    );

    expect(await screen.findByText(`“${offer.goalSnapshot}”`)).toBeOnTheScreen();
    expect(screen.getByText("Đang chờ bạn trả lời")).toBeOnTheScreen();
    expect(screen).toHavePathname(`/tutor/offers/${OFFER_ID}`);
    expect(server.requests.filter((r) => r.method === "POST")).toHaveLength(1);
    expect(server.unexpected).toEqual([]);

    await act(async () => fireEvent.press(screen.getByRole("button", { name: "Quay lại" })));
    expect(screen).toHavePathname("/tutor/notifications");
  });

  it("ends the session on a 401", async () => {
    server = mockApi({
      "GET /me/notifications": () => problem(401, "AUTHENTICATION_REQUIRED", "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."),
    });
    storeSession(fakeSession("PARENT"));
    await renderRouter("./src/app", { initialUrl: "/parent/notifications" });

    expect(await screen.findByRole("header", { name: "Đăng nhập" })).toBeOnTheScreen();
    await waitFor(() => expect(storedSession()).toBeUndefined());
  });

  it("keeps a tutor out of the parent's inbox route", async () => {
    server = mockApi({});
    storeSession(fakeSession("TUTOR"));
    await renderRouter("./src/app", { initialUrl: "/parent/notifications" });

    await waitFor(() => expect(screen).toHavePathname("/tutor"));
    // The parent's area never mounts: the only inbox read is the tutor tab bar's badge (#205).
    expect(screen.queryByText("Hộp thông báo")).toBeNull();
    expect(screen.queryByRole("tab", { name: "Tìm gia sư" })).toBeNull();
    expect(server.requests.filter((r) => r.url.includes("/me/notifications")).length).toBeLessThanOrEqual(1);
  });
});
