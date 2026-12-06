# Tài liệu hệ thống ReCars

## 1. Tổng quan
ReCars là hệ thống cho thuê xe hỗ trợ thuê xe tự lái và có tài xế. Hệ thống gồm React/Vite cho giao diện, Express/Mongoose cho API và MongoDB để lưu dữ liệu.

## 2. Công nghệ
- Frontend: React 19, Vite 8, Tailwind CSS 4 và CSS tùy chỉnh.
- Backend: Node.js, Express 5, Mongoose 9.
- Cơ sở dữ liệu: MongoDB.
- Thanh toán: SePay Sandbox; mã VNPAY cũ vẫn có trong backend nhưng luồng giao diện chính đang dùng SePay.
- Email: Nodemailer qua SMTP.
- Chatbox: FAQ nội bộ về website ReCars, không phụ thuộc API key bên ngoài.
- Bản đồ: Leaflet và tile OpenStreetMap; đánh dấu một điểm nhận/trả mô phỏng tại Trường Đại học Quy Nhơn.

## 3. Cấu trúc Frontend
- `frontend/src/pages/customer`: trang khách hàng, tài khoản, đặt xe, thanh toán.
- `frontend/src/pages/admin`: dashboard, đơn, xe, tài xế, khách hàng, đánh giá và thanh toán.
- `frontend/src/components`: thẻ xe, form, dialog và icon dùng chung.
- `frontend/src/context`: dữ liệu bootstrap và thông báo dùng chung.
- `frontend/src/services/api.js`: gọi API có cookie, timeout và xử lý lỗi.
- `frontend/src/styles/index.css`: nhận diện xanh dương - trắng, responsive và chatbox.
- `frontend/src/pages/customer/MapPage.jsx`: trang bản đồ Leaflet, popup và nút xem đường đi ngoài.
- `frontend/src/constants/location.js`: tọa độ, tên và địa chỉ điểm nhận/trả ReCars.
- `Checkbox` dùng chung cho xác nhận chính sách đặt xe, lọc xe theo lịch Backend và chọn hình thức thuê trong Admin.
- Banner trang chủ phát video xe trên đường từ Mixkit, kèm poster cục bộ; không phủ màu xanh lên video.

## 4. Cấu trúc Backend
- Routes trong `backend/routes/api.js`.
- Middleware xác thực, phân quyền, CORS/origin và giới hạn thử trong `backend/middlewares`.
- Controllers nhận dữ liệu và trả response.
- Services xử lý đặt xe, thanh toán, email và FAQ chatbox.
- Models của MongoDB trong `backend/models`.

## 5. Thiết kế MongoDB
- `User`: tài khoản, role, trạng thái, phiên và mật khẩu đã hash.
- `Car`: xe, giá/ngày, hình thức thuê, hoạt động.
- `Driver`: tài xế và trạng thái hoạt động.
- `Booking`: đơn, lịch xe, chi phí, cọc, còn lại, trạng thái và tài xế.
- `Payment`: giao dịch thanh toán.
- `Review`: đánh giá gắn với đơn hoàn thành.

Booking giữ `slots` theo từng ngày và index duy nhất trên xe/ngày và tài xế/ngày. Giao dịch thành công được lưu thành payment transaction để chống trùng. Các giá trị nhạy cảm và phiên đăng nhập bị loại khỏi JSON.

## 6. Chức năng theo Actor
### Khách hàng
- Đăng ký, đăng nhập, đăng xuất, quên/đổi mật khẩu.
- Xem, tìm và lọc xe; xem chi tiết.
- Tạo đơn tự lái/có tài xế.
- Thanh toán cọc bằng SePay; theo dõi đơn và hủy trong trạng thái cho phép.
- Xem lịch sử, đánh giá đơn hoàn thành.
- Gửi liên hệ và chat hỗ trợ ReCars.

### Quản trị viên
- Dashboard thống kê.
- Quản lý xe và tài xế.
- Quản lý khách hàng, đánh giá.
- Xem đơn, phân công tài xế sau cọc, chuyển trạng thái và ghi nhận thanh toán còn lại.
- Đối soát giao dịch SePay.

