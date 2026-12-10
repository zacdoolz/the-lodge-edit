import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices, webkit } from 'playwright-core';

const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const SCREENSHOTS_DIR = path.resolve('screenshots');

fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
for (const f of fs.readdirSync(SCREENSHOTS_DIR)) {
  if (f.endsWith('.png')) fs.unlinkSync(path.join(SCREENSHOTS_DIR, f));
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

function assert(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

async function assertPlanTripFitsCard(page, width) {
  await page.setViewportSize({ width, height: 932 });
  await page.waitForTimeout(160);

  const metrics = await page.evaluate(() => {
    const scrollW = document.documentElement.scrollWidth;
    const innerW = window.innerWidth;
    const card = document.querySelector('[data-testid="plan-trip-card"]');
    const cardRect = card.getBoundingClientRect();
    const offenders = [];

    card
      .querySelectorAll('input, button, .region-accordion, .dates-grid, .budget-grid, .region-chips, .segmented-control')
      .forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        if (r.right > cardRect.right + 0.5 || r.left < cardRect.left - 0.5) {
          offenders.push({
            tag: el.tagName,
            testId: el.getAttribute('data-testid') || el.className,
            left: Number(r.left.toFixed(1)),
            right: Number(r.right.toFixed(1)),
            cardLeft: Number(cardRect.left.toFixed(1)),
            cardRight: Number(cardRect.right.toFixed(1))
          });
        }
      });

    const checkinEl = document.querySelector('[data-testid="checkin-input"]');
    const checkoutEl = document.querySelector('[data-testid="checkout-input"]');
    const checkinStyle = getComputedStyle(checkinEl);
    const checkoutStyle = getComputedStyle(checkoutEl);
    const checkinRect = checkinEl.getBoundingClientRect();
    const checkoutRect = checkoutEl.getBoundingClientRect();

    return {
      scrollW,
      innerW,
      offenders,
      checkinFontSize: checkinStyle.fontSize,
      checkoutFontSize: checkoutStyle.fontSize,
      checkinHeight: Math.round(checkinRect.height),
      checkoutHeight: Math.round(checkoutRect.height),
      checkinTop: Math.round(checkinRect.top),
      checkoutTop: Math.round(checkoutRect.top)
    };
  });

  assert(
    metrics.scrollW === metrics.innerW,
    `Width ${width}: document.scrollWidth (${metrics.scrollW}) !== innerWidth (${metrics.innerW})`
  );
  assert(
    metrics.offenders.length === 0,
    `Width ${width}: Plan your trip card overflow offenders: ${JSON.stringify(metrics.offenders)}`
  );
  assert(
    metrics.checkinFontSize === '16px' && metrics.checkoutFontSize === '16px',
    `Width ${width}: date inputs must be 16px (got ${metrics.checkinFontSize}, ${metrics.checkoutFontSize})`
  );
  assert(
    metrics.checkinHeight === 48 && metrics.checkoutHeight === 48,
    `Width ${width}: date inputs must be 48px tall (got ${metrics.checkinHeight}, ${metrics.checkoutHeight})`
  );
  return metrics;
}

const server = spawn(
  'npx',
  ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
  { stdio: ['ignore', 'pipe', 'pipe'] }
);

let browser;
let engineName = 'webkit';

