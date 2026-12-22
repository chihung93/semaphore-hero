# Semaphore Hero

Trò chơi web giúp trẻ em và đoàn sinh Gia Đình Phật Tử Việt Nam học, luyện đọc Semaphore. Ứng dụng chạy ở trình duyệt, ưu tiên ngoại tuyến và có thể đóng gói thành một tệp HTML độc lập.

## Chạy và kiểm thử

- Cần Node.js 20 trở lên.
- Cài phụ thuộc: `npm ci`.
- Chạy kiểm thử: `npm test`.
- Tạo bản HTML độc lập: `npm run build:single`; tệp tạo ra là `dist/semaphore-hero.html`.
- Chạy `./run-game.sh` để build và mở game; hoặc mở trực tiếp `dist/semaphore-hero.html` để dùng ngoại tuyến.

## Quy trình Spec-Driven Development

Mục tiêu dự án là dùng Spec-Driven Development (SDD) làm quy trình phát triển chính, thay vì để yêu cầu chỉ tồn tại trong hội thoại hoặc bắt đầu sửa mã ngay. Các tài liệu dưới đây là nguồn tham chiếu để lần theo yêu cầu đến thiết kế, task, mã và kiểm thử:

1. **Nguyên tắc**: `.specify/memory/constitution.md` xác định mục tiêu offline-first, ưu tiên di động/khả năng tiếp cận, test-first, bản quyền và các cổng chất lượng.
2. **Yêu cầu**: `specs/001-semaphore-learning-game/spec.md` ghi người dùng, user story, tiêu chí chấp nhận và các quyết định đã được xác nhận.
3. **Thiết kế**: `specs/001-semaphore-learning-game/research.md`, `data-model.md`, `contracts/`, `plan.md` và `quickstart.md` ghi nghiên cứu, mô hình dữ liệu, hợp đồng UI, lựa chọn kỹ thuật và cách xác minh.
4. **Chia việc**: `specs/001-semaphore-learning-game/tasks.md` chia việc theo giai đoạn/user story, nêu file đích và đặt kiểm thử logic trước triển khai tương ứng.
5. **Thực hiện và hội tụ**: triển khai theo task; chạy kiểm thử, build và xác minh trình duyệt; cập nhật tài liệu khi hành vi hoặc yêu cầu thay đổi. Với thay đổi logic thuần, dự án áp dụng vòng RED → GREEN → REFACTOR.

Thư mục `.junie/commands/speckit-*` chứa lệnh làm việc theo các bước Specify/Clarify/Plan/Tasks/Implement/Converge. `semaphore-speckit.md` ghi lại hướng dẫn/prompt Spec Kit dành riêng cho Semaphore Hero.

## AI hỗ trợ

JetBrains Junie được dùng như trợ lý lập trình để hỗ trợ phân tích yêu cầu, chuẩn bị kế hoạch, triển khai và kiểm tra theo tài liệu SDD; người dùng cung cấp yêu cầu, xác nhận các điểm đặc thù và chịu trách nhiệm duyệt kết quả. Mô hình được ghi nhận cho phiên làm việc cập nhật tài liệu này là **GPT-6 Luna**; không có sổ theo dõi đủ tin cậy để khẳng định mô hình đó đã được dùng trong mọi phiên phát triển trước đây.

## Xuất bản

Workflow `.github/workflows/deploy-pages.yml` build HTML độc lập và deploy từ nhánh mặc định lên GitHub Pages. Sau khi bật Pages cho repository và đặt Source thành **GitHub Actions**, mỗi lần push lên nhánh mặc định sẽ kích hoạt deploy. Repository đích dự kiến là [chihung93/semaphore-hero](https://github.com/chihung93/semaphore-hero).

## Bảo mật

Ứng dụng không có backend, tài khoản hay API key; xem [SECURITY.md](SECURITY.md) để biết phạm vi rà soát, kết quả và các giới hạn đã xác nhận.