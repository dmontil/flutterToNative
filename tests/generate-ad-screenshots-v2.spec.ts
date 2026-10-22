import { test, expect, Page, BrowserContext } from '@playwright/test';
import path from 'path';
import fs from 'fs';

/**
 * V2 — Dark mode + bypass premium completo + secciones de más valor
 * Genera 2 variantes por card (scroll diferente / sección diferente)
 */

const OUTPUT_DIR = path.join(__dirname, '../ad-screenshots-v2');
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// Key exacta que usa Supabase SDK con este proyecto
const SUPABASE_STORAGE_KEY = 'sb-nmucsxqjmrxtaggxujqk-auth-token';

const FAKE_SESSION = {
  access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJtb2NrLXByZW1pdW0tdXNlci0wMDEiLCJlbWFpbCI6InByZW1pdW1AZmx1dHRlcnRvbmF0aXZlLnBybyIsInJvbGUiOiJhdXRoZW50aWNhdGVkIiwiYXVkIjoiYXV0aGVudGljYXRlZCIsImlhdCI6MTcxMzAwMDAwMCwiZXhwIjo5OTk5OTk5OTk5fQ.mock',
  refresh_token: 'mock-refresh-token-premium',
  expires_at: 9999999999,
  expires_in: 9999999,
  token_type: 'bearer',
  user: {
    id: 'mock-premium-user-001',
    email: 'premium@fluttertonative.pro',
    role: 'authenticated',
    aud: 'authenticated',
    created_at: '2024-01-01T00:00:00Z',
    app_metadata: { provider: 'email' },
    user_metadata: {},
  },
};

// CSS para eliminar TODOS los locks, blurs y overlays de premium
const UNLOCK_CSS = `
  /* Eliminar blurs de contenido premium */
  [class*="blur"], .blur-sm, .blur-md, .blur-xl, .blur-lg {
    filter: none !important;
    -webkit-filter: none !important;
  }
  /* Eliminar overlays de lock */
  [class*="absolute"][class*="inset-0"][class*="z-10"],
  [class*="absolute inset-0 z-10"] {
    display: none !important;
  }
  /* Eliminar grayscale */
  [class*="grayscale"] {
    filter: none !important;
    -webkit-filter: none !important;
  }
  /* Quitar pointer-events-none y select-none del contenido bloqueado */
  [class*="pointer-events-none"] {
    pointer-events: auto !important;
  }
  /* Ocultar modales de lock específicos */
  .bg-card\/90 {
    display: none !important;
  }
`;

async function setupContext(context: BrowserContext) {
  // Dark mode
  await context.setExtraHTTPHeaders({});

  // Inyectar sesión y CSS en cada nueva página
  await context.addInitScript((args: { key: string; session: object; css: string }) => {
    // 1. Inyectar sesión en localStorage
    localStorage.setItem(args.key, JSON.stringify(args.session));
    // También con keys alternativas que puede usar Supabase
    localStorage.setItem('supabase.auth.token', JSON.stringify(args.session));

    // 2. Inyectar CSS de unlock inmediatamente
    const style = document.createElement('style');
    style.textContent = args.css;
    document.documentElement.appendChild(style);

    // 3. Re-inyectar cuando el DOM esté listo (por si se recrea)
    const observer = new MutationObserver(() => {
      if (document.head && !document.head.querySelector('#unlock-css')) {
        const s = document.createElement('style');
        s.id = 'unlock-css';
        s.textContent = args.css;
        document.head.appendChild(s);
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: false });
  }, { key: SUPABASE_STORAGE_KEY, session: FAKE_SESSION, css: UNLOCK_CSS });

  // Interceptar llamadas a Supabase
  await context.route('**/rest/v1/profiles*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([{
        id: 'mock-premium-user-001',
        email: 'premium@fluttertonative.pro',
        entitlements: ['ios_premium', 'android_premium', 'bundle_premium'],
      }]),
    });
  });

  await context.route('**/auth/v1/user', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(FAKE_SESSION.user),
    });
  });

  await context.route('**/auth/v1/token*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(FAKE_SESSION),
    });
  });
}

