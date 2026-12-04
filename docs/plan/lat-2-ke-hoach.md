# Kế hoạch Lát 2

Chia [phạm vi Lát 2](../context/r0a-scope.md#lát-2-nguồn-soạn-và-duyệt) (CR-016) thành mốc nhỏ. Mỗi mốc kết thúc bằng thứ chạy được.

**Giờ ở đây là đề xuất.** Lát 1 chưa ghi giờ thực tế nên chưa có số để đối chiếu. Ghi giờ thực tế trên từng Issue và ước lượng lại sau M9.

## Năng lực
Đính chọn khối lượng 2–3 lần nhịp 16 giờ mỗi tuần, tức khoảng 32–48 giờ mỗi người mỗi tuần. OP-01 vẫn ghi 20 giờ/tuần. Tổng đề xuất khoảng 130–175 giờ, chia đều cho hai người là 65–90 giờ mỗi người, tức khoảng 2–3 tuần. Thêm thời gian chờ thiết kế và chờ giữa các bước phụ thuộc, dự kiến 4–5 tuần. Không dùng số này làm cam kết ngày.

## Mốc
| Mốc | Kết quả chạy được | Issue |
|---|---|---|
| M8 Nền Lát 2 | Thiết kế đã duyệt; hợp đồng tải nội dung và `/internal/v1`; worker Python claim được tác vụ qua Spring | #325–#329 |
| M9 Học liệu | Gia sư tải, kiểm và xác nhận nguồn, cấp và thu hồi quyền trên app | #330–#333 |
| M10 Soạn và công bố | Gia sư soạn thủ công, duyệt, công bố; phụ huynh đọc bản công bố | #334–#338 |
| M11 Nghiệm thu Lát 2 | AT05–AT08, AT12, AT13, bảng quyền mở rộng | #339 |

## Issue
Chia theo CR-012 (backend và giao diện là hai Issue) và backlog E3 (Huy chủ trì nguồn và AI, Đính chủ trì quyền và giao dịch).

| Issue | Việc | Người | Phụ thuộc | Giờ đề xuất | Rủi ro |
|---|---|---|---|---|---|
| #324 | Mở phạm vi Lát 2, kế hoạch này | Đính | | 2–4 | Thấp |
| #325 | Thiết kế GS06–GS10, CL06, tab Học liệu | Đính | #324 | 10–14 | Vừa |
| #326 | Hợp đồng tải nội dung học liệu | Đính | #324 | 3–5 | Cao |
| #327 | Hợp đồng `/internal/v1` | Huy | #326 | 4–6 | Cao |
| #328 | Dựng `ai-worker/` Python | Huy | #327 | 8–12 | Vừa |
| #329 | Phía Spring của `/internal/v1` | Huy | #327 | 8–12 | Cao |
| #330 | TX07 tải và liệt kê học liệu | Huy | #326 | 8–11 | Cao |
| #331 | TX08 trích xuất, đoạn nguồn, READY | Huy | #328, #329, #330 | 12–16 | Cao |
| #332 | TX09 cấp, thu hồi, đọc tệp gốc qua proxy | Đính | #330 | 12–16 | Cao |
| #333 | Màn GS06, GS07, tab Học liệu | Huy | #325, #330–#332 | 8–12 | Vừa |
| #334 | TX12 bản soạn thủ công | Đính | #330 | 9–12 | Cao |
| #335 | Tác vụ AI khi AI tắt | Huy | #329 | 3–5 | Vừa |
| #336 | TX13–TX14 duyệt, công bố | Đính | #332, #334 | 12–16 | Cao |
| #337 | Màn GS08, GS09 | Đính | #325, #334, #335 | 10–14 | Vừa |
| #338 | Màn GS10, CL06 | Huy | #325, #336 | 6–9 | Vừa |
| #339 | Nghiệm thu Lát 2 | Cả hai | #333, #336–#338 | 12–16 | Cao |

## Thứ tự theo tuần (đề xuất)
Giữ các quy tắc cũ: mỗi lần chỉ một PR sửa hợp đồng (#326 rồi #327); trong một tuần hai người không làm cùng một phần backend; Đính cấp số migration.

| Tuần | Đính | Huy |
|---|---|---|
| 1: 07–12/12 | Nghiệm thu #23; #324; #326 (mở đầu tuần); #325 phần GS06, GS07 | Rà #324, #326; #327; bắt đầu #328 |
| 2: 14–19/12 | #334 (gói `planning`); #325 phần GS08–GS10, CL06 | #328, #329 (gói `worker`), #330 (gói `source`) |
| 3: 21–26/12 | #332 (gói `access`) | #331 (gói `source`); #335 |
| 4: 28/12–02/01 | #336; bắt đầu #337 | #333; bắt đầu #338 |
| 5: 04–09/01 | #337; #339 | #338; #339 |

## Câu hỏi TBD
1. **Chia gói trong `materials`.** Toàn bộ backend Lát 2 nằm trong mô-đun `materials`, mà quy tắc trong `git-workflow` cấm hai người làm cùng một mô-đun trong một tuần. Agent đề xuất coi bốn gói là bốn phần riêng khi áp quy tắc này: `materials/source` (TX07, TX08), `materials/access` (TX09: grant, thu hồi, kiểm quyền khi đọc, proxy tệp gốc; `source` gọi vào qua API của gói), `materials/planning` (TX10, TX12–TX15) và `materials/worker` (`/internal/v1`, TX11). Bảng tuần ở trên giả định Đính đồng ý. Nếu không, phải làm lần lượt, và Lát 2 dài thêm khoảng 2 tuần. **Đính chọn.**
2. **Tải nội dung học liệu** (#326): làm giống #159 hay theo cách khác? Agent đề xuất giống #159. **Đính chọn.**
3. **Kiểm tệp:** chỉ kiểm cấu trúc như #12, để quét mã độc thật tới trước khi dùng dữ liệu thật? **Đính chọn.**
4. **File hợp đồng nội bộ** (#327): file riêng hay chung `contracts/openapi.yaml`? Huy đề xuất, Đính duyệt.
5. **Thư viện trích xuất PDF, DOCX** (#331): Huy chọn.
6. **Phản hồi khi AI tắt** (#335): hợp đồng hiện có đủ chưa? Huy tra rồi đề xuất.

## Rủi ro kế hoạch
- Thiết kế (#325) là đường găng của mọi Issue giao diện, và cùng một người còn làm #326, #332, #334, #336. Nếu trễ thì Huy làm trước backend #335 hoặc phần test của #339.
- Lát 1 chưa đóng: nghiệm thu #23 phải chạy trong tuần 1, trước khi code Lát 2 chạm `classes`.
- Chưa có giờ thực tế của Lát 1, nên ước lượng ở đây có thể lệch nhiều.
