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
  ├── metro.config.js
  ├── package.json
  ├── README.md
  ├── screenshots/
  │   ├── 01-tasks-list.png
  │   ├── 02-task-editing.png
  │   └── 03-task-filter.png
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
| Đóng gói Metro/Expo bundle Android & Web (`npx expo export`) | PASS |
| Thêm 3 công việc, đánh dấu xong, chế độ sửa & lọc `"Chưa xong"` (Expo Web + SQLite WASM) | PASS |
| Xác nhận xóa tương thích đa nền tảng (`Alert.alert` trên mobile, `confirm` trên Web) | Đã bổ sung |
| Thêm/sửa/xóa và tìm kiếm trên thiết bị Android/iOS | CHƯA THỬ trên Android/iOS |
| Nhập tên rỗng/toàn khoảng trắng hoặc vượt 120 ký tự | CHƯA THỬ trên Android/iOS |
| Thoát hoàn toàn ứng dụng rồi mở lại trên Android/iOS: dữ liệu vẫn còn | CHƯA THỬ trên Android/iOS |

> Trước khi xác nhận hoàn tất cuối cùng, hãy chạy thử trên Android/iOS, thoát hẳn ứng dụng rồi mở lại để xác nhận dữ liệu bền vững, sau đó cập nhật lại trạng thái trong bảng kiểm thử.

## Ghi chú thực hành với PLAI
- Đã hỏi trợ lý PLAI (`https://troly.ngocminhtran.com`) về cách rà soát logic CRUD, dùng tham số SQL (`?`) trong `expo-sqlite` và danh sách kiểm thử lưu bền vững cùng các trường hợp biên trên thiết bị thật.
- Tự rà soát lại mã nguồn: mọi truy vấn nhận đầu vào người dùng đều dùng tham số `?`, sau mỗi thao tác `INSERT`/`UPDATE`/`DELETE` đều gọi lại `loadTasks()` từ SQLite và đã bổ sung xác nhận xóa tương thích cả Web lẫn mobile.
