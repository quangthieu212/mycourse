# Đặc tả triển khai Web App: Lộ trình AI Engineer 2027

> Tài liệu này mô tả cách xây dựng web app theo dõi lộ trình 18 bước thành AI Engineer, kèm **kế hoạch học 365 ngày** (01/01/2027 – 31/12/2027) làm dữ liệu gốc (seed data) cho ứng dụng.

---

## 1. Tổng quan

### 1.1 Mục tiêu
Giúp người học đi hết lộ trình 18 bước trong 12 tháng bằng cách chia nhỏ thành bài học theo từng ngày, theo dõi tiến độ, duy trì thói quen học và ưu tiên làm ra sản phẩm.

### 1.2 Nguyên tắc thiết kế (rút ra từ bài viết gốc)
- **Làm sản phẩm trước, không học thuộc hết rồi mới làm.** Mỗi ngày có phần *Thực hành / Đầu ra*, không chỉ là lý thuyết.
- **Hai hướng đi (track):**
  - 🛠 **Xây ứng dụng AI:** ưu tiên Python, Backend, LLM, RAG, AI Agents, Deployment.
  - 🔬 **Nghiên cứu / huấn luyện mô hình:** đầu tư thêm Toán, Machine Learning, Deep Learning.
  - 🔀 **Cả hai:** nội dung nền tảng dùng chung.
- **Không bắt buộc học hết:** người dùng được phép đánh dấu bỏ qua (*skip*) và ứng dụng đề xuất chủ đề có thể rút gọn (ví dụ chỉ chọn 1–2 Vector DB trong 6 loại).
- **Chốt mỗi chặng bằng dự án thực tế và người dùng thật.**

### 1.3 Người dùng mục tiêu
Sinh viên IT, người chuyển ngành, lập trình viên muốn nâng cấp sang AI Engineering. Thời lượng học dự kiến **2–3 giờ/ngày** (≈ 1 giờ lý thuyết + 1–2 giờ thực hành).

---

## 2. Phạm vi chức năng

### 2.1 MVP (bắt buộc)
| # | Tính năng | Mô tả |
|---|---|---|
| F1 | **Tổng quan lộ trình** | Hiển thị 18 bước, khoảng ngày, track, % hoàn thành mỗi bước |
| F2 | **Trang Hôm nay (Today)** | Hiển thị bài học của ngày hiện tại, nút *Hoàn thành*, *Bỏ qua*, *Dời lịch* |
| F3 | **Chi tiết ngày** | Chủ đề, nội dung học, thực hành/đầu ra, checklist, ghi chú, liên kết tài liệu |
| F4 | **Lịch (Calendar)** | Xem theo tháng/tuần, màu theo trạng thái |
| F5 | **Theo dõi tiến độ** | % hoàn thành tổng, theo bước, theo tháng; streak; số ngày trễ |
| F6 | **Chọn track** | Lọc/làm nổi bật bước theo track; có thể ẩn bước không ưu tiên |
| F7 | **Ghi chú** | Markdown theo ngày |
| F8 | **Lưu trữ cục bộ + xuất/nhập** | Dữ liệu lưu trên trình duyệt; xuất/nhập JSON |
| F9 | **Giao diện responsive, Dark mode** | Dùng tốt trên điện thoại |

### 2.2 Giai đoạn 2
| # | Tính năng | Mô tả |
|---|---|---|
| F10 | Tài khoản & đồng bộ đa thiết bị | Đăng nhập, lưu server |
| F11 | Nhắc học | Email/Web Push theo giờ người dùng chọn |
| F12 | Lập lại lịch tự động | Khi trễ, dồn các ngày còn lại hoặc đề xuất bỏ chủ đề tùy chọn |
| F13 | Kho dự án (Portfolio) | Mỗi dự án có link repo, demo, mô tả, số người dùng |
| F14 | Mini quiz mỗi ngày | Câu hỏi ôn tập tự đánh giá |
| F15 | Huy hiệu & thống kê | Mốc streak, hoàn thành bước |
| F16 | Chia sẻ tiến độ | Link công khai chỉ đọc |

### 2.3 Ngoài phạm vi
Không lưu video bài giảng, không chấm bài tự động trong MVP.

---

## 3. Kiến trúc kỹ thuật đề xuất

### 3.1 Công nghệ
| Lớp | Lựa chọn | Ghi chú |
|---|---|---|
| Frontend | **Next.js (App Router) + TypeScript + Tailwind CSS** | SSG cho trang lộ trình |
| Trạng thái | Zustand hoặc React Context | Tiến độ lưu `localStorage`/IndexedDB ở MVP |
| Dữ liệu gốc | File `roadmap.json` sinh từ phần 8 của tài liệu | Phân tích bằng script |
| Backend (GĐ2) | Supabase (Postgres + Auth) hoặc FastAPI + Postgres | Đồng bộ tiến độ |
| Kiểm thử | Vitest + Playwright | |
| Triển khai | Vercel / Cloudflare Pages | |

### 3.2 Cấu trúc thư mục
```
roadmap-app/
├─ data/
│  └─ roadmap.json            # sinh từ tài liệu này
├─ scripts/
│  └─ parse-roadmap-md.ts     # phân tích bảng markdown -> JSON
├─ src/
│  ├─ app/
│  │  ├─ page.tsx             # Tổng quan 18 bước
│  │  ├─ today/page.tsx
│  │  ├─ calendar/page.tsx
│  │  ├─ steps/[stepNo]/page.tsx
│  │  ├─ day/[dayNo]/page.tsx
│  │  ├─ progress/page.tsx
│  │  └─ settings/page.tsx
│  ├─ components/             # StepCard, DayCard, ProgressRing, CalendarGrid, NoteEditor...
│  ├─ lib/
│  │  ├─ schedule.ts          # tính ngày từ startDate, dời lịch
│  │  ├─ progress.ts          # tính % và streak
│  │  └─ storage.ts           # localStorage + export/import
│  └─ types.ts
└─ tests/
```

---

## 4. Mô hình dữ liệu

### 4.1 Kiểu TypeScript
```ts
type Track = "research" | "builder" | "both";
type DayStatus = "todo" | "done" | "skipped";

interface Step {
  no: number;               // 1..18
  name: string;
  track: Track;
  topics: string[];         // các ý nhỏ từ bài viết gốc
  dayStart: number;         // 1..365
  dayEnd: number;
}

interface Day {
  dayNo: number;            // 1..365 (thứ tự học, không phải ngày lịch)
  stepNo: number;
  title: string;
  learn: string;            // nội dung học
  practice: string;         // thực hành / đầu ra
  estimatedMinutes: number; // mặc định 150
}

interface UserState {
  startDate: string;        // ISO, mặc định 2027-01-01
  track: Track | "all";
  progress: Record<number, { status: DayStatus; completedAt?: string; note?: string }>;
  checklist: Record<number, { learn: boolean; practice: boolean; output: boolean }>;
  shiftDays: number;        // số ngày đã dời lịch
  hiddenSteps: number[];
  reminderTime: string;     // "HH:MM" hoặc "" (tắt); MVP chỉ lưu, nhắc thật ở F11
}
```

### 4.2 Quy tắc tính ngày lịch
`calendarDate(dayNo) = startDate + (dayNo - 1) + shiftDays` (ngày). Ứng dụng không hard-code ngày; khi người dùng bắt đầu muộn chỉ cần đổi `startDate`.

### 4.3 Quy tắc tiến độ
- `% hoàn thành = số ngày done / (365 − số ngày skipped)`
- `streak` = số ngày liên tiếp gần nhất có `done`.
- Ngày trễ = ngày có `calendarDate < hôm nay` và `status = todo`.

---

## 5. Màn hình và hành vi

1. **Tổng quan (`/`):** lưới 18 thẻ; mỗi thẻ có tên, track (badge), khoảng ngày, thanh tiến độ. Nút lọc theo track.
2. **Hôm nay (`/today`):** thẻ bài học của ngày; ba ô checklist (Học / Thực hành / Đầu ra); nút *Hoàn thành ngày*; hiển thị bài ngày mai và số ngày đang trễ.
3. **Chi tiết bước (`/steps/[no]`):** danh sách ngày dạng bảng, các ý nhỏ của bước, nút "đánh dấu bỏ qua chủ đề".
4. **Chi tiết ngày (`/day/[no]`):** đầy đủ nội dung, ghi chú Markdown, điều hướng ngày trước/sau.
5. **Lịch (`/calendar`):** lưới tháng, ô màu theo trạng thái, nhấn để mở ngày.
6. **Tiến độ (`/progress`):** biểu đồ theo bước, theo tháng, streak, heatmap kiểu GitHub.
7. **Cài đặt (`/settings`):** ngày bắt đầu, track, giờ nhắc, xuất/nhập dữ liệu, đặt lại.

### Trạng thái trống & lỗi
- Chưa chọn `startDate`: hiển thị onboarding 3 bước (chọn ngày bắt đầu, track, thời lượng/ngày).
- Dữ liệu import sai định dạng: báo lỗi và không ghi đè dữ liệu hiện tại.

---

## 6. Logic nghiệp vụ chính

- **Dời lịch (reschedule):** nếu trễ N ngày, người dùng chọn *Dồn lịch* (`shiftDays += N`) hoặc *Bỏ qua N ngày ít quan trọng*. Ứng dụng gợi ý ngày có `track` không khớp lựa chọn của người dùng để bỏ qua trước.
- **Gợi ý rút gọn theo track:**
  - Track *Xây ứng dụng*: gợi ý bỏ qua/thu gọn các ngày thuộc bước 01, 05, 06 và một số ngày RL.
  - Track *Nghiên cứu*: giữ bước 01, 05, 06; thu gọn bước 13, 15, 16.
