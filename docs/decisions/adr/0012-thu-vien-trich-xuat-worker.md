# ADR-0012 Thư viện trích xuất của worker Python

**Trạng thái:** Đề xuất (10/12/2026). Huy chọn thư viện trên #331 (06/12/2026) và cách kiểm cấu trúc PDF (phương án A, 09/12/2026). Đính đồng ý ghi ADR và chốt các quy tắc trích xuất trên #331 (10/12/2026). ADR có hiệu lực khi Đính duyệt PR này. **Chủ trì:** Huy (CR-016).

## Vấn đề
TX08 trích chữ từ PDF có văn bản và DOCX: tối đa 10 MiB, 100 trang, 200.000 ký tự. Worker phải từ chối có mã lỗi rõ các tệp cần OCR, có macro hay hành động nguy hiểm, bị mã hóa, bị hỏng hoặc giả loại. Tệp gốc còn tới máy phụ huynh qua proxy (#332), nên một PDF tự chạy chương trình khi mở mà lọt qua là lỗ hổng thật.

Thư viện quyết định ba điều khó đổi về sau: giấy phép, bề mặt tấn công của bộ đọc tệp, và gói phải vào `ALLOWED` của `ai-worker/tests/test_dependencies.py` (INV-40, OP-07, OP-11).

## Quyết định
| # | Chủ đề | Chọn | Ai chọn |
|---|---|---|---|
| 1 | Trích chữ PDF | `pypdfium2` (PDFium của Chromium) | Huy, 06/12/2026 |
| 2 | Kiểm cấu trúc PDF | `pypdf` duyệt mọi đối tượng, cộng một lớp quét byte thô đã giải mã tên `#xx`; một trong hai lớp phát hiện là từ chối. `pypdf` đọc lỗi, hoặc phải tự sửa tệp mới đọc được, thì từ chối `CORRUPT` | Huy, 09/12/2026 (phương án A trên #331) |
| 3 | Đọc DOCX | Thư viện chuẩn: `zipfile` và `xml.etree`. Lấy chữ `w:t` và công thức OMML `m:oMath`, đổi công thức sang một dòng (`(a)/(b)`, `a^(b)`, `√(a)`) | Huy, 06/12/2026 |
| 4 | Cô lập | Mỗi tệp chạy trong một tiến trình con có giới hạn thời gian và bộ nhớ. Kiểm cấu trúc chạy trước, trích chữ chạy sau, cả hai trong cùng tiến trình con | Huy, 06/12/2026 |
| 5 | Phiên bản | Ghim trong `ai-worker/uv.lock`, chỉ dùng bản đã phát hành ít nhất 14 ngày (`exclude-newer`). Lưu phiên bản bộ trích xuất và thư viện vào `material_versions.extraction_version` | Huy, 06/12/2026 |

Quy tắc trích xuất Đính chốt trên #331 ngày 10/12/2026, bộ trích xuất phải theo:
- **`NO_TEXT`:** một trang có chữ khi có ít nhất 50 ký tự không phải khoảng trắng. Từ chối khi quá nửa số trang dưới ngưỡng.
- **Trang dưới ngưỡng trong tệp được nhận:** báo rõ cho gia sư ở GS07, không bỏ qua và không tạo đoạn nguồn giả. Cách biểu diễn cảnh báo phải được thêm vào hợp đồng và thiết kế trước khi code.
- **`ENCRYPTED`:** PDF có mã hóa đều bị từ chối, kể cả tệp chỉ có mật khẩu chủ. DOCX mã hóa là vỏ OLE có luồng `EncryptedPackage`. Tệp `.doc` cũ cũng là vỏ OLE nhưng không có luồng đó: là `MEDIA_MISMATCH`, vì TX08 chỉ nhận PDF và DOCX.
- **`ACTIVE_CONTENT`:**
  - Chặn các hành động (`/S`): `/Launch`, `/JavaScript`, `/GoToR`, `/GoToE`, `/ImportData`, `/SubmitForm`, `/RichMediaExecute`, `/Rendition`, `/Movie`, `/Sound`.
  - Chặn các khóa: `/AA`, `/JS`, `/JavaScript`, `/XFA`, `/RichMedia`, `/EmbeddedFile`, `/EmbeddedFiles`.
  - Chặn các chú thích (`/Subtype`): `/RichMedia`, `/Screen`, `/Movie`, `/Sound`, `/3D`, `/FileAttachment`.
  - Với DOCX, chặn khi có `vbaProject.bin` hoặc content type `macroEnabled`.
  - Được nhận: `/OpenAction` chỉ nhảy tới trang, và link web `/URI` thông thường. Worker không mở link và không tải tài nguyên ngoài.
- **200.000 ký tự:** tính cả khoảng trắng, kể cả dấu ngăn mà bộ trích xuất chèn, đếm theo Unicode code point như hợp đồng `/internal/v1` (#355).

## Giấy phép
Tra trên PyPI ngày 10/12/2026. Phiên bản cụ thể chọn ở PR code của #331, tra lại lúc đó.

| Gói | Giấy phép ghi trên PyPI | Gói phụ thuộc bắt buộc trên Python 3.14 |
|---|---|---|
| `pypdfium2` | BSD-3-Clause hoặc Apache-2.0, kèm giấy phép của các thành phần đóng gói cùng PDFium ("dependency licenses") | Không có |
| `pypdf` | BSD-3-Clause | Không có (`typing_extensions` chỉ cần dưới Python 3.11) |

Giấy phép của các thành phần đóng gói cùng PDFium phải được đọc trong wheel ở PR của #331, trước khi thêm vào `ALLOWED`.

## Vì sao không chọn phương án khác
| Phương án | Lý do bỏ |
|---|---|
| PyMuPDF | Giấy phép AGPL-3.0 hoặc giấy phép thương mại của Artifex (PyPI, 10/12/2026). AGPL buộc công bố mã khi phục vụ qua mạng. Bản hiện tại còn kéo theo `onnxruntime`, `numpy` và các gói khác, trái với OP-11 |
| Chỉ dùng `pypdfium2` | Không có API công khai đọc hành động cấp tài liệu. Trong bản thử của Huy, 8/14 tệp nguy hiểm lọt qua |
| Tự viết bộ quét PDF | Thực chất phải viết lại bộ đọc PDF (luồng nén, bảng tham chiếu dạng luồng, cập nhật nối thêm). Bản quét byte thô trong bản thử lọt 2/14 |
| `pikepdf` (qpdf) | Kéo theo Pillow và lxml, đều có mã biên dịch, nên bề mặt tấn công lớn hơn nhiều |
| `pdfminer.six`, `pdfplumber` | Chậm hơn với 50–100 trang. Không cần tách bảng |
| `python-docx` | Thuộc tính `paragraph.text` bỏ qua công thức OMML. Môn Toán mà mất công thức thì gia sư không kiểm được. Kéo theo lxml |
| `docx2python` | Khó đặt giới hạn cho zip và cho bộ đọc XML. Kéo theo lxml |

## Bằng chứng
Đây là bản thử của Huy, chạy ngoài repo trên Windows với tệp tự sinh, ghi trên #331 ngày 08/12 và 09/12/2026. Bản thử không phải nghiệm thu NFR13 và không bảo đảm an toàn với mọi PDF.
- Trong 25 tệp tự tạo, mọi ca phải từ chối đều ra đúng mã của `TaskFailureCode`. Bom zip bị chặn theo tỷ lệ nén trước khi giải nén. Bom thực thể XML bị expat của Python 3.14 chặn.
- Kiểm cấu trúc bằng `pypdf` không để lọt tệp nào trong 14 tệp nguy hiểm, kể cả tệp giấu hành động trong luồng nén, tên `#xx`, cập nhật nối thêm và bảng tham chiếu hỏng. Không báo nhầm 2 tệp sạch.
- Thời gian trích: PDF 50 trang khoảng 0,06 s, PDF 100 trang khoảng 0,11 s; tính cả tạo tiến trình con dưới 0,5 s. Mục tiêu NFR13 là p95 ≤ 60 giây.

## Hệ quả
- Đính duyệt ADR này cũng là đồng ý đưa `pypdfium2` và `pypdf` vào `ALLOWED`. PR code của #331 thêm hai gói, ghi lý do, dẫn tới ADR này; phiên bản cụ thể và giấy phép thành phần vẫn được rà ở PR đó.
- `pypdf` có nhiều lỗ hổng kiểu treo hoặc tốn bộ nhớ khi đọc tệp độc. Với quy tắc chờ 14 ngày, bản vá có thể tới chậm tới 14 ngày. Trong khoảng đó, giới hạn của tiến trình con là lớp chặn chính: tệp độc chỉ làm tiến trình con chết, và tác vụ kết thúc với `EXTRACTOR_TIMEOUT` hoặc `EXTRACTOR_ERROR`.
- Giới hạn bộ nhớ dùng `resource`, chỉ có trên Linux. Trên Windows chỉ có giới hạn thời gian, nên phải kiểm trên CI Linux.
- Phải thử quy tắc "phải tự sửa thì từ chối" và danh sách `ACTIVE_CONTENT` trên PDF xuất từ Word, LibreOffice và Google Docs, để chắc không báo nhầm tệp thường.
- Kiểm cấu trúc không thay cho quét mã độc thật. Việc quét mã độc vẫn phải có trước khi dùng dữ liệu thật (mục "Đã chốt" 3 của `docs/plan/lat-2-ke-hoach.md`).
- Đề xuất: đổi thư viện trích xuất về sau thì ghi ADR mới, vì các đoạn nguồn đã lưu và `extraction_version` gắn với bộ trích xuất cũ.
