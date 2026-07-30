# Hệ Thống Quản Lý Kho Xuất Nhập Khẩu (WMS)

Dự án Hệ thống quản lý kho Full-stack với kiến trúc Monorepo, cung cấp các tính năng quản lý hàng hóa, xuất nhập tồn, kiểm kê, cảnh báo tồn kho thấp và hệ thống báo cáo biểu đồ trực quan.

## Công nghệ sử dụng
- **Frontend**: React (Vite), TailwindCSS v4, Zustand, Axios, React Router, Recharts, Lucide React
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), Zod, JWT, ExcelJS, PDFKit
- **Mô hình**: MVC Pattern (Backend), Kiến trúc Monorepo.

## Tính năng chính
- Phân quyền người dùng (Admin, Nhân viên kho, Kế toán)
- Quản lý Hàng hóa, Danh mục, Kho hàng, Nhà cung cấp, Khách hàng
- Quy trình Tạo & Duyệt Phiếu nhập, Phiếu xuất (cộng trừ tồn kho qua MongoDB Transaction)
- Quản lý tồn kho chi tiết, Cảnh báo tồn kho thấp
- Kiểm kê kho (Cân bằng tồn kho)
- Báo cáo thống kê, biểu đồ (Recharts) và Xuất Excel (ExcelJS)
- In phiếu nhập/xuất dạng PDF

## Hướng dẫn cài đặt và chạy ứng dụng

### 1. Cài đặt Dependencies

Tại thư mục gốc, mở terminal và chạy:

```bash
# Cài đặt thư viện cho cả Backend và Frontend
npm install
```

### 2. Cấu hình môi trường

Tạo file `.env` trong thư mục `backend/` với nội dung sau (bạn có thể thay đổi cấu hình nếu cần):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/wms_db
JWT_SECRET=supersecretkey_wms_2026
```

*(Lưu ý: Bạn cần có MongoDB đang chạy ở cổng `27017`)*

### 3. Nạp dữ liệu mẫu (Seeding)

Đảm bảo bạn có dữ liệu để kiểm thử, chạy lệnh seed để tạo Admin, Nhân viên kho, Kế toán cùng các sản phẩm, kho mẫu:

```bash
cd backend
npm run seed
```

Tài khoản đăng nhập mặc định:
- **Admin**: `admin` / `123456`
- **Nhân viên kho**: `staff` / `123456`
- **Kế toán**: `accountant` / `123456`

### 4. Chạy ứng dụng

Bạn có thể chạy cùng lúc Backend và Frontend từ thư mục gốc bằng lệnh:

```bash
npm run dev
```

- **Frontend** sẽ chạy tại: [http://localhost:5173](http://localhost:5173)
- **Backend API** sẽ chạy tại: [http://localhost:5000/api](http://localhost:5000/api)

## Kiến trúc thư mục

```
/
├── backend/
│   ├── src/
│   │   ├── config/       # Kết nối DB, biến môi trường
│   │   ├── controllers/  # API logic
│   │   ├── jobs/         # Cron jobs
│   │   ├── middleware/   # Xác thực, xử lý lỗi
│   │   ├── models/       # Mongoose Schemas
│   │   ├── routes/       # Express Router
│   │   ├── services/     # Business logic, DB Transactions
│   │   └── validators/   # Zod Schemas
│   └── index.js          # Entry point
│
└── frontend/
    ├── src/
    │   ├── api/          # Axios instance & API functions
    │   ├── components/   # Reusable UI (Modal, Sidebar...)
    │   ├── pages/        # Dashboard, Quản lý kho, Nhập/Xuất...
    │   ├── stores/       # Zustand State Management
    │   └── App.jsx       # React Router setup
    └── index.css         # TailwindCSS v4 design system
```