- **Quy tắc "không học thừa":** Bước 13 hiển thị cảnh báo "Chỉ cần thành thạo 1–2 vector DB"; bước 12 "Không cần thành thạo mọi framework".
- **Mốc dự án:** các ngày thuộc bước 18 hiển thị nhãn dự án và nhắc nhập link repo/demo khi hoàn thành.

---

## 7. Yêu cầu phi chức năng
- Tải trang đầu < 2 giây trên 4G; điểm Lighthouse ≥ 90.
- Hoạt động offline sau lần tải đầu (PWA, tùy chọn).
- Trợ năng: điều hướng bàn phím, tương phản WCAG AA.
- Không thu thập dữ liệu cá nhân ở MVP; dữ liệu nằm trên thiết bị người dùng.
- Hỗ trợ tiếng Việt là mặc định; chuẩn bị i18n cho tiếng Anh.

---

## 8. Kế hoạch triển khai ứng dụng (sprint)

| Sprint | Thời lượng | Nội dung | Tiêu chí hoàn thành | Trạng thái |
|---|---|---|---|---|
| 0 | 1 ngày | Khởi tạo repo Next.js, Tailwind, lint, CI | Build xanh | ✅ Xong |
| 1 | 2–3 ngày | Script phân tích tài liệu này → `roadmap.json`; kiểu dữ liệu | JSON hợp lệ, đúng 365 ngày, 18 bước | ✅ Xong |
| 2 | 3 ngày | Trang Tổng quan, Chi tiết bước, Chi tiết ngày | Điều hướng đủ 365 ngày | ✅ Xong |
| 3 | 3 ngày | Today, checklist, lưu tiến độ, ghi chú | Tiến độ còn sau khi tải lại | ✅ Xong |
| 4 | 2 ngày | Lịch, trang Tiến độ, streak, heatmap | Số liệu khớp test | ✅ Xong |
| 5 | 2 ngày | Track, dời lịch, xuất/nhập, dark mode | Test E2E các luồng chính | ✅ Xong |
| 6 | 2 ngày | Hoàn thiện, trợ năng, triển khai | Bản chạy công khai | 🟡 Còn deploy (xem 8.2) |
| GĐ2 | tùy chọn | Auth, đồng bộ, nhắc học, portfolio | | ⬜ Chưa bắt đầu |

### Tiêu chí chấp nhận (Acceptance Criteria)
- [x] 1. Có đúng 18 bước và 365 ngày, mỗi ngày thuộc đúng một bước. — `roadmap-parser.test.ts`, `roadmap.test.ts`, E2E `navigation.spec.ts`
- [x] 2. Đánh dấu hoàn thành một ngày cập nhật % tổng và % của bước ngay lập tức. — `progress.test.ts`, E2E `progress.spec.ts`
- [x] 3. Đổi `startDate` làm ngày lịch thay đổi, tiến độ giữ nguyên. — `reschedule.test.ts`, E2E `settings.spec.ts`
- [x] 4. Xuất rồi nhập lại JSON cho trạng thái giống hệt. — `reschedule.test.ts`, E2E `settings.spec.ts`
- [x] 5. Lọc track không làm mất dữ liệu tiến độ đã có. — E2E `settings.spec.ts`
- [x] 6. Streak tính đúng qua ranh giới tháng và khi bỏ qua ngày. — `stats.test.ts`

### 8.1 Checklist MVP (cập nhật 2026-12-11)

**Tính năng (§2.1, §5)**
- [x] F1 Tổng quan: 18 thẻ, track, khoảng ngày, % hoàn thành, lọc track
- [x] F2 Hôm nay: bài học, checklist Học / Thực hành / Đầu ra, *Hoàn thành*, *Bỏ qua*, *Dời lịch* (dồn lịch / bỏ qua ngày ít quan trọng)
- [x] F3 Chi tiết ngày: nội dung, checklist, ghi chú, điều hướng trước/sau, bài giảng đủ 365 ngày (`content/days/`)
- [x] Chi tiết bước: bảng ngày, chủ đề, cảnh báo bước 12/13/18, nút *đánh dấu bỏ qua chủ đề* (có xác nhận và hoàn tác)
- [x] F4 Lịch: xem theo tháng và theo tuần, màu theo trạng thái, nhấn để mở ngày
- [x] F5 Tiến độ: % tổng / theo bước / theo tháng, streak, heatmap, số ngày trễ
- [x] F6 Chọn track: lọc, ẩn bước không ưu tiên, gợi ý bỏ qua theo track
- [x] F7 Ghi chú Markdown theo ngày
- [x] F8 Lưu `localStorage`, xuất/nhập JSON, nhập sai định dạng không ghi đè dữ liệu
- [x] F9 Responsive, dark mode
- [x] Cài đặt: ngày bắt đầu, track, thời lượng/ngày, giờ nhắc (chỉ lưu — nhắc thật ở F11), xuất/nhập, đặt lại
- [x] Onboarding 3 bước khi chưa có `startDate`; trang 404

**Phi chức năng (§7)**
- [x] Lighthouse ≥ 90 (mobile, 2026-12-11): `/` 98 · `/today/` 97 · `/day/1/` 91 · `/calendar/` 96 · `/progress/` 95; trợ năng / best practices / SEO đều 100
- [ ] Tải trang đầu < 2 giây trên 4G — LCP giả lập 2,1–3,2 s (chậm nhất `/day/1/`, nghi do CSS KaTeX chặn render)
- [x] Trợ năng WCAG 2.1 A/AA: quét axe-core sáng + tối trên mọi trang chính, gồm lịch tuần và các ngày có checklist/code
- [x] Không thu thập dữ liệu cá nhân; dữ liệu nằm trên thiết bị
- [x] Tiếng Việt mặc định
- [ ] Chuẩn bị i18n tiếng Anh (tách chuỗi giao diện)
- [ ] Offline sau lần tải đầu (PWA, tùy chọn)

**Chất lượng / CI**
- [x] Lint, typecheck, `format:check` sạch (bài giảng Markdown nằm trong `.prettierignore`)
- [x] Unit test: 445 pass · E2E: 69 pass (desktop + mobile)

### 8.2 Việc còn lại (theo thứ tự ưu tiên)

| # | Việc | Ghi chú | Trạng thái |
|---|---|---|---|
| 1 | Tạo repo GitHub, thêm remote, push | Cần người dùng tạo repo | ⬜ |
| 2 | Bật GitHub Pages (Source: GitHub Actions), kiểm tra bản công khai | Hoàn tất Sprint 6 | ⬜ |
| 3 | Giảm LCP `/day/N/` (tải CSS KaTeX không chặn render / chỉ khi bài có công thức) | Đạt mục tiêu < 2 s | ⬜ |
| 4 | Tách chuỗi giao diện ra file từ điển (chuẩn bị i18n) | §7 | ⬜ |
| 5 | PWA offline (service worker cache `out/`) | §7, tùy chọn | ⬜ |
| 6 | Trường `resources` cho từng ngày | §12 | ⬜ |
| 7 | Giai đoạn 2: F11 nhắc học (dùng `reminderTime` đã lưu) → F15 huy hiệu → F13 portfolio → F14 quiz → F16 chia sẻ → F10 đồng bộ | §2.2 | ⬜ |

### Quy tắc phân tích tài liệu (cho `parse-roadmap-md.ts`)
- Mỗi bước bắt đầu bằng dòng `## Bước NN — Tên`.
- Dòng ngay dưới chứa `Ngày a–b`, `Track`, và danh sách chủ đề.
- Bảng có 4 cột: `Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra`.
- Bỏ qua các dòng không bắt đầu bằng `|` và dòng phân cách `|---|`.

---

## 9. Phân bổ thời gian theo bước


| Bước | Tên | Track | Số ngày | Từ ngày | Đến ngày | Tháng (xấp xỉ) |
|---|---|---|---|---|---|---|
| 01 | Toán học và kiến thức nền tảng | 🔬 Nghiên cứu | 20 | 1 | 20 | 01/01 – 20/01 |
| 02 | Kiến thức lập trình cơ bản | 🔀 Cả hai | 20 | 21 | 40 | 21/01 – 09/02 |
| 03 | Python ứng dụng trong AI | 🔀 Cả hai | 14 | 41 | 54 | 10/02 – 23/02 |
| 04 | Kỹ thuật dữ liệu (Data Engineering) | 🔀 Cả hai | 14 | 55 | 68 | 24/02 – 09/03 |
| 05 | Machine Learning | 🔬 Nghiên cứu | 24 | 69 | 92 | 10/03 – 02/04 |
| 06 | Deep Learning | 🔬 Nghiên cứu | 24 | 93 | 116 | 03/04 – 26/04 |
| 07 | Xử lý ngôn ngữ tự nhiên (NLP) | 🔀 Cả hai | 16 | 117 | 132 | 27/04 – 12/05 |
| 08 | Mô hình ngôn ngữ lớn (LLM) | 🛠 Xây ứng dụng | 20 | 133 | 152 | 13/05 – 01/06 |
| 09 | Generative AI – AI tạo sinh | 🔀 Cả hai | 12 | 153 | 164 | 02/06 – 13/06 |
| 10 | Xây dựng hệ thống RAG | 🛠 Xây ứng dụng | 20 | 165 | 184 | 14/06 – 03/07 |
| 11 | AI Agents – Xây dựng hệ thống AI tự động | 🛠 Xây ứng dụng | 20 | 185 | 204 | 04/07 – 23/07 |
| 12 | Framework và thư viện AI | 🛠 Xây ứng dụng | 14 | 205 | 218 | 24/07 – 06/08 |
| 13 | Vector Database và lưu trữ dữ liệu | 🛠 Xây ứng dụng | 10 | 219 | 228 | 07/08 – 16/08 |
| 14 | Backend và API dành cho AI | 🛠 Xây ứng dụng | 14 | 229 | 242 | 17/08 – 30/08 |
| 15 | MLOps và LLMOps | 🛠 Xây ứng dụng | 14 | 243 | 256 | 31/08 – 13/09 |
| 16 | Hạ tầng và triển khai AI | 🛠 Xây ứng dụng | 18 | 257 | 274 | 14/09 – 01/10 |
| 17 | Bảo mật và quản trị AI | 🔀 Cả hai | 12 | 275 | 286 | 02/10 – 13/10 |
| 18 | Xây dựng các dự án AI thực tế | 🛠 Xây ứng dụng | 79 | 287 | 365 | 14/10 – 31/12 |

