# Semaphore Hero – Bộ prompt Spec Kit cho Junie

> File này chia nội dung dự án theo các bước của **GitHub Spec Kit**: constitution → specify → clarify → plan → tasks → implement → converge.
> Ở mỗi bước, dán phần prompt tương ứng sau lệnh của Spec Kit trong Junie.
> Lệnh dưới đây viết dạng `/speckit-…`. Junie có thể hiển thị tên lệnh hơi khác, hãy xem danh sách lệnh sau khi chạy `specify init`.

---

## 0. Cài đặt (một lần)

Cần Python 3.11+ và `uv`.

```bash
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init semaphore-hero --integration junie
cd semaphore-hero
```

Sau đó mở thư mục `semaphore-hero` bằng IDE JetBrains và mở Junie.

---

## 1. `/speckit-constitution` – Nguyên tắc dự án

```
Tạo constitution cho dự án "Semaphore Hero" – game web nhỏ giúp trẻ em và đoàn sinh Gia Đình Phật Tử Việt Nam học Semaphore (đánh cờ hiệu). Nguyên tắc:

1. Đơn giản, offline-first: HTML5 tĩnh, JavaScript thuần (ES modules), Canvas 2D, Web Audio. Không server, không framework nặng. Phải đóng gói được thành MỘT file HTML chạy được khi mở bằng file://.
2. Mobile-first: ưu tiên khổ 390×844, vùng chạm tối thiểu 44px, chữ to và dễ đọc với trẻ em. Tôn trọng cài đặt prefers-reduced-motion.
3. Test-first: mọi logic thuần (chuẩn hóa văn bản, mã hóa Semaphore, tính thời gian, chấm điểm, random) phải viết test trước (RED → GREEN → REFACTOR). Logic tách khỏi giao diện.
4. Một nguồn sự thật: bảng ký hiệu Semaphore chỉ nằm trong data/semaphore.js. Chuỗi giao diện chỉ nằm trong data/i18n.json (vi, en).
5. Tôn trọng bản quyền: KHÔNG dùng nhân vật, logo hay tên của phim hoạt hình có bản quyền. Chỉ dùng nhân vật tự thiết kế. Huy hiệu hoặc logo GĐPT là tùy chọn, mặc định tắt khi chưa được phép.
6. Nội dung phù hợp trẻ em, tích cực, đúng tinh thần GĐPT.
7. Mở rộng bằng dữ liệu: thêm nhân vật hoặc câu mới chỉ cần thêm file dữ liệu, không phải sửa logic.
8. Không có lỗi console. Mỗi task phải được kiểm tra trên trình duyệt trước khi coi là xong.
```

---

## 2. `/speckit-specify` – Làm GÌ và VÌ SAO (chưa nói công nghệ)

