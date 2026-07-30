# 📖 Hướng Dẫn Sử Dụng Hệ Thống Quản Lý Kho (WMS)

Tài liệu này hướng dẫn cách sử dụng ứng dụng web, quy trình làm việc chuẩn cho từng vị trí, cách xử lý sai sót và kịch bản test cho các bạn Tester.

---

## 1. Phân Quyền Người Dùng (Roles)

Hệ thống được chia thành 3 vai trò chính để đảm bảo an toàn dữ liệu:

- 👑 **Quản trị viên (Admin)**: Có toàn quyền trên hệ thống. Là người **duyệt (Approve)** các phiếu nhập/xuất và phiếu kiểm kê (điều chỉnh tồn kho). Có quyền xóa dữ liệu và xem mọi báo cáo doanh thu.
- 👷 **Nhân viên kho (Warehouse Staff)**: Phụ trách luân chuyển hàng hóa. Được phép **tạo** phiếu nhập/xuất, tạo phiếu kiểm kê (chưa được duyệt), quản lý thông tin Hàng hóa, Kho, Đối tác. Không xem được báo cáo doanh thu tổng.
- 💼 **Kế toán (Accountant)**: Chuyên rà soát số liệu. Xem danh sách hàng hóa, hóa đơn xuất nhập để đối soát công nợ. Xem Báo cáo thống kê, xuất Excel, nhưng **không** được phép tạo/sửa đổi hóa đơn hay kho bãi.

---

## 2. Hướng Dẫn Quy Trình Nghiệp Vụ (Workflows)

### 2.1. Quy trình Nhập Kho (Import Orders)
**Mục đích:** Ghi nhận hàng hóa từ nhà cung cấp đưa vào kho.

1. **Tạo phiếu (Staff/Admin):**
   - Vào menu **Nhập kho** -> Nhấn nút **Tạo phiếu**.
   - Chọn *Nhà cung cấp* và *Kho* cần nhập vào.
   - Thêm từng sản phẩm vào danh sách, điền số lượng. Hệ thống sẽ tự động tính thành tiền dựa trên giá nhập.
   - Nhấn **Tạo phiếu nhập**. Phiếu sẽ ở trạng thái `Chờ duyệt` (Pending). Lúc này tồn kho **chưa** tăng.
2. **Duyệt phiếu (Admin):**
   - Admin vào menu Nhập kho, bấm biểu tượng **Xem chi tiết** (hình tờ giấy) của phiếu đang chờ duyệt.
   - Kiểm tra thông tin, bấm **Duyệt phiếu nhập**. 
   - *Kết quả:* Tồn kho thực tế tự động tăng, trạng thái phiếu chuyển thành `Đã duyệt`.
3. **In hóa đơn PDF:**
   - Sau khi phiếu được duyệt, biểu tượng **Tải PDF** sẽ hiện ra ở cột Thao tác. Nhấp vào để lưu trữ hoặc in ra giấy.

### 2.2. Quy trình Xuất Kho (Export Orders)
**Mục đích:** Giao hàng từ kho cho khách hàng.

1. **Tạo phiếu (Staff/Admin):**
   - Vào menu **Xuất kho** -> **Tạo phiếu**.
   - Chọn *Khách hàng* và *Kho xuất*.
   - **Lưu ý cực kỳ quan trọng:** Hệ thống chỉ hiển thị những sản phẩm *đang có sẵn tồn kho lớn hơn 0* tại kho đó. Bạn không thể xuất nhiều hơn số lượng hệ thống cho phép.
   - Nhấn **Tạo phiếu xuất**. Trạng thái: `Chờ duyệt`.
2. **Duyệt phiếu (Admin):**
   - Admin kiểm tra lại và bấm **Duyệt phiếu xuất**.
   - *Kết quả:* Tồn kho tự động trừ đi.
3. **In hóa đơn PDF:** Bấm nút Tải PDF như quy trình nhập kho.

---

## 3. Rà Soát Sai Sót & Kiểm Kê (Audit & Stock Adjustment)

Trong quá trình lưu kho sẽ không tránh khỏi mất mát, hư hỏng hoặc sai lệch giữa "số lượng thực tế" và "số lượng trên máy tính". Đây là quy trình xử lý:

1. **Phát hiện sai lệch:**
   - Nhân viên vào menu **Tồn kho chi tiết**, hệ thống ghi nhận sản phẩm A có tồn 100 cái.
   - Nhân viên đếm thực tế trong kho chỉ còn 95 cái (mất/hư hỏng 5 cái).