> Tổng: **365 ngày**. Nếu muốn có ngày nghỉ, dùng chức năng *Dời lịch* (mục 6) hoặc đặt `startDate` sớm hơn.

**Gợi ý nhịp học:** 6 ngày học + 1 ngày ôn tập/nghỉ mỗi tuần. Trong app, ngày ôn tập là lịch tự do, không tính vào 365 ngày nội dung.

---

## 10. Kế hoạch học theo ngày (dữ liệu gốc)

Quy ước: *Nội dung học* ≈ 1 giờ lý thuyết; *Thực hành / Đầu ra* ≈ 1–2 giờ và là thứ cần lưu lại (code, notebook, ghi chú, repo).

## Bước 01 — Toán học và kiến thức nền tảng

**Ngày 1–20** · **Track:** 🔬 Nghiên cứu · **Số ngày:** 20

**Chủ đề từ lộ trình:** Đại số tuyến tính; Giải tích; Xác suất và thống kê; Tối ưu hóa; Toán học rời rạc

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 1 | Vector và ma trận | Vector, ma trận, cộng/nhân vô hướng, shape | Tạo và thao tác ma trận bằng NumPy |
| 2 | Nhân ma trận và chuyển vị | Tích vô hướng, matmul, transpose, ý nghĩa hình học | Tự cài hàm matmul không dùng thư viện |
| 3 | Định thức và ma trận nghịch đảo | Determinant, inverse, ma trận suy biến | Giải hệ phương trình tuyến tính bằng NumPy |
| 4 | Không gian vector và hạng | Độc lập tuyến tính, cơ sở, rank | Kiểm tra rank và độc lập tuyến tính của tập vector |
| 5 | Trị riêng và vector riêng | Eigenvalue, eigenvector, chéo hóa | Tính và trực quan hóa eigenvector |
| 6 | SVD và nền tảng PCA | SVD, low-rank approximation | Nén ảnh bằng SVD, so sánh các mức rank |
| 7 | Giải tích: đạo hàm | Đạo hàm, quy tắc tính, ý nghĩa độ dốc | Tính đạo hàm số bằng Python, so với đạo hàm giải tích |
| 8 | Đạo hàm riêng và gradient | Partial derivative, gradient, hướng giảm nhanh nhất | Vẽ trường gradient của hàm hai biến |
| 9 | Quy tắc chuỗi | Chain rule, đồ thị tính toán | Tính tay backprop cho một neuron |
| 10 | Tích phân cơ bản | Tích phân xác định, diện tích dưới đường cong | Xấp xỉ tích phân bằng tổng Riemann |
| 11 | Xác suất cơ bản | Biến cố, xác suất có điều kiện, độc lập | Mô phỏng Monte Carlo ước lượng số pi |
| 12 | Định lý Bayes | Prior, likelihood, posterior | Xây bộ lọc spam Bayes đơn giản |
| 13 | Phân phối xác suất | Bernoulli, Binomial, Gaussian, Poisson | Vẽ histogram và so khớp phân phối với dữ liệu |
| 14 | Kỳ vọng, phương sai, hiệp phương sai | Mean, variance, covariance, correlation | Tính ma trận hiệp phương sai trên dataset thật |
| 15 | Thống kê suy diễn | MLE, khoảng tin cậy, kiểm định giả thuyết | Cài MLE cho phân phối Gaussian |
| 16 | Tối ưu hóa: Gradient Descent | Hàm mất mát, learning rate, hội tụ | Cài Gradient Descent từ đầu |
| 17 | SGD, Momentum, Adam | Mini-batch, momentum, adaptive learning rate | So sánh các optimizer trên cùng một hàm |
| 18 | Tối ưu lồi và ràng buộc | Hàm lồi, Lagrange, điều kiện tối ưu | Giải bài toán tối ưu có ràng buộc bằng SciPy |
| 19 | Toán học rời rạc | Logic, tổ hợp, đồ thị, quan hệ | Giải 10 bài tổ hợp và đồ thị cơ bản |
| 20 | Ôn tập và tổng hợp Toán | Hệ thống hóa kiến thức tuần trước | Cài Linear Regression bằng Gradient Descent từ đầu |

## Bước 02 — Kiến thức lập trình cơ bản

**Ngày 21–40** · **Track:** 🔀 Cả hai · **Số ngày:** 20

**Chủ đề từ lộ trình:** Python và SQL; Cấu trúc dữ liệu và giải thuật; Lập trình hướng đối tượng; Git và GitHub; Linux và Command Line

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 21 | Python: cú pháp cơ bản | Biến, kiểu dữ liệu, điều kiện, input/output | 10 bài tập Python nhập môn |
| 22 | Python: vòng lặp và cấu trúc dữ liệu | List, dict, set, tuple, comprehension | Xử lý và thống kê danh sách dữ liệu |
| 23 | Python: hàm và module | Hàm, tham số, lambda, import, package | Tách code thành module tái sử dụng |
| 24 | Python: file, JSON và xử lý lỗi | Đọc/ghi file, JSON, try/except, logging | Script đọc JSON và ghi báo cáo |
| 25 | OOP: lớp và đối tượng | Class, object, thuộc tính, phương thức | Mô hình hóa hệ thống quản lý thư viện |
| 26 | OOP: kế thừa và đa hình | Inheritance, polymorphism, abstract, dataclass | Refactor bài trước dùng kế thừa |
| 27 | SQL: SELECT và WHERE | Truy vấn, lọc, sắp xếp, hàm tổng hợp | 20 truy vấn trên database mẫu |
| 28 | SQL: JOIN | INNER, LEFT, RIGHT, FULL JOIN | Truy vấn nhiều bảng trên dataset thương mại điện tử |
| 29 | SQL: GROUP BY, subquery, window function | GROUP BY, HAVING, CTE, ROW_NUMBER | Báo cáo doanh thu theo tháng bằng window function |
| 30 | SQL: thiết kế schema và index | Chuẩn hóa, khóa chính/ngoại, index, EXPLAIN | Thiết kế schema và tối ưu một truy vấn chậm |
| 31 | Big-O, array và string | Độ phức tạp, two pointers, sliding window | Giải 5 bài array/string |
| 32 | Stack, queue, linked list | Cấu trúc LIFO/FIFO, danh sách liên kết | Cài stack và queue từ đầu |
| 33 | Hash map và set | Hashing, va chạm, bài toán đếm | Giải 5 bài dùng hash map |
| 34 | Sắp xếp và tìm kiếm | Quick/merge sort, binary search | Cài merge sort và binary search |
| 35 | Tree và graph | BST, BFS, DFS | Duyệt đồ thị và tìm đường đi ngắn nhất |
| 36 | Đệ quy và quy hoạch động | Recursion, memoization, DP cơ bản | Giải Fibonacci, knapsack bằng DP |
| 37 | Git cơ bản | init, add, commit, log, diff, .gitignore | Tạo repo, commit có ý nghĩa |
| 38 | GitHub: branch, PR, review | Branch, merge, rebase, Pull Request, Issues | Tạo PR đầu tiên và tự review |
| 39 | Linux và Command Line | Điều hướng, quyền file, grep, pipe, ssh, bash script | Viết bash script tự động hóa một việc hằng ngày |
| 40 | Dự án nhỏ: CLI app | Tổng hợp Python, SQL, Git | CLI quản lý công việc lưu SQLite, đẩy lên GitHub |

## Bước 03 — Python ứng dụng trong AI

**Ngày 41–54** · **Track:** 🔀 Cả hai · **Số ngày:** 14

**Chủ đề từ lộ trình:** NumPy, Pandas; Matplotlib, Scikit-learn; Jupyter Notebook; Xây dựng API bằng Python

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 41 | NumPy: mảng và index | ndarray, dtype, slicing, reshape | Bài tập thao tác mảng 2D/3D |
| 42 | NumPy: broadcasting và vectorization | Broadcasting, ufunc, tránh vòng lặp | Viết lại vòng lặp thành phép toán vector |
| 43 | Pandas: Series và DataFrame | Đọc CSV, chọn cột/dòng, loc/iloc | Khám phá dataset đầu tiên |
| 44 | Pandas: làm sạch dữ liệu | Missing values, dtype, string methods | Làm sạch dataset bẩn |
| 45 | Pandas: groupby, merge, pivot | Groupby, join, pivot_table | Phân tích doanh số theo nhiều chiều |
| 46 | Matplotlib | Line, bar, scatter, subplot | Vẽ dashboard tĩnh 4 biểu đồ |
| 47 | Seaborn và EDA | Heatmap, pairplot, phân phối | Viết notebook EDA hoàn chỉnh |
| 48 | Scikit-learn: API và Pipeline | fit/predict/transform, Pipeline, ColumnTransformer | Pipeline tiền xử lý và huấn luyện đầu tiên |
| 49 | Jupyter và môi trường | Jupyter, venv/uv, requirements, pyproject | Dựng môi trường tái lập được |
| 50 | Type hints và pytest | Typing, pytest, fixture | Viết test cho module xử lý dữ liệu |
| 51 | Async Python | async/await, asyncio, httpx | Gọi song song 20 API |
| 52 | FastAPI: Hello API | Route, pydantic, Swagger UI | API CRUD đơn giản |
| 53 | Phục vụ model Scikit-learn qua API | Lưu model bằng joblib, endpoint /predict | API dự đoán giá nhà |
| 54 | Mini project: EDA kèm API | Tổng hợp tuần | Repo hoàn chỉnh gồm notebook và API |

