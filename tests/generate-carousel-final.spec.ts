import { test, Page, BrowserContext } from '@playwright/test';
import path from 'path';
import fs from 'fs';

/**
 * CAROUSEL FINAL — Top 5 en Dark + Light mode
 * Card 1: Hero homepage
 * Card 2: ARC & Retain Cycles (miedo/urgencia)
 * Card 3: MVVM vs BLoC (simplicidad)
 * Card 4: Codable sin build_runner (wow moment)
 * Card 5: Widget Map ListView (utilidad diaria)
 */

const OUTPUT_DIR = path.join(__dirname, '../carousel-final');
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const SUPABASE_STORAGE_KEY = 'sb-nmucsxqjmrxtaggxujqk-auth-token';

const FAKE_SESSION = {
  access_token: 'mock-premium-access-token',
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

const UNLOCK_CSS = `
  * { filter: none !important; -webkit-filter: none !important; }
  .shiki, pre, code { filter: unset !important; -webkit-filter: unset !important; }
  .absolute.inset-0.z-10 { display: none !important; }
  [class*="absolute"][class*="inset-0"][class*="z-10"] { display: none !important; }
  [class*="grayscale"] { filter: none !important; -webkit-filter: none !important; }
  [class*="pointer-events-none"] { pointer-events: auto !important; }
  .bg-card\\/90 { display: none !important; }
`;

async function setupContext(context: BrowserContext) {
  await context.addInitScript(
    (args: { key: string; session: object; css: string }) => {
      localStorage.setItem(args.key, JSON.stringify(args.session));
      localStorage.setItem('supabase.auth.token', JSON.stringify(args.session));
      const style = document.createElement('style');
      style.id = 'unlock-css';
      style.textContent = args.css;
      document.documentElement.appendChild(style);
    },
    { key: SUPABASE_STORAGE_KEY, session: FAKE_SESSION, css: UNLOCK_CSS }
  );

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

  await context.route('**/auth/v1/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(FAKE_SESSION.user),
    });
  });
}

async function shot(page: Page, name: string) {
  await page.addStyleTag({ content: UNLOCK_CSS });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUTPUT_DIR, `${name}.png`), fullPage: false });
  console.log(`✅ ${name}.png`);
}

async function scrollToSection(page: Page, sectionId: string) {
  await page.evaluate((id) => {
    const el = document.getElementById(id) || document.querySelector(`[data-topic="${id}"]`);
    if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, sectionId);
  await page.waitForTimeout(600);
}

test.use({ viewport: { width: 1080, height: 1080 } });

// ─────────────────────────────────────────────
// DARK MODE
// ─────────────────────────────────────────────
test.describe('🌙 DARK', () => {
  test.use({ colorScheme: 'dark' });

  test('card-1-dark — Hero homepage', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await shot(page, 'card-1-dark');
  });

  test('card-2-dark — Q&A Core Swift', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/interview?topic=qa-core');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await shot(page, 'card-2-dark');
  });

  test('card-3-dark — MVVM vs BLoC', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/architecture');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'arch-pattern');
    await shot(page, 'card-3-dark');
  });

  test('card-4-dark — Codable sin build_runner', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/feature-dive');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'data-codable');
    await shot(page, 'card-4-dark');
  });

  test('card-5-dark — Widget Map ListView vs List', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/widget-map');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    const search = page.locator('input').first();
    if (await search.isVisible()) {
      await search.fill('ListView');
      await page.waitForTimeout(800);
    }
    await shot(page, 'card-5-dark');
  });
});

// ─────────────────────────────────────────────
// LIGHT MODE
// ─────────────────────────────────────────────
test.describe('☀️ LIGHT', () => {
  test.use({ colorScheme: 'light' });

  test('card-1-light — Hero homepage', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await shot(page, 'card-1-light');
  });

  test('card-2-light — Q&A Core Swift', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/interview?topic=qa-core');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await shot(page, 'card-2-light');
  });

  test('card-3-light — MVVM vs BLoC', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/architecture');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'arch-pattern');
    await shot(page, 'card-3-light');
  });

  test('card-4-light — Codable sin build_runner', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/feature-dive');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'data-codable');
    await shot(page, 'card-4-light');
  });

  test('card-5-light — Widget Map ListView vs List', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/widget-map');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    const search = page.locator('input').first();
    if (await search.isVisible()) {
      await search.fill('ListView');
      await page.waitForTimeout(800);
    }
    await shot(page, 'card-5-light');
  });
});
