# Báo Cáo Hoàn Thành: Hệ Thống Quản Lý Kho Xuất Nhập Khẩu (WMS)

Dự án Hệ thống Quản lý Kho Xuất Nhập Khẩu đã được hoàn thành 100% với toàn bộ các tính năng từ Backend đến Frontend, tuân thủ đúng kiến trúc, công nghệ và yêu cầu đã đề ra ban đầu.

## Tổng Quan Kiến Trúc
- **Monorepo:** Dự án bao gồm 2 thư mục `backend` và `frontend` nằm chung trong một repository.
- **Backend (Node.js/Express/MongoDB):** Thiết kế theo mô hình MVC. Bao gồm hệ thống bảo mật bằng JWT & Authorization Roles, và cơ chế **MongoDB Sessions (Transactions)** bảo đảm tính toàn vẹn dữ liệu cực kỳ khắt khe khi cộng/trừ tồn kho.
- **Frontend (React/Vite/TailwindCSS/Zustand):** Thiết kế giao diện cực kỳ hiện đại với Glassmorphism, animations mượt mà, phân quyền hiển thị Sidebar theo vai trò của User. Tích hợp biểu đồ trực quan qua Recharts.

---

## Các Module Đã Hoàn Thành

### 1. Phân Quyền & Bảo Mật (Auth & Roles)
- 3 cấp độ: `admin`, `warehouse_staff`, `accountant`.
- Middleware bảo vệ Backend endpoints. Guard Routes bảo vệ trang trên Frontend.

### 2. Quản Lý Danh Mục (CRUD)
- Hàng hóa (Product) có định mức tồn tối thiểu.
- Kho hàng (Warehouse).
- Nhà cung cấp (Supplier) & Khách hàng (Customer).

### 3. Quy Trình Vận Hành (Order Operations)
- **Phiếu Nhập (Import Orders)**: Tích hợp chọn nhà cung cấp, thêm hàng loạt sản phẩm. Khi duyệt, hệ thống kích hoạt *Transaction*, sinh dữ liệu Tồn Kho (Inventory) & Ghi nhận lịch sử (TransactionLog).
- **Phiếu Xuất (Export Orders)**: Validate nghiêm ngặt việc xuất hàng (chỉ cho phép xuất các sản phẩm có đủ tồn kho hiện tại trong kho đã chọn). Khi duyệt, tồn kho bị trừ thông qua Transaction.
- **Kiểm Kê Kho (Stock Adjustments)**: Form kiểm kê so sánh trực tiếp số hệ thống và số đếm thực tế để sinh ra phiếu điều chỉnh (bù trừ tự động khi Admin duyệt).

### 4. Tồn Kho Chi Tiết (Inventory)
- Giao diện thẻ trực quan thể hiện giá trị tồn kho tại từng kho, của từng sản phẩm.
- Filter lọc theo từng kho hàng cụ thể.

### 5. Cảnh Báo & Báo Cáo (Reports & Alerts)
- **Dashboard**: Các thống kê tổng quan (số lượng, tổng giá trị) hiển thị nổi bật trên đầu trang. Biểu đồ luân chuyển & phân bổ. Bảng cảnh báo rút gọn.
- **Báo Cáo (Reports)**: Báo cáo doanh thu, luân chuyển hàng hóa. Hỗ trợ lọc theo khoảng thời gian và **Xuất file Excel (ExcelJS)**.
- **Cảnh báo (Alerts)**: Hệ thống CronJob ngầm tính toán chênh lệch tồn kho thực tế với mức tối thiểu và đưa ra cảnh báo. Màn hình cảnh báo rõ ràng với call-to-action đi tới Phiếu Nhập.
- **Xuất PDF**: In Phiếu xuất và Phiếu nhập ra định dạng PDF chuẩn (PDFKit).

---

## Hướng Dẫn Chạy & Kiểm Thử

Bạn có thể mở một Terminal riêng biệt và tiến hành chạy lệnh từ thư mục gốc của dự án:

1. **Khởi tạo dữ liệu mẫu** (Nếu bạn chưa chạy):
```bash
cd backend
npm run seed
```

2. **Chạy song song cả Frontend và Backend**:
```bash
# Ở thư mục gốc (Import-Export-Warehouse-Management)
npm run dev
```

> [!TIP] 
> Bạn có thể truy cập trang web ở địa chỉ: `http://localhost:5173`.
> Đăng nhập với tài khoản:
> - Tên đăng nhập: `admin` (hoặc `staff`, `accountant`)
> - Mật khẩu: `123456`

Xin chúc mừng! Toàn bộ hệ thống quản lý kho đã sẵn sàng để sử dụng và phát triển tiếp!