## Bước 04 — Kỹ thuật dữ liệu (Data Engineering)

**Ngày 55–68** · **Track:** 🔀 Cả hai · **Số ngày:** 14

**Chủ đề từ lộ trình:** Thu thập, làm sạch, tiền xử lý; ETL/ELT; Data Warehouse; Feature Engineering

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 55 | Thu thập dữ liệu qua API | REST API, phân trang, rate limit | Script thu thập dữ liệu từ API công khai |
| 56 | Thu thập từ web, file và database | Scraping có đạo đức, CSV/Parquet, kết nối DB | Scrape một trang tĩnh, lưu Parquet |
| 57 | Làm sạch: dữ liệu thiếu | Chiến lược xử lý missing, imputation | So sánh 3 cách impute |
| 58 | Làm sạch: ngoại lai và trùng lặp | IQR, z-score, dedup | Phát hiện và xử lý outlier |
| 59 | Chuẩn hóa kiểu dữ liệu và văn bản | Unicode, chuẩn hóa tiếng Việt, regex | Làm sạch văn bản tiếng Việt |
| 60 | Tiền xử lý văn bản và ảnh | Chuẩn hóa, resize, augmentation cơ bản | Pipeline tiền xử lý ảnh và văn bản |
| 61 | ETL và ELT | Khác biệt, khi nào dùng, batch vs streaming | Vẽ sơ đồ pipeline cho một case thực tế |
| 62 | Xây pipeline ETL bằng Python | Extract, Transform, Load, idempotent | Pipeline từ API vào SQLite/Postgres |
| 63 | Orchestration cơ bản | Airflow/Prefect, DAG, retry, schedule | Lên lịch pipeline chạy hằng ngày |
| 64 | Data Warehouse | Star schema, fact/dimension, OLAP | Thiết kế star schema cho dữ liệu bán hàng |
| 65 | DuckDB và warehouse đám mây | DuckDB, BigQuery/Snowflake khái quát | Truy vấn Parquet 1GB bằng DuckDB |
| 66 | Feature Engineering: số và phân loại | Scaling, encoding, binning, interaction | Tạo 15 feature cho dataset |
| 67 | Feature selection và Feature Store | Importance, correlation, Feast khái quát | Chọn feature bằng cross-validation |
| 68 | Mini project: data pipeline | Tổng hợp tuần | Pipeline từ nguồn thô đến bảng feature sạch |

## Bước 05 — Machine Learning

**Ngày 69–92** · **Track:** 🔬 Nghiên cứu · **Số ngày:** 24

**Chủ đề từ lộ trình:** Supervised, Unsupervised, Reinforcement Learning; Hồi quy, phân loại, phân cụm; Đánh giá mô hình; Hyperparameter Tuning

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 69 | Tổng quan ML và quy trình | Các loại ML, vòng đời dự án | Vẽ quy trình cho một bài toán thực tế |
| 70 | Train/validation/test và overfitting | Chia dữ liệu, bias-variance, leakage | Minh họa overfitting trên đa thức |
| 71 | Linear Regression | Hồi quy tuyến tính, normal equation | Dự đoán giá nhà bằng sklearn |
| 72 | Regularization | Ridge, Lasso, ElasticNet | So sánh các mô hình regularized |
| 73 | Logistic Regression | Sigmoid, cross-entropy, ngưỡng | Phân loại khách hàng rời bỏ |
| 74 | k-Nearest Neighbors | Khoảng cách, chọn k, curse of dimensionality | kNN trên dataset ảnh nhỏ |
| 75 | Naive Bayes | Giả định độc lập, text classification | Phân loại spam bằng Naive Bayes |
| 76 | Decision Tree | Entropy, Gini, cắt tỉa | Trực quan hóa cây quyết định |
| 77 | Random Forest | Bagging, feature importance | So sánh Random Forest với cây đơn |
| 78 | Gradient Boosting và XGBoost | Boosting, XGBoost/LightGBM | Huấn luyện XGBoost trên dữ liệu bảng |
| 79 | SVM | Margin, kernel trick | SVM với các kernel khác nhau |
| 80 | Đánh giá phân loại | Accuracy, precision, recall, F1, ROC-AUC, PR | Báo cáo đánh giá đầy đủ cho một classifier |
| 81 | Đánh giá hồi quy | MAE, MSE, RMSE, R2, residual | Phân tích sai số mô hình hồi quy |
| 82 | Cross-validation | k-fold, stratified, time series split | CV đúng cách, tránh leakage |
| 83 | Hyperparameter Tuning: Grid và Random | GridSearchCV, RandomizedSearchCV | Tinh chỉnh Random Forest |
| 84 | Hyperparameter Tuning: Optuna | Bayesian optimization, pruning | Tối ưu XGBoost bằng Optuna |
| 85 | Dữ liệu mất cân bằng | Resampling, class weight, SMOTE | Xử lý dataset gian lận |
| 86 | K-Means | Centroid, elbow, silhouette | Phân cụm khách hàng |
| 87 | Hierarchical và DBSCAN | Dendrogram, density-based | So sánh 3 thuật toán phân cụm |
| 88 | Giảm chiều: PCA, t-SNE, UMAP | Variance giải thích, trực quan hóa | Vẽ embedding 2D của dataset chữ số |
| 89 | Phát hiện bất thường | Isolation Forest, One-Class SVM | Phát hiện giao dịch bất thường |
| 90 | Reinforcement Learning: nền tảng | MDP, reward, policy, Q-learning | Q-learning trên môi trường GridWorld |
| 91 | Reinforcement Learning: DQN và Policy Gradient | DQN, REINFORCE, khái quát PPO | Huấn luyện agent CartPole bằng Gymnasium |
| 92 | Mini project: Kaggle | Quy trình ML hoàn chỉnh | Nộp bài một cuộc thi Kaggle hoặc dataset tương đương |

## Bước 06 — Deep Learning

**Ngày 93–116** · **Track:** 🔬 Nghiên cứu · **Số ngày:** 24

**Chủ đề từ lộ trình:** Mạng nơ-ron nhân tạo; CNN, RNN, LSTM; Transformer; PyTorch và TensorFlow; Tính toán bằng GPU

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 93 | Perceptron và neuron | Trọng số, bias, hàm kích hoạt | Cài perceptron bằng NumPy |
| 94 | Multi-Layer Perceptron | Forward pass, các lớp ẩn | Cài MLP từ đầu giải bài XOR |
| 95 | Backpropagation | Gradient qua các lớp, chain rule | Cài backprop thủ công cho MLP |
| 96 | Hàm kích hoạt và hàm mất mát | ReLU, GELU, softmax, CE, MSE | So sánh kích hoạt trên cùng mạng |
| 97 | PyTorch: tensor và autograd | Tensor, autograd, device | Tính gradient bằng autograd |
| 98 | PyTorch: vòng lặp huấn luyện | nn.Module, optimizer, loss, loop | Huấn luyện MLP trên MNIST |
| 99 | Dataset và DataLoader | Dataset tùy biến, batch, shuffle | Viết Dataset cho dữ liệu riêng |
| 100 | Regularization trong DL | Dropout, BatchNorm, weight decay, early stopping | Giảm overfitting cho mạng MNIST |
| 101 | Optimizer và LR schedule | Adam, AdamW, warmup, cosine | So sánh các scheduler |
| 102 | CNN: tích chập | Convolution, pooling, stride, padding | Tự cài convolution 2D và CNN nhỏ |
| 103 | Kiến trúc CNN: ResNet | Skip connection, VGG, ResNet | Huấn luyện ResNet nhỏ trên CIFAR-10 |
| 104 | Transfer Learning | Fine-tune model đã huấn luyện trước | Phân loại ảnh riêng bằng pretrained model |
| 105 | Dự án: phân loại ảnh | Tổng hợp CNN | Phân loại ảnh có demo Gradio |
| 106 | RNN | Chuỗi, hidden state, vanishing gradient | RNN sinh ký tự |
| 107 | LSTM và GRU | Cổng quên/nhập/xuất | LSTM dự đoán chuỗi thời gian |
| 108 | Seq2Seq | Encoder-decoder, teacher forcing | Dịch máy mini |
| 109 | Attention | Query, key, value, scaled dot-product | Cài attention bằng PyTorch |
| 110 | Transformer Encoder | Multi-head attention, positional encoding, LayerNorm | Cài một khối encoder |
| 111 | Transformer Decoder | Masked attention, causal LM | Cài khối decoder và mask |
| 112 | Transformer từ đầu (nanoGPT) 1 | Tokenizer ký tự, mô hình GPT nhỏ | Dựng mô hình GPT nhỏ |
| 113 | Transformer từ đầu (nanoGPT) 2 | Huấn luyện, sampling, đánh giá | Huấn luyện GPT sinh văn bản trên dữ liệu nhỏ |
| 114 | TensorFlow và Keras | Keras API, so sánh PyTorch | Viết lại bài MNIST bằng Keras |
| 115 | Tính toán bằng GPU | CUDA, bộ nhớ GPU, mixed precision | So sánh tốc độ CPU và GPU, bật AMP |
| 116 | Mini project Deep Learning | Tổng hợp | Chọn 1 trong: phân loại ảnh, chuỗi thời gian, GPT mini |

