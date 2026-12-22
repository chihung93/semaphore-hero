# Research: Semaphore Hero

> **Cập nhật 2026-12-23:** Chế độ Đố và Run đã được gỡ khỏi trò chơi. Các nội dung về Đố, điểm số và Run/Skyline Courier bên dưới chỉ còn giá trị lịch sử.

**Date**: 2026-12-19
**Feature**: [spec.md](./spec.md)

## Runtime Modules and Single-File Packaging

**Decision**: Viết mã nguồn thành ES modules, sau đó dùng `esbuild` trong script Node.js để bundle entry point thành browser IIFE và dữ liệu tĩnh. Build script lấy JavaScript/CSS đầu ra trong bộ nhớ và chèn vào một HTML release bằng classic inline `<script>` cùng inline `<style>`; HTML cuối không có `import`, `fetch`, external stylesheet, network font, image hay module request.

**Rationale**: MDN nêu module requests dùng CORS và `file://` URLs không cùng origin; mở source modules trực tiếp không phải cách tin cậy để chạy trang. Gộp source ESM thành một IIFE classic inline loại bỏ yêu cầu tải module/dữ liệu qua file origin, đồng thời vẫn giữ source dễ bảo trì. API `esbuild` hỗ trợ bundling và trả `outputFiles` khi `write: false`, phù hợp để chèn bundle vào HTML mà không để lại file phụ.

**Alternatives considered**:
- Nối chuỗi source thủ công: loại vì dễ sai thứ tự phụ thuộc, xử lý import và dữ liệu.
- Vite hoặc framework giao diện: loại vì không cần server phát triển nhiều tính năng, router hay framework runtime cho ứng dụng đơn trang này.
- Để trình duyệt import các module từ `file://`: loại vì module loading phụ thuộc CORS và không thỏa yêu cầu mở trực tiếp.

