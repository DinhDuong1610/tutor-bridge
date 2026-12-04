# Kiểm tra tự động M7 trên máy Huy, 04/12/2026

Issue #23. Đây là kết quả tham khảo trên máy Huy do Codex chạy theo yêu cầu tiếp tục công việc. **Chưa phải biên bản nghiệm thu trên máy Đính theo OP-33**. Người dùng ban đầu nói máy Đính rồi đính chính là máy Huy trong cùng phiên; kết quả dưới đây ghi theo thông tin đã sửa.

- Phiên bản: `dev` tại `f8e52b1c172ca14272c758712f7d6ed5ffdaafda`, sau PR tài liệu #322; chưa bao gồm các PR phụ thuộc được xử lý sau lần chạy này.
- Môi trường: Windows 11 build 26200, Docker Engine 29.6.2, Java launcher 21.0.9, toolchain Java 25 của Gradle, Node 26.13.0.
- Thực hiện: Codex trên máy Huy. Test backend dùng PostgreSQL thật qua Testcontainers, dữ liệu fixture giả; matching kiểm phương án B, không gọi AI thật.
- Chưa chạy tay trên điện thoại; chưa có xác nhận nghiệm thu của Đính và Huy cho lần chạy này.

## Lệnh và kết quả

Từ `backend/`:

```powershell
./gradlew.bat test --rerun --tests 'com.tutorbridge.classes.At01TwoFamiliesHttpTest' --tests 'com.tutorbridge.classes.At02EmptyMatchingHttpTest' --tests 'com.tutorbridge.m7.*'
./gradlew.bat test --rerun
```

Từ thư mục gốc:

```powershell
npm ci
npm run lint
npm run typecheck
npm test
```

| Kiểm tra | Đạt | Hỏng | Bỏ qua | Nguồn kết quả |
|---|---|---|---|---|
| Bộ AT và `m7.*` | 154 | 0 | 0 | 5 báo cáo XML ở `backend/build/test-results/test/` ngay sau lệnh có bộ lọc; Gradle `BUILD SUCCESSFUL`, 1 phút 13 giây |
| Toàn bộ backend trước sửa test | 1002 | 0 | 1 | 93 báo cáo XML, tổng 1003 ca; Gradle `BUILD SUCCESSFUL`, 3 phút 28 giây |
| Toàn bộ backend sau sửa test | 1003 | 0 | 0 | 93 báo cáo XML, `BUILD SUCCESSFUL`, 4 phút 26 giây; xem phiên bản/lệnh bên dưới |
| `npm ci` | Thành công | | | Exit 0, cài 1.568 package |
| `npm run lint` | Thành công | | | Exit 0 |
| `npm run typecheck` | Thành công | | | Exit 0 |
| api-client | 3 | 0 | 0 | Vitest, 1 bộ |
| shared | 22 | 0 | 0 | Vitest, 1 bộ |
| mobile | 657 | 0 | 0 | Jest, 61 bộ, 32,91 giây |
| web | 143 | 0 | 0 | Vitest, 16 bộ |
| Tổng frontend | 825 | 0 | 0 | Dòng tổng kết của từng workspace, `npm test` exit 0 |

Chi tiết bộ AT và quyền:

Ca bị bỏ qua: `NeedConfirmHttpTest.Q5_free_time_already_past_today_does_not_count`, với lý do `needs two past hours today`. Lần chạy diễn ra trước 02:00 giờ Việt Nam; test dùng `Assumptions.assumeTrue` theo đồng hồ thật. Không tính ca này là đạt; phần sửa test và lần chạy lại sẽ được ghi riêng.

### Sửa test phụ thuộc giờ chạy

`NeedConfirmHttpTest` dùng `MovableClock` đã có, cố định 12:00 Việt Nam trước mỗi ca và reset sau mỗi ca. Dữ liệu và service đọc cùng đồng hồ, nên khoảng 00:00–11:00 luôn thực sự ở quá khứ. Không còn điều kiện bỏ qua; giữ kiểm tra 422, `schedule.blocks[0]`, hợp đồng HTTP và bổ sung kiểm nhu cầu vẫn `DRAFT`.

