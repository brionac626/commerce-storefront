# commerce-storefront

單品牌範本電商微服務 Demo 的 **購物網站前端 MVP**（Repo 2 / 5）。

採用 **Next.js 16（App Router, standalone）+ React 19 + TypeScript + Tailwind CSS v4 + OpenAPI 型別管線**，內建 **2 組 White-Label 品牌主題預設檔**（執行期透過 `BRAND_PRESET` 無需重建映像檔即時換皮）、SSR/SEO（Open Graph、JSON-LD `Product`、`sitemap.xml`、`robots.txt`）、訪客購物車登入自動合併、以及完整串接獨立 [`payment-mock-service`](https://github.com/brionac626/payment-mock-service)（開發者控制台 `http://localhost:8081/console`）的結帳與輪詢閉環。

## 功能範圍（STF-M1 ~ STF-M4）

- **STF-M1｜Next.js App Router 骨架與 White-Label 主題層**：`src/config/brand.ts` 與 CSS Design Tokens、2 組完整品牌示範檔（`default`：`Atelier Nord`；`terracotta`：`Kanso Craft 簡素工坊`）、同源 `/api/v1/[...path]` 執行期反向代理、OpenAPI 型別客戶端與 Single-Flight JWT Refresh。
- **STF-M2｜品牌首頁、商品瀏覽與 SEO 實作**：SSR 編輯感首頁、分類／關鍵字／價格區間／排序／分頁商品列表、多規格 SKU 即時庫存商品詳情頁（PDP）、動態 Metadata / Open Graph / JSON-LD `Product` / `sitemap.xml` / `robots.txt`。
- **STF-M3｜購物車與結帳（Mock 金流導轉閉環）**：原生 `<dialog>` 側邊購物車抽屜（未登入 LocalStorage 暫存 + 登入／註冊自動呼叫 `POST /api/v1/cart/merge` 合併）、收件資訊表單、`Idempotency-Key` 建單、導轉 `payment-mock-service` 與 `/checkout/result` 非同步 Webhook 狀態輪詢。
- **STF-M4｜會員中心、White-Label 手冊、E2E 與容器化**：會員登入／註冊、個人歷史訂單與詳情頁、[WHITE_LABEL_CHECKLIST.md](./WHITE_LABEL_CHECKLIST.md)、Vitest 單元測試、Playwright 全流程 E2E、Next.js standalone Dockerfile 與 GitHub Actions CI。

## 常用指令

| 指令 | 說明 |
| --- | --- |
| `pnpm gen:api` | 由 `../commerce-docs-hub/specs/commerce-core.openapi.yaml` 產生 `src/api/schema.d.ts` |
| `pnpm dev` | 啟動本機開發伺服器（`http://127.0.0.1:3000`） |
| `pnpm typecheck` | 執行 TypeScript 嚴格型別檢查 |
| `pnpm test` | 執行 Vitest 單元測試 |
| `pnpm build` | 建置 Next.js standalone 正式版本 |
| `pnpm test:e2e` | 執行 Playwright E2E（涵蓋訪客購物車合併與 Mock 金流成功／失敗回補） |

## White-Label 執行期換皮示範

無需重新建置映像檔，只需替換環境變數 `BRAND_PRESET`：

```bash
# 預設品牌：Atelier Nord（北歐海洋藍灰）
BRAND_PRESET=default docker compose -f ../commerce-docs-hub/infra/docker-compose.yml \
  --env-file ../commerce-docs-hub/infra/.env.example --profile full up -d --no-build --force-recreate commerce-storefront

# 第二品牌：Kanso Craft 簡素工坊（赤陶暖色與亞麻）
BRAND_PRESET=terracotta docker compose -f ../commerce-docs-hub/infra/docker-compose.yml \
  --env-file ../commerce-docs-hub/infra/.env.example --profile full up -d --no-build --force-recreate commerce-storefront
```

## 測試會員帳號（由 `commerce-backend` `cmd/seed` 建立）

- Email：`customer@commerce.local`
- 密碼：`Customer1234!`