**Sources**: [MDN: JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules), [esbuild API](https://esbuild.github.io/api/#write).

## Storage Under `file://`

**Decision**: Đóng gói cài đặt và Top 10 qua một adapter `localStorage` có versioned keys. Bắt lỗi khi truy cập, parse hoặc ghi; dùng bộ nhớ phiên làm fallback và hiện thông báo bản địa hóa rằng dữ liệu sẽ không tồn tại sau khi đóng trang.

**Rationale**: MDN ghi rõ `localStorage` có thể ném `SecurityError` với origin không hợp lệ (bao gồm `file:`); hành vi lưu trữ cho URL `file:` không được chuẩn hóa và khác nhau giữa trình duyệt. Không được để lỗi lưu trữ chặn trò chơi hoặc tạo lỗi console.

**Alternatives considered**:
- Giả định `localStorage` luôn bền vững: loại vì không đúng với `file://`.
- IndexedDB hoặc server đồng bộ: loại vì tăng độ phức tạp và không giải quyết yêu cầu không có server.

**Source**: [MDN: `Window.localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).

## Browser Rendering, Motion, and Audio

**Decision**: Vẽ nhân vật và cờ bằng Canvas 2D; cập nhật hoạt ảnh bằng `requestAnimationFrame` và thời điểm callback thay vì đếm frame cố định. Chuyển tay nội suy trong 20% đầu thời lượng ký hiệu, giữ tư thế phần còn lại. Đọc `prefers-reduced-motion` và chuyển trực tiếp sang tư thế đích nếu người dùng yêu cầu giảm chuyển động. Tái sử dụng một `AudioContext`; chỉ tạo/khôi phục sau thao tác Chạy của người dùng, tổng hợp âm ngắn, kiểm tra trạng thái muted và bắt lỗi resume.

**Rationale**: `requestAnimationFrame` đồng bộ callback với repaint và thường bị tạm dừng ở tab nền; dùng timestamp và tính lại countdown từ thời gian đơn điệu tránh trôi giờ. Web Audio có thể bị autoplay policy đặt ở trạng thái suspended cho đến một thao tác người dùng. Tắt tiếng phải có trạng thái rõ ràng và không làm dừng hình ảnh.

**Alternatives considered**:
- `setInterval` làm nguồn đồng hồ hoạt ảnh: loại vì không đồng bộ repaint và có thể trôi khi tab nền.
- Tải file âm thanh/ảnh từ mạng: loại vì cần ngoại tuyến hoàn toàn và giảm rủi ro bản quyền.
- Tắt toàn bộ chuyển động khi reduced-motion: loại vì tư thế vẫn cần thiết cho mục tiêu học; chỉ bỏ tween/trang trí, giữ trạng thái và điều khiển.

**Sources**: [MDN: `requestAnimationFrame`](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame), [MDN: `prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), [MDN: Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices).

## Pure-Logic Testing

**Decision**: Dùng `node:test` và `node:assert/strict` với Node.js 20 trở lên; test modules import các hàm core thuần. Viết test đỏ trước thay đổi tương ứng, rồi triển khai và refactor theo RED → GREEN → REFACTOR. Giữ kiểm thử trình duyệt riêng cho DOM, Canvas, Web Audio, `file://` và kích thước điện thoại.

**Rationale**: Node.js đánh dấu test runner ổn định từ v20; không cần thêm framework cho bộ test logic JavaScript thuần. Các module core không truy cập DOM, nên chạy nhanh, ngoại tuyến và không cần mock browser.

**Alternatives considered**:
- Vitest: có ích khi dự án dùng Vite hoặc cần mô phỏng DOM rộng; không cần thiết cho logic thuần, đồng thời thêm dependency.
- Chỉ kiểm tra thủ công: loại vì không thực thi yêu cầu TDD và dễ bỏ sót hồi quy logic.

**Source**: [Node.js test runner](https://nodejs.org/api/test.html).

## Deterministic Game Rules

**Decision**: Lấy năm câu không trùng từ nhóm ngôn ngữ/độ khó bằng PRNG có seed tùy chọn để test tái lập. Lượt Đố chấm từng cụm tối đa 1000 điểm: nếu `totalChars` bằng 0 thì điểm là 0 và không hoàn hảo; nếu không, `accuracy = correctChars / totalChars`; `speed = min(1, expectedMs / max(elapsedMs, 1))`; `score = round(1000 × accuracy × (0.8 + 0.2 × speed) × 0.9^replays)`. `replays` bị giới hạn ở hai. Điểm vòng là tổng điểm từng cụm; Top 10 sắp theo điểm giảm dần, thời gian hoàn thành tăng dần, sau đó thời điểm tạo tăng dần.

**Rationale**: Công thức minh bạch, có điểm tối đa giống nhau giữa cụm dài/ngắn, thưởng độ chính xác nhiều hơn tốc độ và chỉ cấp bonus tốc độ theo tỷ lệ chữ đúng (đáp án rỗng/sai hoàn toàn không nhận điểm). Mỗi lần xem lại làm giảm điểm. Seed giúp khẳng định cùng đầu vào tạo cùng lựa chọn ngẫu nhiên; Top 10 có tie-break ổn định.

**Decision on timing**: Tốc độ người dùng chọn (0,5–3 giây) là thời lượng của mỗi ký hiệu, bao gồm 20% chuyển động và 80% giữ tư thế. Nghỉ giữa chữ trong cùng từ là 150 ms; nghỉ giữa từ là 750 ms; ký hiệu nghỉ thay thế nghỉ ngắn ở ranh giới từ. Tính cả mọi khoảng nghỉ và lần lặp trong tổng thời lượng dự kiến.

**Scope**: Quy ước Telex và bảng Semaphore được xác nhận trong Clarifications; chi tiết cặp tay chỉ được lưu trong `data/semaphore.js`. Với Telex, đặt tone marker ở cuối syllable, ngoại trừ trước final stop `T/C/P` như ví dụ `Việt → VIEEJT`. Kho câu ban đầu có ít nhất 20 câu cho mỗi tổ hợp ngôn ngữ/độ khó (120 câu trở lên), không gồm nội dung GĐPT riêng cho đến khi được cung cấp.