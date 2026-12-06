# ReCars - Website cho thuê xe

ReCars là ứng dụng cho thuê xe gồm giao diện React/Vite, API Express và cơ sở dữ liệu MongoDB. Repository này chứa cả frontend và backend.

## Công nghệ và cấu trúc

- `frontend/`: giao diện khách hàng và Admin, trang bản đồ Leaflet, gọi API.
- `backend/`: REST API, xác thực và phân quyền, xử lý nghiệp vụ và truy cập MongoDB.
- `backend/routes/api.js`: khai báo các route API.
- `backend/controllers/`: tiếp nhận request và tạo response.
- `backend/services/`: xử lý nghiệp vụ đặt xe, thanh toán và các dịch vụ khác.
- `backend/models/`: schema và index MongoDB.
- `RECARS_SYSTEM_DOCUMENTATION.md`: tài liệu chi tiết về kiến trúc, API và nghiệp vụ.

## Chạy dự án trên máy cá nhân

Cần Node.js `24.14.0` và MongoDB đang chạy (local hoặc một MongoDB URI được cấp quyền).

### 1. Tải source và cài dependencies

Clone nhánh muốn làm việc. Ví dụ:

```powershell
git clone --branch main --single-branch https://github.com/nguyenngocthanhkha/Recars_moi_nhom_anh_em.git
cd Recars_moi_nhom_anh_em
npm install
```

Backend có dependencies riêng:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Mở `backend/.env` và kiểm tra `MONGODB_URI`, `PORT` và `CLIENT_ORIGIN`. Cấu hình mẫu mặc định dùng MongoDB local tại `mongodb://127.0.0.1:27017/recars`.

Frontend mặc định gọi `/api`; khi chạy Vite, request được proxy tới backend tại `http://localhost:5000`. Nếu cần đổi địa chỉ API, tạo `frontend/.env` dựa trên `frontend/.env.example` và đặt `VITE_API_BASE_URL`.

Không commit hoặc chia sẻ `backend/.env`, `frontend/.env`, token, mật khẩu hay khóa dịch vụ. Các file `.env` và file tài khoản local đã được gitignore.

### 2. Chạy Backend và Frontend

Mở terminal thứ nhất tại `backend/`:

```powershell
npm run dev
```

Mở terminal thứ hai tại thư mục gốc repository:

```powershell
npm run dev
```

Vite hiện địa chỉ frontend trong terminal (mặc định `http://localhost:5173`). MongoDB phải truy cập được thì Backend mới mở API. Nếu cần dữ liệu demo cho MongoDB local mới, có thể chạy `npm run seed` trong `backend/`; không chạy seed vào database thật nếu chưa được phép.

Build frontend:

```powershell
npm run build
```

## Nghiệp vụ chính

- Khách hàng xem xe, lọc theo lịch, tạo đơn và theo dõi trạng thái đơn.
- Backend tự tính chi phí và tiền cọc: tự lái cọc 30% tiền thuê; có tài xế cọc 20% tổng chi phí gồm tiền xe và phí tài xế.
- Đơn chờ cọc có thời hạn thanh toán 3 ngày. Backend kiểm tra trùng lịch; nếu xe đã được giữ trong khoảng ngày yêu cầu, request bị từ chối thay vì tạo đơn trùng.
- Chỉ xác nhận thanh toán khi Backend nhận và xác minh IPN SePay hợp lệ. Admin đối soát giao dịch, không tự đánh dấu thanh toán thành công.
- Chỉ phân công tài xế sau khi tiền cọc được xác nhận; Backend tiếp tục kiểm tra tài xế có bị trùng lịch không.
- Điểm nhận/trả hiện tại là một địa điểm mô phỏng cố định; không phải chức năng giao xe tận nơi hay hệ thống nhiều chi nhánh.

## Nhánh Git và phân công

Mỗi nhánh đều chứa toàn bộ source frontend và backend; nhánh không tách riêng thư mục. Các nhánh hiện có:

- `main`: bản tích hợp chung.
- `front_trung`: phạm vi frontend - trang React, giao diện, state và luồng gọi API.
- `back_kha`: phạm vi backend - route, middleware, controller, service, model và nghiệp vụ.
- `test_kimanh`: phạm vi kiểm thử - kịch bản, kết quả và lỗi phát hiện.

Khi mới tạo, các nhánh phụ bắt đầu từ cùng một bản mã nguồn. Thay đổi trên một nhánh không tự động xuất hiện trên nhánh khác. Sau khi hoàn thành, push nhánh và tạo Pull Request vào `main` để xem xét/tích hợp.

### Frontend - Trung

Frontend chịu trách nhiệm hiển thị và nhận thao tác của khách hàng/Admin; quyết định về giá, quyền và trạng thái cuối cùng thuộc Backend. Khách hàng tìm/lọc xe theo ngày, xem chi tiết, gửi yêu cầu đặt xe, thanh toán cọc và theo dõi đơn. Trang đặt xe hiển thị điểm nhận/trả mô phỏng cố định. Giao diện đọc dữ liệu và thông báo thành công/lỗi từ API, không tự xác nhận thanh toán. Khu vực Admin hiển thị dữ liệu và hành động tương ứng với quyền tài khoản; quyền vẫn được kiểm tra lại ở Backend. Các luồng này nằm chủ yếu trong `frontend/src/pages/`, `frontend/src/components/`, `frontend/src/context/` và `frontend/src/services/`.

### Backend - Kha

Request đi từ `backend/routes/api.js` qua middleware xác thực/phân quyền, controller rồi tới service/model và MongoDB. Khi tạo đơn, Backend kiểm tra dữ liệu, lấy giá từ dữ liệu xe và tự tính tổng tiền, tiền cọc và phần còn lại: tự lái cọc 30% tiền thuê; có tài xế cọc 20% tổng chi phí gồm tiền thuê và phí tài xế. Đơn chờ cọc giữ lịch tối đa 3 ngày. Backend kiểm tra khoảng ngày và MongoDB có unique index để chặn hai đơn giữ cùng xe/ngày; xung đột trả lỗi thay vì tạo đơn trùng. Thanh toán chỉ được xác nhận sau khi IPN SePay hợp lệ; không tin trạng thái do trình duyệt gửi và Admin không có thao tác tự đánh dấu giao dịch thành công. Chỉ sau khi cọc được xác nhận mới phân công tài xế, đồng thời Backend kiểm tra lịch tài xế. API Admin cũng yêu cầu quyền Admin ở Backend.

### Kiểm thử - Kim Anh

Vai trò kiểm thử là xác nhận các luồng trên hoạt động qua giao diện và API, đồng thời ghi lại môi trường, nhánh/commit, dữ liệu thử, bước thực hiện, kết quả mong đợi và kết quả thực tế. Ưu tiên kiểm tra đặt trùng xe/ngày, công thức cọc, đơn hết hạn sau 3 ngày, IPN hợp lệ/không hợp lệ, phân công tài xế trước và sau khi cọc, API Admin với tài khoản thường, cũng như responsive và lỗi mạng. Dùng dữ liệu kiểm thử có thể hoàn tác; không xóa hay sửa dữ liệu thật nếu chưa được đồng ý. Các test tự động hiện có kiểm tra một số logic chat, kiểm tra ảnh đại diện và tiện ích doanh thu/tìm giao dịch Admin; chúng không thay thế kiểm thử tích hợp SePay, MongoDB hay toàn bộ giao diện.

Hiện có các file kiểm thử: `backend/services/chatService.test.js`, `backend/validators/profileAvatar.test.js` và `frontend/src/utils/admin.test.js`. Các package hiện chưa khai báo lệnh `npm test`; hãy ghi rõ lệnh/test case thực tế đã chạy, không ghi kết quả chưa kiểm chứng.
