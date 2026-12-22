# Luật đánh Semaphore (đặc tả cho Junie)

Nguồn chính: https://www.anbg.gov.au/flags/semaphore.html (chữ + hình minh hoạ).
Mục nào ghi **[Bổ sung]** là không có trong nguồn này.

File này là nguồn sự thật duy nhất về tư thế tay. KHÔNG tự suy đoán tư thế từ trí nhớ, KHÔNG sửa bảng cho "hợp lý hơn". Code, hình vẽ và bài kiểm tra đều phải lấy từ dữ liệu ở mục 4.

## 1. Quy ước trái / phải (dễ sai nhất)

- `RH` = tay phải **của nhân vật**. `LH` = tay trái **của nhân vật**.
- Nhân vật **quay mặt về phía người chơi**. Vì vậy trên màn hình:
  - `RH` nằm bên **TRÁI** màn hình.
  - `LH` nằm bên **PHẢI** màn hình.
- Mọi "giờ" trong file là giờ trên mặt đồng hồ **người chơi nhìn thấy trên màn hình**: 12 giờ ở trên, 3 giờ bên phải màn hình, 6 giờ ở dưới, 9 giờ bên trái màn hình.
- Phép thử nhanh: chữ `B` (chỉ RH dang ngang) phải chỉ sang **trái màn hình** (9 giờ). Nếu chỉ sang phải là đã bị lật gương.

## 2. Bảy tư thế của mỗi tay

Mỗi tay có 5 tư thế thường và 2 tư thế vắt chéo người (`across`). Tay luôn duỗi thẳng.

`lift` = độ nâng của tay tính từ vị trí buông thẳng xuống, đơn vị độ.

| Tư thế | Nghĩa | lift | RH: giờ (góc) | LH: giờ (góc) |
|---|---|---|---|---|
| `across_low` | vắt chéo người, chếch xuống | -45 | 4:30 (135°) | 7:30 (225°) |
| `down` | buông thẳng xuống | 0 | 6:00 (180°) | 6:00 (180°) |
| `low` | chếch xuống 45° | 45 | 7:30 (225°) | 4:30 (135°) |
| `out` | dang ngang | 90 | 9:00 (270°) | 3:00 (90°) |
| `high` | chếch lên 45° | 135 | 10:30 (315°) | 1:30 (45°) |
| `up` | giơ thẳng lên | 180 | 12:00 (0°) | 12:00 (0°) |
| `across_high` | vắt chéo người, chếch lên | 225 | 1:30 (45°) | 10:30 (315°) |

Góc `θ` tính từ 12 giờ, **theo chiều kim đồng hồ**, trên màn hình:

```
θ_RH = (180 + lift) mod 360
θ_LH = (180 - lift) mod 360     // mod phải cho kết quả 0..359, kể cả khi số âm
```

Toạ độ đầu cờ, với trục y của màn hình hướng xuống (canvas / SVG / DOM), `θ` đổi sang radian:

```
x = shoulderX + length * sin(θ)
y = shoulderY - length * cos(θ)
```

Vai RH đặt bên trái màn hình, vai LH đặt bên phải màn hình.

## 3. Bảng ký hiệu