## Bước 07 — Xử lý ngôn ngữ tự nhiên (NLP)

**Ngày 117–132** · **Track:** 🔀 Cả hai · **Số ngày:** 16

**Chủ đề từ lộ trình:** Tokenization; Word Embeddings; Attention; Transformer; Phân loại văn bản; NER; Semantic Search

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 117 | Tổng quan NLP và tiền xử lý | Pipeline NLP, chuẩn hóa văn bản | Tiền xử lý một corpus |
| 118 | Tokenization | Word/subword, BPE, WordPiece | Huấn luyện tokenizer BPE nhỏ |
| 119 | BoW và TF-IDF | Biểu diễn thưa, TF-IDF | Tìm kiếm văn bản bằng TF-IDF |
| 120 | Word2Vec | Skip-gram, CBOW, negative sampling | Huấn luyện Word2Vec, tìm từ gần nghĩa |
| 121 | GloVe và FastText | Embedding tĩnh, subword | So sánh các embedding tĩnh |
| 122 | Embedding theo ngữ cảnh và BERT | Masked LM, contextual embedding | Trích xuất embedding từ BERT |
| 123 | Attention trong NLP | Self-attention, cross-attention, trực quan hóa | Vẽ attention map |
| 124 | Transformer và Hugging Face pipeline | Pipeline API, tokenizer, model hub | Chạy 5 pipeline sẵn có |
| 125 | Phân loại văn bản | Fine-tune BERT, Trainer API | Phân loại cảm xúc |
| 126 | Nhận dạng thực thể (NER) | Token classification, BIO tagging | Fine-tune NER cho tiếng Việt hoặc tiếng Anh |
| 127 | Sentence Embeddings | Sentence-BERT, pooling, contrastive | So sánh các model embedding |
| 128 | Semantic Search | Cosine similarity, ANN, bi-encoder | Công cụ tìm kiếm ngữ nghĩa nhỏ |
| 129 | Đánh giá NLP | F1, BLEU, ROUGE, MRR, nDCG | Bộ đánh giá cho search và phân loại |
| 130 | NLP tiếng Việt | PhoBERT, underthesea, tách từ | Pipeline tiếng Việt hoàn chỉnh |
| 131 | Dự án: tìm kiếm ngữ nghĩa | Tổng hợp | Tìm kiếm ngữ nghĩa trên tập tài liệu tiếng Việt |
| 132 | Ôn tập NLP | Hệ thống hóa | Bài kiểm tra cuối chương |

## Bước 08 — Mô hình ngôn ngữ lớn (LLM)

**Ngày 133–152** · **Track:** 🛠 Xây ứng dụng · **Số ngày:** 20

**Chủ đề từ lộ trình:** Nền tảng LLM; Kiến trúc GPT; LLM mã nguồn mở; Prompt Engineering; Context Window và Token; Fine-tuning; Quantization

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 133 | Tổng quan LLM | Lịch sử, khả năng, giới hạn | Thử nghiệm nhiều model, ghi lại điểm mạnh yếu |
| 134 | Kiến trúc GPT | Decoder-only, KV cache, next-token | Đọc code GPT và vẽ sơ đồ luồng dữ liệu |
| 135 | Pretraining và Scaling Laws | Dữ liệu, tính toán, post-training, RLHF | Tóm tắt quy trình huấn luyện một LLM |
| 136 | LLM mã nguồn mở | Llama, Qwen, Mistral, giấy phép | Bảng so sánh 3 model mở |
| 137 | Context Window và Token | Giới hạn ngữ cảnh, lost-in-the-middle | Đo ảnh hưởng độ dài ngữ cảnh |
| 138 | Tokenizer và chi phí | Đếm token, giá API, tối ưu chi phí | Tính chi phí cho một ứng dụng giả định |
| 139 | Gọi LLM qua API | SDK, messages, streaming, retry | Script chat CLI có streaming |
| 140 | Prompt Engineering cơ bản | Rõ ràng, ví dụ, vai trò, định dạng | Viết lại 5 prompt kém thành tốt |
| 141 | Few-shot và Chain-of-Thought | Ví dụ mẫu, suy luận từng bước | Đo hiệu quả few-shot trên bài toán phân loại |
| 142 | Structured Output | JSON schema, pydantic, validation | Trích xuất thông tin hóa đơn thành JSON |
| 143 | System prompt và template | Prompt template, biến, version | Thư viện prompt có version |
| 144 | Tham số sinh | Temperature, top-p, top-k, max tokens | Thí nghiệm ảnh hưởng của temperature |
| 145 | Hallucination và đánh giá | Nguyên nhân, giảm thiểu, golden set | Xây bộ đánh giá 30 câu |
| 146 | Fine-tuning: tổng quan | Khi nào fine-tune, RAG vs fine-tune | Quyết định bằng cây lựa chọn cho 3 case |
| 147 | Fine-tuning: chuẩn bị dữ liệu | Định dạng instruction, chất lượng dữ liệu | Tạo dataset 200 mẫu |
| 148 | LoRA và QLoRA | Adapter, rank, PEFT | Cấu hình LoRA trên model nhỏ |
| 149 | Thực hành fine-tuning | SFT, theo dõi loss, đánh giá | Fine-tune model nhỏ trên Colab/GPU |
| 150 | Quantization | INT8/INT4, GGUF, GPTQ, AWQ | So sánh chất lượng và tốc độ giữa các bản lượng tử hóa |
| 151 | Chạy LLM cục bộ | Ollama, llama.cpp | Chạy model cục bộ và gọi qua API |
| 152 | Mini project LLM | Tổng hợp | Công cụ trích xuất thông tin có đánh giá |

## Bước 09 — Generative AI – AI tạo sinh

**Ngày 153–164** · **Track:** 🔀 Cả hai · **Số ngày:** 12

**Chủ đề từ lộ trình:** Tạo văn bản, hình ảnh, âm thanh, video; Diffusion Models; Multimodal AI; Vision-Language Models

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 153 | Tổng quan Generative AI | Phân loại mô hình tạo sinh, ứng dụng | Bản đồ ứng dụng GenAI cho một ngành |
| 154 | Ứng dụng tạo văn bản | Tóm tắt, viết lại, dịch, sinh nội dung | Công cụ tóm tắt tài liệu |
| 155 | VAE và GAN | Latent space, generator, discriminator | Huấn luyện GAN/VAE mini trên MNIST |
| 156 | Diffusion Models: lý thuyết | Forward/reverse process, noise schedule | Mô phỏng quá trình thêm và khử nhiễu |
| 157 | Stable Diffusion với diffusers | Pipeline, scheduler, guidance | Sinh ảnh với nhiều prompt và tham số |
| 158 | ControlNet và LoRA cho ảnh | Điều khiển cấu trúc, style adapter | Sinh ảnh có điều kiện |
| 159 | Âm thanh: STT và TTS | Whisper, TTS, voice pipeline | Phiên âm và đọc lại một đoạn thoại |
| 160 | Tạo video | Mô hình video, hạn chế, chi phí | Khảo sát và thử một công cụ tạo video |
| 161 | Multimodal AI | Kết hợp văn bản, ảnh, âm thanh | Thiết kế luồng xử lý đa phương thức |
| 162 | Vision-Language Models | Mô hình nhìn-ngôn ngữ, VQA, OCR | Hỏi đáp trên ảnh tài liệu |
| 163 | Ứng dụng multimodal | Ghép OCR, VLM, LLM | Ứng dụng đọc hóa đơn từ ảnh |
| 164 | Mini project GenAI | Tổng hợp | Demo GenAI đa phương thức bằng Gradio |

## Bước 10 — Xây dựng hệ thống RAG

**Ngày 165–184** · **Track:** 🛠 Xây ứng dụng · **Số ngày:** 20

**Chủ đề từ lộ trình:** Xử lý tài liệu; Embeddings; Vector Database; Chunking; Retrieval Strategies; Reranking; Hybrid Search; RAG Evaluation

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 165 | Tổng quan RAG | Vì sao RAG, kiến trúc, các điểm lỗi | Vẽ kiến trúc RAG cho một case doanh nghiệp |
| 166 | Nạp tài liệu | Loader cho PDF, DOCX, HTML, Markdown | Nạp 50 tài liệu hỗn hợp |
| 167 | OCR và bảng biểu | OCR, trích bảng, layout parsing | Trích bảng từ PDF scan |
| 168 | Làm sạch và metadata | Loại boilerplate, gắn metadata, ID ổn định | Chuẩn hóa corpus kèm metadata |
| 169 | Chunking cố định | Chunk size, overlap | Thử nghiệm 3 kích thước chunk |
| 170 | Chunking đệ quy và ngữ nghĩa | Theo heading, ngữ nghĩa, cấu trúc | So sánh chất lượng truy hồi giữa các chiến lược chunk |
| 171 | Chọn model embedding | Đa ngữ, kích thước, chi phí, MTEB | Benchmark 3 model trên dữ liệu của bạn |
| 172 | Vector store cơ bản | Index, upsert, similarity search | Lập chỉ mục corpus vào Chroma/Qdrant |
| 173 | RAG pipeline cơ bản | Retrieve, augment, generate | RAG end-to-end phiên bản đầu |
| 174 | Prompt cho RAG và trích dẫn | Grounding, từ chối khi thiếu căn cứ, citation | Trả lời kèm nguồn trích dẫn |
| 175 | Chiến lược truy hồi | Top-k, MMR, ngưỡng điểm | Tinh chỉnh k và ngưỡng |
| 176 | Query rewriting và HyDE | Viết lại câu hỏi, tài liệu giả định | Cải thiện truy hồi cho câu hỏi mơ hồ |
| 177 | Hybrid Search | BM25 kết hợp vector, RRF | Triển khai hybrid và so sánh |
| 178 | Reranking | Cross-encoder, reranker | Thêm reranker, đo mức cải thiện |
| 179 | Multi-query và parent-document | Truy hồi mở rộng, ngữ cảnh cha | Triển khai parent-document retriever |
| 180 | Graph RAG (giới thiệu) | Knowledge graph, khi nào dùng | Thử đồ thị tri thức nhỏ |
| 181 | Đánh giá RAG | Context precision/recall, faithfulness, RAGAS | Bộ đánh giá 50 câu hỏi |
| 182 | Phân tích lỗi và tối ưu | Phân loại lỗi truy hồi và sinh | Báo cáo lỗi và vá 3 điểm yếu hàng đầu |
| 183 | Cache và độ trễ | Semantic cache, batching, streaming | Giảm độ trễ trung bình |
| 184 | Mini project RAG | Tổng hợp | RAG hỏi đáp trên tài liệu riêng có đánh giá |