## 7. Danh sách API chính
| Method | Endpoint | Chức năng | Quyền |
|---|---|---|---|
| GET | `/api/health` | Kiểm tra backend/database | Công khai |
| GET | `/api/bootstrap` | Nạp dữ liệu theo phiên | Công khai/có phiên |
| GET | `/api/cars`, `/api/cars/:id` | Danh sách và chi tiết xe | Công khai |
| POST | `/api/auth/register`, `/api/auth/login` | Đăng ký/đăng nhập | Công khai |
| PATCH | `/api/auth/profile` | Cập nhật tên, số điện thoại và ảnh đại diện JPG/PNG/WebP | Người đăng nhập |
| POST | `/api/auth/change-password` | Đổi mật khẩu | Người đăng nhập |
| POST | `/api/bookings` | Tạo đơn | Người đăng nhập |
| GET/PATCH | `/api/bookings/:id` | Xem/cập nhật đơn | Chủ đơn hoặc Admin |
| POST | `/api/reviews` | Gửi đánh giá đã hoàn thành | Chủ đơn |
| POST | `/api/payments/sepay-checkout` | Tạo thanh toán SePay | Chủ đơn |
| POST | `/api/payments/sepay-ipn` | Nhận IPN SePay | Cổng thanh toán |
| POST | `/api/contact` | Gửi liên hệ | Công khai có giới hạn |
| POST | `/api/chat` | Hướng dẫn và tư vấn trong phạm vi ReCars | Công khai có giới hạn |
| GET/POST/PATCH | `/api/admin/:collection` | Quản lý danh mục | Admin |

## 8. Luồng xử lý
Frontend → API service → Express route → middleware → controller → service/model → MongoDB → JSON response → Frontend state.

## 9. Quy tắc nghiệp vụ
- Tự lái: tiền cọc 30% tiền thuê xe.
- Có tài xế: tiền cọc 20% tổng tiền xe và phí tài xế.
- Phần còn lại được tính tại backend và lưu riêng.
- Đơn pending có 3 ngày giữ xe.
- Chỉ IPN xác thực mới xác nhận cọc và chuyển đơn sang trạng thái `paid`.
- Chỉ đơn có tài xế đã cọc mới được Admin phân công.
- Backend kiểm tra overlap xe/tài xế và dùng index MongoDB để chặn request đồng thời.
- Checkbox “Chỉ xe có thể đặt” gọi `GET /api/cars` theo ngày; khi chưa chọn ngày, bộ lọc bị vô hiệu hóa.
- Khách chỉ hủy pending/paid; Admin mới chuyển trạng thái theo quy trình.

## 10. Luồng SePay
1. Frontend gửi bookingId.
2. Backend xác minh chủ đơn, trạng thái pending và số tiền cọc.
3. Backend tạo Payment và biểu mẫu checkout SePay.
4. SePay gửi IPN kèm Secret header.
5. Backend kiểm tra secret, loại thông báo, trạng thái, mã tiền tệ và số tiền.
6. Giao dịch trùng hoặc thanh toán trễ được đối soát, không xác nhận đơn sai trạng thái.

## 11. Chatbox hỗ trợ ReCars
Chatbox hướng dẫn tìm/đặt xe, thanh toán theo từng bước, tiền cọc, tài khoản và chính sách; có thể gợi ý xe dựa trên kiểu xe đang hoạt động trong MongoDB. Tình trạng trống theo ngày được kiểm tra trên trang tìm xe. Câu hỏi ngoài phạm vi, nhạy cảm hoặc thiếu tôn trọng được từ chối lịch sự; chatbox không cần API key hay dịch vụ AI bên ngoài.

## 12. Chức năng bản đồ điểm nhận/trả xe
- Chức năng bản đồ giúp khách xem vị trí nhận và trả xe mô phỏng tại Trường Đại học Quy Nhơn.
- Công nghệ: React 19, Leaflet 1.9.4 và tile OpenStreetMap.
- Trang `/map` đặt bản đồ tâm tại tọa độ `13.7593966, 109.2172639`, zoom mức 17, hiển thị popup và vòng tròn điểm nhận/trả.
- Tọa độ được xác nhận bằng Nominatim/OpenStreetMap. Nút “Xem đường đi” mở Google Maps theo tọa độ cố định.
- Tên, địa chỉ và tọa độ quản lý trong `frontend/src/constants/location.js`; địa chỉ đặt đơn được khóa trong `backend/config/pickupLocation.js` và `backend/services/bookingService.js`.
- Không có API địa điểm riêng, collection `maps`, API GPS, nhân viên giao xe hay logic nhiều chi nhánh.
- Không thay đổi Schema MongoDB. Booking vẫn có các trường lịch sử `location` và `dropoff`, nhưng Backend ghi địa chỉ cố định thay vì tin dữ liệu tự nhập.
- Trang đặt xe khóa hai ô địa điểm ở chế độ read-only và hiển thị rõ đây là địa điểm mô phỏng, không giao xe tận nơi.