async function screenshot(page: Page, name: string) {
  // Asegurar que el CSS de unlock está aplicado antes de capturar
  await page.addStyleTag({ content: UNLOCK_CSS });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: path.join(OUTPUT_DIR, `${name}.png`),
    fullPage: false,
  });
  console.log(`✅ ${name}.png`);
}

// Configuración compartida: dark mode
test.use({
  colorScheme: 'dark',
  viewport: { width: 1080, height: 1080 },
});

test.describe('Reddit Ads V2 — Dark Mode Premium Unlocked', () => {

  // ─── CARD 1: HERO ────────────────────────────────────────────────
  test('01a — Hero homepage (dark, top)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await screenshot(page, '01a-hero-top');
  });

  test('01b — Hero homepage (dark, scroll features)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => window.scrollTo(0, 600));
    await screenshot(page, '01b-hero-features');
  });

  // ─── CARD 2: WIDGET MAP ───────────────────────────────────────────
  test('02a — Widget Map: Container vs VStack (dark)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/widget-map');
    await page.waitForLoadState('networkidle');
    await screenshot(page, '02a-widget-map-top');
  });

  test('02b — Widget Map: ListView vs List (dark, scrolled)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/widget-map');
    await page.waitForLoadState('networkidle');
    // Buscar ListView en el search para mostrar comparativa específica
    const search = page.locator('input[type="text"], input[placeholder*="search"], input[placeholder*="Search"]').first();
    if (await search.isVisible()) {
      await search.fill('ListView');
      await page.waitForTimeout(800);
    } else {
      await page.evaluate(() => window.scrollTo(0, 800));
    }
    await screenshot(page, '02b-widget-map-listview');
  });

  // ─── CARD 3: ARCHITECTURE ─────────────────────────────────────────
  test('03a — Architecture: MVVM + Clean (dark, top)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/architecture');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await screenshot(page, '03a-architecture-mvvm');
  });

  test('03b — Architecture: BLoC vs MVVM código (dark, scrolled)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/architecture');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo(0, 700));
    await page.waitForTimeout(500);
    await screenshot(page, '03b-architecture-code-comparison');
  });

  // ─── CARD 4: INTERVIEW PREP ───────────────────────────────────────
  test('04a — Interview: ARC & Memory (dark, desbloqueado)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/interview');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await screenshot(page, '04a-interview-arc-memory');
  });

  test('04b — Interview: sidebar con 17 módulos (dark, lista)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/interview');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    // Scroll para ver el sidebar con todos los módulos
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.waitForTimeout(500);
    await screenshot(page, '04b-interview-modules-list');
  });

  // ─── CARD 5: MENTAL MODEL ─────────────────────────────────────────
  test('05a — Mental Model: tabla Flutter→iOS (dark)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/mental-model');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await screenshot(page, '05a-mental-model-table');
  });

  test('05b — Mental Model: diferencias críticas (dark, scrolled)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/mental-model');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(500);
    await screenshot(page, '05b-mental-model-critical-diff');
  });

  // ─── CARD 6: FEATURE DIVE ─────────────────────────────────────────
  test('06a — Feature Dive: implementación real (dark)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/feature-dive');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await screenshot(page, '06a-feature-dive-top');
  });

  test('06b — Feature Dive: código premium (dark, scrolled)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/feature-dive');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(500);
    await screenshot(page, '06b-feature-dive-code');
  });

  // ─── CARD 7: PRICING CTA ──────────────────────────────────────────
  test('07a — Pricing: oferta launch (dark)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/pricing');
    await page.waitForLoadState('networkidle');
    await screenshot(page, '07a-pricing-hero');
  });

  test('07b — Pricing: card de acceso (dark)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/pricing');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(500);
    await screenshot(page, '07b-pricing-card');
  });
});
