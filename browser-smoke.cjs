const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  try {
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    await page.waitForSelector('#mx-app');
    const landing = (await page.locator('#main h1').innerText()).trim();
    if (landing !== 'Calculators') throw new Error('Calculator library is not the landing page.');
    const navText = (await page.locator('#mx-nav').innerText()).replace(/\\s+/g, ' ');
    for (const item of ['Dashboard', 'Library', 'Calculator', 'Equation Solver', 'Compare & Graph', 'Engineering Studio', 'Unit Converter', 'Formula Builder', 'History']) {
      if (!navText.includes(item)) throw new Error('Navigation item is hidden: ' + item);
    }

    await page.waitForSelector('#lg .mx-list-row');
    const calculatorCount = await page.locator('#lg .mx-list-row').count();
    if (calculatorCount < 40) throw new Error('Calculator library is incomplete: ' + calculatorCount);
    await page.locator('#lg .mx-list-link').first().click();
    await page.waitForSelector('#rr');
    const calculatorTitle = (await page.locator('#main h1').innerText()).trim();
    if (!calculatorTitle || calculatorTitle === 'This workspace could not load') {
      throw new Error('Calculator workspace did not load.');
    }
    const inputs = page.locator('#main input[id^="f_"]');
    for (let n = 0; n < await inputs.count(); n++) {
      const field = inputs.nth(n);
      if (!(await field.inputValue()).trim()) await field.fill('1');
    }
    await page.waitForSelector('#rr .mx-hero', { timeout: 10000 });
    if (await page.locator('#rr .mx-c').count()) {
      throw new Error('Nested result cards are still present.');
    }
    if (await page.locator('#report').evaluate(el => el.open)) {
      throw new Error('Calculation report should be collapsed by default.');
    }
    const primaryResult = (await page.locator('#rr .mx-hero').innerText()).trim();
    if (!primaryResult) throw new Error('Primary result is not visible.');

    const routes = [
      ['solver', 'Equation Solver'],
      ['compare', 'Compare'],
      ['studio', 'Engineering Studio'],
      ['conv', 'Unit converter'],
      ['fx', 'Formula'],
      ['his', 'History']
    ];
    for (const [key, expected] of routes) {
      await page.locator('#mx-nav a[data-k="' + key + '"]').click();
      await page.waitForTimeout(120);
      const content = (await page.locator('#main').innerText()).trim();
      if (!content || content.includes('This workspace could not load')) {
        throw new Error(expected + ' route failed to render.');
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#mx-nav a[data-k="eng"]').click();
    await page.locator('#lg .mx-list-link').first().click();
    await page.waitForSelector('#rr .mx-hero', { timeout: 10000 });
    const mobile = await page.evaluate(() => ({
      nav: getComputedStyle(document.querySelector('#mx-nav')).display,
      navWidth: document.querySelector('#mx-nav').scrollWidth,
      navClient: document.querySelector('#mx-nav').clientWidth,
      mainWidth: document.querySelector('#main').clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth
    }));
    if (mobile.nav === 'none' || mobile.mainWidth > 390 || mobile.documentWidth > mobile.viewportWidth + 1) {
      throw new Error('Mobile navigation or layout failed.');
    }

    if (pageErrors.length) throw new Error('Browser errors: ' + pageErrors.join(' | '));
    console.log(JSON.stringify({
      result: 'PASS',
      landingPage: landing,
      visibleNavigation: navText,
      libraryCalculators: calculatorCount,
      calculatorWorkspace: calculatorTitle,
      liveCalculationResult: primaryResult,
      nestedResultCards: 0,
      reportCollapsedByDefault: true,
      routesChecked: routes.map(x => x[0]),
      mobileNavigation: 'PASS',
      pageErrors
    }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
