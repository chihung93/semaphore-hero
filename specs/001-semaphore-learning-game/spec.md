# Feature Specification: Trò chơi học Semaphore – Semaphore Hero

> **Cập nhật 2026-12-23:** Chế độ Đố và Run đã được gỡ khỏi trò chơi. Các nội dung về Đố, điểm số và Run/Skyline Courier bên dưới chỉ còn giá trị lịch sử.

**Feature Branch**: `001-semaphore-learning-game`

**Created**: 2026-12-19

**Status**: Draft

**Input**: User description: Xây dựng trò chơi Semaphore Hero giúp trẻ em và đoàn sinh Gia Đình Phật Tử Việt Nam học và luyện đọc Semaphore; huynh trưởng có thể dùng để hướng dẫn và tổ chức thi.

## Clarifications

### Session 2026-12-19

- Q: Bảng ký hiệu Semaphore trong mục 4 của `semaphore-speckit.md` có khớp với tài liệu chuẩn của đơn vị GĐPT bạn không? → A: Đã khớp; dùng đúng bảng trong mục 4.
- Q: Đơn vị GĐPT của bạn có quy ước riêng về cách chuyển dấu tiếng Việt sang mã Semaphore không? → A: Không; dùng bỏ dấu mặc định và tùy chọn Telex theo ví dụ của dự án.
- Q: Bạn mô tả đồng phục cho đoàn sinh Oanh Vũ, đoàn sinh ngành Thiếu và huynh trưởng GĐPT như thế nào? → A: Tạo hình hoạt họa đơn giản, phối lam `#8EA7C4` với xanh dương đậm `#1F3A68`. Oanh Vũ nam mặc sơ mi lam tay ngắn có cầu vai, quần soóc xanh đậm với dây đeo chữ X sau lưng, mũ rộng vành xanh đậm và giày hoặc dép quai hậu; Oanh Vũ nữ mặc sơ mi lam cổ lá sen tay ngắn phồng, váy xanh đậm có dây đeo và giày hoặc dép quai hậu. Thiếu nam mặc sơ mi lam tay ngắn, quần soóc xanh đậm, nón Tứ Ân xanh đậm, vớ lam và giày; Thiếu nữ mặc trại phục gồm sơ mi lam tay dài, quần dài xanh đậm và dép quai hậu. Huynh trưởng nam theo kiểu Thiếu nam với vóc dáng người lớn, huynh trưởng nữ theo trại phục Thiếu nữ với vóc dáng người lớn; có thể thêm phù hiệu chức vụ đơn giản trên túi áo. Không thêm khăn quàng trong bản hiện tại. Huy hiệu hoa sen trắng tám cánh trên nền tròn xanh lá mạ, viền trắng là tùy chọn và mặc định tắt; áo dài lam, quần trắng, nón lá là biến thể phụ có thể bổ sung sau.
- Q: Bạn muốn dùng màu cờ nào cho nhân vật đánh Semaphore? → A: Đỏ và trắng.
- Q: Độ tuổi nào là nhóm người chơi trọng tâm mà nội dung và giao diện cần ưu tiên? → A: Ưu tiên đoàn sinh ngành Thiếu; Oanh Vũ vẫn là nhóm người dùng.
- Q: Bạn có muốn thêm khẩu hiệu hoặc bài học riêng của GĐPT vào kho câu mẫu không? → A: Đề xuất bổ sung sau; ban đầu dùng câu mẫu thông dụng phù hợp trẻ em.
- Q: Bạn duyệt bảng ký hiệu và quy ước vị trí tay trước khi lập plan chứ? → A: Duyệt nguyên bảng và quy ước vị trí tay đã trình bày.

### Session 2026-12-23

- Q: Có giữ chế độ Đố và Run không? → A: Không; gỡ cả hai. User Story 2, User Story 4, FR-013, FR-022 và FR-023 không còn áp dụng. Ảnh thành phố của OpenGame vẫn là phông nền mặc định và vẫn được ghi công.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Luyện đọc Semaphore (Priority: P1)

