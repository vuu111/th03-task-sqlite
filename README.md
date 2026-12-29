# TH03 — Quản lý công việc bằng SQLite

Ứng dụng quản lý công việc lưu trữ cục bộ bền vững trên thiết bị bằng `expo-sqlite`, hỗ trợ đầy đủ thao tác CRUD (thêm, đọc, sửa, xóa), đánh dấu hoàn thành, lọc trạng thái và tìm kiếm.

## Hình ảnh giao diện
> Ảnh chụp thực tế từ ứng dụng chạy trên **Expo Web (khung màn hình di động 390×844)** sử dụng `expo-sqlite` (WASM) qua `metro.config.js`. Vẫn cần kiểm thử lưu bền vững trên thiết bị thật Android/iOS (thoát hẳn app rồi mở lại).

| Danh sách công việc | Chế độ đang chỉnh sửa | Lọc "Chưa xong" |
| :---: | :---: | :---: |
| ![Danh sách công việc](screenshots/01-tasks-list.png) | ![Đang chỉnh sửa công việc](screenshots/02-task-editing.png) | ![Bộ lọc Chưa xong](screenshots/03-task-filter.png) |

## Chức năng

### Đã hoàn thành
- Khởi tạo CSDL SQLite cục bộ `th03_tasks.db` với bảng `tasks (id, title, completed, created_at)` bằng `SQLite.openDatabaseAsync()` và `CREATE TABLE IF NOT EXISTS`.
- Tách riêng lớp dữ liệu `src/db/tasksDb.js` với các hàm `initDatabase()`, `loadTasks()`, `getTaskById()`, `insertTask()`, `updateTask()`, `deleteTask()`.
- Toàn bộ câu truy vấn có dữ liệu người dùng đều sử dụng tham số SQL (`?`), không ghép trực tiếp chuỗi đầu vào vào lệnh SQL.
- Sau mỗi thao tác thêm/sửa/đánh dấu hoàn thành/xóa, ứng dụng đều gọi lại `loadTasks()` từ SQLite để đồng bộ danh sách (không chỉ cập nhật mảng RAM).
- Giao diện gồm biểu mẫu thêm/sửa công việc (`TextInput`, đếm ký tự, nút **Thêm / Lưu sửa / Hủy chỉnh sửa**), `FlatList` với component `TaskRow.js`, đánh dấu hoàn thành, xác nhận trước khi xóa (`Alert.alert`), ô tìm kiếm (hỗ trợ tiếng Việt) và bộ lọc **Tất cả / Chưa xong / Đã xong**.
- Kiểm tra đầu vào rỗng/chỉ khoảng trắng, giới hạn tối đa 120 ký tự, xử lý trạng thái danh sách rỗng và lỗi khởi tạo/truy vấn SQLite (có nút **Thử lại**).

### Chưa thực hiện
- Chưa đồng bộ đám mây (SQLite là CSDL cục bộ trên thiết bị, không cần Internet).

## Công nghệ và cấu trúc
- React Native (`0.88.2`), Expo (`~58.1.5`), JavaScript (`.js`), `expo-sqlite` (`~58.0.20`).
- Cấu trúc mã nguồn:
  ```text
  th03-task-sqlite/
  ├── App.js
  ├── index.js
  ├── app.json
  ├── package.json
  ├── README.md
  └── src/
      ├── db/
      │   └── tasksDb.js
      └── components/
          └── TaskRow.js
  ```

## Chạy chương trình
```bash
npm install
npx expo start
```
> **Lưu ý:** Cần kiểm thử lưu bền vững SQLite trên **thiết bị thật Android/iOS (Expo Go)** hoặc trình giả lập Android/iOS; chỉ kiểm tra trên trình duyệt web không đủ xác nhận SQLite trên thiết bị.

## Tự kiểm thử
| Kịch bản | Trạng thái |
| --- | --- |
| Đóng gói Metro/Expo bundle (`npx expo export`) | Đã kiểm tra (xem kết quả chạy) |
| Thêm nhiều công việc và hiển thị từ SQLite | CHƯA THỬ trên thiết bị Android/iOS |
| Sửa tên công việc và đánh dấu hoàn thành | CHƯA THỬ trên thiết bị Android/iOS |
| Xóa công việc có hộp thoại xác nhận | CHƯA THỬ trên thiết bị Android/iOS |
| Tìm kiếm và lọc Tất cả / Chưa xong / Đã xong | CHƯA THỬ trên thiết bị Android/iOS |
| Nhập tên rỗng/toàn khoảng trắng hoặc vượt 120 ký tự | CHƯA THỬ trên thiết bị Android/iOS |
| Thoát hoàn toàn ứng dụng rồi mở lại: dữ liệu vẫn còn | CHƯA THỬ trên thiết bị Android/iOS |

> Trước khi nộp bài trên PLAI, hãy chạy thử trên Android/iOS, thoát hẳn ứng dụng rồi mở lại để xác nhận dữ liệu bền vững, sau đó cập nhật lại trạng thái trong bảng kiểm thử.

## Ghi chú thực hành với PLAI
- (Tự cập nhật sau khi hỏi AI trên `https://troly.ngocminhtran.com` bằng tài khoản PLAI của bạn, ví dụ: vấn đề đã hỏi về cách gọi lại `SELECT` sau `INSERT/UPDATE` hoặc cách dùng tham số `?` trong `expo-sqlite`.)
