# Tiệm Tạp Hoá Phố Tàu · 唐人街小卖部 (v2.0)

Web game 2D & ứng dụng macOS native học **160 từ vựng tiếng Trung HSK 1–4** kết hợp mô phỏng mở tiệm tạp hoá ở Phố Tàu (Full-Stack: Python 3 + SQLite + Email OTP Cloud Save + giọng đọc bản địa `Tingting zh-CN` + PWA + App macOS `.app`).

## 1. Mở nhanh dưới dạng App macOS (không cần Terminal)

Click đúp trực tiếp vào ứng dụng:
- **`Tiệm Tạp Hoá Phố Tàu.app`** (có thể kéo vào thư mục `/Applications` hoặc Desktop để dùng lâu dài; dữ liệu SQLite tự lưu bền vững tại `~/Library/Application Support/TiemTapHoaPhoTau/`).

Để đóng gói lại `.app` sau khi chỉnh sửa mã nguồn:
```bash
cd /Users/met/Desktop/ANTIGRAVITY/tiem-tap-hoa-pho-tau
bash build_macos_app.sh
```

## 2. Chạy bản Web / Cài PWA trên điện thoại

```bash
cd /Users/met/Desktop/ANTIGRAVITY/tiem-tap-hoa-pho-tau
python3 server.py
```

Sau đó mở `http://127.0.0.1:8765` trên trình duyệt (hoặc cài trực tiếp ra màn hình chính iOS/Android/Chrome qua biểu tượng cài PWA).

## Nội dung chính (v2.0)
- **160 từ vựng HSK 1–4** (8 danh mục × 20 món) kèm 160 biểu tượng SVG vẽ tay, lượng từ chuẩn và phát âm `Tingting zh-CN`.
- **4 giai đoạn phát triển tiệm**: `小卖部 (GĐ1)` → `便利店 (GĐ2)` → `大超市 (GĐ3)` → `唐人街总店 (GĐ4)`.
- **Tiệm thú cưng (`宠物店` · GĐ2)**: Nhận nuôi 4 thú cưng có buff bán hàng + mini-game chăm thú học cụm từ mỗi ngày.
- **Tiệm robot (`机器人店` · GĐ3)**: Trang bị 3 Robot AI + luyện nghe câu giao tiếp HSK 3–4 mỗi ngày.
- **6 kỳ thi Giấy phép kinh doanh** (10 câu/bài) tại Văn phòng Phố Tàu.