Người học nhập một hoặc nhiều cụm từ, chọn ngôn ngữ và cách xử lý dấu tiếng Việt, rồi xem nhân vật lần lượt thể hiện từng ký hiệu. Người học có thể điều chỉnh tốc độ và số lần lặp, tạm dừng hoặc điều khiển tiến trình, xem lại cụm vừa đánh và tự quyết định có hiện chữ trong lúc luyện hay không.

**Why this priority**: Đây là hoạt động cốt lõi giúp người học nối tư thế cờ với chữ cái và luyện đọc nhanh dần.

**Independent Test**: Nhập “Bi Trí Dũng” với chế độ bỏ dấu, bắt đầu phát và xác nhận nhân vật đánh B-I, nghỉ giữa các từ, T-R-I, nghỉ, rồi D-U-N-G; thay đổi tốc độ và số lần lặp để kiểm tra thời lượng dự kiến.

**Acceptance Scenarios**:

1. **Given** người dùng nhập “Bi Trí Dũng” và chọn bỏ dấu, **When** họ bắt đầu lượt xem, **Then** nhân vật thể hiện B-I, tư thế nghỉ, T-R-I, tư thế nghỉ, D-U-N-G theo thứ tự.
2. **Given** ô nhập có nhiều dòng gồm dòng trắng và dòng chỉ có khoảng trắng, **When** người dùng bắt đầu, **Then** chỉ các dòng có cụm từ được phát.
3. **Given** người dùng đang cấu hình tốc độ hoặc số lần lặp, **When** họ thay đổi một giá trị, **Then** tổng thời lượng dự kiến được cập nhật ngay; khi lượt xem chạy, thời gian còn lại được cập nhật.
4. **Given** một cụm vừa được phát xong, **When** phần xem lại xuất hiện, **Then** toàn cụm được hiển thị và có thể phát lại cụm đó.
5. **Given** người dùng đang xem một lượt, **When** họ chọn chạy, tạm dừng, chữ trước, chữ sau hoặc dừng, **Then** tiến trình phản hồi đúng và thể hiện tiến độ cụm, chữ và lần lặp.
6. **Given** người dùng chọn từ một đến mười lần lặp, **When** họ chọn lặp từng cụm hoặc lặp cả danh sách, **Then** cụm và thứ tự phát được lặp đúng theo kiểu đã chọn.
7. **Given** âm thanh đang bật, **When** người dùng tắt tiếng hoặc bật lại, **Then** âm thanh phất cờ tương ứng được tắt hoặc khôi phục mà không làm gián đoạn tiến trình hình ảnh.

---

### User Story 2 - Thử thách và ghi nhận kết quả (Priority: P2)

Người chơi tham gia chế độ Đố: nhân vật thể hiện Semaphore nhưng không lộ đáp án, người chơi nhập nội dung đã đọc, nhận điểm dựa trên số chữ đúng và tốc độ, rồi xem kết quả cuối vòng. Người chơi có thể yêu cầu xem lại từng cụm tối đa hai lần, mỗi lần làm giảm điểm.

**Why this priority**: Chế độ Đố giúp người học tự kiểm tra khả năng nhận diện và tạo mục tiêu tiến bộ trong buổi sinh hoạt.

**Independent Test**: Chạy một vòng năm cụm, nhập đáp án, yêu cầu xem lại một cụm hai lần, hoàn tất vòng và xác nhận bảng kết quả cùng Top 10 còn được lưu sau khi tải lại trò chơi trên cùng thiết bị.

**Acceptance Scenarios**:

1. **Given** người chơi bắt đầu một lượt Đố, **When** nhân vật thể hiện các ký hiệu, **Then** chữ hoặc cụm đáp án không xuất hiện trong lúc đoán.
2. **Given** người chơi gửi đáp án, **When** lượt được chấm, **Then** kết quả phản ánh số chữ đúng và tốc độ; lượt xem lại bị giới hạn tối đa hai lần cho mỗi cụm và mỗi lần bị trừ điểm.
3. **Given** người chơi hoàn tất vòng Đố, **When** kết quả được hiển thị, **Then** có tổng điểm và thứ hạng được cập nhật trong Top 10 lưu trên thiết bị.
4. **Given** người chơi chọn xem lại một cụm, **When** số lần xem lại đã đạt giới hạn, **Then** trò chơi không cho xem thêm cụm đó.

