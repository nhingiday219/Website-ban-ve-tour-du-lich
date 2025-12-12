Đề tài thực tập tốt nghiệp - Nguyễn Tiến Anh Huy - 3120221193
# Dự án Đặt Vé Tour Du Lịch - GoGoTravel

##  Hướng dẫn cài đặt và chạy dự án

### Bước 1: Cài đặt dependencies cho Backend:

Mở terminal mới và chạy
```bash
cd backend
npm install
```

### Bước 2: Cài đặt dependencies cho Frontend

Mở terminal mới và chạy:

```bash
cd frontend
npm install
```

### Bước 3: Cấu hình Firebase

**Quan trọng**: Bạn cần có file `serviceAccountKey.json` từ Firebase Console.

1. Đăng nhập vào [Firebase Console](https://console.firebase.google.com/)
2. Chọn project `duanweb-6dad0` (tên dự án của bạn)
3. Vào **Project Settings** > **Service Accounts**
4. Click **Generate New Private Key**
5. Tải file JSON về và đặt tên là `serviceAccountKey.json`
6. Đặt file này vào thư mục `backend/`

### Bước 4: Kiểm tra cấu hình Cloudinary

Cloudinary đã được cấu hình sẵn trong file `backend/config/cloudinary.js`. Hãy thay đổi theo các thông số trên dự án Cloudinary của bạn

### Bước 5: Chạy Backend Server

Mở terminal và chạy:

```bash
cd backend
npm run dev
```

Backend sẽ chạy tại: `http://localhost:5000`

### Bước 6: Chạy Chat Server (Socket.io)

Mở terminal mới và chạy:

```bash
cd backend
npm run chat
```

Chat server sẽ chạy tại: `http://localhost:3003`

### Bước 7: Chạy Frontend

Mở terminal mới và chạy:

```bash
cd frontend
npm run dev
```

Frontend sẽ chạy tại: `http://localhost:3000`

## 📝 Tài khoản Admin

Nếu chưa có tài khoản ADMIN hãy:
B1: Tạo một tài khoản mới
B2: Vào dự án của bạn trên [Firebase Console](https://console.firebase.google.com/)
B3: Vào **Firestore Database** > Vào bảng **User** > Vào tài khoản bạn muốn thay đổi role > Vào **roleId** thay đổi "user" sang "admin"