| Ký hiệu | Số | RH | LH | Giờ RH | Giờ LH |
|---|---|---|---|---|---|
| A | 1 | low | down | 7:30 | 6:00 |
| B | 2 | out | down | 9:00 | 6:00 |
| C | 3 | high | down | 10:30 | 6:00 |
| D | 4 | up | down | 12:00 | 6:00 |
| E | 5 | down | high | 6:00 | 1:30 |
| F | 6 | down | out | 6:00 | 3:00 |
| G | 7 | down | low | 6:00 | 4:30 |
| H | 8 | out | across_low | 9:00 | 7:30 |
| I | 9 | high | across_low | 10:30 | 7:30 |
| J | | up | out | 12:00 | 3:00 |
| K | 0 | low | up | 7:30 | 12:00 |
| L | | low | high | 7:30 | 1:30 |
| M | | low | out | 7:30 | 3:00 |
| N | | low | low | 7:30 | 4:30 |
| O | | out | across_high | 9:00 | 10:30 |
| P | | out | up | 9:00 | 12:00 |
| Q | | out | high | 9:00 | 1:30 |
| R | | out | out | 9:00 | 3:00 |
| S | | out | low | 9:00 | 4:30 |
| T | | high | up | 10:30 | 12:00 |
| U | | high | high | 10:30 | 1:30 |
| V | | up | low | 12:00 | 4:30 |
| W | | across_high | out | 1:30 | 3:00 |
| X | | across_high | low | 1:30 | 4:30 |
| Y | | high | out | 10:30 | 3:00 |
| Z | | across_low | out | 4:30 | 3:00 |
| NUMERIC | | up | high | 12:00 | 1:30 |
| ANNUL | | high | low | 10:30 | 4:30 |
| REST | | down | down | 6:00 | 6:00 |

Ghi chú:

- **D / 4** có 2 cách đều đúng: RH `up` + LH `down`, hoặc RH `down` + LH `up`.
- **Chữ I**: phần chữ của trang nguồn ghi RH `up`, nhưng hình minh hoạ của chính trang đó vẽ RH `high` (10:30). Dùng `high`. Nếu dùng `up`, chữ I sẽ có hai hướng cờ giống hệt chữ K.
- **J** cũng là ký hiệu "alphabetic" (quay về chế độ chữ).
- **REST** (nghỉ / khoảng trắng giữa hai từ) **[Bổ sung]**: hai cờ buông xuống, bắt chéo trước chân. Khi vẽ có thể lệch nhẹ để thấy đủ hai cờ, nhưng logic vẫn là `down` + `down`.
- **ERROR** (báo sai) là **chuyển động**, không phải tư thế tĩnh: hai tay cùng lúc nâng từ `low` + `low` lên `high` + `high` rồi hạ xuống, lặp lại. Nguồn không ghi số lần lặp; mặc định 3 lần **[Bổ sung]**.
- Chỉ 6 chữ có tay vắt chéo: `H I O` (tay LH vắt sang) và `W X Z` (tay RH vắt sang). Tay vắt chéo vẽ **phía trước** thân người.

## 4. Dữ liệu dùng trong code

Chép nguyên khối này. Góc và giờ phải được **tính** từ `lift`, không gõ tay lần nữa.

```json
{
  "lift": {
    "across_low": -45, "down": 0, "low": 45, "out": 90,
    "high": 135, "up": 180, "across_high": 225
  },
  "poses": {
    "A": {"RH": "low", "LH": "down"},
    "B": {"RH": "out", "LH": "down"},
    "C": {"RH": "high", "LH": "down"},
    "D": {"RH": "up", "LH": "down"},
    "E": {"RH": "down", "LH": "high"},
    "F": {"RH": "down", "LH": "out"},
    "G": {"RH": "down", "LH": "low"},
    "H": {"RH": "out", "LH": "across_low"},
    "I": {"RH": "high", "LH": "across_low"},
    "J": {"RH": "up", "LH": "out"},
    "K": {"RH": "low", "LH": "up"},
    "L": {"RH": "low", "LH": "high"},
    "M": {"RH": "low", "LH": "out"},
    "N": {"RH": "low", "LH": "low"},
    "O": {"RH": "out", "LH": "across_high"},
    "P": {"RH": "out", "LH": "up"},
    "Q": {"RH": "out", "LH": "high"},
    "R": {"RH": "out", "LH": "out"},
    "S": {"RH": "out", "LH": "low"},
    "T": {"RH": "high", "LH": "up"},
    "U": {"RH": "high", "LH": "high"},
    "V": {"RH": "up", "LH": "low"},
    "W": {"RH": "across_high", "LH": "out"},
    "X": {"RH": "across_high", "LH": "low"},
    "Y": {"RH": "high", "LH": "out"},
    "Z": {"RH": "across_low", "LH": "out"},
    "NUMERIC": {"RH": "up", "LH": "high"},
    "ANNUL": {"RH": "high", "LH": "low"},
    "REST": {"RH": "down", "LH": "down"}
  },
  "alternatives": {
    "D": [{"RH": "down", "LH": "up"}]
  },
  "digits": {
    "1": "A", "2": "B", "3": "C", "4": "D", "5": "E",
    "6": "F", "7": "G", "8": "H", "9": "I", "0": "K"
  }
}
```