---

### User Story 3 - Khám phá ký hiệu và cá nhân hóa buổi học (Priority: P3)

Người dùng, ưu tiên đoàn sinh ngành Thiếu và vẫn hỗ trợ Oanh Vũ, chọn ngôn ngữ, độ khó, nhân vật và các tùy chọn luyện tập; khi không nhập nội dung, trò chơi có thể chọn câu mẫu phù hợp. Người dùng cũng có thể mở bảng tra, chọn một chữ hoặc ký hiệu để xem nhân vật đánh.

**Why this priority**: Câu mẫu, bảng tra và tùy chỉnh giúp trò chơi dùng được cho nhiều độ tuổi, ngôn ngữ và hình thức hướng dẫn.

**Independent Test**: Đổi ngôn ngữ và độ khó, tạo câu ngẫu nhiên, chọn nhân vật, mở bảng tra và chạm vào một ký hiệu; tải lại trò chơi để xác nhận cài đặt đã chọn được ghi nhớ.

**Acceptance Scenarios**:

1. **Given** người dùng không nhập cụm từ, **When** họ bắt đầu luyện hoặc chọn tạo ngẫu nhiên, **Then** trò chơi cung cấp năm câu có nghĩa theo ngôn ngữ và độ khó đang chọn.
2. **Given** người dùng chọn chế độ Telex cho tiếng Việt, **When** họ nhập “Dũng”, **Then** nội dung được mã hóa thành D-U-N-G-X; chế độ mặc định bỏ dấu mã hóa thành D-U-N-G.
3. **Given** người dùng mở bảng tra, **When** họ chọn một trong 26 chữ cái hoặc ký hiệu SỐ, CHỮ, HỦY, NGHỈ, **Then** nhân vật thể hiện ký hiệu tương ứng.
4. **Given** người dùng chọn nhân vật hoặc thay đổi cài đặt, **When** họ mở trò chơi vào lần sau trên cùng thiết bị, **Then** lựa chọn trước đó được giữ lại.
5. **Given** người dùng chọn ngôn ngữ hoặc độ khó rồi yêu cầu tạo ngẫu nhiên, **When** năm câu mẫu được tạo, **Then** các câu phù hợp với lựa chọn và được điền vào ô nhập để người dùng xem hoặc chỉnh sửa.
6. **Given** người dùng chọn một trong năm nhân vật, **When** họ bắt đầu lượt xem, **Then** nhân vật đã chọn xuất hiện trong suốt lượt với tạo hình phù hợp vai trò và trang phục đã xác nhận; huy hiệu hoa sen mặc định không xuất hiện.

---

### User Story 4 - Trải nghiệm gameplay Skyline Courier của OpenGame (Priority: P4)

Người chơi muốn có một chế độ chạy nhảy độc lập để đổi nhịp giữa các hoạt động Semaphore. Chế độ này dùng gameplay mái nhà và giao hàng thật từ template OpenGame `Skyline Courier`, không chỉ mượn hình nền hoặc dựng lại gameplay giả lập.

**Why this priority**: Đây là hoạt động bổ sung; không thay thế hay làm gián đoạn các luồng học Semaphore cốt lõi.

**Independent Test**: Mở Run trong bản HTML đơn tệp qua `file://`, bắt đầu ca đêm, di chuyển bằng bàn phím, tạm dừng/tiếp tục và đổi ngôn ngữ; xác nhận game chạy mà không yêu cầu tài nguyên mạng.

**Acceptance Scenarios**:

1. **Given** người dùng mở Run, **When** họ bắt đầu ca đêm, **Then** gameplay mái nhà gốc của `Skyline Courier` chạy với nhân vật giao hàng, chướng ngại vật, ba kiện hàng và đồng hồ đếm ngược.
2. **Given** game đang chạy, **When** người chơi di chuyển, nhảy, tạm dừng hoặc tiếp tục bằng điều khiển được cung cấp, **Then** trạng thái gameplay phản hồi và còn nguyên khi người chơi tạm rời tab.
3. **Given** người dùng đổi ngôn ngữ toàn trang, **When** nhãn trong Run được cập nhật, **Then** các nút, HUD và thông báo của game dùng đúng ngôn ngữ đã chọn.
4. **Given** bản phát hành được mở ngoại tuyến bằng `file://`, **When** Run được tải, **Then** template, SDK và artwork được nhúng trong bản HTML, chạy trong iframe sandbox và không phát sinh request mạng.

### Edge Cases

- Danh sách chỉ chứa dòng trống hoặc khoảng trắng: trò chơi chọn năm câu mẫu thay vì bắt đầu một lượt rỗng.
- Cụm có dấu câu, chữ số hoặc ký tự không thuộc bảng ký hiệu: trò chơi áp dụng quy tắc mã hóa đã chọn và thông báo rõ phần không thể biểu diễn; không âm thầm làm sai nội dung.
- Có chữ số xen giữa các chữ cái: trước dãy số phát ký hiệu SỐ, dùng A–I cho 1–9 và K cho 0; trước khi trở lại chữ cái phát J (CHỮ).
- Người dùng tạm dừng, chuyển chữ, phát lại hoặc dừng giữa một cụm: tiến trình và bộ đếm thời gian phải phản ánh đúng thao tác, không để âm thanh hay hoạt ảnh tiếp tục chạy sau khi dừng.
- Thiết bị không cho phép lưu cài đặt hoặc Top 10: trò chơi vẫn cho phép chơi trong phiên hiện tại và thông báo rằng dữ liệu không được lưu.
- Câu dài, danh sách có nhiều cụm hoặc số lần lặp lớn: thời lượng dự kiến và thanh tiến độ vẫn tính đúng trên toàn bộ lượt.
- Đổi ngôn ngữ trong khi đang xem: trò chơi không được trộn câu mẫu của hai ngôn ngữ trong cùng lượt.
- Điểm bằng nhau trong Top 10: kết quả vẫn được sắp xếp nhất quán và giới hạn bảng ở mười mục.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Người dùng MUST có thể nhập nhiều cụm, mỗi dòng một cụm; các dòng rỗng hoặc chỉ có khoảng trắng MUST được bỏ qua.
- **FR-002**: Trò chơi MUST chuyển cụm từ thành chuỗi ký hiệu Semaphore theo thứ tự, dùng cờ đỏ và trắng, trở về tư thế nghỉ giữa các từ và thể hiện chuyển động tay mượt khi đổi tư thế.
- **FR-003**: Người dùng MUST có thể chọn thời gian mỗi chữ từ 0,5 đến 3 giây, mặc định 1,2 giây; khoảng nghỉ giữa từ MUST dài hơn khoảng nghỉ giữa chữ.
- **FR-004**: Người dùng MUST có thể chọn số lần lặp từ 1 đến 10 và chọn lặp từng cụm hoặc lặp toàn bộ danh sách.
- **FR-005**: Trò chơi MUST hiển thị và cập nhật tổng thời lượng dự kiến khi cấu hình thay đổi, rồi hiển thị thời gian còn lại khi lượt đang chạy.
- **FR-006**: Sau mỗi cụm, trò chơi MUST hiển thị lại toàn cụm vừa đánh và cung cấp thao tác đánh lại; người dùng MUST có tùy chọn hiện hoặc ẩn chữ hiện tại trong lúc luyện.
- **FR-007**: Giao diện và câu mẫu MUST có tiếng Việt và tiếng Anh; tiếng Việt MUST là mặc định.
- **FR-008**: Với nội dung tiếng Việt, trò chơi MUST hỗ trợ bỏ dấu mặc định và tùy chọn mã hóa dấu kiểu Telex; ví dụ “Dũng” thành DUNG khi bỏ dấu và DUNGX theo quy ước Telex được xác nhận.
- **FR-009**: Khi không có cụm nhập, trò chơi MUST có thể chọn năm câu có nghĩa theo ngôn ngữ và độ khó; người dùng MUST có thể yêu cầu tạo câu ngẫu nhiên để điền vào ô nhập.
- **FR-010**: Khi mã hóa chữ số, trò chơi MUST phát SỐ trước dãy số, ánh xạ A–I thành 1–9, K thành 0 và phát J (CHỮ) khi trở lại chữ cái.
- **FR-011**: Người dùng MUST có thể chọn một trong năm nhân vật gốc: Siêu nhân Cờ Hiệu, Chim Oanh Vũ siêu nhân, đoàn sinh Oanh Vũ, đoàn sinh ngành Thiếu hoặc huynh trưởng GĐPT. Các nhân vật GĐPT MUST dùng tạo hình hoạt họa đơn giản và trang phục nam/nữ đúng mô tả trong Clarifications.
- **FR-012**: Chế độ Xem MUST cung cấp chạy, tạm dừng, chữ trước, chữ sau và dừng; MUST thể hiện tiến độ cụm, chữ và lần lặp; MUST có âm thanh phất cờ và tùy chọn tắt tiếng.
- **FR-013**: Chế độ Đố MUST ẩn đáp án trong lúc thể hiện ký hiệu, nhận đáp án người chơi, chấm theo số chữ đúng và tốc độ, giới hạn xem lại ở hai lần mỗi cụm với trừ điểm, rồi hiện kết quả cuối vòng.
- **FR-014**: Trò chơi MUST lưu Top 10 cục bộ trên thiết bị và MUST NOT yêu cầu tài khoản, máy chủ hoặc kết nối mạng để chơi.
- **FR-015**: Bảng tra MUST hiển thị 26 chữ cái cùng SỐ, CHỮ, HỦY và NGHỈ; chọn một ô MUST làm nhân vật thể hiện ký hiệu đó.
- **FR-016**: Trò chơi MUST ghi nhớ cài đặt người dùng giữa các lần mở trên cùng thiết bị khi khả năng lưu trữ của thiết bị cho phép.
- **FR-017**: Trò chơi MUST dùng nội dung an toàn, tích cực với trẻ em; nhân vật MUST là sáng tạo gốc. Huy hiệu hoa sen trắng tám cánh trên nền xanh lá mạ viền trắng MUST là tùy chọn và mặc định tắt; không dùng biểu trưng GĐPT nếu chưa được cho phép.
- **FR-018**: Trò chơi MUST hoạt động khi không có mạng và cung cấp bản phân phối đơn tệp có thể mở trực tiếp; giao diện MUST dùng được ở khổ màn hình 390×844, có vùng chạm tối thiểu 44×44 điểm ảnh CSS và tôn trọng cài đặt giảm chuyển động của thiết bị.
- **FR-019**: Hoạt động luyện tập MUST hoàn tất mà không có lỗi hoặc cảnh báo ngoài dự kiến trong bảng điều khiển trình duyệt.
- **FR-020**: Giao diện MUST dùng không khí poster game hành động đô thị phù hợp trẻ em, với mái nhà neon mưa đêm, nền thành phố 2.5D và điểm nhấn hổ phách/cyan, lấy cảm hứng từ template `Skyline Courier` của OpenGame. GTA chỉ là tham chiếu không khí; MUST NOT dùng logo, nhân vật, artwork hoặc giao diện GTA. Hero MUST là sáng tạo gốc; artwork bên thứ ba MUST có giấy phép phù hợp, ghi công và được đóng gói để chạy offline.
- **FR-021**: Bảng tra MUST bổ sung chú giải mặt đồng hồ cho tám vị trí Semaphore, đọc thời gian từ dữ liệu vị trí có thẩm quyền và làm rõ thời gian của tay trái/phải cho ký hiệu đang chọn.
- **FR-022**: Trò chơi MUST có view Run riêng dùng gameplay mái nhà/giao hàng thật của template OpenGame `Skyline Courier`, giữ các cơ chế chạy, nhảy/bật tường, giao ba kiện hàng và giới hạn thời gian; MUST NOT chỉ dùng artwork hoặc mô phỏng lại bằng một minigame khác. View MUST được cô lập trong iframe sandbox, tạm dừng khi bị ẩn và tiếp tục khi người dùng quay lại nếu game đang chạy.
- **FR-023**: Mã template, SDK và artwork OpenGame dùng trong Run MUST được ghi công, phân phối theo giấy phép đi kèm và nhúng vào HTML phát hành đơn tệp; view MUST dùng chung bộ chọn Việt/Anh và MUST NOT tạo request mạng lúc chạy.