## 13. Xác thực và phân quyền
- Phiên dùng cookie HttpOnly chứa token ngẫu nhiên.
- MongoDB chỉ lưu hash token và thời hạn.
- Mật khẩu dùng scrypt.
- API quản trị yêu cầu `requireAdmin`.
- Đơn người dùng yêu cầu chủ sở hữu trừ Admin.
- Frontend chỉ ẩn/quyết định giao diện; backend mới kiểm tra nghiệp vụ và quyền.

## 13. Trường hợp lỗi
- Thiếu MongoDB: backend không mở API.
- Thiếu SePay: tạo thanh toán trả 503.
- Thiếu SMTP: gửi liên hệ/reset password trả 503.
- Input sai: 400 với thông báo lỗi.
- Trùng lịch/giao dịch: 409.
- Truy cập trái phép: 401/403.
- Không tìm thấy: 404.
- Mất kết nối backend: frontend hiện banner/toast hoặc trang thử kết nối lại.

## 14. Chức năng đã hoàn thiện
- Luồng Frontend/Backend theo tài khoản và quyền.
- Tính tiền/cọc và giữ lịch xe ở backend.
- Giao diện khách hàng và Admin theo tông xanh - trắng.
- SePay Sandbox.

## 15. Rà soát và xử lý phân hệ Admin
- Dashboard tính doanh thu ghi nhận từ tiền cọc đã thanh toán và tiền còn lại đã ghi nhận; đơn hủy hoặc hết hạn không được cộng vào doanh thu.
- Trang thanh toán hỗ trợ tìm theo mã giao dịch ReCars, mã đơn và mã giao dịch nhà cung cấp.
- CRUD xe/tài xế dùng API `/api/admin/cars` và `/api/admin/drivers`; hệ thống dùng ẩn/kích hoạt thay cho xóa vật lý để bảo toàn dữ liệu lịch sử.
- Đơn thuê quản lý qua `/api/bookings`, chỉ Admin được chuyển trạng thái; phân công tài xế yêu cầu đơn đã cọc và kiểm tra trùng lịch ở frontend và backend.
- Khách hàng và đánh giá quản lý qua `/api/admin/users` và `/api/admin/reviews`; không cho khóa tài khoản Admin.
- Thanh toán là trang đối soát read-only; không có API Admin tự đánh dấu giao dịch thành công.
- Chatbox ReCars trả lời FAQ nội bộ và lấy giá xe từ danh mục đang hoạt động.
- Responsive và thông báo loading/lỗi.

## 15. Hạn chế
- Cần MongoDB và tài khoản SePay/SMTP thật để kiểm thử tích hợp bên ngoài.
- Hoàn tiền không tự động; cần quy trình đối soát thủ công.
- VNPAY service cũ vẫn tồn tại trong backend để tham khảo/duy trì code; luồng giao diện chính được chuyển sang SePay.
- Không có test tự động trong dự án; cần bổ sung test suite riêng để kiểm thử liên tục.

## 16. Kịch bản kiểm thử
1. Build frontend bằng `npm run build`.
2. Kiểm tra syntax backend bằng `node --check`.
3. Khởi động backend sau khi cấu hình MongoDB.
4. Gọi `/api/health` mong đợi database `connected`.
5. Đăng ký/đăng nhập và kiểm tra cookie.
6. Customer gọi `/api/admin/users` mong đợi 403.
7. Tạo đơn; thử thay total/deposit trong payload; backend phải tính lại.
8. Tạo hai đơn trùng xe/ngày mong đợi 409.
9. Thử phân công tài xế trước cọc mong đợi 409.
10. Gửi IPN SePay giả/sai secret/sai amount mong đợi từ chối.
11. Gửi IPN SePay hợp lệ hai lần; giao dịch không được xác nhận hai lần.
12. Hoàn thành đơn rồi đánh giá; gửi đánh giá trùng mong đợi 409.
13. Kiểm tra responsive ở desktop, tablet và mobile.
14. Bật/tắt bộ lọc xe theo lịch; xác nhận yêu cầu `/api/cars` chạy theo khoảng ngày và không tràn ngang trên mobile.