try {
  await waitForServer(BASE_URL);

  try {
    browser = await webkit.launch({ headless: true });
    engineName = 'webkit';
  } catch (webkitErr) {
    console.warn(`WebKit launch failed (${webkitErr.message}); falling back to Chromium.`);
    engineName = 'chromium';
    browser = await chromium.launch({
      executablePath: '/usr/bin/google-chrome',
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage']
    });
  }

  const contextOptions =
    engineName === 'webkit'
      ? { ...devices['iPhone 15 Pro'] }
      : { viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 };

  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();

  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()} (${msg.location()?.url || ''})`);
    }
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      errors.push(`HTTP ${res.status()}: ${res.url()}`);
    }
  });
  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message}`);
  });
  page.on('requestfailed', (req) => {
    errors.push(`requestfailed: ${req.url()} (${req.failure()?.errorText})`);
  });

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);

  // Verify forest green accent (#2F5D46 -> rgb(47, 93, 70)) and zero navy (rgb(19, 41, 75))
  const accentCheck = await page.evaluate(() => {
    const signInBg = getComputedStyle(document.querySelector('[data-testid="sign-in-btn"]')).backgroundColor;
    const wordmarkColor = getComputedStyle(document.querySelector('[data-testid="brand-wordmark"]')).color;
    const heroBtnBg = getComputedStyle(document.querySelector('[data-testid="hero-cta-1"]')).backgroundColor;
    const tabColor = getComputedStyle(
      document.querySelector('[data-testid="deal-tab-This month\'s deals"] .category-circle-label')
    ).color;
    const allNavies = [];
    document.querySelectorAll('*').forEach((el) => {
      const st = getComputedStyle(el);
      if (st.backgroundColor === 'rgb(19, 41, 75)' || st.color === 'rgb(19, 41, 75)') {
        allNavies.push(el.className || el.tagName);
      }
    });
    return { signInBg, wordmarkColor, heroBtnBg, tabColor, allNavies };
  });
  assert(accentCheck.signInBg === 'rgb(47, 93, 70)', `Expected Sign in pill rgb(47, 93, 70), got ${accentCheck.signInBg}`);
  assert(accentCheck.wordmarkColor === 'rgb(47, 93, 70)', `Expected wordmark rgb(47, 93, 70), got ${accentCheck.wordmarkColor}`);
  assert(accentCheck.heroBtnBg === 'rgb(47, 93, 70)', `Expected hero CTA rgb(47, 93, 70), got ${accentCheck.heroBtnBg}`);
  assert(accentCheck.tabColor === 'rgb(47, 93, 70)', `Expected active tab rgb(47, 93, 70), got ${accentCheck.tabColor}`);
  assert(accentCheck.allNavies.length === 0, `Found leftover navy computed styles: ${accentCheck.allNavies.join(', ')}`);

  // Verify S13 Home section vertical order
  const orderOk = await page.evaluate(() => {
    const topOf = (sel) => document.querySelector(sel).getBoundingClientRect().top;
    return (
      topOf('.header-pill') < topOf('.category-row') &&
      topOf('.category-row') < topOf('[data-testid="hero-carousel"]') &&
      topOf('[data-testid="hero-carousel"]') < topOf('#bookings-section') &&
      topOf('#bookings-section') < topOf('[data-testid="plan-trip-card"]') &&
      topOf('[data-testid="plan-trip-card"]') < topOf('[data-testid="trending-lodges"]') &&
      topOf('[data-testid="trending-lodges"]') < topOf('#deals-section')
    );
  });
  assert(orderOk, 'Expected S13 Home section vertical order to match spec');

  // 1. home-top.png (at iPhone 15 Pro default viewport 393x852)
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'home-top.png') });

  // 2. home-scrolled.png (showing Bookings, Plan your trip, Trending lodges, and Featured deals)
  await page.evaluate(() => {
    const el = document.querySelector('#bookings-section');
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 14);
  });
  await page.waitForTimeout(220);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'home-scrolled.png') });

  // 3. floating-overlap.png (floating WhatsApp pill + Enquiries button visibly overlapping a lodge deal card)
  await page.evaluate(() => {
    const card = document.querySelector('[data-testid="lodge-card-marula-ridge"]');
    if (card) {
      const bottomTarget = card.getBoundingClientRect().bottom + window.scrollY - window.innerHeight + 28;
      window.scrollTo(0, Math.max(0, bottomTarget));
    }
  });
  await page.waitForTimeout(220);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'floating-overlap.png') });

  // 4. drawer-open.png
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(150);
  await page.getByTestId('hamburger-btn').click();
  await page.getByTestId('nav-drawer').waitFor({ state: 'visible' });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'drawer-open.png') });
  await page.getByTestId('drawer-close-btn').click();

  // 5-9. Plan your trip expanded width checks (360, 390, 430), <360 stack check, region open, budget validation
  await page.getByTestId('plan-trip-toggle').click();
  await page.getByTestId('plan-trip-expanded').waitFor({ state: 'visible' });
  await page.evaluate(() => {
    const card = document.querySelector('[data-testid="plan-trip-card"]');
    if (card) window.scrollTo(0, card.getBoundingClientRect().top + window.scrollY - 12);
  });

  await assertPlanTripFitsCard(page, 360);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'plan-trip-360.png') });

  await assertPlanTripFitsCard(page, 390);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'plan-trip-390.png') });

  await assertPlanTripFitsCard(page, 430);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'plan-trip-430.png') });

  // Check < 360px single-column date stack at 350px
  const stackMetrics = await assertPlanTripFitsCard(page, 350);
  assert(
    stackMetrics.checkoutTop > stackMetrics.checkinTop + 30,
    `Expected check-out to stack vertically below check-in under 360px (checkinTop=${stackMetrics.checkinTop}, checkoutTop=${stackMetrics.checkoutTop})`
  );

  // Restore 393px iPhone 15 Pro viewport for remaining shots
  await page.setViewportSize({ width: 393, height: 852 });
  await page.waitForTimeout(150);

  // Collapsible Region or park selector screenshot & behavior
  await page.getByTestId('region-collapse-trigger').click();
  await page.waitForFunction(() => {
    const el = document.querySelector('.region-collapse-panel');
    return el && el.getBoundingClientRect().height >= 60;
  });
  await page.waitForTimeout(80);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'plan-trip-region-open.png') });
  await page.getByTestId('region-chip-Greater Kruger').click();
  await page.waitForFunction(() => {
    const el = document.querySelector('.region-collapse-panel');
    return el && el.getBoundingClientRect().height < 2;
  });
  const summaryWithRegion = await page.getByTestId('plan-trip-summary').textContent();
  assert(summaryWithRegion.includes('Greater Kruger'), `Expected summary to update with Greater Kruger, got "${summaryWithRegion}"`);

  // Numeric Budget validation + spacing check
  await page.getByTestId('budget-min-input').fill('5000abc');
  await page.getByTestId('budget-max-input').fill('2000');
  await page.waitForTimeout(120);
  assert((await page.getByTestId('budget-min-input').inputValue()) === '5 000', 'Expected formatted min "5 000"');
  await page.getByTestId('budget-error').waitFor({ state: 'visible' });
  assert(await page.getByTestId('trip-search-btn').isDisabled(), 'Expected Search button disabled when min > max');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'plan-trip-budget-error.png') });

  // Pick quick chip "R2 000 to R5 000" -> clears error, enables Search, updates summary
  await page.getByTestId('budget-chip-R2 000 to R5 000').click();
  await page.waitForTimeout(120);
  assert((await page.getByTestId('budget-min-input').inputValue()) === '2 000', 'Expected quick chip min "2 000"');
  assert((await page.getByTestId('budget-max-input').inputValue()) === '5 000', 'Expected quick chip max "5 000"');
  assert(!(await page.getByTestId('trip-search-btn').isDisabled()), 'Expected Search button re-enabled');
  const fullSummary = await page.getByTestId('plan-trip-summary').textContent();
  assert(
    fullSummary === 'SA resident · Greater Kruger · 2 guests · R2 000 to R5 000',
    `Unexpected summary: "${fullSummary}"`
  );

  // 10. results-list.png
  await page.getByTestId('trip-search-btn').click();
  await page.waitForTimeout(300);
  assert((await page.getByTestId('deals-section-heading').textContent()) === 'Results', 'Expected Results heading');
  const krugerBudgetCount = Number(await page.getByTestId('deals-count').textContent());
  assert(krugerBudgetCount === 3, `Expected 3 Greater Kruger lodges within R2 000–R5 000, got ${krugerBudgetCount}`);
  await page.evaluate(() => {
    const el = document.querySelector('#deals-section');
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 12);
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'results-list.png') });

  // 11. results-map.png
  await page.getByTestId('toggle-map').click();
  await page.getByTestId('deals-leaflet-map').waitFor({ state: 'visible' });
  await page.waitForTimeout(450);
  await page.evaluate(() => {
    const el = document.querySelector('#deals-section');
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 12);
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'results-map.png') });

  // 12. search-page.png (clean capture via drawer before any toast)
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByTestId('hamburger-btn').click();
  await page.getByTestId('drawer-nav-search').click();
  await page.getByTestId('search-editorial-page').waitFor({ state: 'visible' });
  await page.waitForTimeout(220);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'search-page.png') });

  // 13. calendar.png (via floating enquiries circle)
  await page.getByTestId('floating-enquiries').click();
  await page.getByTestId('calendar-page').waitFor({ state: 'visible' });
  await page.waitForTimeout(220);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'calendar.png') });

  // 14. account-sheet.png (back to Home, click Sign in mock pill -> wait for toast to clear -> avatar -> Account sheet)
  await page.getByTestId('brand-wordmark').click();
  await page.waitForTimeout(200);
  await page.getByTestId('toggle-list').click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByTestId('sign-in-btn').click();
  await page.getByTestId('avatar-button').waitFor({ state: 'visible' });
  await page.locator('[data-testid="toast-banner"]').waitFor({ state: 'detached', timeout: 4000 });
  await page.getByTestId('avatar-button').click();
  await page.getByTestId('account-sheet').waitFor({ state: 'visible' });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'account-sheet.png') });
  await page.getByTestId('account-sheet-close').click();

  // Remaining functional reactivity checks
  await page.locator('.reset-filter-btn').click();
  await page.getByTestId('header-search-btn').click();
  await page.getByTestId('top-search-input').fill('Marula');
  await page.waitForTimeout(120);
  assert((await page.getByTestId('deals-count').textContent()) === '1', 'Expected header search "Marula" to yield 1 deal');
  await page.getByTestId('top-search-input').fill('');
  await page.getByTestId('header-search-btn').click();

  // Test International residency hiding SA ID required
  await page.getByTestId('plan-trip-toggle').click();
  await page.getByTestId('residency-intl').click();
  await page.waitForTimeout(100);
  assert((await page.getByTestId('lodge-price-marula-ridge').textContent()) === 'R5 400', 'Expected Intl rate R5 400');
  assert((await page.getByTestId('sa-id-req-marula-ridge').count()) === 0, 'Expected SA ID required hidden for Intl');
  await page.getByTestId('residency-sa').click();
  await page.getByTestId('plan-trip-toggle').click();

  // Check availability -> increments floating pending badge -> Quick confirm -> confirms row + calendar tick + S3 100%
  const beforeBadge = Number(await page.getByTestId('pending-count-value').textContent());
  await page.getByTestId('check-avail-marula-ridge').click();
  await page.waitForTimeout(100);
  const afterBadge = Number(await page.getByTestId('pending-count-value').textContent());
  assert(afterBadge === beforeBadge + 1, `Expected badge ${beforeBadge + 1}, got ${afterBadge}`);

  await page.getByTestId('floating-enquiries').click();
  const quickBtns = page.locator('[data-testid^="quick-confirm-"]');
  const pendingCount = await quickBtns.count();
  for (let i = 0; i < pendingCount; i += 1) {
    await quickBtns.first().click();
    await page.waitForTimeout(60);
  }
  assert(Number(await page.getByTestId('pending-count-value').textContent()) === 0, 'Expected 0 pending after Quick confirm all');
  assert(
    await page.getByTestId('cal-day-2027-01-14').evaluate((el) => el.classList.contains('confirmed')),
    'Expected confirmed tick on 2027-01-14'
  );

  // Navigate to Search editorial via drawer & verify category tile -> Results
  await page.getByTestId('hamburger-btn').click();
  await page.getByTestId('drawer-nav-search').click();
  await page.getByTestId('search-editorial-page').waitFor({ state: 'visible' });
  await page.getByTestId('category-tile-Big Five').click();
  await page.waitForTimeout(200);
  assert((await page.getByTestId('deals-section-heading').textContent()) === 'Results', 'Expected Results after category tile');

  // Verify S3 progress bar reached 100%
  assert((await page.getByTestId('booking-progress-bar').getAttribute('aria-valuenow')) === '100', 'Expected S3 progress 100');

  if (errors.length > 0) {
    throw new Error(`Browser errors detected:\n${errors.join('\n')}`);
  }

  console.log(`PLAYWRIGHT_VERIFY_OK (engine=${engineName}): 0 console errors, 13 screenshots captured, all layout & functional checks passed.`);
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