### Key Entities *(include if feature involves data)*

- **Cụm luyện tập**: Nội dung người học muốn mã hóa, ngôn ngữ, mức độ và thứ tự trong danh sách.
- **Ký hiệu Semaphore**: Chữ cái hoặc tín hiệu điều khiển cùng tư thế cờ tương ứng.
- **Lượt luyện**: Cụm đang phát, tốc độ, số lần lặp, tiến trình, trạng thái và lựa chọn hiển thị chữ.
- **Lượt Đố**: Đáp án dự kiến, câu trả lời, thời gian, số lần xem lại và kết quả chấm.
- **Kết quả cá nhân**: Điểm và thông tin cần thiết để xếp một lượt trong Top 10 cục bộ.
- **Cài đặt người chơi**: Ngôn ngữ, độ khó, nhân vật, tốc độ, lặp, xử lý dấu, âm thanh và lựa chọn hiển thị chữ.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Với đầu vào “Bi Trí Dũng” ở chế độ bỏ dấu, người học quan sát đúng trình tự B-I, nghỉ, T-R-I, nghỉ, D-U-N-G trong một lượt.
- **SC-002**: Sau khi đổi tốc độ hoặc số lần lặp, thời lượng dự kiến mới xuất hiện ngay mà không cần tải lại hoặc bắt đầu lượt.
- **SC-003**: Khi ô nhập trống, mỗi lượt bắt đầu bằng đúng năm câu mẫu phù hợp với ngôn ngữ và độ khó đang chọn.
- **SC-004**: Người chơi có thể hoàn tất một vòng Đố năm cụm, nhận điểm tổng kết và thấy kết quả đủ điều kiện được lưu trong Top 10 trên cùng thiết bị.
- **SC-005**: Tại khổ 390×844, các điều khiển chính dùng được bằng chạm với vùng chạm ít nhất 44×44 điểm ảnh CSS; giảm chuyển động vẫn không làm mất thông tin hay thao tác cần thiết.
- **SC-006**: Các luồng luyện tập và Đố hoàn tất mà không có lỗi trong bảng điều khiển trình duyệt; người dùng có thể chơi khi ngoại tuyến.
- **SC-007**: Sau khi tải lại trò chơi, các cài đặt được chọn trước đó được khôi phục nếu thiết bị cho phép lưu trữ.
- **SC-008**: Tại khổ 390×844 và khi mở từ `file://`, người chơi có thể bắt đầu Run, di chuyển bằng bàn phím, đổi ngôn ngữ, chuyển tab để tạm dừng/tiếp tục và hoàn tất các thao tác đó mà không có request HTTP(S) hoặc lỗi JavaScript trong iframe.

## Assumptions

- Đối tượng trọng tâm là đoàn sinh ngành Thiếu; Oanh Vũ vẫn có thể tự học, còn huynh trưởng hỗ trợ hướng dẫn và tổ chức thi.
- Ngôn ngữ ban đầu là tiếng Việt; tốc độ ban đầu là 1,2 giây mỗi chữ; số lần lặp ban đầu là một.
- Khi danh sách đầu vào trống, một lượt luyện hoặc Đố cần năm câu phù hợp với ngôn ngữ và độ khó đã chọn.
- Điểm được xếp từ cao xuống thấp; quy tắc phá hòa ổn định và chỉ giữ tối đa mười kết quả trên thiết bị.
- Kho câu mẫu ban đầu không bao gồm khẩu hiệu hoặc bài học riêng của GĐPT; có thể bổ sung về sau.
- Không tạo câu bằng AI, không có tài khoản, máy chủ, bảng xếp hạng trực tuyến, nhận diện qua camera hoặc phát hành lên kho ứng dụng.