## 5. Luật chuyển động và nhịp

1. Tay giữ thẳng khi đổi tư thế, xoay quanh vai, không gập khuỷu.
2. Nội suy trên **`lift`**, KHÔNG nội suy trên `θ`. Như vậy tay luôn đi theo phía của nó và không quay vòng sai chiều khi qua mốc 0°/360°.
3. **[Bổ sung]** Hai tay bắt đầu và đến đích **cùng lúc**, dù quãng đường khác nhau.
4. **[Bổ sung]** Chỉ đọc / chấm điểm khi hai tay đã **đứng yên**. Không chấm khi tay đang di chuyển.
5. **[Bổ sung]** Nhịp mặc định, để trong file cấu hình: di chuyển 400 ms, giữ 1000 ms, nghỉ giữa hai từ (REST) 1000 ms.
6. **[Bổ sung]** Hai chữ giống nhau liền nhau (vd. `LL`): về REST khoảng 300 ms rồi đánh lại, để người xem thấy là hai chữ.

## 6. Luật gửi thông điệp

- Chữ: gửi lần lượt từng tư thế. Khoảng trắng: gửi REST.
- Số: gửi `NUMERIC` trước, rồi các chữ số theo `digits`. Muốn quay lại chữ: gửi `J`.
- Bắt đầu thông điệp luôn ở chế độ chữ.
- `J` trong chế độ số nghĩa là "về chế độ chữ"; trong chế độ chữ là chữ J.
- `ANNUL`: huỷ tín hiệu trước đó.

Ví dụ `HI 25 A` → `H, I, REST, NUMERIC, B, E, J, REST, A`.

Tiếng Việt **[Bổ sung]**: bảng này chỉ có A–Z. Mặc định bỏ dấu và đổi `Đ` → `D`. Không tự bịa tư thế cho dấu.

## 7. Chấm bài người chơi

- Đúng khi **cả hai tay** khớp `poses`, hoặc khớp một mục trong `alternatives`.
- Khi sai, báo rõ tay nào sai, bằng lời: "Tay phải cần dang ngang (9 giờ)".
- Nếu người chơi đổi nhầm tay, hướng nhìn thấy có thể vẫn giống: vẫn tính sai, trừ `D`, và gợi ý "Đúng hướng nhưng nhầm tay".

## 8. Cờ

Hình vuông, chia chéo đỏ và vàng; nửa đỏ ở góc **trên, sát cán**. Cờ xoay theo cán.

## 9. Test bắt buộc

1. `B`: RH ở 270°, đầu cờ có `x` nhỏ hơn vai RH (bên trái màn hình).
2. `F`: LH ở 90°, đầu cờ có `x` lớn hơn vai LH (bên phải màn hình).
3. `A`: đầu cờ RH ở dưới và bên trái vai. `E`: đầu cờ LH ở trên và bên phải vai.
4. `I`: RH 315°, LH 225°. `K`: RH 225°, LH 0°. Hai chữ phải khác nhau.
5. `H, I, O`: cả hai cờ ở nửa trái màn hình. `W, X, Z`: cả hai cờ ở nửa phải.
6. Đủ 26 chữ + NUMERIC + ANNUL + REST = 29 tư thế; không hai ký hiệu nào trùng cặp hướng cờ (so sánh không phân biệt tay).
7. `D` chấp nhận cả hai cách.
8. Chuyển từ `A` sang `D`: RH đi 7:30 → 9:00 → 10:30 → 12:00, không đi vòng qua 6 giờ hay 3 giờ.
9. `HI 25 A` cho đúng dãy ở mục 6.
