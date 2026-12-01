import { act, fireEvent, screen } from "@testing-library/react-native";
import { SelectedStudentProvider } from "@/features/students/selection";
import { json, mockApi, problem } from "@/shared/test/mockApi";
import { renderScreen } from "@/shared/test/renderScreen";
import { fakeSession } from "@/shared/test/session";
import { ClassListScreen } from "./ClassListScreen";

// CL01 "Danh sách lớp của con" (UC07, FR-19, OP-27; Đính's proposal A on #73, 01/12/2026). Fake children,
// tutors and goals only (AGENTS.md).
const MINH = { id: "0b7c4f3e-2a51-4a8e-9a43-6d1f0c2b9e10", displayName: "Minh An", grade: 8, revision: 1, shortGoal: "" };
const NGOC = { id: "1c8d5a4f-3b62-4b9f-8b54-7e2a1d3c0f21", displayName: "Bảo Ngọc", grade: 8, revision: 1, shortGoal: "" };
const LAN = "2d9e6b50-4c73-4caf-9c65-8f3b2e4d1032";
const HA = "5a2f9c10-7b31-4c8e-9d42-1e6f3a7b8c90";
const klass = (id: string, studentId: string, tutorId: string, state: string, durationMinutes = 90) => ({
  id,
  studentId,
  studentDisplayName: studentId === MINH.id ? "Minh An" : "Bảo Ngọc",
  tutorId,
  revision: 1,
  state,
  priceVndSession: 375000,
  durationMinutes,
  effectiveGoalVersionId: "4f108d72-6e95-4ecb-9e87-a14d406f3254",
  goal: "Củng cố hằng đẳng thức.",
});
const ACTIVE = klass("3e0f7c61-5d84-4dba-8d76-903c3f5e2143", MINH.id, LAN, "ACTIVE");
const WAITING = klass("6c1d2e3f-4a5b-4c6d-8e7f-90a1b2c3d4e5", MINH.id, HA, "WAITING", 60);
const NGOC_CLASS = klass("7d2e3f40-5b6c-4d7e-9f80-a1b2c3d4e5f6", NGOC.id, HA, "ACTIVE", 120);
// Wednesday 25/11/2026 18:00–19:30 Vietnam time.
const NEXT = {
  id: "00000000-0000-4000-8000-000000000003",
  classId: ACTIVE.id,
  ordinal: 3,
  revision: 1,
  state: "SCHEDULED",
  during: { start: "2026-11-25T11:00:00Z", end: "2026-11-25T12:30:00Z" },
};
const tutor = (tutorId: string, displayName: string) => ({
  tutorId,
  profileVersionId: tutorId,
  displayName,
  description: "",
  rateVnd60: 250000,
  experienceMonths: 24,
  experienceLabel: "SELF_DECLARED",
  verificationScopes: [],
});
const page = (items: unknown[], nextCursor: string | null = null) => json(200, { items, nextCursor });
const tutors = (request: Request) => json(200, request.url.includes(LAN) ? tutor(LAN, "Nguyễn Thị Lan") : tutor(HA, "Trần Văn Hà"));

const press = (name: string) => act(async () => fireEvent.press(screen.getByRole("button", { name })));
const paths = (server: ReturnType<typeof mockApi>) => server.requests.map((r) => new URL(r.url).pathname.replace(/^\/api\/v1/, ""));
const classReads = (server: ReturnType<typeof mockApi>) => server.requests.filter((r) => r.url.includes("/me/classes")).map((r) => new URL(r.url));