```
Xây dựng game "Semaphore Hero" để trẻ em và đoàn sinh GĐPT học và luyện đọc Semaphore (cờ hiệu).

Người dùng và mục tiêu:
- Trẻ em và đoàn sinh (Oanh Vũ, ngành Thiếu) tự học. Huynh trưởng dùng để dạy và tổ chức thi trong buổi sinh hoạt.
- Mục tiêu: nhìn tư thế cờ là đọc ra chữ, và nhanh dần lên.

Chức năng:
1. Nhập cụm từ: ô nhập nhiều dòng, mỗi dòng một cụm, bỏ qua dòng trống.
2. Nhân vật hoạt hình đánh Semaphore lần lượt từng chữ của từng cụm. Giữa các từ, nhân vật về tư thế nghỉ. Khi đổi tư thế, tay chuyển động mượt.
3. Tốc độ đánh: chỉnh từ 0,5 đến 3 giây mỗi chữ (mặc định 1,2). Khoảng nghỉ giữa các từ dài hơn khoảng nghỉ giữa các chữ.
4. Số lần lặp: 1–10, có hai kiểu: lặp từng cụm hoặc lặp cả danh sách.
5. Thời gian hoàn thành: hiện tổng thời lượng dự kiến trước khi chạy và cập nhật ngay khi đổi cài đặt. Khi đang chạy thì hiện đồng hồ đếm ngược.
6. Hiển thị lại: sau mỗi cụm, hiện toàn bộ cụm vừa đánh, kèm nút "Đánh lại cụm này". Có tùy chọn hiện hoặc ẩn từng chữ ngay trong lúc đánh.
7. Ngôn ngữ: Tiếng Việt (mặc định) và English, cho cả giao diện và câu mẫu.
8. Tiếng Việt có dấu: Semaphore chỉ có 26 chữ Latin. Mặc định bỏ dấu ("Dũng" → "DUNG"). Có tùy chọn mã hóa dấu kiểu Telex ("Dũng" → "DUNGX").
9. Random: nếu không nhập gì, game tự chọn 5 câu có nghĩa theo ngôn ngữ và độ khó (Dễ, Vừa, Khó). Có nút "Tạo ngẫu nhiên" để đổ câu vào ô nhập.
10. Chữ số: đánh ký hiệu SỐ trước, rồi dùng A–I là 1–9 và K là 0. Muốn quay lại chữ cái thì đánh J (ký hiệu CHỮ).
11. Chọn nhân vật:
    - Siêu anh hùng tự thiết kế cho trẻ em: "Siêu nhân Cờ Hiệu", "Chim Oanh Vũ siêu nhân".
    - Đoàn sinh Oanh Vũ, đoàn sinh ngành Thiếu, Huynh trưởng GĐPT, mặc đồng phục áo lam.
12. Chế độ Xem (học): nút Chạy, Tạm dừng, Chữ trước, Chữ sau, Dừng. Thanh tiến độ cho cụm, chữ và lần lặp. Âm thanh phất cờ, có nút tắt tiếng.
13. Chế độ Đố (game): nhân vật đánh nhưng ẩn chữ, người chơi gõ đáp án. Chấm điểm theo số chữ đúng và tốc độ. Được xem lại tối đa 2 lần mỗi cụm, mỗi lần bị trừ điểm. Cuối vòng hiện bảng kết quả và lưu Top 10 trên máy.
14. Bảng tra: lưới 26 chữ cùng các ký hiệu SỐ, CHỮ, HỦY, NGHỈ. Chạm vào một ô để nhân vật đánh ký hiệu đó.
15. Ghi nhớ cài đặt lần trước.

Ngoài phạm vi: tạo câu bằng AI, tài khoản, server, bảng xếp hạng online, nhận diện tư thế qua camera, đăng lên kho ứng dụng.

Tiêu chí chấp nhận chính:
- Nhập "Bi Trí Dũng" ở chế độ bỏ dấu thì nhân vật đánh B-I, nghỉ, T-R-I, nghỉ, D-U-N-G.
- Đổi tốc độ hoặc số lần lặp thì tổng thời gian dự kiến cập nhật ngay.
- Để trống ô nhập rồi bấm Bắt đầu thì game chạy 5 câu ngẫu nhiên đúng ngôn ngữ đã chọn.
- Chơi trọn một vòng Đố 5 cụm, được điểm và lưu vào Top 10.
- Chạy mượt trên điện thoại khổ 390×844, không lỗi console.
```

---

## 3. `/speckit-clarify` – Câu hỏi cần chốt

Nếu Junie không tự hỏi, hãy dán:

```
Hỏi tôi để làm rõ các điểm sau trước khi lập plan:
1. Bảng ký hiệu Semaphore đã khớp với tài liệu GĐPT chưa (tôi sẽ cung cấp hoặc xác nhận bảng ở bước plan)?
2. Đơn vị GĐPT của tôi có quy ước riêng về cách đánh dấu tiếng Việt không?
3. Mô tả đồng phục từng ngành (màu áo, quần/váy, khăn, mũ). Có được dùng huy hiệu hoa sen không?
4. Màu cờ: đỏ–vàng chia chéo (chuẩn quốc tế) hay màu khác?
5. Độ tuổi chính của người chơi?
6. Có cần thêm khẩu hiệu hoặc bài học riêng của GĐPT vào kho câu không?
```

---

## 4. `/speckit-plan` – Công nghệ và thiết kế kỹ thuật

