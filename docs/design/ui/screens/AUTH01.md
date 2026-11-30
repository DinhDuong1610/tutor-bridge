# AUTH01 Đăng ký và chọn vai trò

- **Trạng thái thiết kế:** Đã duyệt v2 "Xưởng hình giấy" (Đính, 29/11/2026, #278); trước đó: Đã duyệt v1 (Đính, 10/11/2026)
- **Version Figma:** `Lát 1 v1 2026-11-10` (named version lưu tay trong Figma)
- **Node:** section [9:330](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=9-330)
- **Node v2 "Xưởng hình giấy":** [90:901](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=90-901); version Figma v2: `Lát 1 v2 2026-11-29` (tên Đính chốt ngày 01/12/2026, #278)
- **Kênh:** Android
- **Route (đề xuất, Issue giao diện được chỉnh nếu xung đột router):** `/sign-up` (nhóm `(auth)`)
- **Issue giao diện:** TB-10
- **Căn cứ:** UC01; FR-01; đặc tả ở [06-man-hinh-lat-1.md](../06-man-hinh-lat-1.md)
- **API:** `registerAccount`

## Ảnh

Thiết kế hiện hành: v2 "Xưởng hình giấy" (`Lát 1 v2 2026-11-29`), mỗi ảnh là một frame theo thứ tự node v2 ở trên. Trang v2 trong Figma chỉ vẽ frame chính của màn, không có frame trạng thái (lỗi, rỗng, mất quyền, dữ liệu xấu nhất, chữ 200%): các trạng thái đó vẫn theo ảnh và bảng node v1 bên dưới, chỉ đổi phần nhìn theo token và component v2 (#278 quyết định 3).

![AUTH01 v2](img/AUTH01-v2.png)

Ảnh của thiết kế trước v2:

![AUTH01 v1](img/AUTH01-v1.png)

Ảnh gồm mọi frame trạng thái của section theo thứ tự trong bảng dưới. Xem từng frame ở độ phân giải đầy đủ qua link node.

## Trạng thái

| Frame | Node |
|---|---|
| Đăng ký / Mặc định | [9:2](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=9-2) |
| Đăng ký / Lỗi trường | [9:65](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=9-65) |
| Đăng ký / Đang gửi | [9:133](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=9-133) |
| Đăng ký / Đã tạo, chờ xác minh | [9:203](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=9-203) |
| Đăng ký / Dữ liệu xấu nhất | [9:272](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=9-272) |
| Đăng ký / Chữ 200% | [10:243](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=10-243) |

Trạng thái chung (tải, lỗi tải, mất quyền, hết phiên, đang gửi, chưa rõ kết quả) theo [04-trang-thai-cau-chu.md](../04-trang-thai-cau-chu.md) khi frame không vẽ riêng.

## Câu chữ

Nguyên văn trong Figma; câu chung lấy từ [04](../04-trang-thai-cau-chu.md). `{…}` là dữ liệu thật thay vào.

| Vị trí | Chuỗi |
|---|---|
| Tiêu đề | Tạo tài khoản |
| Dẫn | Chỉ phụ huynh và gia sư tự đăng ký. Bạn là: |
| Vai trò | Phụ huynh: Tìm gia sư và theo dõi việc học của con. / Gia sư: Nhận lớp và chuẩn bị bài cho học sinh. |
| Gợi ý email | Dùng để đăng nhập và nhận liên kết xác minh. |
| Gợi ý tên | Gia sư và phụ huynh khác thấy tên này. |
| Gợi ý mật khẩu | 15–128 ký tự. |
| Điều khoản | Tôi đồng ý với Điều khoản sử dụng (phiên bản 1). |
| Nút | Tạo tài khoản / Tôi đã có tài khoản |
| Lỗi | Lỗi: Email chưa đúng dạng, ví dụ an@example.com. / Lỗi: Mật khẩu cần từ 15 đến 128 ký tự. / Lỗi: Bạn cần đồng ý điều khoản để tạo tài khoản. |
| Đã tạo | Kiểm tra email của bạn. Đã gửi email xác minh tới địa chỉ bạn vừa nhập. Liên kết có hạn 30 phút. Nút: Gửi lại email xác minh / Đến trang đăng nhập |

## Hành vi

- Chọn vai trò bằng thẻ chọn một; máy chủ gán vai trò theo danh sách cho phép.
- Nút hiện mật khẩu có nhãn trợ năng "Hiện mật khẩu".
- Lỗi do máy chủ trả (email đã có tài khoản) lấy tiêu đề Problem, không tự viết.

## Ánh xạ sang code

| Figma | Mobile |
|---|---|
| `TopAppBar` | Chưa có trong code, thêm ở Issue giao diện đầu tiên dùng nó (`shared/ui`) |
| `ChoiceOption` | Chưa có trong code, thêm ở Issue giao diện đầu tiên dùng nó (`shared/ui`) |
| `TextField` | `TextField.tsx`, `FormTextField` |
| `Checkbox` | Chưa có trong code, thêm ở Issue giao diện đầu tiên dùng nó (`shared/ui`) |
| `StickyActionBar` | Chưa có trong code, thêm ở Issue giao diện đầu tiên dùng nó (`shared/ui`) |
| `Notice` | `Notice.tsx` |
| `Button` | `Button.tsx` (variant, busy, disabled) |

## Khác so với đặc tả và câu hỏi còn mở

- Đính chốt 18/11/2026 (#179): khung "Đã tạo" hiện câu của máy chủ "Nếu email hợp lệ, chúng tôi đã gửi liên kết xác minh. Vui lòng kiểm tra hộp thư.", thay cho "Đã gửi email xác minh tới địa chỉ bạn vừa nhập." Lý do: email đã có tài khoản thì máy chủ không gửi gì (AC-UC01-01). Câu khẳng định vì vậy sẽ sai, và còn lộ việc email đó đã có tài khoản. Khung không có câu nào khác ngoài bảng ở trên.
- Áp dụng v2 "Xưởng hình giấy" (#278, PR 2a), chỉ đổi phần nhìn: dải đầu có logo, form trên tờ giấy trắng, nút có mép giấy, liên kết chữ cam. Huy giao agent chọn ngày 30/11/2026, Đính rà trong PR: **giữ nguyên câu chữ đã duyệt** (tiêu đề, nhãn, nút, thông báo), không lấy câu mới của frame v2, vì tiêu đề là tên màn mà trình đọc màn hình đọc lên, và một số câu v2 sai nghiệp vụ hoặc cần chức năng chưa có. Nút điều hướng phụ thành liên kết chữ (`LinkButton`), tên trợ năng giữ nguyên.
- Bỏ ảnh minh họa trên thẻ vai trò (`PC / Avatar`): ảnh người không mang thông tin, và BR07 không cho ảnh thật. Thẻ vai trò giữ câu mô tả đã duyệt.
- Bỏ dòng độ mạnh mật khẩu "Độ mạnh tốt · Nên gồm cụm từ dễ nhớ.": app chưa đo độ mạnh; gợi ý giữ "15–128 ký tự.".
- Ô đồng ý điều khoản khi chọn màu `primary`, không xanh lá như Figma: `success` chỉ dùng cho trạng thái (02).