2. **Tạo phiếu kiểm kê (Staff/Admin):**
   - Vào menu **Kiểm kê** -> Bấm **Tạo phiếu kiểm kê**.
   - Chọn kho và sản phẩm bị sai lệch. Hệ thống sẽ hiển thị "Tồn hệ thống: 100".
   - Nhân viên nhập "Thực tế đếm được: 95" -> Hệ thống báo chênh lệch **-5**.
   - Điền lý do: "Hư hỏng do chuột cắn" -> Bấm **Lưu phiếu**.
3. **Duyệt bù trừ (Admin):**
   - Kế toán/Admin xem xét lý do. Nếu hợp lý, Admin tiến hành **Duyệt**.
   - *Kết quả:* Tồn kho máy tính lập tức bị ép sửa thành 95 cái để khớp với thực tế. Một bản ghi (Transaction Log) sẽ lưu lại người thực hiện để quy trách nhiệm nếu cần.

### 3.1. Rà soát tổng quát (Cho Kế Toán / Admin)
- Kế toán vào màn hình **Báo cáo**, chọn mốc thời gian, xem **Lợi nhuận gộp**, Tổng thu/chi và Top sản phẩm biến động. 
- Bấm **Xuất Excel** để gửi cho Ban giám đốc hoặc đưa vào hệ thống kế toán nội bộ (Fast, Misa...).
- Quản lý vào màn hình **Cảnh báo**, hệ thống sẽ bôi đỏ danh sách các sản phẩm đang có số tồn kho nhỏ hơn mức An toàn để lên kế hoạch đặt mua thêm.

---

## 4. Hướng Dẫn Kiểm Thử (Cho Tester)

Dưới đây là các kịch bản (Test cases) cần kiểm tra để đảm bảo hệ thống chặn mọi sai sót:

### 🧪 Kịch bản 1: Phân Quyền Xuyên Tham Chiếu
- Đăng nhập bằng tài khoản **Kế toán** (`accountant` / `123456`).
- Thử điều hướng url tay (`http://localhost:5173/import-orders`) -> Bấm nút "Tạo phiếu" xem có được không (Nút Tạo phiếu phải biến mất).
- Nếu Kế toán gọi API trực tiếp bằng Postman để tạo phiếu (`POST /api/import-orders`), hệ thống phải trả về lỗi `403 Forbidden` (Đã chặn ở Backend bằng middleware `authorize`).

### 🧪 Kịch bản 2: Bán Hàng Khống (Over-exporting)
- Đăng nhập Admin hoặc Staff.
- Vào Kho xem Sản phẩm B có tồn kho là `10`.
- Vào tạo **Phiếu xuất**, cố tình điền tay số lượng xuất là `15`. 
- Giao diện (Frontend) sẽ tự động ép số lượng về tối đa là 10.
- Giả sử Tester cố tình dùng tool chặn request và gửi quantity = 15 lên Backend, hệ thống backend phải `rollback transaction` và báo lỗi `"Tồn kho không đủ"`.

### 🧪 Kịch bản 3: Xử Lý Đảo Chiều Giao Dịch Đồng Thời (Concurrency)
- Cùng một lúc, Tài khoản A tạo Phiếu Xuất (lấy 10 sản phẩm).
- Tài khoản B tạo phiếu Kiểm Kê (thông báo kho đã mất sạch).
- Admin tiến hành bấm "Duyệt" phiếu xuất của tài khoản A, đồng thời bấm "Duyệt" phiếu kiểm kê của tài khoản B.
- *Kết quả mong đợi:* Nhờ có MongoDB Session Transaction tích hợp trong Backend, một trong hai request sẽ phải thất bại và báo lỗi do dữ liệu tồn kho đã bị khóa (Lock/Atomic update), tránh tình trạng số lượng tồn kho bị âm.

### 🧪 Kịch bản 4: Xóa Dữ Liệu Ràng Buộc
- Cố gắng vào mục **Hàng hóa**, bấm Xóa một sản phẩm đang có trong một Phiếu Nhập / Tồn kho.
- *Kết quả:* Không xóa được, hệ thống báo lỗi đã có dữ liệu ràng buộc. Cần vô hiệu hóa (Deactivate) sản phẩm thay vì Xóa vật lý.

### 🧪 Kịch bản 5: Chu kỳ cảnh báo (Cron Job)
- Vào sản phẩm, sửa định mức tồn tối thiểu (minStock) thành 100.
- Chờ đến khi CronJob 15 phút quét một lần hoặc gọi API cảnh báo.
- Kiểm tra tab **Cảnh báo (Alerts)** xem sản phẩm đó có nổi lên danh sách cảnh báo báo đỏ hay không.