```
Kế hoạch kỹ thuật:

Công nghệ: HTML5 + JavaScript thuần (ES modules) + Canvas 2D + Web Audio (âm thanh tổng hợp, không dùng file). Test bằng Vitest (hoặc node:test). Có script build gộp toàn bộ thành dist/semaphore-hero.html. Lưu trữ bằng localStorage, bọc trong try/catch. Cấu trúc theo kiểu OpenGame (index.html + logic.js tất định + design/), nhưng không phụ thuộc OpenGame.

Cấu trúc thư mục:
index.html
logic.js                 # re-export các hàm thuần
src/core/                # normalize.js, encode.js, schedule.js, score.js, random.js
src/render/              # renderer.js, tween.js, skins.js
src/ui/                  # settings.js, player.js, quiz.js, chart.js, i18n.js
src/audio/sfx.js
data/semaphore.js        # bảng ký hiệu – nguồn sự thật duy nhất
data/phrases.vi.json     # { easy:[], medium:[], hard:[] }, lưu câu CÓ dấu
data/phrases.en.json
data/i18n.json
skins/<id>/skin.json     # + sprite tùy chọn
design/
tests/
scripts/build-single.js

Hệ vị trí tay: các vị trí 0–7 biểu diễn hướng lá cờ trên mặt phẳng hình khi nhìn nhân vật từ phía trước: 0 = thẳng xuống (6:00), 1 = chéo xuống-trái (7:30), 2 = ngang-trái (9:00), 3 = chéo lên-trái (10:30), 4 = thẳng lên (12:00), 5 = chéo lên-phải (1:30), 6 = ngang-phải (3:00), 7 = chéo xuống-phải (4:30). Góc = vị trí × 45°.

`leftPosition`/`rightPosition` lưu tay trái/phải giải phẫu của người phát tín hiệu theo hướng dẫn LH/RH của ANBG; không sắp cặp theo `p ≤ q`. Khi nhân vật hướng mặt ra trước, tay phải giải phẫu nằm phía trái người xem và tay trái nằm phía phải người xem. Các cặp dưới đây được ghi theo thứ tự (LH, RH):
A 0,1 | B 0,2 | C 0,3 | D 0,4 | E 5,0 | F 6,0 | G 7,0
H 1,2 | I 1,4 | J/CHỮ 6,4 | K 4,1 | L 5,1 | M 6,1 | N 7,1
O 3,2 | P 4,2 | Q 5,2 | R 6,2 | S 7,2
T 4,3 | U 5,3 | Y 6,3 | HỦY 7,3
SỐ 5,4 | V 7,4
W 6,5 | X 7,5 | Z 6,7 | NGHỈ 0,0

API logic thuần:
- normalize(text, {lang, diacritics:"strip"|"telex"}) → {text, warnings[]}
  strip: Unicode NFD, xóa dấu, đổi Đ thành D.
  telex: â→AA, ê→EE, ô→OO, ă→AW, ơ→OW, ư→UW, đ→DD; dấu thanh đặt cuối âm tiết: sắc S, huyền F, hỏi R, ngã X, nặng J.
  Ví dụ: Dũng→DUNGX, Trí→TRIS, Việt→VIEEJT.
- encode(text, opts) → [{token, left, right, char}], tự chèn SỐ/CHỮ khi chuyển giữa chữ và số, khoảng trắng → NGHỈ.
- schedule(phrases, settings) → {frames:[{phraseIdx, repeatIdx, charIdx, pose, startMs, durationMs}], totalMs}
- formatDuration(ms, lang)
- pickRandomPhrases(bank, {lang, level, count, seed}) – tất định khi có seed
- scoreAnswer(expected, answer, {elapsedMs, replays}) → {correctChars, total, score, perfect}

Renderer: chuyển động chiếm khoảng 20% thời gian mỗi chữ, phần còn lại giữ tư thế. Skin có sprites=null thì vẽ bằng hình khối (đầu tròn, thân bo góc, tay là đoạn thẳng dày, cờ vuông hai màu chia chéo). Có sprite thì tay xoay quanh điểm vai.

Định dạng skin.json:
{ "id", "name":{vi,en}, "group":"hero"|"gdpt", "shoulder":{left:[x,y], right:[x,y]}, "armLength", "flag":{colors:[..], split:"diagonal"}, "colors":{...}, "sprites": null }

Test tối thiểu: bảng đủ ký hiệu và không trùng cặp; normalize("Bi Trí Dũng") ra "BI TRI DUNG" (strip) và "BI TRIS DUNGX" (telex); encode("A1B") chèn SỐ và CHỮ đúng chỗ; schedule tính đúng totalMs theo tốc độ, số lần lặp và kiểu lặp; random cùng seed cho cùng kết quả; scoreAnswer đúng với các trường hợp đúng hết, sai một chữ, rỗng, có dấu.

Thứ tự triển khai: 1) lõi logic + test  2) renderer + bảng tra  3) chế độ Xem  4) chế độ Đố  5) 5 skin + âm thanh  6) build một file.
Kho câu: ít nhất 20 câu mỗi độ khó cho mỗi ngôn ngữ, phù hợp trẻ em (ví dụ vi: "Xin chào", "Bi Trí Dũng", "Uống nước nhớ nguồn"; en: "Hello", "Be prepared").
```

---

## 5. `/speckit-tasks`

Không cần prompt thêm. Đọc lại danh sách task được sinh ra và kiểm tra:
- Task test nằm **trước** task code tương ứng.
- Có task riêng để đối chiếu bảng Semaphore.
- Có task kiểm tra trên trình duyệt ở khổ 390×844.

---

## 6. `/speckit-implement` → `/speckit-converge`

Chạy `/speckit-implement`, rồi `/speckit-converge`. Lặp lại cho đến khi converge báo **Converged**.

Mẹo khi làm việc với Junie:
- Làm từng giai đoạn trong thứ tự triển khai. Chạy thử game sau mỗi giai đoạn rồi mới đi tiếp.
- Khi đổi yêu cầu, sửa spec trước (chạy lại `/speckit-specify` hoặc sửa file spec), sau đó mới cho Junie sửa code.
