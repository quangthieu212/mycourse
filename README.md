# Lộ trình AI Engineer 2027

Web app theo dõi lộ trình 18 bước / 365 ngày thành AI Engineer.
Đặc tả đầy đủ: [`docs/ROADMAP_SPEC.md`](docs/ROADMAP_SPEC.md).

## Yêu cầu

- Node.js 22+

## Lệnh

| Lệnh                                      | Mô tả                                                  |
| ----------------------------------------- | ------------------------------------------------------ |
| `npm run dev`                             | Chạy dev server (http://localhost:3000)                |
| `npm run build`                           | Build static export ra thư mục `out/`                  |
| `npm run lint` / `npm run typecheck`      | Kiểm tra code                                          |
| `npm run format` / `npm run format:check` | Prettier                                               |
| `npm test`                                | Unit test (Vitest)                                     |
| `npm run e2e`                             | E2E (Playwright, chạy trên bản build `out/`)           |
| `npm run parse`                           | Sinh `data/roadmap.json` từ tài liệu đặc tả (Sprint 1) |

Lần đầu chạy E2E: `npx playwright install chromium`.

E2E gồm cả quét trợ năng bằng axe-core (WCAG 2.1 A/AA, chế độ sáng và tối) ở `tests/e2e/a11y.spec.ts`.

## Bài giảng chi tiết

Mỗi ngày có thể có một bài giảng Markdown tại `content/days/NNN.md` (ví dụ `content/days/001.md`),
hiển thị dưới phần tóm tắt ở trang `/day/N/`. Ngày chưa có file thì chỉ hiện tóm tắt.

- Hỗ trợ GFM (bảng, checklist), công thức KaTeX (`$...$`, `$$...$$`) và tô màu code (luôn ghi tên ngôn ngữ sau dấu mở khối code).
- Không dùng H1 và HTML thô. Các mục bắt buộc, theo thứ tự: Mục tiêu → Lý thuyết → Thực hành →
  Tự kiểm tra → Lời giải gợi ý → Tài liệu tham khảo → Chuẩn bị cho ngày mai
  (kiểm tra bởi `tests/unit/lessons.test.ts`).
- Bài được render sẵn lúc build; sửa xong chạy lại `npm run build`.

## Triển khai

Ứng dụng là site tĩnh (`out/`), không cần server; dữ liệu người dùng nằm trong `localStorage`.

### GitHub Pages (có sẵn workflow)

1. Đẩy repo lên GitHub (nhánh `main` hoặc `master`).
2. Vào **Settings → Pages → Build and deployment**, chọn **Source: GitHub Actions**.
3. Workflow [`deploy.yml`](.github/workflows/deploy.yml) tự build và đăng tại
   `https://<user>.github.io/<repo>/` mỗi lần push (hoặc chạy tay qua _Run workflow_).

Workflow tự đặt `NEXT_PUBLIC_BASE_PATH=/<repo>`; nếu repo tên `<user>.github.io` thì để trống.

### Nơi khác (Netlify, Vercel, Cloudflare Pages, Nginx…)

- Lệnh build: `npm run build`, thư mục xuất bản: `out`.
- Chạy dưới thư mục con: build với `NEXT_PUBLIC_BASE_PATH=/ten-thu-muc npm run build`.
- Trang 404 là `out/404.html`.
