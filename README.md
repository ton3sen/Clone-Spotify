# Antify - Spotify Premium Clone 🎵

Dự án này là một bản Clone của ứng dụng Spotify Premium được xây dựng bằng **React (Vite)** cho Frontend, **Node.js (Express)** cho Backend và **Firebase** làm cơ sở dữ liệu, lưu trữ hình ảnh/âm thanh và xác thực người dùng.

> [!NOTE]
> **Chế độ Ngoại tuyến (Offline Mock Mode):**
> Nhằm giúp bạn dễ dàng chạy và trải nghiệm dự án ngay lập tức mà không cần tạo trước tài khoản Firebase, cả Client và Server đã được thiết kế cơ chế **Tự động Fallback sang Mock Data**. Bạn có thể chạy thử trực tiếp mà không cần cấu hình bất kỳ biến môi trường nào!

---

## 🛠️ Cấu trúc thư mục

*   `/client`: Mã nguồn React Frontend (Vite)
*   `/server`: Mã nguồn Node.js Backend (Express)

---

## 🚀 Hướng dẫn khởi chạy nhanh

Hệ thống đã tự động cài đặt sẵn toàn bộ các thư viện (dependencies) cho bạn. Bạn chỉ cần chạy hai lệnh sau ở hai cửa sổ Terminal riêng biệt:

### 1. Khởi chạy Backend Server (Port 5000)
Chạy lệnh từ thư mục gốc của dự án hoặc chuyển vào thư mục `/server` và chạy:
```bash
cd server
npm run start
```
*Server sẽ chạy tại địa chỉ: `http://localhost:5000`*

### 2. Khởi chạy Frontend React (Port 5173)
Chạy lệnh từ thư mục gốc của dự án hoặc chuyển vào thư mục `/client` và chạy:
```bash
cd client
npm run dev
```
*Frontend sẽ chạy tại địa chỉ: `http://localhost:5173`*

---

## 🔥 Hướng dẫn kết nối Firebase thật (Khi bạn sẵn sàng)

Nếu bạn muốn kết nối dữ liệu thật từ tài khoản Firebase của bạn, vui lòng làm theo các bước sau:

### Bước 1: Tạo dự án Firebase
1. Truy cập [Firebase Console](https://console.firebase.google.com/) và tạo một dự án mới.
2. Kích hoạt các dịch vụ sau:
   *   **Authentication:** Bật phương thức đăng nhập `Email/Password` và `Google`.
   *   **Cloud Firestore:** Tạo database ở chế độ Test mode.
   *   **Cloud Storage:** Kích hoạt kho lưu trữ tệp tin.

### Bước 2: Cấu hình Backend (Server)
1. Trong Firebase Console, vào **Project Settings** > **Service Accounts**.
2. Nhấn nút **Generate new private key** để tải về file định dạng `.json` (Chứa private key).
3. Đổi tên file này thành `firebase-service-account.json` và lưu nó vào thư mục `/server/`.
4. Mở file `/server/.env` và thêm tên Storage Bucket của bạn vào biến:
   ```env
   FIREBASE_STORAGE_BUCKET=ten-du-an-cua-ban.appspot.com
   ```

### Bước 3: Cấu hình Frontend (Client)
1. Trong Firebase Console, thêm một **Web App** mới vào dự án để lấy các mã cấu hình SDK.
2. Sao chép các khóa cấu hình và điền vào file `/client/.env`:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

---

## ✨ Các tính năng chính đã tích hợp
*   **Trình phát nhạc cao cấp:** Thanh điều khiển phát nhạc có slider seek vị trí bài hát, volume, nút skip/prev, và hiệu ứng Sound Wave động.
*   **Tạo Playlist:** Thêm bài hát vào danh sách phát và quản lý riêng tư.
*   **Danh sách Yêu thích (Liked Songs):** Thả tim bài hát yêu thích để tự động gom nhóm.
*   **Trình Upload chuyên nghiệp:** Form upload cho phép tải lên file MP3 và tự động đặt tên bài hát, chọn ảnh bìa (Cover art) lên Cloud Storage.
*   **Bảo vệ Route (Authentication):** Chỉ những user đã đăng nhập mới có quyền Upload bài hát mới hoặc tạo Playlist.
*   **Giao diện Premium Dark Mode:** Thiết kế mờ kính Glassmorphism sang trọng, tông màu đen-xanh đặc trưng.
