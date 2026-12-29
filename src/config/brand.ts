export type BrandPresetId = 'default' | 'terracotta';

export interface BrandConfig {
  id: BrandPresetId;
  dataBrand: 'default' | 'terracotta';
  name: string;
  shortName: string;
  tagline: string;
  announcement: string;
  defaultCurrency: 'TWD' | 'USD' | 'JPY';
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
    imageSrc: string;
    imageAlt: string;
  };
  categoriesHeading: string;
  featuredHeading: string;
  featuredSubheading: string;
  story: {
    title: string;
    body: string;
    location: string;
  };
  seo: {
    titleTemplate: string;
    defaultTitle: string;
    defaultDescription: string;
  };
  footer: {
    copyrightHolder: string;
    note: string;
  };
  accentHex: string;
  darkAccentHex: string;
  siteUrl: string;
  paymentMockUrl: string;
}

const DEFAULT_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const DEFAULT_PAYMENT_MOCK_URL = process.env.NEXT_PUBLIC_PAYMENT_MOCK_URL || 'http://localhost:8081';

const BRAND_PRESETS: Record<BrandPresetId, BrandConfig> = {
  default: {
    id: 'default',
    dataBrand: 'default',
    name: 'Atelier Nord',
    shortName: 'AN',
    tagline: '北歐極簡日常選物・質感衣著與器物',
    announcement: '單品牌範本 Demo · 純 Mock 金流沙盒結帳 · 滿 NT$1,500 免運示意',
    defaultCurrency: 'TWD',
    hero: {
      eyebrow: '2026 Winter Collection',
      title: '安靜耐看的日常比例，陪你走過四季更迭',
      description:
        '精選有機重磅棉、美麗諾羊毛與台灣窯燒器物。以少而好的單品構成，透過即時期貨庫存鎖定與獨立 Mock 金流閉環，完整演繹現代單品牌電商體驗。',
      ctaPrimary: '探索全系列商品',
      ctaSecondary: '查看質感服飾',
      imageSrc: '/images/hero-atelier.jpg',
      imageAlt: '柔和晨光下的亞麻織布、霧面陶瓶與尤加利葉置於溫潤橡木桌面',
    },
    categoriesHeading: '依生活場景探索',
    featuredHeading: '本季精選單品',
    featuredSubheading: '即時連線 commerce-core 商品目錄與多規格 SKU 庫存。',
    story: {
      title: '為長期使用而設計的克制美學',
      body: 'Atelier Nord 是本專案預設的 Single-Tenant 品牌範本。只需切換環境變數 BRAND_PRESET=terracotta，無需修改任何業務元件即可切換成截然不同的品牌識別、視覺色票與文案。',
      location: 'Taipei · Stockholm Inspired',
    },
    seo: {
      titleTemplate: '%s | Atelier Nord',
      defaultTitle: 'Atelier Nord — 北歐極簡日常選物與服飾',
      defaultDescription: '精選有機棉衣著、日常通勤包袋與手工器物，採用 Next.js App Router 與 Go 1.27.5 微服務打造之單品牌示範商城。',
    },
    footer: {
      copyrightHolder: 'Atelier Nord',
      note: 'Single-Tenant 電商微服務 Demo 範本，所有交易皆以 Mock 金流模擬呈現。',
    },
    accentHex: '#0e7490',
    darkAccentHex: '#38bdf8',
    siteUrl: DEFAULT_SITE_URL,
    paymentMockUrl: DEFAULT_PAYMENT_MOCK_URL,
  },
  terracotta: {
    id: 'terracotta',
    dataBrand: 'terracotta',
    name: 'Kanso Craft 簡素工坊',
    shortName: '簡',
    tagline: '溫潤陶土、天然亞麻與手作生活器物',
    announcement: 'White-Label 換皮展示：BRAND_PRESET=terracotta · 純 Mock 金流沙盒',
    defaultCurrency: 'TWD',
    hero: {
      eyebrow: 'Kiln & Linen Edition',
      title: '留存泥土與纖維的溫度，讓日常回歸器物本質',
      description:
        '以小量窯燒陶作、植鞣皮革與自然織品陪伴每一個沖煮咖啡與整理思緒的午後。本頁面透過執行期環境變數即時切換品牌主題，無須重新建置映像檔。',
      ctaPrimary: '瀏覽工坊選品',
      ctaSecondary: '探索居家選物',
      imageSrc: '/images/hero-kanso.jpg',
      imageAlt: '午後暖陽照映於素燒赤陶瓶、手拉胚陶碗與原色亞麻布的侘寂工坊層架',
    },
    categoriesHeading: '工坊分類索引',
    featuredHeading: '職人推薦作品',
    featuredSubheading: '共享同一套微服務後端與多規格 SKU 庫存引擎。',
    story: {
      title: '無痛換皮，同一核心支撐多個獨立品牌',
      body: '透過 CSS Design Tokens 與獨立品牌設定檔，個人品牌或選物店可在數分鐘內完成 Logo、主輔色、英雄視覺、SEO 預設與頁尾敘事的全面置換。',
      location: 'Kyoto · Taipei Craft Studio',
    },
    seo: {
      titleTemplate: '%s | Kanso Craft 簡素工坊',
      defaultTitle: 'Kanso Craft 簡素工坊 — 手作陶器與自然生活選品',
      defaultDescription: 'Kanso Craft 簡素工坊呈現 White-Label 單品牌換皮示範：赤陶暖色設計系統搭配完整購物車與 Mock 結帳閉環。',
    },
    footer: {
      copyrightHolder: 'Kanso Craft 簡素工坊',
      note: 'White-Label 主題換皮示範實例，所有付款皆以 Mock 金流沙盒處理。',
    },
    accentHex: '#b4532a',
    darkAccentHex: '#f59e6c',
    siteUrl: DEFAULT_SITE_URL,
    paymentMockUrl: DEFAULT_PAYMENT_MOCK_URL,
  },
};

export function resolveBrandConfig(presetInput?: string): BrandConfig {
  const normalized = (presetInput || '').trim().toLowerCase();
  if (normalized === 'terracotta' || normalized === 'kanso' || normalized === 'kanso-craft') {
    return BRAND_PRESETS.terracotta;
  }
  return BRAND_PRESETS.default;
}

export function getRuntimeBrandConfig(): BrandConfig {
  return resolveBrandConfig(process.env.BRAND_PRESET);
}

export const ALL_BRAND_PRESETS = Object.keys(BRAND_PRESETS) as BrandPresetId[];
