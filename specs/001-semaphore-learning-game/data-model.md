# Data Model: Semaphore Hero

> **Cập nhật 2026-12-23:** Chế độ Đố và Run đã được gỡ khỏi trò chơi. Các nội dung về Đố, điểm số và Run/Skyline Courier bên dưới chỉ còn giá trị lịch sử.

**Feature**: [spec.md](./spec.md)
**Plan**: [plan.md](./plan.md)

## Entities

### Semaphore Signal

- **Purpose**: Biểu diễn một chữ cái hoặc tín hiệu điều khiển thành vị trí hai tay.
- **Fields**: `token`, `leftPosition`, `rightPosition`, `kind` (`letter` or `control`); `leftPosition` and `rightPosition` refer to the signaller's anatomical left and right arms.
- **Rules**: Mỗi token ánh xạ đến đúng một cặp; `leftPosition` và `rightPosition` nằm trong 0–7 và được lưu theo thứ tự tay giải phẫu (trái, phải), không sắp xếp theo giá trị. Renderer phải đổi hai vị trí khi gán sang bên trái/phải theo góc nhìn người chơi. Bảng đã duyệt chỉ được khai báo trong `data/semaphore.js`.

### Practice Phrase

- **Purpose**: Câu mẫu có nghĩa hoặc nội dung một dòng người dùng nhập.
- **Fields**: `id`, `lang` (`vi`/`en`), `level` (`easy`/`medium`/`hard`), `text`.
- **Rules**: `id` duy nhất trong kho ngôn ngữ; câu mẫu giữ nguyên chữ có dấu để giao diện hiển thị; mã hóa xảy ra khi tạo lượt. Mỗi ngôn ngữ có ít nhất 20 câu mỗi cấp độ.

### Character Skin

- **Purpose**: Cấu hình mười ba nhân vật đang phát hành; mặc định là `Cute Semaphore Cat`.
- **Fields**: `id`, `role`, `nameKey`, `species`, `palette`, `clothing`, `flagColors`, `flagSplit`, optional `badge`.
- **Rules**: `nameKey` tham chiếu bản dịch trong `data/i18n.json`. Renderer dùng cùng hệ thống tay/cờ cho mọi tư thế. Mọi nhân vật cũ không còn trong registry đều khôi phục thành `Cute Semaphore Cat`.

### Player Settings

- **Purpose**: Tùy chọn được khôi phục ở lần mở sau trên cùng thiết bị.
- **Fields**: `language`, `difficulty`, `characterId`, `secondsPerSignal`, `repeatCount`, `repeatMode` (`perPhrase`/`wholeList`), `diacritics` (`strip`/`telex`), `showCurrentText`, `muted`, `leftArmColor`, `rightArmColor`, `fontId`, `backgroundId`.
- **Defaults**: `vi`, `easy`, `cute-cat-hero`, `noto-sans`, `current`, tốc độ 1,2 giây, một lần lặp, bỏ dấu, màu tay mặc định trong `src/core/settings.js`.
- **Validation**: Tốc độ trong `[0.5, 3]`; số lần lặp là số nguyên `[1, 10]`; enum chỉ nhận các giá trị đã liệt kê. Sai dữ liệu lưu trữ thì khôi phục mặc định mà không dừng ứng dụng.

### Playback Frame and Session

- **Frame fields**: `phraseIndex`, `repeatIndex`, `charIndex`, `token`, `leftPosition`, `rightPosition`, `startMs`, `durationMs`, `frameKind` (`signal`/`rest`).
- **Session fields**: danh sách cụm đã chốt, cài đặt snapshot, frames, `totalMs`, `remainingMs`, `state`.
- **States**: `ready → playing ↔ paused → completed`; `playing/paused → stopped`. Chuyển chữ, dừng, replay cụm và thay đổi cài đặt không được tạo timer/âm thanh nền mồ côi.
- **Timing rules**: Mỗi ký hiệu dùng thời lượng chọn; chuyển động chiếm 20%, giữ tư thế 80%. Nghỉ ngắn 150 ms giữa ký hiệu trong từ; nghỉ dài 750 ms tại ranh giới từ. Ước lượng cộng toàn bộ frame và lặp theo `repeatMode`.
- **Encoding rules**: Khoảng trắng thành nghỉ; chữ số mở numeric mode bằng SỐ, dùng A–I cho 1–9 và K cho 0; chuyển lại chữ dùng J/CHỮ. Ký tự không hỗ trợ tạo cảnh báo localized, không mã hóa âm thầm.

### Quiz Attempt and Score

