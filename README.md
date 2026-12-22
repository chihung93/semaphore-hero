# Semaphore Hero

**Live / Production:** [Play Semaphore Hero in your browser](https://chihung93.github.io/semaphore-hero/)

> GitHub Pages currently returns HTTP 404; the play link will work once a deployment succeeds.

![Semaphore Hero gameplay: the character signals K, highlighting 7:30 and 12:00 / Ảnh gameplay Semaphore Hero: nhân vật phát tín hiệu K, làm sáng vị trí 7:30 và 12:00](docs/semaphore-hero-gameplay.png)

[English](#english) | [Tiếng Việt](#tiếng-việt)

## English

Semaphore Hero is a web game that helps children and members of the Vietnamese Buddhist Youth Association learn and practice reading Semaphore. It runs in a browser, is designed to work offline, and can be packaged as a single standalone HTML file.

### Web and mobile support

Play in a modern desktop, tablet, or mobile browser. The responsive layout and touch-sized controls work on small screens; no native iOS/Android app or installation is required. You can also build a standalone HTML file to play locally.

### Architecture

![Semaphore Hero architecture: sources are inlined into one HTML file, deployed to GitHub Pages or opened offline, then run by main.js in the browser](docs/architecture.svg)

### Run and test

- Node.js 20 or later is required.
- Install dependencies: `npm ci`.
- Run tests: `npm test`.
- Build the standalone HTML file: `npm run build:single`; the output is `dist/semaphore-hero.html`.
- Run `./run-game.sh` to build and open the game, or open `dist/semaphore-hero.html` directly to play offline.

### Spec-Driven Development

The project uses Spec-Driven Development (SDD) as its primary development process, rather than leaving requirements only in conversations or jumping straight into code changes. These documents provide a traceable path from requirements through design and tasks to implementation and tests:

1. **Principles**: `.specify/memory/constitution.md` defines the offline-first, mobile-friendly and accessible goals, test-first practices, licensing principles, and quality gates.
2. **Requirements**: `specs/001-semaphore-learning-game/spec.md` records users, user stories, acceptance criteria, and confirmed decisions.
3. **Design**: `specs/001-semaphore-learning-game/research.md`, `data-model.md`, `contracts/`, `plan.md`, and `quickstart.md` document research, the data model, UI contracts, technical choices, and verification instructions.
4. **Tasks**: `specs/001-semaphore-learning-game/tasks.md` organizes work by phase and user story, identifies target files, and schedules logic tests before the corresponding implementation.
5. **Implementation and convergence**: work follows the tasks, with tests, builds, and browser verification; documents are updated when behavior or requirements change. For pure logic changes, the project uses the RED → GREEN → REFACTOR cycle.

The `.junie/commands/speckit-*` directory contains commands for the Specify/Clarify/Plan/Tasks/Implement/Converge workflow. `semaphore-speckit.md` documents Semaphore Hero-specific Spec Kit guidance and prompts.

### AI assistance

JetBrains Junie is used as a coding assistant to help analyze requirements, prepare plans, implement changes, and verify them against the SDD documents. The user provides requirements, confirms project-specific decisions, and is responsible for reviewing the results. The model recorded for the session that updated this documentation is **GPT-6 Luna**; there is no sufficiently reliable record to claim that this model was used for every earlier development session.

### Deployment

The `.github/workflows/deploy-pages.yml` workflow builds the standalone HTML file and deploys it to GitHub Pages from the default branch. After enabling Pages for the repository and setting the source to **GitHub Actions**, each push to the default branch triggers a deployment. The intended repository is [chihung93/semaphore-hero](https://github.com/chihung93/semaphore-hero).

### Security

The application has no backend, user accounts, or API keys. See [SECURITY.md](SECURITY.md) for the review scope, findings, and confirmed limitations.

## Tiếng Việt

Semaphore Hero là trò chơi web giúp trẻ em và đoàn sinh Gia Đình Phật Tử Việt Nam học, luyện đọc Semaphore. Ứng dụng chạy trên trình duyệt, ưu tiên hoạt động ngoại tuyến và có thể đóng gói thành một tệp HTML độc lập.

### Hỗ trợ web và di động

Chơi bằng trình duyệt hiện đại trên máy tính, máy tính bảng hoặc điện thoại. Giao diện co giãn theo màn hình và các nút phù hợp thao tác cảm ứng; không cần cài ứng dụng iOS/Android. Có thể build một tệp HTML độc lập để chơi cục bộ.

### Kiến trúc

![Kiến trúc Semaphore Hero: mã nguồn và tài nguyên được đóng gói thành một tệp HTML, đưa lên GitHub Pages hoặc mở ngoại tuyến, rồi main.js điều khiển trong trình duyệt](docs/architecture.svg)

### Chạy và kiểm thử

- Cần Node.js 20 trở lên.
- Cài đặt phụ thuộc: `npm ci`.
- Chạy kiểm thử: `npm test`.
- Tạo tệp HTML độc lập: `npm run build:single`; tệp đầu ra là `dist/semaphore-hero.html`.
- Chạy `./run-game.sh` để build và mở game, hoặc mở trực tiếp `dist/semaphore-hero.html` để chơi ngoại tuyến.

### Quy trình Spec-Driven Development

Dự án sử dụng Spec-Driven Development (SDD) làm quy trình phát triển chính, thay vì chỉ để yêu cầu trong hội thoại hoặc bắt đầu sửa mã ngay. Các tài liệu sau giúp theo dõi yêu cầu xuyên suốt từ thiết kế, công việc cần làm đến triển khai và kiểm thử:

1. **Nguyên tắc**: `.specify/memory/constitution.md` xác định mục tiêu ưu tiên ngoại tuyến, thân thiện với thiết bị di động và dễ tiếp cận, thực hành test-first, nguyên tắc bản quyền và các cổng chất lượng.
2. **Yêu cầu**: `specs/001-semaphore-learning-game/spec.md` ghi lại người dùng, user story, tiêu chí chấp nhận và các quyết định đã xác nhận.
3. **Thiết kế**: `specs/001-semaphore-learning-game/research.md`, `data-model.md`, `contracts/`, `plan.md` và `quickstart.md` ghi lại nghiên cứu, mô hình dữ liệu, hợp đồng UI, lựa chọn kỹ thuật và hướng dẫn xác minh.
4. **Chia việc**: `specs/001-semaphore-learning-game/tasks.md` chia công việc theo giai đoạn và user story, nêu các tệp đích, đồng thời lên lịch kiểm thử logic trước phần triển khai tương ứng.
5. **Thực hiện và hội tụ**: công việc được triển khai theo task, kèm kiểm thử, build và xác minh trên trình duyệt; tài liệu được cập nhật khi hành vi hoặc yêu cầu thay đổi. Với thay đổi chỉ liên quan đến logic, dự án áp dụng vòng RED → GREEN → REFACTOR.

Thư mục `.junie/commands/speckit-*` chứa các lệnh theo quy trình Specify/Clarify/Plan/Tasks/Implement/Converge. Tệp `semaphore-speckit.md` ghi lại hướng dẫn và prompt Spec Kit dành riêng cho Semaphore Hero.

### AI hỗ trợ

JetBrains Junie được dùng làm trợ lý lập trình để hỗ trợ phân tích yêu cầu, chuẩn bị kế hoạch, triển khai và xác minh theo tài liệu SDD. Người dùng cung cấp yêu cầu, xác nhận các quyết định riêng của dự án và chịu trách nhiệm duyệt kết quả. Mô hình được ghi nhận cho phiên làm việc cập nhật tài liệu này là **GPT-6 Luna**; không có hồ sơ đủ tin cậy để khẳng định mô hình này đã được dùng trong mọi phiên phát triển trước đây.

### Xuất bản

Workflow `.github/workflows/deploy-pages.yml` build tệp HTML độc lập và deploy lên GitHub Pages từ nhánh mặc định. Sau khi bật Pages cho repository và đặt nguồn thành **GitHub Actions**, mỗi lần push lên nhánh mặc định sẽ kích hoạt deploy. Repository dự kiến là [chihung93/semaphore-hero](https://github.com/chihung93/semaphore-hero).

### Bảo mật

Ứng dụng không có backend, tài khoản người dùng hay API key. Xem [SECURITY.md](SECURITY.md) để biết phạm vi rà soát, kết quả và các giới hạn đã xác nhận.