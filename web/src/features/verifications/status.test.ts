import { describe, expect, it } from "vitest";
import { filterOf, recordedLine, shortCode, sizeText, statusOf, subjectName } from "./status";

describe("AD03 status of a record", () => {
  it.each([
    [{ status: "PENDING", reason: null, superseded: false }, "Đang chờ", "info"],
    [{ status: "PENDING", reason: "Cần ảnh bằng rõ hơn.", superseded: false }, "Cần bổ sung", "warning"],
    [{ status: "VERIFIED", reason: "Đủ minh chứng.", superseded: false }, "Đã xác minh", "success"],
    [{ status: "REJECTED", reason: "Không khớp tên.", superseded: false }, "Đã từ chối", "danger"],
    [{ status: "PENDING", reason: null, superseded: true }, "Đã có phiên bản mới", "warning"],
  ] as const)("%o reads %s", (record, label, tone) => {
    expect(statusOf(record)).toEqual({ label, tone });
  });

  it("takes the filter from the URL, Đang chờ by default", () => {
    expect(filterOf(undefined)).toBe("PENDING");
    expect(filterOf("VERIFIED")).toBe("VERIFIED");
    expect(filterOf("REJECTED")).toBe("REJECTED");
    expect(filterOf("all")).toBeNull();
    expect(filterOf("DROP TABLE")).toBe("PENDING");
  });

  it("writes the short code, the subject, sizes and the recorded line as the frames do", () => {
    expect(shortCode("7f3a9c21-1b2c-4d3e-8f4a-5b6c7d8e9f00")).toBe("7f3a9c21");
    expect(subjectName("MATH8_ALGEBRA")).toBe("Toán 8, đại số");
    expect(sizeText(1_258_291)).toBe("1,2 MB");
    expect(sizeText(358_400)).toBe("350 KB");
    expect(recordedLine("VERIFIED", "Toán 8, đại số")).toBe(
      "Đã ghi kết quả: Xác minh, phạm vi Toán 8, đại số. Hồ sơ đã rời hàng chờ của bạn.",
    );
    expect(recordedLine("NEEDS_INFO", "Toán 8, đại số")).toBe(
      "Đã ghi kết quả: Yêu cầu bổ sung, phạm vi Toán 8, đại số. Hồ sơ vẫn ở hàng chờ cho tới khi gia sư gửi thêm.",
    );
  });
});
