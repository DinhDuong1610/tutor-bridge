# COM01 Hộp thông báo

- **Trạng thái thiết kế:** Đã duyệt v2 "Xưởng hình giấy" (Đính, 29/11/2026, #278); trước đó: Đã duyệt v1 (Đính, 10/11/2026); khung TBD chưa duyệt
- **Version Figma:** `Lát 1 v1 2026-11-10` (named version lưu tay trong Figma)
- **Node:** section [38:475](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=38-475)
- **Node v2 "Xưởng hình giấy":** [89:773](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=89-773), [89:837](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=89-837); version Figma v2: `Lát 1 v2 2026-11-29` (tên Đính chốt ngày 01/12/2026, #278)
- **Kênh:** Android
- **Route (đề xuất, Issue giao diện được chỉnh nếu xung đột router):** `/parent/notifications`, `/tutor/notifications`
- **Issue giao diện:** #74
- **Căn cứ:** UC15; FR-41; đặc tả ở [06-man-hinh-lat-1.md](../06-man-hinh-lat-1.md)
- **API:** `listOwnNotifications`, `markNotificationRead`

## Ảnh

Thiết kế hiện hành: v2 "Xưởng hình giấy" (`Lát 1 v2 2026-11-29`), mỗi ảnh là một frame theo thứ tự node v2 ở trên. Trang v2 trong Figma chỉ vẽ frame chính của màn, không có frame trạng thái (lỗi, rỗng, mất quyền, dữ liệu xấu nhất, chữ 200%): các trạng thái đó vẫn theo ảnh và bảng node v1 bên dưới, chỉ đổi phần nhìn theo token và component v2 (#278 quyết định 3).

![COM01 v2](img/COM01-v2.png) ![COM01 v2, frame 2](img/COM01-v2-2.png)

Ảnh của thiết kế trước v2:

![COM01 v1](img/COM01-v1.png)

Ảnh gồm mọi frame trạng thái của section theo thứ tự trong bảng dưới. Xem từng frame ở độ phân giải đầy đủ qua link node.

## Trạng thái

| Frame | Node |
|---|---|
| Thông báo / Phụ huynh | [38:2](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=38-2) |
| Thông báo / Gia sư | [38:68](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=38-68) |
| Thông báo / Rỗng | [38:134](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=38-134) |
| Thông báo / Lỗi tải | [38:178](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=38-178) |
| Thông báo / Mở mục không còn quyền | [38:222](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=38-222) |
| Thông báo / Dữ liệu xấu nhất | [38:282](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=38-282) |
| Thông báo / Chữ 200% | [38:374](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=38-374) |

Trạng thái chung (tải, lỗi tải, mất quyền, hết phiên, đang gửi, chưa rõ kết quả) theo [04-trang-thai-cau-chu.md](../04-trang-thai-cau-chu.md) khi frame không vẽ riêng.

## Câu chữ

Nguyên văn trong Figma; câu chung lấy từ [04](../04-trang-thai-cau-chu.md). `{…}` là dữ liệu thật thay vào.

| Vị trí | Chuỗi |
|---|---|
| Phụ huynh | Gia sư đã trả lời đề nghị của bạn / Lớp học đã được chốt / Một đề nghị của bạn đã hết hạn |
| Gia sư | Bạn có đề nghị nhận lớp mới / Phụ huynh đã hủy một đề nghị / Lớp học đã được chốt |
| Dòng phụ | Chưa đọc, 09:15 18/11/2026 / Đã đọc, … |
| Rỗng | Chưa có thông báo. Phản hồi đề nghị và lớp đã chốt sẽ hiện ở đây. |
| Mất quyền | Bạn không còn quyền xem nội dung này. |

## Hành vi

- Mở thông báo: đánh dấu đã đọc và đi tới PH09, GS05 hoặc CL01; máy chủ kiểm quyền lại.
- Không có "đánh dấu tất cả đã đọc".

## Ánh xạ sang code

| Figma | Mobile |
|---|---|
| `TopAppBar` | Chưa có trong code, thêm ở Issue giao diện đầu tiên dùng nó (`shared/ui`) |
| `Notice` | `Notice.tsx` |
| `NavigationBar` | `NavigationBar.tsx` (#95 phần 1b); tab theo vai trò gắn ở Issue màn hình |

## Khác so với đặc tả và câu hỏi còn mở

- Áp dụng v2 "Xưởng hình giấy" (#278, PR 5), chỉ đổi phần nhìn: nội dung trên tờ giấy trắng (`PaperCard`), tiêu đề mục có đường kẻ (`SectionHeader`), nút có mép giấy. Huy giao agent chọn ngày 30/11/2026, Đính rà trong PR: giữ nguyên câu chữ và hành vi đã duyệt; phần frame cần dữ liệu hoặc chức năng chưa có thì bỏ (#278 quyết định 3).
- Mỗi thông báo là một tờ giấy; chưa đọc nền `accentSurface` (vẫn có chấm, chữ đậm và chữ "Chưa đọc"); khi nhấn đổi nền, không mờ đi.
- Bỏ nút "Đánh dấu đã đọc" toàn bộ, bộ lọc "Tất cả / Chưa đọc / Đề nghị / Lớp học", nhóm "Hôm nay / Trước đó" và icon theo loại: chức năng hoặc câu chữ mới. Chỉ sửa style của `NotificationsScreen.tsx`, để #280 (TB-74) gộp không xung đột.
- `eventType` là chuỗi tự do. Đính duyệt bảng `eventType` sang câu chữ trong `eventTitle.ts` ngày 03/12/2026 (#74).
- Thông báo "kết quả xác minh" không thuộc Lát 1 (Đính, 03/12/2026, #74): gia sư xem trạng thái ở GS01. Làm sau Lát 1 ở #314.
- Câu Figma không có, Đính chốt ngày 28/11/2026 (#74):
  - gia sư nhận `OFFER_EXPIRED`: "Một đề nghị nhận lớp đã hết hạn" (phụ huynh vẫn dùng câu Figma "Một đề nghị của bạn đã hết hạn");
  - `eventType` app chưa biết: "Bạn có thông báo mới". Vẫn hiện và vẫn đánh dấu đã đọc được, không ẩn.
- Mở thông báo (29/11/2026): thông báo của lớp (`targetType` `CLASS`) đánh dấu đã đọc, máy chủ xác nhận xong thì mở CL01; thông báo đã đọc thì mở CL01 luôn. Đánh dấu bị từ chối hoặc chưa rõ kết quả thì ở lại hộp thư, như trước. Thông báo của đề nghị (`OFFER`, `targetId` là mã đề nghị) phía phụ huynh mở PH09 theo cùng cách, từ 30/11/2026 khi PH09 đã có (#277). Phía gia sư mở GS05 `/tutor/offers/[offerId]` theo cùng cách, từ 30/11/2026 khi GS05 đã có (#288).