## Bước 11 — AI Agents – Xây dựng hệ thống AI tự động

**Ngày 185–204** · **Track:** 🛠 Xây ứng dụng · **Số ngày:** 20

**Chủ đề từ lộ trình:** Kiến trúc AI Agent; Tool/Function Calling; Agent Memory; Planning và Reasoning; Multi-Agent; MCP; Orchestration

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 185 | Tổng quan AI Agent | Agent vs workflow, mức tự chủ | Phân loại 5 ứng dụng thành workflow hoặc agent |
| 186 | Kiến trúc vòng lặp agent | Observe, think, act, vòng lặp, điều kiện dừng | Viết vòng lặp agent từ đầu không framework |
| 187 | Function Calling | Khai báo tool, tham số, thực thi | Agent gọi 3 tool (thời tiết, tính toán, tìm kiếm) |
| 188 | Thiết kế tool | Schema rõ ràng, mô tả, lỗi trả về | Refactor tool để model dùng đúng hơn |
| 189 | ReAct | Reason + Act, scratchpad | Cài agent ReAct |
| 190 | Planning | Plan-and-execute, phân rã tác vụ | Agent lập kế hoạch nhiều bước |
| 191 | Reasoning và Reflection | CoT, self-critique, reflection | Thêm bước tự kiểm tra cho agent |
| 192 | Memory ngắn hạn | Quản lý ngữ cảnh, tóm tắt, cắt tỉa | Cửa sổ hội thoại có tóm tắt |
| 193 | Memory dài hạn | Lưu và truy hồi bằng vector, entity memory | Agent nhớ sở thích người dùng |
| 194 | MCP: tổng quan | Giao thức, host/client/server, resources/tools | Dùng thử một MCP server có sẵn |
| 195 | Xây MCP server | Định nghĩa tool, resource, prompt | MCP server cho một API nội bộ |
| 196 | Xây MCP client | Kết nối, liệt kê và gọi tool | Agent dùng tool qua MCP |
| 197 | Multi-Agent: các mẫu | Supervisor, swarm, pipeline | Thiết kế hệ thống 3 agent |
| 198 | Supervisor và handoff | Điều phối, chuyển giao tác vụ | Triển khai supervisor |
| 199 | Agent Orchestration | Workflow, trạng thái, song song | Điều phối workflow nhiều nhánh |
| 200 | Xử lý lỗi và guardrail | Retry, timeout, giới hạn bước, xác nhận hành động | Thêm kiểm soát an toàn |
| 201 | Human-in-the-loop | Điểm phê duyệt, ngắt và tiếp tục | Agent xin xác nhận trước hành động quan trọng |
| 202 | Đánh giá agent | Task success, trajectory, chi phí | Bộ test cho agent |
| 203 | Chi phí và quan sát | Tracing, token, độ trễ | Gắn tracing vào agent |
| 204 | Mini project Agent | Tổng hợp | Agent đa tool kèm đánh giá và tracing |

## Bước 12 — Framework và thư viện AI

**Ngày 205–218** · **Track:** 🛠 Xây ứng dụng · **Số ngày:** 14

**Chủ đề từ lộ trình:** LangChain; LangGraph; LlamaIndex; Hugging Face; Transformers; vLLM; Ollama

> ⚠️ Không cần thành thạo mọi framework. Hiểu cách chọn và dùng đúng công cụ.

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 205 | Hugging Face Hub | Model, dataset, Spaces, model card | Tìm và so sánh model cho một tác vụ |
| 206 | Thư viện Transformers | AutoModel, AutoTokenizer, generate | Chạy inference với model mở |
| 207 | Datasets và Tokenizers | Tải, map, lọc dữ liệu | Chuẩn bị dataset huấn luyện |
| 208 | PEFT và TRL | LoRA qua PEFT, SFTTrainer | Fine-tune nhỏ bằng TRL |
| 209 | LangChain cơ bản | Model, prompt, output parser | Chuỗi xử lý đầu tiên |
| 210 | LangChain: LCEL | Runnable, chaining, song song | Pipeline LCEL có streaming |
| 211 | LangChain cho RAG | Retriever, vector store, chain | Dựng lại RAG bằng LangChain |
| 212 | LangGraph: trạng thái và đồ thị | State, node, edge, điều kiện | Đồ thị xử lý có nhánh |
| 213 | LangGraph: xây agent | Tool node, vòng lặp, ReAct | Agent bằng LangGraph |
| 214 | LangGraph: persistence và HITL | Checkpoint, interrupt, memory | Agent tiếp tục sau khi ngắt |
| 215 | LlamaIndex | Index, query engine, node | RAG bằng LlamaIndex, so sánh với LangChain |
| 216 | vLLM | Continuous batching, PagedAttention, OpenAI-compatible server | Chạy server vLLM và đo thông lượng |
| 217 | Ollama qua API | Modelfile, API cục bộ | Tích hợp Ollama vào ứng dụng |
| 218 | Chọn framework | Khi nào dùng framework, khi nào tự viết | Bảng quyết định và mini project |

## Bước 13 — Vector Database và lưu trữ dữ liệu

**Ngày 219–228** · **Track:** 🛠 Xây ứng dụng · **Số ngày:** 10

**Chủ đề từ lộ trình:** Pinecone; Weaviate; Milvus; Chroma; Qdrant; PostgreSQL + pgvector

> ⚠️ Không cần học cả 6 vector database. Chọn 1–2 loại phù hợp, các ngày còn lại dùng để đọc so sánh.

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 219 | Khái niệm vector database | ANN, HNSW, IVF, khoảng cách | Cài tìm kiếm brute-force và so với ANN |
| 220 | Chroma | Collection, metadata, persistence | Lập chỉ mục và truy vấn bằng Chroma |
| 221 | PostgreSQL + pgvector | Cài extension, index HNSW/IVFFlat | Kết hợp truy vấn SQL và vector |
| 222 | Qdrant | Collection, payload, filter | Lập chỉ mục và lọc payload bằng Qdrant |
| 223 | Pinecone | Serverless index, namespace | Dùng Pinecone ở mức cơ bản |
| 224 | Weaviate | Schema, hybrid search tích hợp | Hybrid search bằng Weaviate |
| 225 | Milvus | Kiến trúc phân tán, partition | Chạy Milvus bằng Docker |
| 226 | So sánh và benchmark | Độ trễ, recall, chi phí, vận hành | Benchmark 3 hệ trên cùng dữ liệu |
| 227 | Metadata filter và multi-tenant | Lọc, phân quyền, tách tenant | Thiết kế lược đồ đa người dùng |
| 228 | Project: chọn và di chuyển | Tiêu chí chọn, migration | Viết tài liệu quyết định kiến trúc và di chuyển dữ liệu |

## Bước 14 — Backend và API dành cho AI

**Ngày 229–242** · **Track:** 🛠 Xây ứng dụng · **Số ngày:** 14

**Chủ đề từ lộ trình:** FastAPI và Flask; REST API; WebSockets; Xác thực người dùng; Background Tasks; Streaming Responses

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 229 | Thiết kế REST API | Resource, HTTP verbs, status code, versioning | Thiết kế OpenAPI cho ứng dụng chat |
| 230 | FastAPI: routing và pydantic | Router, dependency, validation | Dựng khung dự án FastAPI chuẩn |
| 231 | Flask và so sánh | Flask cơ bản, khác biệt | Viết lại một endpoint bằng Flask |
| 232 | Cơ sở dữ liệu với SQLAlchemy | ORM, migration Alembic | Lưu người dùng và hội thoại |
| 233 | Xác thực JWT | Đăng ký, đăng nhập, access/refresh token | Auth hoàn chỉnh |
| 234 | OAuth và RBAC | Đăng nhập Google, phân quyền vai trò | Thêm vai trò admin/user |
| 235 | Async và đồng thời | async I/O, connection pool | Gọi LLM song song an toàn |
| 236 | Background Tasks | Celery/ARQ, hàng đợi, Redis | Xử lý tài liệu ở nền |
| 237 | WebSockets | Kết nối hai chiều, quản lý kết nối | Chat realtime qua WebSocket |
| 238 | Streaming Responses | SSE, StreamingResponse, token streaming | Stream câu trả lời LLM ra giao diện |
| 239 | Rate limiting và caching | Redis, quota theo người dùng | Giới hạn lượt gọi và cache kết quả |
| 240 | Kiểm thử API | pytest, TestClient, mock LLM | Bộ test cho các endpoint chính |
| 241 | Xử lý lỗi và logging | Exception handler, structured logging | Chuẩn hóa lỗi và log |
| 242 | Mini project: backend AI | Tổng hợp | Backend chat có auth, streaming, hàng đợi |

