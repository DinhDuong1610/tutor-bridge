# Nghiệm thu M7: chạy AT01–AT04

Issue #23. Đây là kịch bản chạy nghiệm thu Lát 1 trên máy local của Đính, theo OP-33 (23/11/2026): dùng dữ liệu giả, AI tắt, gợi ý chạy phương án B. Môi trường dựng theo [demo-1-chay-local.md](demo-1-chay-local.md).

Bảng AT ở [08-nghiem-thu-backlog.md](../baseline/08-nghiem-thu-backlog.md) yêu cầu mỗi ca có: cấu hình và dữ liệu, phiên bản, các bước chạy, kết quả mong đợi, kết quả thực tế và bằng chứng. Kết quả ghi vào biên bản theo mẫu ở cuối file này. Biên bản chỉ ghi điều đã thật sự chạy và thấy. Chưa chạy thì ghi "Chưa chạy", không ghi "Đạt".

## Ca nào kiểm bằng cách nào
| Ca | Kịch bản | Test tự động (chạy cả trên CI) | Chạy tay trên app |
|---|---|---|---|
| AT01 | Luồng Toán 8 trực tuyến của hai gia đình, từ nhu cầu tới lớp | `classes.At01TwoFamiliesHttpTest` | Có, mục 4 |
| AT02 | Không gia sư nào đạt ngân sách hoặc lịch: kết quả rỗng đúng lý do, không nới điều kiện | `classes.At02EmptyMatchingHttpTest` | Có, mục 5 |
| AT03 | N = 0..6 ứng viên: trả đúng min(5, N), tính lại được điểm | `m7.At03MatchingHttpTest` | Không: cần 7 hồ sơ đã duyệt, nên dựa vào test tự động |
| AT04 | Chốt đồng thời trên hai bản API: mỗi tài nguyên chỉ có một lớp | `m7.At04TwoApiInstancesHttpTest` | Không: OP-33 chốt kiểm AT04 bằng test tự động |
| Ca quyền | Mọi thao tác API với từng vai trò, gồm AC-UC02-02 | `m7.AuthorizationMatrixHttpTest` và các bảng quyền của #242, #250 | Không |

Ngoài AT, phạm vi Lát 1 yêu cầu mọi AC của UC01–UC07 trong [r0a-scope.md](../context/r0a-scope.md) đều đạt. Các AC đó được kiểm bằng test của từng Issue, đã chạy trên CI.

## 1. Chuẩn bị
1. Lấy `dev` mới nhất, ghi lại mã commit (`git rev-parse --short HEAD`) vào biên bản.
2. Kiểm tra CI của commit đó trên GitHub Actions xanh cả hai job `backend` và `frontend`.
3. Xóa dữ liệu cũ để bắt đầu từ cơ sở dữ liệu trống: `docker compose --env-file .env -f infra/compose.yaml down -v`, rồi làm mục 2, 3 của [demo-1-chay-local.md](demo-1-chay-local.md).
4. Chỉ dùng tài khoản có đuôi `@example.test`. Không ghi mật khẩu, liên kết trong email hay mã TOTP vào biên bản, Issue hay Notion.

## 2. Test tự động
Từ thư mục `backend`, Docker Desktop phải đang chạy:

```bash
./gradlew test --rerun \
  --tests 'com.tutorbridge.classes.At01TwoFamiliesHttpTest' \
  --tests 'com.tutorbridge.classes.At02EmptyMatchingHttpTest' \
  --tests 'com.tutorbridge.m7.*'
./gradlew test            # toàn bộ backend
```

Từ thư mục gốc:

```bash
npm ci
npm run lint && npm run typecheck && npm test
```

Ghi vào biên bản số ca đạt, số ca hỏng của từng lệnh. Lấy số từ `backend/build/reports/tests/test/index.html` và từ dòng tổng kết của Jest, Vitest.

