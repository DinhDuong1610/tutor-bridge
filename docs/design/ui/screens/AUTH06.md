# AUTH06 Bảo mật và quản lý phiên

- **Trạng thái thiết kế:** Đã duyệt v2 "Xưởng hình giấy" (Đính, 29/11/2026, #278); trước đó: Đã duyệt v1 (Đính, 10/11/2026); khung TBD chưa duyệt; câu đổi mật khẩu sửa 13/11/2026 (#143)
- **Version Figma:** `Lát 1 v1 2026-11-10` (named version lưu tay trong Figma)
- **Node:** section [12:1287](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=12-1287)
- **Node v2 "Xưởng hình giấy":** [90:1016](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=90-1016); version Figma v2: `Lát 1 v2 2026-11-29` (tên Đính chốt ngày 01/12/2026, #278)
- **Kênh:** Android
- **Route (đề xuất, Issue giao diện được chỉnh nếu xung đột router):** `/parent/account/security`, `/tutor/account/security`
- **Issue giao diện:** TB-10
- **Căn cứ:** UC01; FR-02, FR-39; đặc tả ở [06-man-hinh-lat-1.md](../06-man-hinh-lat-1.md)
- **API:** `listOwnSessions`, `revokeOwnSession`, `reauthenticate`, `changePassword`, `logoutAccount`

## Ảnh

Thiết kế hiện hành: v2 "Xưởng hình giấy" (`Lát 1 v2 2026-11-29`), mỗi ảnh là một frame theo thứ tự node v2 ở trên. Trang v2 trong Figma chỉ vẽ frame chính của màn, không có frame trạng thái (lỗi, rỗng, mất quyền, dữ liệu xấu nhất, chữ 200%): các trạng thái đó vẫn theo ảnh và bảng node v1 bên dưới, chỉ đổi phần nhìn theo token và component v2 (#278 quyết định 3).

![AUTH06 v2](img/AUTH06-v2.png)

Ảnh của thiết kế trước v2:

![AUTH06 v1](img/AUTH06-v1.png)

Ảnh gồm mọi frame trạng thái của section theo thứ tự trong bảng dưới. Xem từng frame ở độ phân giải đầy đủ qua link node.

## Trạng thái

| Frame | Node |
|---|---|
| Bảo mật và phiên / Danh sách | [12:693](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=12-693) |
| Bảo mật và phiên / Xác nhận đăng xuất thiết bị | [12:761](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=12-761) |
| Bảo mật và phiên / Đã đăng xuất thiết bị | [12:835](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=12-835) |
| Bảo mật và phiên / Chưa rõ kết quả | [12:899](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=12-899) |
| Bảo mật và phiên / Xác thực lại | [12:969](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=12-969) |
| Bảo mật và phiên / Đổi mật khẩu | [12:992](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=12-992) |
| Bảo mật và phiên / Đã đổi mật khẩu | [12:1022](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=12-1022) |
| Bảo mật và phiên / Dữ liệu xấu nhất | [12:1084](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=12-1084) |
| Bảo mật và phiên / Chữ 200% | [12:1171](https://www.figma.com/design/uuEo9SH3LxWcFbbHHFFBgl?node-id=12-1171) |

Trạng thái chung (tải, lỗi tải, mất quyền, hết phiên, đang gửi, chưa rõ kết quả) theo [04-trang-thai-cau-chu.md](../04-trang-thai-cau-chu.md) khi frame không vẽ riêng.

## Câu chữ

Nguyên văn trong Figma; câu chung lấy từ [04](../04-trang-thai-cau-chu.md). `{…}` là dữ liệu thật thay vào.

| Vị trí | Chuỗi |
|---|---|
| Tiêu đề | Bảo mật và phiên |
| Mục | Thiết bị đang đăng nhập / Mật khẩu |
| Nhãn | Thiết bị này; hành động "Đăng xuất" dưới tên thiết bị |
| Bảng xác nhận | Đăng xuất thiết bị này? Phiên trên "{thiết bị}" sẽ bị đăng xuất ngay. Thiết bị đó phải đăng nhập lại. Nút: Đăng xuất thiết bị / Quay lại |
| Đã đăng xuất | Đã đăng xuất {thiết bị}. |
| Đổi mật khẩu | Để bảo vệ tài khoản, nhập mật khẩu hiện tại trước khi đổi. / Sau khi đổi, mọi thiết bị, kể cả máy này, sẽ bị đăng xuất. / Đã đổi mật khẩu. Mọi thiết bị đã bị đăng xuất. Hãy đăng nhập lại bằng mật khẩu mới. (Đính duyệt 13/11/2026, #143) |
| Nút cuối | Đổi mật khẩu / Đăng xuất tài khoản |

## Hành vi

- Hành động của mỗi dòng thiết bị đặt dưới tên thiết bị ở mọi cỡ chữ.
- Chỉ báo đã đăng xuất sau khi máy chủ xác nhận.

## Ánh xạ sang code

| Figma | Mobile |
|---|---|
| `TopAppBar` | Chưa có trong code, thêm ở Issue giao diện đầu tiên dùng nó (`shared/ui`) |
| `Button` | `Button.tsx` (variant, busy, disabled) |
| `ConfirmSheet` | Chưa có trong code, thêm ở Issue giao diện đầu tiên dùng nó (`shared/ui`) |
| `TextField` | `TextField.tsx`, `FormTextField` |
| `Notice` | `Notice.tsx` |
| `NavigationBar` | Chưa có trong code, thêm ở Issue giao diện đầu tiên dùng nó (`shared/ui`) |

## Khác so với đặc tả và câu hỏi còn mở

- Đính tạm chấp nhận 18/11/2026 (#179): nút "Đăng xuất tài khoản" nằm trong thẻ "Thiết bị này", xác nhận đăng xuất thiết bị khác dùng khung tại chỗ, giữ nhãn "Đã thu hồi" và câu Q12. Khi #95 có `ConfirmSheet` thì chuyển nút xuống cuối màn và dùng sheet theo Figma.
- Đã chốt 13/11/2026 (#143): đổi mật khẩu đăng xuất mọi thiết bị, kể cả máy đang dùng (UC01, AC-UC01-03). Frame "Đổi mật khẩu" và "Đã đổi mật khẩu" trong version Figma `Lát 1 v1 2026-11-10` còn câu cũ "mọi thiết bị khác"; câu trong bảng trên thắng.
- TBD: `listOwnSessions` có trả tên thiết bị và trình duyệt không; nếu không, hiện "Thiết bị Android" và thời điểm đăng nhập.
- OP-22 đã chốt 12/11/2026: riêng nhãn tab giới hạn phóng chữ khoảng 1,3 lần (`maxFontSizeMultiplier`); icon tab giữ `accessibilityLabel` đầy đủ.
- TBD: frame "Đổi mật khẩu" còn ô "Nhập lại mật khẩu mới". Quyết định Q9 của TB-10 (#91) bỏ ô nhập lại ở AUTH05; có áp dụng cho đổi mật khẩu ở AUTH06 không: Đính.
- Áp dụng v2 "Xưởng hình giấy" (#278, PR 2a), chỉ đổi phần nhìn: dải đầu có logo, form trên tờ giấy trắng, nút có mép giấy, liên kết chữ cam. Huy giao agent chọn ngày 30/11/2026, Đính rà trong PR: **giữ nguyên câu chữ đã duyệt** (tiêu đề, nhãn, nút, thông báo), không lấy câu mới của frame v2, vì tiêu đề là tên màn mà trình đọc màn hình đọc lên, và một số câu v2 sai nghiệp vụ hoặc cần chức năng chưa có. Nút điều hướng phụ thành liên kết chữ (`LinkButton`), tên trợ năng giữ nguyên.
- Tiêu đề mục viết thường đầu câu (`SectionHeader`), không đánh số "01", "02" vì hai mục không phải trình tự (08), không viết hoa toàn bộ như frame: 02 không cho viết hoa toàn bộ, và trình đọc màn hình có thể đánh vần chữ hoa.
- Bỏ "2 phiên" ở tiêu đề mục: danh sách phân trang, app không biết tổng số phiên.
- Bỏ mục "Trạng thái tài khoản", vị trí "Đà Nẵng" và nút "Đăng xuất tất cả thiết bị khác": chưa có dữ liệu hoặc API trong Lát 1. Mỗi thiết bị vẫn là một thẻ có nút riêng như đã duyệt.