## Bước 15 — MLOps và LLMOps

**Ngày 243–256** · **Track:** 🛠 Xây ứng dụng · **Số ngày:** 14

**Chủ đề từ lộ trình:** Theo dõi thử nghiệm; Quản lý phiên bản mô hình; MLflow và DVC; Model Monitoring; CI/CD; Model Evaluation; Observability

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 243 | Tổng quan MLOps/LLMOps | Vòng đời, khác biệt ML và LLM | Vẽ vòng đời MLOps cho dự án của bạn |
| 244 | Theo dõi thử nghiệm với MLflow | Params, metrics, artifacts | Ghi log 10 lần chạy thử nghiệm |
| 245 | Quản lý dữ liệu với DVC | Versioning dữ liệu, pipeline | Đưa dataset vào DVC |
| 246 | Model Registry | Phiên bản, stage, promotion | Đăng ký và đẩy model qua các giai đoạn |
| 247 | CI/CD với GitHub Actions | Lint, test, build, deploy | Pipeline CI cho repo AI |
| 248 | Kiểm thử mã ML | Unit test, data validation, test model | Thêm kiểm tra dữ liệu và mô hình |
| 249 | Pipeline đánh giá mô hình | Đánh giá tự động, ngưỡng chấp nhận | Gate chất lượng trong CI |
| 250 | Đánh giá LLM | Golden set, LLM-as-judge, regression | Bộ đánh giá LLM chạy trong CI |
| 251 | Observability: tracing | Langfuse/OpenTelemetry, trace, span | Gắn tracing vào ứng dụng RAG |
| 252 | Giám sát và drift | Data drift, concept drift, cảnh báo | Dashboard giám sát đơn giản |
| 253 | Quản lý phiên bản prompt | Prompt registry, rollout | Version hóa prompt và so sánh |
| 254 | A/B test và canary | Phân luồng, đo lường, rollback | Thiết kế thử nghiệm A/B cho prompt |
| 255 | Giám sát chi phí | Token, chi phí theo người dùng, ngân sách | Dashboard chi phí |
| 256 | Mini project MLOps | Tổng hợp | Đưa dự án trước đó qua pipeline CI, tracking, tracing |

## Bước 16 — Hạ tầng và triển khai AI

**Ngày 257–274** · **Track:** 🛠 Xây ứng dụng · **Số ngày:** 18

**Chủ đề từ lộ trình:** Docker; Kubernetes; Cloud Computing; GPU Infrastructure; Model Serving; Distributed Training; Ray; AWS, Azure, GCP

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 257 | Docker cơ bản | Image, container, volume, network | Đóng gói một API vào container |
| 258 | Dockerfile cho ứng dụng AI | Multi-stage, cache, image nhỏ, GPU base image | Tối ưu Dockerfile |
| 259 | Docker Compose | Nhiều dịch vụ, mạng, biến môi trường | Chạy API, DB, vector DB, Redis cùng lúc |
| 260 | Cloud Computing tổng quan | IaaS/PaaS/SaaS, vùng, chi phí | So sánh chi phí 3 nhà cung cấp cho một tải mẫu |
| 261 | AWS cơ bản | EC2, S3, IAM, VPC | Tạo VM, bucket và phân quyền tối thiểu |
| 262 | Triển khai lên AWS | ECS/Lambda, load balancer | Triển khai API lên AWS |
| 263 | Azure | App Service, Azure OpenAI, Storage | Triển khai bản tương đương trên Azure |
| 264 | GCP | Cloud Run, Vertex AI, GCS | Triển khai lên Cloud Run |
| 265 | Kubernetes cơ bản | Pod, Deployment, Service | Chạy cụm local bằng kind/minikube |
| 266 | Kubernetes: triển khai | ConfigMap, Secret, Ingress | Triển khai API lên K8s |
| 267 | Kubernetes: autoscaling và Helm | HPA, Helm chart | Autoscale theo tải |
| 268 | Hạ tầng GPU | Loại GPU, VRAM, chi phí, thuê GPU | Chọn GPU cho 3 workload |
| 269 | Model Serving | vLLM, Triton, batching, quantized serving | Phục vụ model bằng vLLM và đo tải |
| 270 | Distributed Training | Data/Model parallel, DDP, FSDP | Chạy DDP trên 2 tiến trình |
| 271 | Ray | Task, actor, scale-out | Song song hóa một pipeline bằng Ray |
| 272 | Ray Serve | Triển khai và scale model | Serve model bằng Ray Serve |
| 273 | Infrastructure as Code | Terraform, tái lập hạ tầng | Mô tả hạ tầng bằng Terraform |
| 274 | Dự án triển khai | Tổng hợp | Triển khai trọn bộ dự án lên cloud kèm CI/CD |

## Bước 17 — Bảo mật và quản trị AI

**Ngày 275–286** · **Track:** 🔀 Cả hai · **Số ngày:** 12

**Chủ đề từ lộ trình:** Prompt Injection; Quyền riêng tư dữ liệu; Model Security; AI Red Teaming; Guardrails; Responsible AI; AI Governance

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 275 | Tổng quan bảo mật AI | OWASP Top 10 cho LLM, mô hình đe dọa | Lập mô hình đe dọa cho ứng dụng RAG |
| 276 | Prompt Injection | Direct injection, jailbreak | Thử tấn công ứng dụng của bạn |
| 277 | Indirect Injection và phòng thủ | Injection qua tài liệu/web, tách quyền, sanitize | Thêm lớp phòng thủ đa tầng |
| 278 | Quyền riêng tư dữ liệu | PII, ẩn danh hóa, tuân thủ GDPR/PDPD | Che PII trước khi gửi LLM |
| 279 | Bảo mật mô hình | Model extraction, poisoning, supply chain | Kiểm tra supply chain cho model/thư viện |
| 280 | AI Red Teaming | Quy trình, kịch bản, công cụ | Chạy red team 20 kịch bản |
| 281 | Guardrails | Kiểm tra đầu vào/đầu ra, moderation, schema | Thêm guardrails vào pipeline |
| 282 | Quản lý bí mật và quyền truy cập | Secret manager, least privilege, quyền tool | Rà soát quyền của agent |
| 283 | Responsible AI | Thiên lệch, công bằng, minh bạch, giải thích | Đánh giá thiên lệch trên một mô hình |
| 284 | Quản trị AI và quy định | EU AI Act, ISO 42001, NIST AI RMF | Lập checklist tuân thủ |
| 285 | Kiểm toán và log | Audit trail, lưu giữ, truy vết | Thiết kế log kiểm toán không lộ dữ liệu nhạy cảm |
| 286 | Dự án: RAG an toàn | Tổng hợp | Gia cố ứng dụng RAG và viết báo cáo bảo mật |

## Bước 18 — Xây dựng các dự án AI thực tế

**Ngày 287–365** · **Track:** 🛠 Xây ứng dụng · **Số ngày:** 79

**Chủ đề từ lộ trình:** Chatbot AI; Trợ lý RAG tài liệu doanh nghiệp; Trợ lý lập trình AI; Hệ thống đề xuất; AI Agent nghiên cứu thông tin

