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
