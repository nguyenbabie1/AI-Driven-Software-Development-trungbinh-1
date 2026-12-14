# Quy ước dự án Đặt phòng họp

Tham chiếu thiết kế giao diện tại `docs/design/rooms.png` và `docs/design/my-bookings.png`.

1. **Màu chủ đạo `#b3121b`:** Tên app trên thanh điều hướng, các nút hành động chính (`Đặt phòng`, `Đặt phòng này`), và mục điều hướng đang chọn (chữ kèm gạch chân) dùng màu đỏ `#b3121b`.
2. **Thanh điều hướng 3 mục:** Thanh đầu trang gồm tên `Đặt phòng họp` và 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`; giữ nguyên chức năng màn `Đặt phòng` hoạt động được.
3. **Danh sách dạng thẻ:** Danh sách trên màn `Phòng họp` và `Lịch của tôi` đều trình bày bằng thẻ (card grid responsive cho cả điện thoại), không dùng `<table>`.
4. **Định dạng ngày hiển thị:** Mọi ngày hiển thị cho người dùng viết dạng `dd/mm/yyyy` (ví dụ `14/12/2026`); dữ liệu API và SQLite giữ nguyên `YYYY-MM-DD`.
5. **Màn `Phòng họp` theo ngày:** Có bộ chọn ngày; mỗi thẻ phòng hiển thị tên phòng, `Sức chứa: X người`, danh sách khung giờ đang đặt trong ngày (`HH:MM–HH:MM đã đặt`, bỏ qua lịch đã hủy) hoặc `Còn trống cả ngày`, và nút `Đặt phòng này` (bấm vào mở màn `Đặt phòng` với phòng và ngày tương ứng được chọn sẵn).
6. **Không quản lý phòng:** Chỉ hiển thị danh sách phòng có sẵn từ API; không có chức năng, nút hay form thêm, sửa, xóa phòng.
7. **Màn `Lịch của tôi`:** Chỉ hiển thị lịch của người dùng thử `Nam` (không làm đăng nhập); mỗi thẻ hiển thị tiêu đề, tên phòng, `dd/mm/yyyy · HH:MM–HH:MM` và nhãn trạng thái `Đã đặt` hoặc `Đã hủy`.
8. **Hủy mềm (giữ bản ghi):** Khi hủy lịch, cập nhật trạng thái trong CSDL thành đã hủy thay vì xóa dòng (`DELETE`). Lịch đã hủy vẫn hiện ở `Lịch của tôi` với nhãn `Đã hủy`, ẩn nút `Hủy lịch`, và không chặn đặt trùng khung giờ đó.
9. **Hỏi xác nhận trước khi hủy:** Bấm `Hủy lịch` phải hiện bước xác nhận lại trước khi hủy; nếu người dùng không đồng ý thì giữ nguyên trạng thái `Đã đặt`.
10. **Tiếng Việt & không chép dữ liệu mockup:** Mọi nhãn và thông báo người dùng (kể cả lỗi mạng/JSON, không hiển thị trực tiếp `err.message` tiếng Anh) đều dùng tiếng Việt; chỉ dùng dữ liệu từ CSDL hiện có, không chép dữ liệu giả trong ảnh mockup (như `Ôn tập sprint`) vào code hay seed DB.