> 🎯 Đây là bước quan trọng nhất: mỗi dự án phải có sản phẩm chạy được, có người dùng thật và số liệu.

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 287 | [Chatbot] Xác định bài toán và người dùng | Chọn niche, user persona, tiêu chí thành công | Tài liệu một trang: vấn đề, người dùng, KPI |
| 288 | [Chatbot] Thiết kế kiến trúc | Luồng dữ liệu, chọn model, chi phí | Sơ đồ kiến trúc và danh sách rủi ro |
| 289 | [Chatbot] Khởi tạo repo | Cấu trúc dự án FastAPI + frontend, CI cơ bản | Repo chạy được với endpoint /health |
| 290 | [Chatbot] Gọi LLM và streaming | Tích hợp API, SSE | Endpoint chat có streaming |
| 291 | [Chatbot] Lịch sử hội thoại | Lưu tin nhắn, ngữ cảnh | Hội thoại nhiều lượt lưu DB |
| 292 | [Chatbot] Memory và tóm tắt | Tóm tắt dài, memory người dùng | Chatbot nhớ ngữ cảnh dài |
| 293 | [Chatbot] System prompt và persona | Giọng điệu, phạm vi, từ chối | Bộ prompt có version |
| 294 | [Chatbot] Giao diện chat | React/Next.js, streaming UI | UI chat hoàn chỉnh |
| 295 | [Chatbot] Xác thực và lưu trữ | Đăng nhập, phân tách dữ liệu | Đa người dùng |
| 296 | [Chatbot] Guardrails và moderation | Lọc đầu vào/đầu ra, giới hạn | Chặn nội dung lạc đề và độc hại |
| 297 | [Chatbot] Kiểm thử và đánh giá | Golden set, test tự động | Báo cáo chất lượng |
| 298 | [Chatbot] Docker và triển khai | Đóng gói, deploy | URL công khai |
| 299 | [Chatbot] Observability | Tracing, chi phí | Dashboard giám sát |
| 300 | [Chatbot] Beta và feedback | Mời 5-10 người dùng thật, thu phản hồi | Danh sách phản hồi có ưu tiên |
| 301 | [Chatbot] Cải thiện và hoàn thiện | Sửa theo feedback, README, demo | Bản phát hành v1 và video demo |
| 302 | [RAG] Phân tích yêu cầu | Bài toán tra cứu tài liệu nội bộ, phân quyền | Đặc tả yêu cầu và tiêu chí đánh giá |
| 303 | [RAG] Chuẩn bị bộ tài liệu | Thu thập tài liệu mẫu, gán nhãn | Corpus 100+ tài liệu |
| 304 | [RAG] Pipeline nạp dữ liệu | Ingestion bất đồng bộ, idempotent | Upload và xử lý nền |
| 305 | [RAG] Phân tích cú pháp | PDF, DOCX, bảng, OCR | Trích văn bản chất lượng cao |
| 306 | [RAG] Chunking | Chiến lược theo cấu trúc | Thử nghiệm và chọn chiến lược |
| 307 | [RAG] Embedding và lập chỉ mục | Chọn model, vector DB, metadata | Index với metadata đầy đủ |
| 308 | [RAG] Truy hồi hybrid | BM25 + vector + lọc quyền | Retriever hybrid |
| 309 | [RAG] Reranking | Thêm reranker, đo hiệu quả | Điểm truy hồi cải thiện có số liệu |
| 310 | [RAG] Sinh câu trả lời có trích dẫn | Prompt grounded, từ chối khi thiếu căn cứ | Câu trả lời kèm nguồn |
| 311 | [RAG] API | Endpoint hỏi đáp, upload, streaming | API tài liệu hóa bằng OpenAPI |
| 312 | [RAG] Giao diện | Upload, chat, hiển thị nguồn | UI hoàn chỉnh |
| 313 | [RAG] Phân quyền | Theo tài liệu và nhóm người dùng | Kiểm thử rò rỉ quyền |
| 314 | [RAG] Bộ đánh giá | Tạo 100 câu hỏi vàng | Dataset đánh giá |
| 315 | [RAG] Chạy RAGAS và phân tích | Faithfulness, relevance, recall | Báo cáo lỗi |
| 316 | [RAG] Tối ưu | Sửa top lỗi, cache, độ trễ | Chất lượng và tốc độ cải thiện |
| 317 | [RAG] Bảo mật | Chống injection, che PII | Báo cáo red team ngắn |
| 318 | [RAG] Triển khai | Docker Compose hoặc cloud | Hệ thống chạy công khai |
| 319 | [RAG] Demo và thử nghiệm với người dùng | Chạy thử với một nhóm thật | Báo cáo pilot và bài học |
| 320 | [Code] Yêu cầu và phạm vi | Chọn tác vụ: giải thích, refactor, viết test | Đặc tả và ví dụ đầu vào/đầu ra |
| 321 | [Code] Kiến trúc CLI/extension | Chọn dạng sản phẩm, luồng agent | Sơ đồ kiến trúc |
| 322 | [Code] Đọc và lập chỉ mục repo | Duyệt file, bỏ qua file không cần | Bản đồ repo |
| 323 | [Code] Chunking theo AST | Tree-sitter, hàm/lớp là đơn vị | Chunker theo cấu trúc code |
| 324 | [Code] Tìm kiếm code | Embedding code, hybrid | Truy vấn ngôn ngữ tự nhiên ra code liên quan |
| 325 | [Code] Tool đọc/ghi file | Tool an toàn có giới hạn đường dẫn | Agent sửa được file |
| 326 | [Code] Tool chạy test/lệnh | Sandbox, timeout, quyền | Agent chạy test và đọc kết quả |
| 327 | [Code] Vòng lặp agent | Lập kế hoạch, sửa, chạy lại | Sửa lỗi tự động trên bài mẫu |
| 328 | [Code] Diff và patch | Sinh diff, áp dụng, hoàn tác | Thay đổi có thể xem lại |
| 329 | [Code] Giải thích và refactor | Prompt chuyên biệt, giữ hành vi | Refactor có test bảo vệ |
| 330 | [Code] Sinh unit test | Phủ nhánh, chạy kiểm tra | Tự sinh test cho module |
| 331 | [Code] Quản lý ngữ cảnh | Chọn file liên quan, giới hạn token | Giảm chi phí mà giữ chất lượng |
| 332 | [Code] An toàn và sandbox | Chặn lệnh nguy hiểm, xác nhận | Chính sách quyền |
| 333 | [Code] Đánh giá | Bộ 20 tác vụ nhỏ, đo tỉ lệ thành công | Báo cáo đánh giá |
| 334 | [Code] Đóng gói | CLI cài đặt được, tài liệu | Phát hành lên PyPI hoặc GitHub Release |
| 335 | [Code] Demo | Quay video, viết case study | Bài giới thiệu dự án |
| 336 | [Recsys] Xác định bài toán | Chọn miền: sản phẩm hoặc nội dung, chỉ số | Đặc tả bài toán và dữ liệu |
| 337 | [Recsys] Thu thập dữ liệu | Dataset công khai hoặc tự thu thập | Dữ liệu tương tác người-mục |
| 338 | [Recsys] EDA | Phân phối, độ thưa, cold start | Báo cáo EDA |
| 339 | [Recsys] Baseline phổ biến | Popularity, recent | Baseline và metric ban đầu |
| 340 | [Recsys] Content-based | TF-IDF/embedding mục | Gợi ý theo nội dung |
| 341 | [Recsys] Collaborative filtering | User-based, item-based | Gợi ý cộng tác |
| 342 | [Recsys] Matrix Factorization | ALS/SVD | Mô hình nhân tử hóa |
| 343 | [Recsys] Embedding và ANN | Two-tower khái quát, tìm kiếm gần đúng | Gợi ý dựa embedding |
| 344 | [Recsys] Hybrid | Kết hợp tín hiệu, xử lý cold start | Mô hình hybrid |
| 345 | [Recsys] LLM giải thích và rerank | Lý do gợi ý, rerank bằng LLM | Gợi ý kèm giải thích |
| 346 | [Recsys] Đánh giá offline | Precision@k, Recall@k, nDCG, đa dạng | Bảng so sánh các mô hình |
| 347 | [Recsys] API phục vụ | Endpoint gợi ý, cache | API độ trễ thấp |
| 348 | [Recsys] Thiết kế A/B test | Chỉ số, phân luồng, kích thước mẫu | Kế hoạch thử nghiệm |
| 349 | [Recsys] Giao diện | Trang demo gợi ý | UI hiển thị gợi ý |
| 350 | [Recsys] Triển khai | Đóng gói và deploy | Hệ thống chạy công khai |
| 351 | [Agent] Yêu cầu và phạm vi | Loại câu hỏi nghiên cứu, định dạng báo cáo | Đặc tả và ví dụ |
| 352 | [Agent] Tool tìm kiếm web | API tìm kiếm, lọc nguồn | Tool tìm kiếm tin cậy |
| 353 | [Agent] Tool đọc và phân tích trang | Fetch, trích nội dung, chống nhiễu | Tool đọc trang sạch |
| 354 | [Agent] Planner | Phân rã câu hỏi thành truy vấn con | Kế hoạch nghiên cứu tự động |
| 355 | [Agent] Sub-agent | Agent chuyên trách theo chủ đề | Nhiều agent chạy song song |
| 356 | [Agent] Bộ nhớ ghi chú | Lưu phát hiện, loại trùng | Sổ ghi chú nghiên cứu |
| 357 | [Agent] Tổng hợp và trích dẫn | Hợp nhất, đối chiếu nguồn, nêu mâu thuẫn | Bản tổng hợp có trích dẫn |
| 358 | [Agent] Sinh báo cáo | Cấu trúc báo cáo, định dạng | Báo cáo Markdown hoàn chỉnh |
| 359 | [Agent] Điều phối bằng LangGraph | Đồ thị trạng thái, checkpoint | Workflow ổn định |
| 360 | [Agent] Đánh giá | Độ chính xác trích dẫn, độ phủ, chi phí | Bộ đánh giá |
| 361 | [Agent] Chi phí và guardrail | Giới hạn bước, ngân sách, chống injection | Chính sách an toàn |
| 362 | [Agent] Giao diện | Nhập câu hỏi, theo dõi tiến độ, xem báo cáo | UI hoàn chỉnh |
| 363 | [Agent] Triển khai | Deploy kèm hàng đợi | Hệ thống chạy công khai |
| 364 | [Agent] Ra mắt và tìm người dùng | Landing page, đăng bài, thu 10 người dùng thật | Danh sách người dùng và phản hồi |
| 365 | [Agent] Portfolio và CV | Case study, số liệu, kể câu chuyện sản phẩm | Portfolio 5 dự án và CV cập nhật |

---

## 11. Mốc kiểm tra (milestones)

| Thời điểm | Mốc | Cách kiểm chứng |
|---|---|---|
| Hết ngày 54 | Có nền tảng lập trình và công cụ dữ liệu | Repo Python + API, notebook EDA |
| Hết ngày 116 | Nắm ML và DL | 1 bài Kaggle, 1 mô hình PyTorch |
| Hết ngày 152 | Thành thạo LLM và NLP | Công cụ trích xuất thông tin có đánh giá |
| Hết ngày 204 | Làm được RAG và Agent | RAG và Agent chạy được, có đánh giá |
| Hết ngày 286 | Có kỹ năng triển khai và bảo mật | Dự án đã deploy kèm CI/CD và báo cáo bảo mật |
| Hết ngày 365 | Hoàn thành 5 dự án thực tế | Portfolio, CV, người dùng thật |

## 12. Câu hỏi mở / có thể mở rộng

- Gắn tài nguyên học (khóa học, tài liệu) cho từng ngày: để ở trường `resources: string[]` (chưa điền).
- Thêm quiz tự động bằng LLM cho mỗi ngày.
- Trợ lý học tập (chatbot) trả lời theo nội dung ngày đang học, chính là một dự án AI thực tế để ứng dụng chính nó dùng.