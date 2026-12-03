# AUTH02 Xác minh email

- **Trạng thái thiết kế:** Đã duyệt v2 "Xưởng hình giấy" (Đính, 29/11/2026, #278); trước đó: Đã duyệt v1 (Đính, 10/11/2026)
- **Version Figma:** `Lát 1 v1 2026-11-10` (named version lưu tay trong Figma)
- **Node:** section [11:316](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=11-316)
- **Node v2 "Xưởng hình giấy":** [90:961](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=90-961); version Figma v2: `Lát 1 v2 2026-11-29` (tên Đính chốt ngày 01/12/2026, #278)
- **Kênh:** Android
- **Route (đề xuất, Issue giao diện được chỉnh nếu xung đột router):** `/verify-email` (mở từ liên kết)
- **Issue giao diện:** TB-10
- **Căn cứ:** UC01; FR-01, FR-39; đặc tả ở [06-man-hinh-lat-1.md](../06-man-hinh-lat-1.md)
- **API:** `verifyEmail`, `resendVerification`

## Ảnh

Thiết kế hiện hành: v2 "Xưởng hình giấy" (`Lát 1 v2 2026-11-29`), mỗi ảnh là một frame theo thứ tự node v2 ở trên. Trang v2 trong Figma chỉ vẽ frame chính của màn, không có frame trạng thái (lỗi, rỗng, mất quyền, dữ liệu xấu nhất, chữ 200%): các trạng thái đó vẫn theo ảnh và bảng node v1 bên dưới, chỉ đổi phần nhìn theo token và component v2 (#278 quyết định 3).

![AUTH02 v2](img/AUTH02-v2.png)

Ảnh của thiết kế trước v2:

![AUTH02 v1](img/AUTH02-v1.png)

Ảnh gồm mọi frame trạng thái của section theo thứ tự trong bảng dưới. Xem từng frame ở độ phân giải đầy đủ qua link node.

## Trạng thái

| Frame | Node |
|---|---|
| Xác minh email / Đang xác minh | [11:190](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=11-190) |
| Xác minh email / Đã xác minh | [11:199](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=11-199) |
| Xác minh email / Liên kết hết hạn | [11:214](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=11-214) |
| Xác minh email / Liên kết đã dùng | [11:230](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=11-230) |
| Xác minh email / Sai mục đích | [11:246](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=11-246) |
| Xác minh email / Gửi lại bị giới hạn | [11:260](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=11-260) |
| Xác minh email / Chữ 200% | [11:287](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=11-287) |

Trạng thái chung (tải, lỗi tải, mất quyền, hết phiên, đang gửi, chưa rõ kết quả) theo [04-trang-thai-cau-chu.md](../04-trang-thai-cau-chu.md) khi frame không vẽ riêng.

## Câu chữ

Nguyên văn trong Figma; câu chung lấy từ [04](../04-trang-thai-cau-chu.md). `{…}` là dữ liệu thật thay vào.

| Vị trí | Chuỗi |
|---|---|
| Đang xác minh | Đang xác minh email… |
| Đã xác minh | Đã xác minh email. Bạn có thể đăng nhập bằng email và mật khẩu đã tạo. Nút: Đăng nhập |
| Hết hạn | Liên kết đã hết hạn. Liên kết xác minh chỉ dùng được trong 30 phút. Gửi liên kết mới tới email của bạn. Nút: Gửi lại liên kết / Đến trang đăng nhập |
| Đã dùng | Liên kết này đã được dùng. Mỗi liên kết chỉ dùng một lần. Nếu email đã được xác minh, hãy đăng nhập. |
| Sai mục đích | Liên kết không hợp lệ. Liên kết này không dùng để xác minh email. |
| Giới hạn | Bạn thao tác quá nhanh. Vui lòng đợi một lúc rồi thử lại. (nút gửi lại vô hiệu, lý do hiện ngay trên nút) |

## Hành vi

- Không báo đã xác minh khi chưa có xác nhận của máy chủ.

## Ánh xạ sang code

| Figma | Mobile |
|---|---|
| `TopAppBar` | Chưa có trong code, thêm ở Issue giao diện đầu tiên dùng nó (`shared/ui`) |
| `StickyActionBar` | Chưa có trong code, thêm ở Issue giao diện đầu tiên dùng nó (`shared/ui`) |
| `Notice` | `Notice.tsx` |
| `Button` | `Button.tsx` (variant, busy, disabled) |

## Khác so với đặc tả và câu hỏi còn mở

- Đính chốt 18/11/2026 (#179): bỏ trạng thái "Sai mục đích". Liên kết không dùng được vì lý do khác hết hạn hoặc đã dùng thì hiện "Liên kết không hợp lệ." kèm "Hãy mở đúng liên kết trong email, hoặc gửi lại liên kết mới."
- Đính chốt 18/11/2026 (#179): giữ nút "Xác minh email" như TB-10. Mở liên kết chưa tự xác minh ngay, người dùng bấm nút mới gửi lệnh.
- Áp dụng v2 "Xưởng hình giấy" (#278, PR 2a), chỉ đổi phần nhìn: dải đầu có logo, form trên tờ giấy trắng, nút có mép giấy, liên kết chữ cam. Huy giao agent chọn ngày 30/11/2026, Đính rà trong PR: **giữ nguyên câu chữ đã duyệt** (tiêu đề, nhãn, nút, thông báo), không lấy câu mới của frame v2, vì tiêu đề là tên màn mà trình đọc màn hình đọc lên, và một số câu v2 sai nghiệp vụ hoặc cần chức năng chưa có. Nút điều hướng phụ thành liên kết chữ (`LinkButton`), tên trợ năng giữ nguyên.
- Bỏ nút "Mở ứng dụng Email" và vòng đếm "Liên kết còn hiệu lực 29 phút": cần chức năng mới (mở app khác, biết thời điểm gửi liên kết), ngoài #278 (quyết định 3). Giữ câu "Liên kết mới có hạn 30 phút.".
- Bỏ hình phong bì: chỉ trang trí.
