# White-Label 單品牌快速開站複製清單

本專案採 **Single-Tenant Template（單品牌範本）** 設計，將品牌文案、主輔色、Logo、主視覺與後端組態集中管理。複製此套 4 個品牌 Repo（開發／演示可選用獨立的 [`payment-mock-service`](https://github.com/brionac626/payment-mock-service)，正式上線替換 `PAYMENT_PROVIDER` 後即可移除）打造全新的個人或品牌電商商城時，請依序完成下列檢核項目：

## 1. 品牌設定與視覺主題（`commerce-storefront`）

- [ ] 在 [src/config/brand.ts](./src/config/brand.ts) 新增品牌 Preset（或替換 `default`）：
  - `name`、`shortName`、`tagline`、`announcement`
  - `hero`（`eyebrow`、`title`、`description`、`ctaPrimary`、`ctaSecondary`、`imageSrc`、`imageAlt`）
  - `story`、`seo`（`defaultTitle`、`titleTemplate`、`defaultDescription`）與 `footer`
- [ ] 在 [src/app/globals.css](./src/app/globals.css) 複製 `:root[data-brand="terracotta"]` 區塊，設定新品牌的 Light / Dark CSS Design Tokens（確認主色文字對比度 >= 4.5:1）。
- [ ] 替換 `public/images/` 中的 Hero 與分類形象圖，並更新 `public/favicon.svg`。
- [ ] 於 [src/components/layout/BrandLogo.tsx](./src/components/layout/BrandLogo.tsx) 置換品牌 SVG Logo。
- [ ] 部署時透過環境變數 `BRAND_PRESET=<preset>` 切換（執行期即時生效，無需重建 Docker 映像檔）。

## 2. 後端單品牌組態與商品資料（`commerce-backend`）

- [ ] 更新 `commerce-backend/brand.yaml` 中的品牌名稱、預設幣別（`TWD`/`USD`/`JPY`）與低庫存門檻。
- [ ] 修改 `cmd/seed/main.go` 或透過 `commerce-admin` 後台建立正式商品分類、SKU 規格與價格。
- [ ] 將 `JWT_SECRET`、`PAYMENT_MERCHANT_API_KEY`、`PAYMENT_WEBHOOK_SECRET` 替換為正式環境隨機密鑰。

## 3. 正式金流與物件儲存替換（去除 Mock）

- [ ] 在 `commerce-backend` 實作真實金流 `PaymentProvider` Adapter（如 ECPay 綠界、NewebPay 藍新、LINE Pay 或 Stripe），並將 `PAYMENT_PROVIDER` 切換為新 Adapter。
- [ ] 將 MinIO 切換為 AWS S3 或 Cloudflare R2（調整 `S3_ENDPOINT`、`S3_PUBLIC_URL`、`S3_BUCKET`、`S3_ACCESS_KEY`、`S3_SECRET_KEY`）。
- [ ] 設定 `NEXT_PUBLIC_SITE_URL` 為正式網域，讓 `sitemap.xml`、`robots.txt`、Open Graph 與 JSON-LD `Product` 輸出正確網址。

## 4. 管理後台同步與上線驗證

- [ ] 在 `commerce-admin` 更新 `VITE_BRAND_*`、`public/favicon.svg` 與 `src/index.css` 主色 Token。
- [ ] 執行四個 Repo 的 CI 檢查、Vitest/Go 單元測試、Playwright E2E（結帳流程驗證）與 Docker 建置。
