import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

/**
 * Genera screenshots de alta calidad para el carrusel de Reddit Ads
 * Simula usuario premium interceptando llamadas a Supabase
 */

const OUTPUT_DIR = path.join(__dirname, '../ad-screenshots');

// Asegurar que el directorio de salida existe
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Mock premium user data
const MOCK_USER = {
  id: 'mock-premium-user-001',
  email: 'premium@fluttertonative.pro',
  entitlements: ['ios_premium', 'bundle_premium'],
};

async function setupPremiumUser(page: any) {
  // Interceptar llamadas a Supabase REST API
  await page.route('**/auth/v1/**', async (route: any) => {
    const url = route.request().url();

    // Devolver sesión de usuario autenticado
    if (url.includes('/auth/v1/user') || url.includes('/auth/v1/session')) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: MOCK_USER.id,
          email: MOCK_USER.email,
          role: 'authenticated',
          aud: 'authenticated',
          created_at: '2024-01-01T00:00:00Z',
          app_metadata: { provider: 'email' },
          user_metadata: {},
        }),
      });
      return;
    }

    await route.continue();
  });

  // Interceptar llamada a profiles para entitlements
  await page.route('**/rest/v1/profiles*', async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: MOCK_USER.id,
          email: MOCK_USER.email,
          entitlements: MOCK_USER.entitlements,
        },
      ]),
    });
  });

  // Inyectar sesión falsa en localStorage antes de que la app cargue
  await page.addInitScript((mockUser: typeof MOCK_USER) => {
    const fakeSession = {
      access_token: 'mock-access-token-premium',
      refresh_token: 'mock-refresh-token',
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      expires_in: 3600,
      token_type: 'bearer',
      user: {
        id: mockUser.id,
        email: mockUser.email,
        role: 'authenticated',
        aud: 'authenticated',
        created_at: '2024-01-01T00:00:00Z',
        app_metadata: { provider: 'email' },
        user_metadata: {},
      },
    };

    // Buscar la key de Supabase en localStorage (puede variar)
    const supabaseKey = Object.keys(localStorage).find((k) =>
      k.includes('supabase') || k.includes('sb-')
    );

    const storageKey = supabaseKey || 'sb-auth-token';
    localStorage.setItem(storageKey, JSON.stringify(fakeSession));

    // También intentar con formato alternativo de Supabase
    localStorage.setItem(
      'sb-' + window.location.hostname.split('.')[0] + '-auth-token',
      JSON.stringify(fakeSession)
    );
  }, MOCK_USER);
}

// Viewport para carrusel de Reddit (formato cuadrado 1:1, 1080x1080)
const VIEWPORT = { width: 1080, height: 1080 };

test.describe('Reddit Ad Screenshots - Premium Content', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORT);
  });

  test('CARD 1 - Hero: Comparativa Flutter vs SwiftUI (homepage)', async ({ page }) => {
    await setupPremiumUser(page);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Ocultar navbar si distrae
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '01-hero-homepage.png'),
      fullPage: false,
    });

    console.log('✅ Card 1 - Hero guardada');
  });

  test('CARD 2 - Widget Map: Comparativa Flutter ↔ SwiftUI', async ({ page }) => {
    await setupPremiumUser(page);
    await page.goto('/widget-map');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    await page.screenshot({
      path: path.join(OUTPUT_DIR, '02-widget-map.png'),
      fullPage: false,
    });

    console.log('✅ Card 2 - Widget Map guardada');
  });

  test('CARD 3 - Architecture: Contenido premium desbloqueado', async ({ page }) => {
    await setupPremiumUser(page);
    await page.goto('/architecture');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2500);

    await page.screenshot({
      path: path.join(OUTPUT_DIR, '03-architecture-premium.png'),
      fullPage: false,
    });

    console.log('✅ Card 3 - Architecture premium guardada');
  });

  test('CARD 4 - Interview Prep: 50+ preguntas desbloqueadas', async ({ page }) => {
    await setupPremiumUser(page);
    await page.goto('/interview');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2500);

    await page.screenshot({
      path: path.join(OUTPUT_DIR, '04-interview-prep-premium.png'),
      fullPage: false,
    });

    console.log('✅ Card 4 - Interview Prep premium guardada');
  });

  test('CARD 5 - Mental Model: Transición de conceptos Flutter → iOS', async ({ page }) => {
    await setupPremiumUser(page);
    await page.goto('/mental-model');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2500);

    await page.screenshot({
      path: path.join(OUTPUT_DIR, '05-mental-model-premium.png'),
      fullPage: false,
    });

    console.log('✅ Card 5 - Mental Model guardada');
  });

  test('CARD 6 - Pricing: CTA final con oferta', async ({ page }) => {
    await setupPremiumUser(page);
    await page.goto('/pricing');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    await page.screenshot({
      path: path.join(OUTPUT_DIR, '06-pricing-cta.png'),
      fullPage: false,
    });

    console.log('✅ Card 6 - Pricing CTA guardada');
  });

  // Bonus: capturas adicionales con scroll para mostrar más contenido
  test('BONUS - Widget Map scroll: más comparativas visibles', async ({ page }) => {
    await setupPremiumUser(page);
    await page.goto('/widget-map');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Scroll a la mitad para mostrar más contenido
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.waitForTimeout(500);

    await page.screenshot({
      path: path.join(OUTPUT_DIR, '07-widget-map-scrolled.png'),
      fullPage: false,
    });

    console.log('✅ Bonus - Widget Map scrolled guardada');
  });

  test('BONUS - Architecture sidebar: índice de patrones', async ({ page }) => {
    await setupPremiumUser(page);
    await page.goto('/architecture');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2500);

    // Scroll para mostrar el sidebar con los temas
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(500);

    await page.screenshot({
      path: path.join(OUTPUT_DIR, '08-architecture-sidebar.png'),
      fullPage: false,
    });

    console.log('✅ Bonus - Architecture sidebar guardada');
  });
});