## 3. Dựng môi trường chạy tay
1. Backend: làm mục 4 của [demo-1-chay-local.md](demo-1-chay-local.md).
2. Tài khoản quản trị: không có API tạo ADMIN, phải dùng lệnh `admin-setup` của TB-13. Chạy một lần, trước khi gia sư gửi duyệt, để hồ sơ gửi sau được giao tự động cho người này:

   ```bash
   # thư mục backend, đã nạp .env; mật khẩu 15–128 ký tự, đặt qua biến môi trường để không lưu vào lịch sử shell
   read -rs TB_ADMIN_SETUP_PASSWORD; export TB_ADMIN_SETUP_PASSWORD
   SPRING_PROFILES_ACTIVE=local ./gradlew bootRun --args='--tutorbridge.admin-setup.email=xacminh@example.test --tutorbridge.admin-setup.output=D:/tb-tmp/admin-otpauth.txt'
   ```

   Lệnh tự dừng sau khi chạy. Quét URI trong file đầu ra bằng ứng dụng xác thực, rồi **xóa file**. Sau đó chạy lại backend như bước 1.
3. Web quản trị: chép `web/.env.example` thành `web/.env.local`, sửa `TB_API_URL` sang cổng backend đang dùng (ví dụ `http://127.0.0.1:18080/api/v1`), rồi chạy `npm run dev --workspace @tutorbridge/web` và mở http://localhost:3000.
4. App: làm mục 5 của [demo-1-chay-local.md](demo-1-chay-local.md). Cần hai điện thoại, hoặc một điện thoại đăng xuất rồi đăng nhập lại khi đổi vai trò.

## 4. AT01: hai gia đình, Toán 8 trực tuyến
**Dữ liệu:** hai gia sư `giasu1@example.test`, `giasu2@example.test`; hai phụ huynh `phuhuynh1@example.test`, `phuhuynh2@example.test`, mỗi người một con khối 8. Mỗi gia đình dùng khung giờ riêng, để gia đình này chỉ khớp với một gia sư.

| Bước | Ai, màn hình | Làm | Mong đợi |
|---|---|---|---|
| 1 | Gia sư, AUTH01–AUTH02 | Đăng ký và xác minh email qua Mailpit | Đăng nhập được, vào GS01 |
| 2 | Gia sư, GS02, GS03 | Hồ sơ dạy Toán khối 8, trực tuyến, ghi giá theo giờ; tải minh chứng giả; gửi duyệt | GS01 hiện trạng thái đang chờ xác minh |
| 3 | Quản trị, AD01, AD03, AD04 | Đăng nhập bằng mật khẩu và TOTP; mở hồ sơ trong hàng chờ; xem minh chứng; duyệt | Hồ sơ chuyển sang đã duyệt; gia sư thấy trạng thái đã xác minh |
| 4 | Gia sư, GS04 | Lưu lịch rảnh theo mẫu tuần, khung giờ của gia đình mình | Lưu được, xem lại đúng khung đã nhập |
| 5 | Phụ huynh, AUTH01–AUTH02, PH02 | Đăng ký, xác minh, thêm hồ sơ con khối 8 | PH01 hiện tên con |
| 6 | Phụ huynh, PH03–PH05 | Tạo nhu cầu Toán 8 trực tuyến, ngân sách mỗi buổi không thấp hơn giá buổi của gia sư (BR02); giờ rảnh của con trùng khung của gia sư; xác nhận | Nhu cầu đã xác nhận, PH05 hiện đúng bản máy chủ giữ |
| 7 | Phụ huynh, PH06, PH07 | Tìm gia sư; mở gia sư được gợi ý | Gia sư của gia đình mình có trong danh sách, kèm giá, lịch chung và lý do khớp |
| 8 | Phụ huynh, PH08 | Gửi đề nghị | PH09 hiện đề nghị đang chờ |
| 9 | Gia sư, COM01, GS05 | Mở thông báo đề nghị mới; chấp nhận | Đề nghị chuyển sang đã nhận |
| 10 | Phụ huynh, PH09, CL01, CL02 | Mở đề nghị và lớp | Có lớp với đúng mục tiêu của nhu cầu, và các buổi nằm trong lịch của cả gia sư và con |
| 11 | Lặp lại bước 1–10 cho gia đình thứ hai | | Như trên |
| 12 | Phụ huynh 2 | Xem danh sách con, nhu cầu, đề nghị, lớp | Không thấy gì của gia đình 1 |
| 13 | Gia sư 2 | Xem đề nghị, lớp, thông báo | Không thấy gì của gia đình 1 |

