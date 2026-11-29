# Thành phần (component)

Mỗi component trong Figma có **cùng tên và cùng variant** với component trong code, để agent tra được ngay. Component mới chỉ thêm khi có màn hình Lát 1 cần. Thêm vào Figma trước, thêm vào code ở Issue giao diện đầu tiên dùng nó, đặt trong `shared/ui` nếu từ hai tính năng trở lên dùng.

## Mobile v2 "Xưởng hình giấy" (#278)
Từ 30/11/2026 component mobile vẽ theo bộ v2 (Figma `87:6`/`87:7`). Tên component trong code giữ nguyên, props giữ nguyên, nên màn hình không đổi hành vi. Token ở [02, mục Mobile v2](02-nen-thiet-ke.md#mobile-v2-xưởng-hình-giấy). Các bảng dưới mục này vẫn đúng về variant, câu chữ và quy tắc; phần hình của mobile theo bảng này.

| Mobile `shared/ui/` | Figma v2 | Đã đổi | Khác Figma, lý do |
|---|---|---|---|
| `Button.tsx` | Tactile Buttons `87:248` | Bo 12, mép giấy dày 3 (`shadows.tactilePrimary`, `tactileSecondary`); nhấn thì nút lún xuống bằng mép. Nút phụ nền `secondarySurface`, chữ `text`. Chữ `bodyStrong` | Nền nút chính `primary` `#B04D0A`, không phải `#DF6E1D` (tương phản, xem 02) |
| `TextField.tsx` | `InputBox` của F01 `166:2990` | Nền kem, bo 12, viền `primary` dày 2 khi đang nhập | Viền thường là `border` (3:1), không dùng đường giấy nhạt của Figma |
| `TopAppBar.tsx` | `SubTopBar` `166:3004` | Nút lùi là ô giấy trắng 34 trong vùng chạm 48; màn có nút lùi dùng chữ `heading`, màn gốc giữ `title` | |
| `SessionCard.tsx` | SessionTicketCard `87:18` | Phiếu hai phần: đầu phiếu `infoSurface` với lịch xé nhỏ, giờ và trạng thái; rãnh đục lỗ có hai khuyết tròn; thân phiếu ghi chi tiết | Dải thứ trên lịch là `primary` vì có chữ trắng. Bỏ nút "Xem chi tiết buổi học": cả phiếu đã mở chi tiết. Bỏ ảnh và tên gia sư: thẻ chỉ nhận `detail` |
| `CycleStrip.tsx` | CycleStampBoard `87:165` | Thẻ giấy, 4 ô tuần, mỗi buổi một dấu tròn 24 có số thứ tự; buổi cần đặt là vòng nét đứt `accent` | Không vẽ dấu xanh "đã xác nhận": Lát 1 không có trạng thái buổi đã xác nhận (#278 quyết định 3). Dấu theo dữ liệu thật: đã chốt đặc `primary`, đã qua đặc `textMuted`, đã hủy vòng rỗng và số gạch ngang |
| `NavigationBar.tsx` | FloatingPaperDock `87:222` | Dock giấy trắng nổi, bo 24, cách mép 12; tab đang chọn icon và chữ `primary` kèm vạch `accent` dưới chữ; badge `primary` | Chưa có nút tròn "Lớp học" nổi ở giữa: tab của từng vai trò do #205 quyết định. Badge vẫn hiện số (PH01 cần "99+"), không chỉ chấm |
| `StatusLabel.tsx` | Nhãn trạng thái trong `118:749` | Dạng viên thuốc | Giữ icon và nền theo tone, không chỉ chấm màu |
| `ConfirmSheet.tsx` | | Bo trên `lg` | |
| `PaperCard.tsx` (mới, PR 2a) | `PC / Paper Card`, `LoginSheet` `166:2987` | Tờ giấy trắng bo `lg`, viền `divider`, bóng `paper`; chứa form hoặc nhóm dòng | |
| `LinkButton.tsx` (mới, PR 2a) | "Quên mật khẩu?", "Đăng ký ngay" `166:2998`, `166:3003` | Liên kết chữ `primary`, vai trò nút, vùng chạm 48 | Câu chữ giữ của màn đã duyệt |
| `SectionHeader.tsx` (mới, PR 2a) | Dòng `RH_*` `166:3011`, `166:3080` | Tiêu đề mục, số thứ tự tùy chọn, đường kẻ mảnh, chữ phụ cuối dòng | Viết thường đầu câu, không viết hoa toàn bộ (02); số chỉ dùng cho trình tự thật (08), ẩn khỏi trình đọc màn hình |
| `BrandMark.tsx` (mới, PR 2a) | `PC / Logo / Mark` `77:7` | Logo cầu vòm vẽ bằng `react-native-svg`, màu `accent`, kèm chữ "TutorBridge" | |
| `TimeChip.tsx` (PR 4) | Khung giờ của GS04 `90:742` | Dạng viên thuốc; đang hiệu lực nền `successSurface`, viền và dấu tích `success` | Nháp và đã có buổi giữ hình như v1 (nét đứt, nền `primary`) |
| `Notice`, `StudentSwitcher`, `StickyActionBar`, `PriceBlock`, `VerificationLabel`, `FileRow` | | Chỉ đổi màu qua token | Đổi hình khi làm nhóm màn dùng chúng, nếu frame v2 khác |

Chưa làm trong code vì Lát 1 chưa có dữ liệu: SignatureTutorCard `87:60` (ảnh gia sư, BR07 không cho ảnh thật), WashiNoteCard `87:149` (nhận xét của gia sư, UC09), DeskCalendarStrip `87:114`, UnifiedMetricStrip `105:836`, FolderTabHeader `105:854`. Thêm vào `shared/ui` khi một màn hình Lát 1 cần.

## Đã có trong code
| Figma | Mobile `shared/ui/` | Web `shared/ui/` | Variant và thuộc tính |
|---|---|---|---|
| `Button` | `Button.tsx` | `button.tsx` (shadcn) | `variant`: primary, secondary (web thêm destructive, outline, ghost); `busy`; `disabled`. Vô hiệu hoặc đang gửi (Figma State=Disabled 6:143, 6:148; Đính, 22/11/2026, #95): nền `surface`, viền `border`, chữ `textMuted`, không độ mờ, cho mọi variant, mobile và web. Nhãn là động từ nói đúng kết quả: "Gửi đề nghị", không "Xác nhận" |
| `TextField` | `TextField.tsx`, `FormTextField` | `input.tsx`, `form-field.tsx` | Nhãn luôn hiện phía trên (không dùng placeholder làm nhãn); gợi ý; lỗi cạnh trường; bộ đếm ký tự khi có giới hạn |
| `Notice` | `Notice.tsx` | `notice.tsx` | `tone`: info, success, warning, danger; `action` tùy chọn, giữ bề rộng của nó. Mobile (#95 phần 1b): icon theo tone bên trái câu, nhãn trợ năng "Thông tin", "Đã xong", "Lưu ý", "Lỗi"; không viền một bên, không dòng nhãn; bo `md`. Web còn viền một bên và dòng nhãn, chờ gói icon web ([10](10-ra-soat-nen-08-11.md)) |
| `NavigationBar` | `NavigationBar.tsx` | | Danh sách tab (nhãn, icon, số chưa đọc); tab đang chọn nền `infoSurface` sau icon; số trên 99 hiện "99+"; nhãn tab phóng tối đa 1,3 lần (OP-22). Tab nào của vai trò nào do màn hình dùng nó quyết định |
| Icon | `Icon.tsx` | | Material Symbols Outlined; thêm icon khi màn hình cần. Có `label` khi icon tự mang nghĩa, không có thì ẩn khỏi trình đọc màn hình |
| `QueryScreen` | `QueryScreen.tsx` | `StateMessage`, `EmptyState` trong `admin-page.tsx` | Khung đọc dữ liệu: tải, rỗng, lỗi, mất quyền, không tìm thấy, dữ liệu cũ |
| `CommandStatus` | `CommandStatus.tsx` | `command-status.tsx` | `state`: sending, confirmed, failed, unknown. Đặt ngay cạnh nút gửi |
| `AdminPage` | | `admin-page.tsx` | Khung trang quản trị: tiêu đề, mô tả, nội dung |
| `ComingSoon` | `ComingSoon.tsx` | `coming-soon.tsx` | Chỉ dùng tạm cho route nền, không vẽ thêm trong Figma |

Trong Figma, `QueryScreen` và `CommandStatus` không là một khối hình mà là **bộ khung trạng thái**: mỗi trạng thái một variant, dùng lại cho mọi màn hình ([04](04-trang-thai-cau-chu.md)).

## Cần có cho Lát 1
| Figma | Dùng ở | Variant và nội dung | Quy tắc phải giữ |
|---|---|---|---|
| `SessionCard` (thẻ lịch) | PH01, PH05, PH08, PH09, GS01, GS05, CL02 | Xem mục dưới | Điểm nhấn duy nhất ([01](01-dinh-huong.md#điểm-nhấn-duy-nhất-thẻ-lịch-buổi-học)) |
| `CycleStrip` (dải 28 ngày) | PH05, PH08, GS05, CL02 | 4 khối `Tuần 1`–`Tuần 4`, mỗi buổi một dấu; buổi đã qua, đã hủy khác hình dấu | Tối đa 12 buổi, đủ số buổi mỗi khối (BR04) |
| `StudentSwitcher` (con đang chọn) | Mọi màn hình phụ huynh | Thanh trên cùng: "Đang xem: Minh An, lớp 8" và nút "Đổi"; bảng chọn danh sách con | Luôn hiện. Đổi con tải lại toàn bộ dữ liệu màn hình (AC-UC02-01) |
| `PriceBlock` | PH06, PH07, PH08, GS02, GS05, CL01 | Giá theo 60 phút, thời lượng, giá một buổi | Luôn đủ ba số P, D, giá buổi; giá buổi làm tròn lên do máy chủ trả, không tự tính ở giao diện (BR02) |
| `VerificationLabel` | PH06, PH07, GS02, GS03 | `self-declared` ("Tự khai"), `verified` ("Đã xác minh: Toán 8") kèm icon khác nhau | Nêu đúng phạm vi đã kiểm, không ghi "đảm bảo" (FR-07) |
| `StatusLabel` | PH03, PH09, GS02, GS03, GS05, CL01, AD03 | Một variant cho mỗi giá trị trạng thái của hợp đồng (bảng dưới) | Chữ và icon, nền màu nhạt; không chỉ chấm màu |
| `VersionNotice` | PH03, PH05, PH06, PH08, GS02 | `stale` ("Đây là bản cũ"), `changed` ("Giá hoặc lịch đã đổi, hãy xem lại") | Bản cũ chỉ để đối chiếu, nút gửi ẩn (UC04) |
| `Deadline` | PH08, PH09, GS05 | "Hết hạn lúc 18:00 20/11/2026" và "còn 5 giờ" | Thời điểm tuyệt đối luôn hiện, thời gian còn lại chỉ phụ trợ |
| `TutorCard` | PH06 | Tên hiển thị, kinh nghiệm, `VerificationLabel`, `PriceBlock`, lịch chung tóm tắt, lý do khớp | Không có ảnh, không có liên hệ, không có số điểm (mục dưới) |
| `WeekAvailability` (lịch rảnh tuần) | PH04, GS04 | Danh sách 7 thứ, mỗi thứ một dòng các `TimeChip` và nút "Thêm giờ"; ngoại lệ theo ngày bên dưới. Không dùng lưới 7 cột × giờ vì chật trên khổ 360 | Buổi đã đặt không sửa được ở đây (UC07); giờ 24 giờ |
| `TimeChip` | PH04, GS04 | `Draft` (viền nét đứt, chữ "nháp"), `Effective` (icon tích), `Booked` (nền primary, chữ "đã có buổi") | Ba loại khác hình và chữ, không chỉ khác màu |
| `ChoiceGroup` | PH04, AUTH01 | Lựa chọn một trong vài giá trị cố định: thời lượng 60/90/120, số buổi 1–3, vai trò | Mỗi lựa chọn có chữ, vùng chạm ≥ 48 |
| `StickyActionBar` | Mọi màn hình có nút chính trên mobile | Nút chính, nút phụ tùy chọn, `CommandStatus` phía trên | Không bị bàn phím che; chữ 200% vẫn thấy nút |
| `ConfirmSheet` | PH05, PH08, PH09 (hủy), GS05, AUTH06 | Bảng từ dưới lên: tóm tắt điều sắp xảy ra, nút chính, "Quay lại" | Dùng cho lệnh không hoàn tác hoặc cam kết. Nút nêu đúng việc: "Hủy đề nghị" |
| `NotificationItem` | COM01, PH01, GS01 | `unread` (chấm và chữ "Chưa đọc"), `read` | Tiêu đề không chứa dữ liệu riêng (UC15) |
| `DataTable` | AD03 | Tiêu đề cột, dòng, lọc theo trạng thái, phân trang bằng "Xem thêm" | Phân trang bằng `cursor` theo hợp đồng, không có số trang |
| `FileRow` | GS03 | Tệp minh chứng: tên (tối đa 2 dòng), loại và dung lượng, `StatusLabel` theo `TutorEvidenceRecord.state` (Đang tải lên, Đang kiểm tra, Sẵn sàng, Lỗi) | Không có xóa tệp trong Lát 1 |
| `EvidenceViewer` | AD04 | Xem tệp minh chứng cạnh biểu mẫu quyết định | Chỉ hồ sơ được giao |

## Thẻ lịch buổi học (`SessionCard`)
| Variant | Khi nào | Hình |
|---|---|---|
| `scheduled` | Buổi của lớp đã chốt (`Session.state = SCHEDULED`) | Khối ngày đặc `primary`, chữ "Đã chốt" và icon lịch có dấu tích |
| `proposed` | Buổi trong đề nghị chưa chốt (`Offer.schedule`) | Khối ngày viền nét đứt, nền `surface`, chữ "Trong đề nghị, chưa chốt" |
| `cancelled` | `CANCELLED` (Lát 1 chỉ xem) | Chữ gạch ngang giờ, nhãn "Đã hủy", khối ngày nền `surface` |
| `past` | Đã qua giờ kết thúc | Chữ `textMuted`, nhãn "Đã qua" |
| `compact` | Danh sách dài (CL02 theo tuần) | Một dòng: khối ngày nhỏ, giờ, trạng thái |

Không variant nào chỉ khác nhau về màu. `COMPLETED`, `ABSENT` thuộc UC09, ngoài Lát 1: chưa vẽ.

## Nhãn trạng thái theo hợp đồng
Câu chữ theo giá trị trong `contracts/openapi.yaml`. Câu chữ mới phải thêm vào bảng này trước khi vẽ.

| Đối tượng | Giá trị | Nhãn | Tone |
|---|---|---|---|
| Nhu cầu `Need.status` | `DRAFT` | Nháp | trung tính |
| | `CONFIRMED` | Đã xác nhận | info |
| | `CLOSED` | Đã đóng | trung tính |
| Đề nghị `Offer.state` | `PENDING` | Đang chờ gia sư trả lời | info |
| | `ACCEPTED` | Đã chốt lớp | success |
| | `REJECTED` | Gia sư đã từ chối | trung tính |
| | `CANCELLED` | Đã hủy | trung tính |
| | `EXPIRED` | Đã hết hạn | warning |
| Hồ sơ gia sư `TutorProfileDraft.status` | `DRAFT` | Nháp, chưa gửi duyệt | trung tính |
| | `PENDING` | Đang chờ xác minh | info |
| | `APPROVED` | Đã duyệt | success |
| | `REJECTED` | Chưa được duyệt | danger |
| | `RETIRED` | Bản cũ | trung tính |
| Lượt gợi ý `MatchingRun.status` | `RUNNING` | Đang tìm gia sư phù hợp | info |
| | `COMPLETED` | (không hiện nhãn, hiện kết quả) | |
| | `FAILED` | Không tìm được lúc này | danger |
| Lớp `Class.state` | `WAITING` | Chưa bắt đầu | info |
| | `ACTIVE` | Đang học | success |
| | `ENDED` | Đã kết thúc | trung tính |
| Buổi `Session.state` | `SCHEDULED` | Đã chốt | success |
| | `CANCELLED` | Đã hủy | trung tính |

Lý do kết thúc đề nghị (`reasonCode`) hiện thành câu đầy đủ dưới nhãn. Danh sách mã lấy từ hợp đồng khi làm PH09, GS05; mã chưa có câu chữ thì dừng và hỏi Đính, không tự viết theo đoán.

## Không có điểm số trên thẻ gia sư (đề xuất, Đính chốt khi duyệt PH06)
`Candidate` có `rank` và `reasons`. Giao diện hiện **thứ tự** và **lý do khớp**, không hiện điểm S, B hay phần trăm. Lý do: điểm không phải xác suất phù hợp hay tiến bộ (BR03, PH07). Lát 1 chỉ có phương án B (`MatchingRun.mode = B`): đầu danh sách luôn ghi "Danh sách lọc theo điều kiện của bạn, không dùng xếp hạng AI" (BR03, UC05).
