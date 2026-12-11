# Kế hoạch Lát 2

Chia [phạm vi Lát 2](../context/r0a-scope.md#lát-2-nguồn-soạn-và-duyệt) (CR-016) thành mốc nhỏ. Mỗi mốc kết thúc bằng thứ chạy được.

**Giờ ở đây là đề xuất.** Đính báo ngày 04/12/2026: giờ thực tế của Lát 1 bằng ước lượng thô ghi trong Issue, đã ghi trên từng Issue. Ước lượng làm lại cùng agent (cột "Tổng mới" trên Notion) chỉ bằng khoảng một nửa số đó: trên 16 task có cả hai số, tổng thô 243–365 giờ, tổng làm lại 126–176 giờ, tỷ lệ 1,9–2,1. Vì vậy giờ của Lát 2 dưới đây đã nhân 2. Ghi giờ thực tế trên từng Issue và ước lượng lại sau M9.

## Năng lực
Đính chọn khối lượng 2–3 lần nhịp 16 giờ mỗi tuần, tức khoảng 32–48 giờ mỗi người mỗi tuần. OP-01 vẫn ghi 20 giờ/tuần. Tổng đề xuất 254–360 giờ: Đính khoảng 128–178 giờ, Huy khoảng 126–182 giờ (mỗi người một nửa #339), tức khoảng 3–5 tuần làm liền. Thêm thời gian chờ thiết kế và chờ giữa các bước phụ thuộc, dự kiến khoảng 10 tuần, từ 07/12/2026 tới giữa tháng 2/2027, có Tết Nguyên đán ở giữa. Không dùng số này làm cam kết ngày.

## Mốc
| Mốc | Kết quả chạy được | Issue |
|---|---|---|
| M8 Nền Lát 2 | Thiết kế đã duyệt; hợp đồng tải nội dung và `/internal/v1`; worker Python claim được tác vụ qua Spring | #325–#329 |
| M9 Học liệu | Gia sư tải, kiểm và xác nhận nguồn, cấp và thu hồi quyền trên app | #330–#333 |
| M10 Soạn và công bố | Gia sư soạn thủ công, duyệt, công bố; phụ huynh đọc bản công bố | #334–#338 |
| M11 Nghiệm thu Lát 2 | AT05–AT08, AT12, AT13, bảng quyền mở rộng | #339 |

## Issue
Chia theo CR-012 (backend và giao diện là hai Issue). Backlog E3 (bảng 14, `08-nghiem-thu-backlog.md`) ghi Huy chủ trì, Đính rà soát quyền; CR-016 điều chỉnh phân công này: Huy làm nguồn, trích xuất và worker, Đính code quyền nguồn và giao dịch soạn, công bố (TX09, TX12–TX14) và rà.

| Issue | Việc | Người | Phụ thuộc | Giờ đề xuất | Rủi ro |
|---|---|---|---|---|---|
| #324 | Mở phạm vi Lát 2, kế hoạch này | Đính | | 4–8 | Thấp |
| #325 | Thiết kế GS06–GS10, CL06, tab Học liệu | Đính | #324 | 20–28 | Vừa |
| #326 | Hợp đồng tải nội dung học liệu | Đính | #324 | 6–10 | Cao |
| #327 | Hợp đồng `/internal/v1` | Huy | #326 | 8–12 | Cao |
| #328 | Dựng `ai-worker/` Python | Huy | #327 | 16–24 | Vừa |
| #329 | Phía Spring của `/internal/v1` | Huy | #327 | 16–24 | Cao |
| #330 | TX07 tải và liệt kê học liệu | Huy | #326 | 16–22 | Cao |
| #331 | TX08 trích xuất, đoạn nguồn, READY | Huy | #328, #329, #330 | 24–32 | Cao |
| #332 | TX09 cấp, thu hồi, đọc tệp gốc qua proxy | Đính | #330 | 24–32 | Cao |
| #333 | Màn GS06, GS07, tab Học liệu | Huy | #325, #330–#332 | 16–24 | Vừa |
| #334 | TX10 bối cảnh (`createContext`), TX12 bản soạn thủ công | Đính | #330 | 18–24 | Cao |
| #335 | Tác vụ AI khi AI tắt, `getAiAvailability` | Huy | #329 | 6–10 | Vừa |
| #336 | TX13–TX14 duyệt, công bố | Đính | #332, #334 | 24–32 | Cao |
| #337 | Màn GS08, GS09 | Đính | #325, #334, #335 | 20–28 | Vừa |
| #338 | Màn GS10, CL06 | Huy | #325, #336 | 12–18 | Vừa |
| #339 | Nghiệm thu Lát 2 | Cả hai | #333, #336–#338 | 24–32 | Cao |

## Thứ tự theo bước (đề xuất)
Giữ các quy tắc cũ: mỗi lần chỉ một PR sửa hợp đồng (#326 rồi #327); trong một tuần hai người không làm cùng một phần backend; Đính cấp số migration.

| Bước | Đính | Huy |
|---|---|---|
| 1: 07–19/12 | Nghiệm thu #23; #324; #326 (mở đầu bước); #325 phần GS06, GS07 | Rà #324, #326; #327; bắt đầu #328 |
| 2: 21/12–02/01 | #334 (gói `planning`); #325 phần GS08–GS10, CL06 | #328, #329 (gói `worker`), #330 (gói `source`) |
| 3: 04–16/01 | #332 (gói `access`) | #331 (gói `source`); #335 |
| 4: 18–30/01 | #336; bắt đầu #337 | #333; #338 bắt đầu sau khi #336 merge (CR-012) |
| 5: 01–13/02 | #337; #339 | #338; #339 |

Mỗi bước khoảng 2 tuần, vì giờ đã nhân 2. Tết Nguyên đán 2027 rơi vào bước 5; nếu nghỉ Tết thì bước 5 lùi tương ứng.

## Đã chốt
Đính chọn ngày 04/12/2026, theo đề xuất của agent:
1. **Chia gói trong `materials`.** Áp quy tắc "hai người không làm cùng một mô-đun trong một tuần" theo bốn gói riêng: `materials/source` (TX07, TX08), `materials/access` (TX09: grant, thu hồi, kiểm quyền khi đọc, proxy tệp gốc; `source` gọi vào qua API của gói), `materials/planning` (TX10, TX12–TX15) và `materials/worker` (`/internal/v1`, TX11). Gói này không gọi thẳng bảng của gói kia.
   - `access` cung cấp API khóa nguồn và kiểm epoch chạy **trong transaction của bên gọi**, để TX14 (`planning`) và TX09 nối tiếp nhau trên cùng khóa như [F04](../design/f04-hoc-lieu-soan-bai.md) (công bố và thu hồi khóa cùng phiên bản nguồn). Làm ở #332, dùng ở #336.
   - Bốn gói chưa có trong `module-map` và `conventions`: #330 thêm luật ArchUnit cho ranh giới bốn gói và ghi vào `module-map`.
2. **Tải nội dung học liệu** (#326): giống #159 của minh chứng: PUT nội dung qua backend sau `ObjectStore`, có `Idempotency-Key`, 409 khi ticket hết hạn hoặc đã đóng.
3. **Kiểm tệp:** chỉ kiểm cấu trúc như #12 (loại, kích thước, PDF có văn bản, không macro, không mã hóa). Quét mã độc thật để tới trước khi dùng dữ liệu thật.
4. **File hợp đồng nội bộ** (#327, Đính chốt 09/12/2026): `contracts/internal-openapi.yaml`, tách khỏi API công khai.
5. **Thư viện trích xuất PDF, DOCX** (#331): Huy chọn `pypdfium2` trích chữ PDF, `pypdf` kiểm cấu trúc PDF, thư viện chuẩn đọc DOCX, chạy trong tiến trình con; quy tắc trích xuất Đính chốt ngày 10/12/2026. Xem [ADR-0012](../decisions/adr/0012-thu-vien-trich-xuat-worker.md).

## Câu hỏi TBD
1. ~~**File hợp đồng nội bộ** (#327)~~: đã chốt, xem mục 4 phía trên.
2. ~~**Thư viện trích xuất PDF, DOCX** (#331)~~: đã chốt, xem mục 5 phía trên.
3. **Phản hồi khi AI tắt** (#335): `getAiAvailability` đã có trong hợp đồng; còn cần tra phản hồi của `createAiJob` khi AI tắt đã đủ chưa. Huy tra rồi đề xuất.

## Rủi ro kế hoạch
- Thiết kế (#325) là đường găng của mọi Issue giao diện, và cùng một người còn làm #326, #332, #334, #336. Nếu trễ thì Huy làm trước backend #335 hoặc phần test của #339.
- #338 chờ #336 merge trong bước 4. Nếu #336 trễ thì Huy làm trước phần test của #339.
- Lát 1 chưa đóng: nghiệm thu #23 phải chạy trong bước 1, trước khi code Lát 2 chạm `classes`.
- Giờ thực tế Lát 1 chỉ có ở mức khoảng (bằng ước lượng thô), nên ước lượng ở đây vẫn có thể lệch; xem lại sau M9.