- Chạy toàn lớp sau sửa: 12 đạt, 0 lỗi, 0 bỏ qua. Gradle báo `BUILD SUCCESSFUL`; thời gian tường báo 2 giờ 38 phút 48 giây có một khoảng không có phản hồi công cụ, không dùng làm số đo hiệu năng.
- Kiểm đối chứng: tạm bỏ `max(..., now)` ở bước cắt khoảng giờ của `NeedService.requireEnoughSlots`, chạy riêng ca `Q5_free_time_already_past_today_does_not_count`. Ca hỏng với `Status expected:<422> but was:<200>`; Gradle exit 1. Đã khôi phục nguyên trạng service ngay sau kiểm chứng, `git diff --exit-code -- backend/src/main/java/com/tutorbridge/classes/internal/NeedService.java` đạt.
- Agent khác rà toàn lớp, nền `HttpTest`/`IntegrationTest`/`MovableClock`, `NeedService`, `NeedRepository.freeTime`, receipt: không phát hiện chặn. Đây là rà của agent, không thay người rà PR.
- Chạy lại toàn lớp sau khôi phục: 12 đạt, 0 lỗi, 0 bỏ qua; `BUILD SUCCESSFUL`, 22 giây.
- Chạy lại toàn bộ backend tại `2e6ee0a` (nền `dev` `19f9a82`, có Gradle 9.9.3): 93 bộ, **1003 đạt, 0 lỗi, 0 bỏ qua**; `BUILD SUCCESSFUL`, 4 phút 26 giây. Lấy số từ tất cả `backend/build/test-results/test/TEST-*.xml` sau khi lệnh hoàn thành.
- Bản đã push sau rebase: commit test `530e00c`, head Draft PR #323 `7eb5bf0`; `git diff --exit-code 2e6ee0a 7eb5bf0 -- backend` đạt, xác nhận toàn bộ cây backend đúng bản đã kiểm. Backend CI của head này cũng đạt: [run 47232841477](https://github.com/DinhDuong1610/tutor-bridge/actions/runs/47232841477).
- Sau khi các PR bản vá đã merge, nhánh test được rebase lên `dev` `043f6ef`; commit test tương ứng `0cd7065`. `git diff --exit-code 2e6ee0a 0cd7065 -- backend` tiếp tục đạt; không có thay đổi backend so với lần 1003/1003 trên máy Huy.

Wrapper chưa tải được bản 9.9.3 do Java launcher báo lỗi PKIX. Đã tải ZIP và SHA256 từ `https://services.gradle.org/distributions/gradle-9.9.3-bin.zip` qua Windows, so SHA256 khớp `4f2135b741f272acc88c168a52202a0a63fceee0cd61ee753da79694cd2b1e4b`, giải nén vào `build/gradle-9.9.3/`. Không tắt xác minh TLS, không sửa wrapper hay build để vượt lỗi. Lệnh thực tế thành công, từ `backend/`:

```powershell
../build/gradle-9.9.3/bin/gradle.bat test --rerun
```

Log: `backend/build/m7-need-clock-restored-2026-12-04.log`, `backend/build/m7-need-clock-mutation-2026-12-04.log`, `backend/build/m7-full-clock-fixed-2026-12-04.log`. `skills-sync`, `immutable-history origin/dev`, `hooks`, `git diff --check` đều đạt. Giữ file handoff khi PR còn Draft; xóa trước Ready.

| Lớp test | Đạt | Hỏng | Bỏ qua |
|---|---|---|---|
| `At01TwoFamiliesHttpTest` | 1 | 0 | 0 |
| `At02EmptyMatchingHttpTest` | 4 | 0 | 0 |
| `At03MatchingHttpTest` | 7 | 0 | 0 |
| `At04TwoApiInstancesHttpTest` | 3 | 0 | 0 |
| `AuthorizationMatrixHttpTest` | 139 | 0 | 0 |

Log đầy đủ chỉ giữ local, không đưa vào Git: `backend/build/m7-targeted-2026-12-04.log`, `backend/build/m7-full-2026-12-04.log`, `build/npm-ci-2026-12-04.log`, `build/lint-2026-12-04.log`, `build/typecheck-2026-12-04.log`, `build/frontend-test-2026-12-04.log`. Thư mục build có thể bị thay khi chạy lại; các số trên được đọc từ lần chạy nêu ở đây.

## Phần chưa nghiệm thu

| Ca | Tự động trên máy Huy | Chạy tay trên máy Đính | Kết luận nghiệm thu |
|---|---|---|---|
| AT01 | Đạt | Chưa chạy trong phiên này | Chưa nghiệm thu |
| AT02 | Đạt | Chưa chạy trong phiên này | Chưa nghiệm thu |
| AT03 | Đạt | Không yêu cầu | Chờ lần chạy trên máy Đính theo kịch bản |
| AT04 | Đạt qua hai API thật | Không yêu cầu (OP-33) | Chờ lần chạy trên máy Đính theo kịch bản |
| Ca quyền | Đạt | Không yêu cầu | Chờ lần chạy trên máy Đính theo kịch bản |

Đính tiếp tục theo [kịch bản M7](../plan/m7-nghiem-thu.md), chạy phần tự động và AT01–AT02 trên máy mình, lưu bằng chứng, sau đó Đính và Huy mỗi người tự ghi xác nhận trên #23. Không đóng #23 bằng kết quả tham khảo này.
