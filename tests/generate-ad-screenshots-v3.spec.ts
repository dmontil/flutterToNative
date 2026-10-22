import { test, Page, BrowserContext } from '@playwright/test';
import path from 'path';
import fs from 'fs';

/**
 * V3 — Secciones de MÁXIMO VALOR para conversión
 * Money shots identificados por análisis de contenido:
 * 1. ARC & Retain Cycles (miedo)
 * 2. MVVM vs BLoC código (simpleza)
 * 3. Codable sin build_runner (wow)
 * 4. Coordinator Pattern enterprise (profesionalismo)
 * 5. Swift Deep Dive Q&A denso (densidad de valor)
 * 6. Modifier chaining (diferencia mental)
 * 7. Components premium desbloqueados (NavigationStack, Gestures)
 */

const OUTPUT_DIR = path.join(__dirname, '../ad-screenshots-v3');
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

// CSS agresivo: elimina TODOS los locks, blurs, overlays
const UNLOCK_CSS = `
  /* Quitar todos los blurs */
  * { filter: none !important; -webkit-filter: none !important; }
  /* Excepto los code blocks que usan filter para syntax highlight — revertir */
  .shiki, pre, code { filter: unset !important; -webkit-filter: unset !important; }
  /* Ocultar overlay de lock */
  .absolute.inset-0.z-10 { display: none !important; }
  [class*="absolute"][class*="inset-0"][class*="z-10"] { display: none !important; }
  /* Quitar grayscale */
  [class*="grayscale"] { -webkit-filter: none !important; filter: none !important; }
  /* Quitar select-none */
  [class*="select-none"] { user-select: auto !important; }
  /* Restaurar pointer events */
  [class*="pointer-events-none"] { pointer-events: auto !important; }
  /* Ocultar cualquier card de "Pro Content Locked" */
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

async function scrollToSection(page: Page, sectionId: string) {
  await page.evaluate((id) => {
    const el = document.getElementById(id) || document.querySelector(`[data-topic="${id}"]`);
    if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, sectionId);
  await page.waitForTimeout(600);
}

async function shot(page: Page, name: string) {
  await page.addStyleTag({ content: UNLOCK_CSS });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUTPUT_DIR, `${name}.png`), fullPage: false });
  console.log(`✅ ${name}.png`);
}

test.use({
  colorScheme: 'dark',
  viewport: { width: 1080, height: 1080 },
});

test.describe('Reddit Ads V3 — Money Shots Máximo Valor', () => {

  // ─── 01: ARC & RETAIN CYCLES ─────────────────────────────────────
  // Trigger: MIEDO a memory leaks. "Oh no, ¿tengo que gestionar memoria?"
  test('01 — ARC Retain Cycles: el trap del weak', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/interview');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'theory-arc');
    await page.waitForTimeout(600);
    await shot(page, '01-arc-retain-cycles');
  });

  // ─── 02: CLOSURES & WEAK SELF ────────────────────────────────────
  // Trigger: "Memory leaks desde callbacks, algo que Dart nunca te enseñó"
  test('02 — Closures [weak self]: código leak vs safe', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/interview');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    // Navegar al módulo closures (premium desbloqueado)
    await page.evaluate(() => {
      const el = document.querySelector('[data-topic="theory-closures"]') ||
                 document.getElementById('theory-closures');
      if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' });
      else window.scrollTo(0, 1800);
    });
    await page.waitForTimeout(700);
    await shot(page, '02-closures-weak-self');
  });

  // ─── 03: MVVM vs BLOC — LA SIMPLEZA ──────────────────────────────
  // Trigger: "Wait, ¿es más simple que Cubit?"
  test('03a — Architecture: MVVM vs BLoC código lado a lado', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/architecture');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    // Sección arch-pattern (libre) con comparativa BLoC vs MVVM
    await scrollToSection(page, 'arch-pattern');
    await page.waitForTimeout(600);
    await shot(page, '03a-mvvm-vs-bloc');
  });

  // Senior Tip: Passive Views — el insight que "wow"
  test('03b — Architecture: Senior Tip Passive Views', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/architecture');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'arch-pattern');
    // Scroll un poco más para ver el "Senior Tip" box
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(600);
    await shot(page, '03b-senior-tip-passive-views');
  });

  // ─── 04: COORDINATOR PATTERN — ENTERPRISE ────────────────────────
  // Trigger: "Navigation at Scale. Algo que Flutter Navigator no tiene."
  test('04 — Architecture: Coordinator Pattern enterprise', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/architecture');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'arch-coordinator');
    await page.waitForTimeout(600);
    await shot(page, '04-coordinator-pattern');
  });

  // ─── 05: FOLDER STRUCTURE PRODUCTION-GRADE ───────────────────────
  // Trigger: "¿Cómo escalo a 100k LOC? Necesito esto."
  test('05 — Architecture: Folder structure producción', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/architecture');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'arch-folder');
    await page.waitForTimeout(600);
    await shot(page, '05-folder-structure-production');
  });

  // ─── 06: FEATURE DIVE — VIEWMODEL COMPLETO ───────────────────────
  // Trigger: "Feature real de principio a fin, no tutoriales de juguete"
  test('06a — Feature Dive: ViewModel con @MainActor + @Published', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/feature-dive');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    // Scroll al ViewModel section (step 2)
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(600);
    await shot(page, '06a-feature-dive-viewmodel');
  });

  // ─── 07: CODABLE — EL WOW MOMENT ─────────────────────────────────
  // Trigger: "Sin build_runner. Sin json_serializable. Solo Codable."
  test('07 — Feature Dive: Codable sin build_runner (premium)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/feature-dive');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'data-codable');
    await page.waitForTimeout(600);
    await shot(page, '07-codable-no-build-runner');
  });

  // ─── 08: SWIFT Q&A DEEP DIVE ─────────────────────────────────────
  // Trigger: "14 preguntas de entrevista reales. Todo lo que te preguntan."
  test('08a — Interview: Q&A Core Swift (premium desbloqueado)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/interview');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'qa-core');
    await page.waitForTimeout(600);
    await shot(page, '08a-qa-core-swift');
  });

  // Swift Language Deep Dive — 14 Q&A items
  test('08b — Interview: Swift Deep Dive 14 Q&As', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/interview');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'qa-batch-1');
    await page.waitForTimeout(600);
    await shot(page, '08b-swift-deep-dive-14-qa');
  });

  // ─── 09: SWIFT 6 DATA RACES ──────────────────────────────────────
  // Trigger: "Swift 6 detecta data races en compilación. ¿Cómo?"
  test('09 — Interview: Swift 6 Data Races & Sendable (avanzado)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/interview');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'qa-adv');
    await page.waitForTimeout(600);
    await shot(page, '09-swift6-data-races');
  });

  // ─── 10: COMPONENTS — MODIFIER CHAINING ──────────────────────────
  // Trigger: "El orden de modificadores importa. Algo que Flutter no tiene."
  test('10 — Components-UI: Modifier chaining (el momento "oh")', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/components-ui');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'layout-container');
    await page.waitForTimeout(600);
    await shot(page, '10-modifier-chaining');
  });

  // ─── 11: NAVIGATION STACK IOS 16+ ────────────────────────────────
  // Trigger: "NavigationStack vs Navigator 2.0. Type-safe routing."
  test('11 — Components-UI: NavigationStack iOS 16+ (premium)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/components-ui');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'nav-push');
    await page.waitForTimeout(600);
    await shot(page, '11-navigation-stack-ios16');
  });

  // ─── 12: GESTURES AVANZADOS ──────────────────────────────────────
  // Trigger: "DragGesture. El tipo de animaciones que hacen Apple apps."
  test('12 — Components-UI: Gestures avanzados (premium)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/components-ui');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'advanced-gestures');
    await page.waitForTimeout(600);
    await shot(page, '12-advanced-gestures');
  });

  // ─── 13: MENTAL MODEL — CONCURRENCY ──────────────────────────────
  // Trigger: "Isolate vs GCD/Task. Async/await en iOS vs Dart."
  test('13 — Mental Model: Concurrency Isolate vs Task (premium)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/mental-model');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'concurrency');
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.waitForTimeout(600);
    await shot(page, '13-mental-model-concurrency');
  });

  // ─── 14: SYSTEM DESIGN — OFFLINE FIRST ───────────────────────────
  // Trigger: "Offline-first architecture. Lo que separa apps junior de senior."
  test('14 — Interview: System Design Offline-First', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/interview');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await scrollToSection(page, 'qa-design');
    await page.waitForTimeout(600);
    await shot(page, '14-system-design-offline-first');
  });

  // ─── 15: WIDGET MAP — EQUIVALENCIAS CLAVE ────────────────────────
  // Trigger: "La Rosetta Stone de Flutter → SwiftUI. Referencia que usas cada día."
  test('15 — Widget Map: ListView vs List/ForEach (equivalencia)', async ({ page, context }) => {
    await setupContext(context);
    await page.goto('/widget-map');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    // Buscar ListView para mostrar comparativa
    const search = page.locator('input').first();
    if (await search.isVisible()) {
      await search.fill('ListView');
      await page.waitForTimeout(800);
    }
    await shot(page, '15-widget-map-listview-vs-list');
  });
});