Bằng chứng: ảnh chụp màn hình ở bước 3, 7, 10, 12, 13. Ảnh không được lộ mật khẩu, mã TOTP hay liên kết trong email.

## 5. AT02: không ai đạt, không nới điều kiện
Dùng lại gia sư của AT01.

| Bước | Làm | Mong đợi |
|---|---|---|
| 1 | Phụ huynh 1 tạo nhu cầu mới cho con, ngân sách mỗi buổi thấp hơn giá buổi của mọi gia sư đã có, giờ trùng lịch gia sư; xác nhận; tìm gia sư | PH06 hiện kết quả rỗng, nói rõ không ai đạt điều kiện. Không hiện gia sư nào, không có hồ sơ mẫu, không tự nới ngân sách |
| 2 | Kiểm tra lại nhu cầu ở PH05 | Ngân sách giữ đúng số đã nhập |
| 3 | Sửa nhu cầu ở bước 1 (tạo phiên bản 2): ngân sách đủ, buổi 90 phút, xóa hết giờ rảnh cũ của con, chỉ để các khung trùng 60 trong 90 phút với lịch gia sư; xác nhận; tìm gia sư | Kết quả rỗng như bước 1 |

Bước 3 sửa nhu cầu cũ thay vì tạo nhu cầu mới, vì app ẩn nút "Tạo nhu cầu mới" khi con còn nhu cầu mở (#16 Q4). Phải xóa giờ rảnh cũ, nếu không khung cũ có thể khớp trọn 90 phút và bước 3 ra kết quả. Đính chọn ngày 09/12/2026 theo đề xuất của Huy trên #23. Sửa nhu cầu tạo phiên bản mới và giữ nguyên phiên bản 1 cùng ngân sách của nó; PH03 và PH05 chỉ hiện bản hiện tại nên không kiểm điều này bằng tay, mà bằng test tự động `classes.NeedsHttpTest.UC04_editing_a_confirmed_need_makes_a_new_unconfirmed_version_and_the_confirmed_one_stays` (rà của Codex, 09/12/2026).

Bằng chứng: ảnh PH06 ở bước 1 và 3, ảnh PH05 ở bước 2.

## 6. Khi gặp lỗi
- Ghi lỗi vào biên bản: bước nào, thấy gì, mong đợi gì. Ca đó ghi "Không đạt".
- Mở Issue sửa lỗi, gắn vào #23. Không sửa ngay trong buổi chạy, không bỏ qua bước.
- Sửa xong thì chạy lại cả ca bị hỏng, không chỉ bước bị hỏng.

## 7. Sau khi chạy
1. Tạo `docs/evidence/<yyyy-mm-dd>_m7_nghiem_thu.md` từ mẫu dưới đây. Ảnh để trong thư mục cùng tên.
2. Đính và Huy cùng đọc biên bản. Mỗi người tự ghi xác nhận của mình trên #23; agent không ghi thay.
3. Mọi ca đạt thì đóng #23, cập nhật [docs/README.md](../README.md) và Notion.

## Mẫu biên bản
```markdown
# Biên bản nghiệm thu M7, Lát 1

- Ngày chạy:
- Người chạy:
- Commit `dev`:            CI của commit này: xanh / đỏ
- Máy, hệ điều hành, Docker, JDK, Node:
- Điện thoại, Expo Go:
- Dữ liệu: tài khoản giả @example.test, AI tắt, gợi ý phương án B (OP-33)

## Test tự động
| Lệnh | Đạt | Hỏng | Ghi chú |
|---|---|---|---|
| Bốn lớp AT và gói m7 | | | |
| `./gradlew test` | | | |
| `npm run lint && npm run typecheck && npm test` | | | |

## Chạy tay
| Ca | Bước | Mong đợi | Thực tế | Bằng chứng | Kết quả |
|---|---|---|---|---|---|
| AT01 | | | | | Đạt / Không đạt / Chưa chạy |
| AT02 | | | | | |

## Kết luận
| Ca | Kết quả | Cách kiểm |
|---|---|---|
| AT01 | | Test tự động và chạy tay |
| AT02 | | Test tự động và chạy tay |
| AT03 | | Test tự động |
| AT04 | | Test tự động |
| Ca quyền | | Test tự động |

Lỗi đã mở:
Xác nhận: Đính và Huy tự ghi trên #23.
```