describe("CL01 Danh sách lớp của con", () => {
  let server: ReturnType<typeof mockApi>;
  afterEach(() => server.restore());

  async function renderList() {
    const handlers = { onAddStudent: jest.fn(), onManageStudents: jest.fn(), onOpenClass: jest.fn() };
    const { queryClient } = await renderScreen(
      <SelectedStudentProvider>
        <ClassListScreen {...handlers} />
      </SelectedStudentProvider>,
      { session: fakeSession("PARENT") },
    );
    return { ...handlers, queryClient };
  }

  it("lists the child's classes from listClasses and the tutor's name, never listSessions per class", async () => {
    server = mockApi({
      "GET /students": () => page([MINH, NGOC]),
      "GET /me/classes": () => page([{ class: ACTIVE, nextSession: NEXT }, { class: WAITING, nextSession: null }]),
      "GET /tutors/{tutorId}/public-profile": tutors,
    });
    const { onOpenClass } = await renderList();

    expect(await screen.findByText("Toán 8 với Nguyễn Thị Lan")).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Lớp học" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Đổi con. Đang xem Minh An, lớp 8" })).toBeOnTheScreen();
    expect(screen.getByText("Đang học")).toBeOnTheScreen();
    expect(screen.getByText("90 phút / buổi")).toBeOnTheScreen();
    expect(screen.getByText("Buổi tới: Thứ 4, 25/11/2026, 18:00–19:30")).toBeOnTheScreen();
    // A class with no session left has no "Buổi tới" line.
    expect(await screen.findByText("Toán 8 với Trần Văn Hà")).toBeOnTheScreen();
    expect(screen.getByText("Chưa bắt đầu")).toBeOnTheScreen();
    expect(screen.getByText("60 phút / buổi")).toBeOnTheScreen();
    expect(screen.getAllByText(/^Buổi tới:/)).toHaveLength(1);

    const [url] = classReads(server);
    expect(url.searchParams.get("studentId")).toBe(MINH.id);
    expect(url.searchParams.get("limit")).toBe("50");
    expect(url.searchParams.has("cursor")).toBe(false);
    expect(paths(server).some((path) => path.includes("/sessions") || path.startsWith("/classes/"))).toBe(false);

    await act(async () => fireEvent.press(screen.getAllByRole("button", { name: "Xem lớp" })[1]));
    expect(onOpenClass).toHaveBeenCalledWith(WAITING.id);
  });

  it("leaves 'với {gia sư}' out when the tutor's name cannot be read, and keeps the card", async () => {
    server = mockApi({
      "GET /students": () => page([MINH]),
      "GET /me/classes": () => page([{ class: ACTIVE, nextSession: NEXT }]),
      "GET /tutors/{tutorId}/public-profile": () => problem(404, "NOT_FOUND", "Không tìm thấy."),
    });
    await renderList();

    expect(await screen.findByText("Buổi tới: Thứ 4, 25/11/2026, 18:00–19:30")).toBeOnTheScreen();
    expect(await screen.findByText("Toán 8")).toBeOnTheScreen();
    expect(screen.queryByText(/với/)).toBeNull();
    expect(screen.getByRole("button", { name: "Xem lớp" })).toBeOnTheScreen();
  });

  it("shows the empty state named after the child", async () => {
    server = mockApi({ "GET /students": () => page([MINH]), "GET /me/classes": () => page([]) });
    await renderList();

    expect(
      await screen.findByText("Minh An chưa có lớp nào. Lớp sẽ hiện ở đây sau khi gia sư chấp nhận đề nghị."),
    ).toBeOnTheScreen();
  });

  it("AC-UC02-01 changing the child loads that child's classes only, never mixed with the other's", async () => {
    server = mockApi({
      "GET /students": () => page([MINH, NGOC]),
      "GET /me/classes": (request) =>
        new URL(request.url).searchParams.get("studentId") === NGOC.id
          ? page([{ class: NGOC_CLASS, nextSession: null }])
          : page([{ class: ACTIVE, nextSession: NEXT }]),
      "GET /tutors/{tutorId}/public-profile": tutors,
    });
    await renderList();
    await screen.findByText("Toán 8 với Nguyễn Thị Lan");

    await press("Đổi con. Đang xem Minh An, lớp 8");
    await act(async () => fireEvent.press(screen.getByRole("radio", { name: "Bảo Ngọc. Lớp 8." })));

    expect(await screen.findByText("Toán 8 với Trần Văn Hà")).toBeOnTheScreen();
    expect(screen.getByText("120 phút / buổi")).toBeOnTheScreen();
    expect(screen.queryByText("Toán 8 với Nguyễn Thị Lan")).toBeNull();
    expect(classReads(server).map((url) => url.searchParams.get("studentId"))).toEqual([MINH.id, NGOC.id]);
  });

  it("loads the next page with the cursor of the previous one", async () => {
    server = mockApi({
      "GET /students": () => page([MINH]),
      "GET /me/classes": (request) =>
        new URL(request.url).searchParams.get("cursor") === "c1"
          ? page([{ class: WAITING, nextSession: null }])
          : page([{ class: ACTIVE, nextSession: NEXT }], "c1"),
      "GET /tutors/{tutorId}/public-profile": tutors,
    });
    await renderList();
    await screen.findByText("Toán 8 với Nguyễn Thị Lan");
    expect(screen.queryByText("60 phút / buổi")).toBeNull();

    await press("Xem thêm");

    expect(await screen.findByText("60 phút / buổi")).toBeOnTheScreen();
    expect(screen.getByText("90 phút / buổi")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Xem thêm" })).toBeNull();
    const second = classReads(server)[1];
    expect(second.searchParams.get("cursor")).toBe("c1");
    expect(second.searchParams.get("studentId")).toBe(MINH.id);
  });

  it("keeps the child switcher and offers a retry when the classes fail to load", async () => {
    // Reads retry twice on 5xx with the default backoff before the error shows.
    let attempts = 0;
    server = mockApi({
      "GET /students": () => page([MINH]),
      "GET /me/classes": () => {
        attempts += 1;
        return attempts <= 3 ? problem(503, "UNAVAILABLE", "Dịch vụ tạm thời không sẵn sàng.") : page([]);
      },
    });
    await renderList();

    await screen.findByText("Không tải được dữ liệu. Kiểm tra kết nối rồi thử lại.", {}, { timeout: 10_000 });
    expect(screen.getByRole("button", { name: "Đổi con. Đang xem Minh An, lớp 8" })).toBeOnTheScreen();

    await press("Thử lại");
    expect(await screen.findByText(/Minh An chưa có lớp nào/)).toBeOnTheScreen();
  }, 15_000);

  it("shows lost access when the server refuses the child's classes", async () => {
    server = mockApi({
      "GET /students": () => page([MINH]),
      "GET /me/classes": () => problem(403, "ACCESS_UNAVAILABLE", "Bạn không có quyền."),
    });
    await renderList();

    expect(await screen.findByText("Bạn không còn quyền xem nội dung này.")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Xem lớp" })).toBeNull();
  });

  it("INV-06 a refresh that answers 403 drops the cards loaded before (Codex, #295)", async () => {
    let reads = 0;
    server = mockApi({
      "GET /students": () => page([MINH]),
      "GET /me/classes": () => {
        reads += 1;
        return reads === 1 ? page([{ class: ACTIVE, nextSession: NEXT }]) : problem(403, "ACCESS_UNAVAILABLE", "Bạn không có quyền.");
      },
      "GET /tutors/{tutorId}/public-profile": tutors,
    });
    const { queryClient } = await renderList();
    expect(await screen.findByText("Toán 8 với Nguyễn Thị Lan")).toBeOnTheScreen();

    await act(async () => queryClient.invalidateQueries({ queryKey: ["classes", "list"] }));

    expect(await screen.findByText("Bạn không còn quyền xem nội dung này.")).toBeOnTheScreen();
    expect(screen.queryByText("Toán 8 với Nguyễn Thị Lan")).toBeNull();
    expect(screen.queryByRole("button", { name: "Xem lớp" })).toBeNull();
    // The child switcher stays, as on a first read that fails.
    expect(screen.getByRole("button", { name: "Đổi con. Đang xem Minh An, lớp 8" })).toBeOnTheScreen();
  });

  it("without a child, leads to PH02 with PH01's reminder and reads no class", async () => {
    server = mockApi({ "GET /students": () => page([]) });
    const { onAddStudent } = await renderList();

    expect(await screen.findByText("Tạo hồ sơ cho con trước. Mọi việc tìm gia sư, lịch và lớp đều gắn với một con.")).toBeOnTheScreen();
    await press("Thêm hồ sơ con");
    expect(onAddStudent).toHaveBeenCalledTimes(1);
    expect(paths(server)).toEqual(["/students"]);
  });
});
