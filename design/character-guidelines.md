# Hướng dẫn tạo hình nhân vật

- Có mười ba nhân vật gốc: mèo (mặc định), gấu, thỏ, cáo, gấu trúc, chim, ếch, robot, bút chì, siêu nhân, phi hành gia, hiệp sĩ và anh hùng pixel. Tất cả được vẽ bằng Canvas 2D để giữ rõ các góc tay Semaphore.
- Thêm nhân vật: tạo `skins/<id>/skin.json`, thêm hàm vẽ thân (không vẽ tay) vào `src/render/creatures.js` và tên vào `data/i18n.json`. Tay áo lấy màu `palette.shirt`, bàn tay lấy màu `palette.skin`.
- Giữ đúng thứ tự lớp: nền → thân → mặt → tay → bàn tay và cờ. Hai tay và cờ phải nổi bật, không bị che khuất.
- Tay trái/phải trong cài đặt là bên giải phẫu của nhân vật; nhân vật nhìn về phía người chơi nên tay trái xuất hiện ở phía phải màn hình.
- Cán cờ, lá cờ đỏ-trắng và bàn tay được vẽ bằng hệ thống tay chung; không thêm tư thế vào dữ liệu skin.
- Tư thế Semaphore chỉ lấy từ `semaphore-rules.md` và `data/semaphore.js`.
- Các nhân vật trong `assets/hero_pack/` đã được đánh giá nhưng không dùng: lớp thân chứa sẵn tay, không thể tách sạch mà không vẽ lại hoặc che đoán.
- Các skin cũ được gỡ bỏ; nếu cài đặt đã lưu chọn một nhân vật không còn tồn tại, sẽ trở về `Cute Semaphore Cat`.