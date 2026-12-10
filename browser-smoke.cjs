const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  try {
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    await page.waitForSelector('#mx-app');
    const dashboard = (await page.locator('#main h1').innerText()).trim();
    if (dashboard !== 'Dashboard') throw new Error('Dashboard did not load.');

    await page.locator('#mx-rail a[data-k="eng"]').click();
    await page.waitForSelector('#lg .mx-card');
    const cardCount = await page.locator('#lg .mx-card').count();
    if (!cardCount) throw new Error('Calculator library is empty.');

    await page.locator('#lg .mx-card a').first().click();
    await page.waitForSelector('#rr');
    const calculatorTitle = (await page.locator('#main h1').innerText()).trim();
    if (!calculatorTitle || calculatorTitle === 'This workspace could not load') {
      throw new Error('Calculator workspace did not load.');
    }

    const routes = [
      ['solver', 'Equation Solver'],
      ['compare', 'Compare'],
      ['studio', 'Engineering Studio'],
      ['conv', 'Unit converter'],
      ['fx', 'Formula'],
      ['his', 'History']
    ];
    for (const [key, expected] of routes) {
      await page.locator('#mx-rail a[data-k="' + key + '"]').click();
      await page.waitForTimeout(120);
      const content = (await page.locator('#main').innerText()).trim();
      if (!content || content.includes('This workspace could not load')) {
        throw new Error(expected + ' route failed to render.');
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    const mobile = await page.evaluate(() => ({
      tab: getComputedStyle(document.querySelector('#mx-tab')).display,
      rail: getComputedStyle(document.querySelector('#mx-rail')).display
    }));
    if (mobile.tab === 'none' || mobile.rail !== 'none') {
      throw new Error('Mobile navigation breakpoint failed.');
    }

    if (pageErrors.length) throw new Error('Browser errors: ' + pageErrors.join(' | '));
    console.log(JSON.stringify({
      result: 'PASS',
      dashboard,
      libraryCalculators: cardCount,
      calculatorWorkspace: calculatorTitle,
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