- **Attempt fields**: phrase reference, normalized expected text, submitted text, `correctChars`, `totalChars`, `elapsedMs`, `expectedMs`, `replays`, `score`.
- **Rules**: Đáp án chuẩn hóa theo cùng ngôn ngữ/chế độ dấu; chữ được so khớp không phân biệt hoa thường theo vị trí, khoảng trắng không tính điểm. `totalChars` là độ dài lớn hơn giữa đáp án chuẩn và đáp án nhập để chữ dư cũng làm giảm độ chính xác. Tối đa hai replay mỗi cụm; mỗi lần làm giảm điểm theo công thức trong `research.md`.

### Local Top-10 Entry

- **Fields**: `score`, `correctChars`, `totalChars`, `elapsedMs`, `phraseCount`, `playedAt`.
- **Rules**: Không lưu tài khoản, tên thật hay dữ liệu gửi mạng. Sắp điểm giảm dần, thời gian tăng dần, thời điểm tăng dần; giữ tối đa mười mục. Storage unavailable thì giữ phiên hiện tại và thông báo dữ liệu chưa được lưu bền vững.

## Data Flow

1. Tách dòng nhập, bỏ dòng trắng; nếu không có cụm, chọn năm phrase không trùng theo ngôn ngữ/độ khó.
2. `normalize` trả chuỗi mã hóa và warnings; `encode` tạo token/pose, gồm dấu chuyển mode số và nghỉ.
3. `schedule` tạo frames tất định từ phrases và snapshot settings, tính `totalMs`.
4. Renderer đọc frame hiện hành và skin data; UI hiển thị tiến độ, chữ tùy chọn, đồng hồ còn lại.
5. Quiz so sánh đáp án, chấm điểm, cộng điểm vòng và cập nhật Top 10 cục bộ.

## Pure-Logic Contracts

- `normalize(text, { lang, diacritics })` returns normalized text plus warnings. Strip mode uses Unicode NFD, removes combining marks and maps `Đ/đ` to `D/d`. Telex mode maps `â→AA`, `ê→EE`, `ô→OO`, `ă→AW`, `ơ→OW`, `ư→UW`, `đ→DD`; tone markers are sắc `S`, huyền `F`, hỏi `R`, ngã `X`, nặng `J`. Place a marker at the syllable end, except place it before a final stop `T/C/P` to preserve the documented Telex order. Required examples: `Bi Trí Dũng → BI TRI DUNG` in strip mode; `Bi Trí Dũng → BI TRIS DUNGX` in Telex; `Việt → VIEEJT` in Telex. Preserve word boundaries; unsupported punctuation must produce warnings rather than silent transliteration.
- `encode(text, options)` returns ordered signal tokens with character and approved arm positions. Whitespace becomes a rest; a digit run is bracketed by SỐ and J/CHỮ as required, using A–I for 1–9 and K for 0. For example, `A1B` includes A, SỐ, A, CHỮ, B.
- `schedule(phrases, settings)` returns deterministic frames and `totalMs`, including all signals, inter-character/word rests and repetition mode. Changing speed, phrase list, repeat count or repeat mode must change/recalculate the estimate without playback.
- `formatDuration(ms, lang)` returns a localized human-readable duration for `vi` or `en`.
- `pickRandomPhrases(bank, { lang, level, count, seed })` selects without replacement; the same bank/options/seed produce the same result. Empty user input uses `count: 5`.
- `scoreAnswer(expected, answer, { elapsedMs, expectedMs, replays, lang, diacritics })` compares normalized letters positionally, ignoring whitespace and case; missing/wrong letters count incorrect. An empty normalized expected phrase scores zero and is not perfect. The score formula and replay penalty are specified in `research.md`.

## Minimum Core Test Cases

- Normalization: accented Vietnamese in strip and Telex modes; `Đ/đ`; mixed case; multiple syllables; unsupported punctuation warnings.
- Encoding: all approved signal data is unique and complete; `A1B` inserts number/letter controls; digit zero uses K; consecutive digits do not repeat SỐ unnecessarily; spaces create rests.
- Scheduling: duration arithmetic includes short/long rests; per-phrase and whole-list repetition order and total duration are correct; boundaries include first/last phrase and one-character phrases.
- Duration formatting: zero, minute/hour boundaries and both supported languages return clear localized values.
- Random selection: same seed is reproducible, no duplicate phrase is selected, and requested language/level are respected.
- Scoring: perfect, one wrong/missing/extra character, empty answer, accented answer, zero supported expected characters, zero elapsed time, and zero/one/two/over-limit replays.

## Authoritative Data Boundaries

- Semaphore pair mapping: chỉ `data/semaphore.js`.
- UI copy for Vietnamese and English: chỉ `data/i18n.json`.
- Phrase banks: `data/phrases.vi.json` và `data/phrases.en.json`.
- Character appearance: `skins/<id>/skin.json`; optional artwork must be original and included in the offline bundle.