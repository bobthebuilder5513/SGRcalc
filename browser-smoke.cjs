const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push('pageerror: ' + error.message));
  page.on('console', message => { if (message.type() === 'error') pageErrors.push('console: ' + message.text()); });

  try {
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    await page.waitForSelector('#mx-app');
    await page.waitForTimeout(800);
    const catalogueState = await page.evaluate(() => ({categories: window.MCCategories?.length ?? -1, backlog: window.MCCalculatorBacklog?.length ?? -1}));
    if (catalogueState.categories !== 16 || catalogueState.backlog !== 2000) throw new Error('Catalogue data failed to load: ' + JSON.stringify(catalogueState));
    if (await page.locator('#main h1').count() === 0) throw new Error('Home failed to render. Title=' + await page.title() + '; errors=' + pageErrors.join(' | ') + '; body=' + (await page.locator('body').innerText()).slice(0,1200));
    const landing = (await page.locator('#main h1').innerText()).trim();
    if (landing !== 'SGRcalc') throw new Error('SGRcalc is not the landing page.');
    const navText = (await page.locator('#mx-nav').innerText()).replace(/\\s+/g, ' ');
    for (const item of ['Home', 'Categories', 'Basic Calculator', 'Equation Solver', 'Compare & Graph', 'Engineering Studio', 'Unit Converter', 'Formula Builder', 'History']) {
      if (!navText.includes(item)) throw new Error('Navigation item is hidden: ' + item);
    }

    await page.locator('[data-go-basic]').click();
    await page.waitForSelector('#ex');
    if (!(await page.evaluate(() => location.hash)).includes('/calc')) throw new Error('Basic Calculator shortcut did not open the calculator.');
    await page.locator('#mx-nav a[data-k="home"]').click();
    await page.locator('[data-go-gst]').click();
    await page.waitForSelector('#rr');
    if (!(await page.locator('#main').innerText()).includes('GST invoice split')) throw new Error('GST quick calculator did not open.');
    await page.locator('#mx-nav a[data-k="home"]').click();

    await page.waitForSelector('#mx-industry-grid .mx-industry-card');
    const visibleMainCategoryCount = await page.locator('#mx-industry-grid .mx-industry-card').count();
    if (visibleMainCategoryCount !== 16) throw new Error('Main category catalogue is incomplete: ' + visibleMainCategoryCount);
    await page.locator('#mx-industry-home-q').fill('GST');
    if (await page.locator('#mx-industry-grid .mx-industry-card:not([hidden])').count() !== 1) throw new Error('Home search should locate Finance from GST subcategory.');
    if (!(await page.locator('#mx-industry-grid').innerText()).includes('Finance')) throw new Error('GST search did not resolve to Finance.');
    await page.locator('#mx-industry-home-q').fill('');
    await page.locator('#mx-nav a[data-k="eng"]').click();
    await page.waitForSelector('#lc [data-cat="finance"]');
    await page.locator('#lc [data-cat="finance"]').click();
    if ((await page.locator('#mx-cat-name').innerText()).trim() !== 'Finance') throw new Error('Finance parent category did not open.');
    await page.locator('#mx-subcategories [data-subcat="GST & Indirect Tax"]').click();
    if (await page.locator('#lg .mx-list-row').count() !== 1) throw new Error('GST subcategory should contain the GST calculator.');
    if (!(await page.locator('#lg').innerText()).includes('GST invoice split')) throw new Error('GST calculator is not nested under Finance.');
    if (await page.locator('#lg .mx-planned-row').count() !== 16) throw new Error('GST planned backlog entries are not visible.');
    await page.locator('#mx-subcategories [data-subcat="Loans & EMI"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Loan EMI')) throw new Error('Loan EMI is not nested under Finance.');
    await page.locator('#mx-subcategories [data-subcat="Economics"]').click();
    if (await page.locator('#lg .mx-planned-row').count() !== 16) throw new Error('Economics planned calculators are not nested beneath Finance.');
    await page.locator('#mx-subcategories [data-subcat="Investments & Returns"]').click();
    const investmentTools = await page.locator('#lg .mx-list-row').count();
    if (investmentTools < 2 || !(await page.locator('#lg').innerText()).includes('Compound interest') || !(await page.locator('#lg').innerText()).includes('Simple interest')) throw new Error('Interest calculators are not nested under Finance / Investments & Returns.');
    await page.locator('#lg a.mx-list-link[href="#/tool/simple-interest"]').click();
    await page.waitForSelector('#rr');
    await page.locator('#f_P').fill('1000');
    await page.locator('#f_r').fill('10');
    await page.locator('#f_t').fill('5');
    await page.waitForSelector('#rr .mx-hero');
    if (!(await page.locator('#rr').innerText()).includes('500')) throw new Error('Simple-interest calculation returned an unexpected result.');
    await page.locator('#mx-nav a[data-k="eng"]').click();
    await page.locator('#mx-subcategories [data-subcat="Costing, Pricing & Profit"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Break-even') || !(await page.locator('#lg').innerText()).includes('Gross profit margin')) throw new Error('Business costing calculators are not nested under Finance.');

    await page.locator('#mx-subcategories [data-subcat="Business Finance & Cash Flow"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Debt service coverage ratio') || !(await page.locator('#lg').innerText()).includes('Simple payback')) throw new Error('Cash-flow tools are not nested under Finance.');
    await page.locator('#mx-subcategories [data-subcat="Accounting & Bookkeeping"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Straight-line depreciation')) throw new Error('Depreciation is not nested under Finance / Accounting.');
    await page.locator('#lc [data-cat="mathematics"]').click();
    await page.locator('#mx-subcategories [data-subcat="Percentages & Ratios"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Percentage change') || !(await page.locator('#lg').innerText()).includes('Simplify and scale')) throw new Error('Percentage and ratio calculators are not nested under Mathematics.');
    await page.locator('#mx-subcategories [data-subcat="Statistics & Probability"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Weighted average')) throw new Error('Weighted average is not nested under Mathematics / Statistics.');
    await page.locator('#mx-subcategories [data-subcat="Algebra"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Quadratic equation') || !(await page.locator('#lg').innerText()).includes('Arithmetic sequence')) throw new Error('Algebra calculators are not nested under Mathematics.');
    await page.locator('#mx-subcategories [data-subcat="Geometry & Mensuration"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Heron') || !(await page.locator('#lg').innerText()).includes('Circle')) throw new Error('Geometry calculators are not nested under Mathematics.');
    await page.locator('#lc [data-cat="business-management"]').click();
    await page.locator('#mx-subcategories [data-subcat="Inventory & Working Capital"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Cash conversion cycle') || !(await page.locator('#lg').innerText()).includes('Inventory turnover')) throw new Error('Working-capital calculators are not nested under Business & Management.');
    await page.locator('#mx-subcategories [data-subcat="Sales & Revenue"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Sales target attainment') || !(await page.locator('#lg').innerText()).includes('Tiered sales commission')) throw new Error('Sales performance and commission are not nested under Business & Management.');
    await page.locator('#mx-subcategories [data-subcat="Marketing Metrics"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Marketing ROAS') || !(await page.locator('#lg').innerText()).includes('Customer acquisition cost')) throw new Error('Marketing performance calculators are not nested under Business & Management.');
    await page.locator('#mx-subcategories [data-subcat="Procurement & Vendor Analysis"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Compare supplier quotes')) throw new Error('Supplier landed-cost comparison is not nested under Business & Management.');
    await page.locator('#lc [data-cat="construction-architecture"]').click();
    await page.locator('#mx-subcategories [data-subcat="Concrete & Reinforcement"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Rectangular concrete volume') || !(await page.locator('#lg').innerText()).includes('Reinforcement bar weight')) throw new Error('Concrete and reinforcement tools are not nested under Construction & Architecture.');
    await page.locator('#mx-subcategories [data-subcat="Masonry & Walls"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Masonry block quantity') || !(await page.locator('#lg').innerText()).includes('Masonry block and mortar')) throw new Error('Masonry quantity and mortar tools are not nested under Construction & Architecture.');
    await page.locator('#mx-subcategories [data-subcat="Flooring & Tiling"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Floor tile quantity')) throw new Error('Tile quantity tool is not nested under Construction & Architecture.');
    await page.locator('#lc [data-cat="civil-structural"]').click();
    await page.locator('#mx-subcategories [data-subcat="Roads & Pavements"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Road pavement layer')) throw new Error('Road pavement quantity is not nested under Civil & Structural Engineering.');
    await page.locator('#mx-subcategories [data-subcat="Foundations & Geotechnical"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Rankine active earth pressure')) throw new Error('Retaining-wall earth pressure is not nested under Foundations & Geotechnical.');
    await page.locator('#lc [data-cat="mechanical-engineering"]').click();
    await page.locator('#mx-subcategories [data-subcat="Bearings & Lubrication"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Rolling bearing basic L10 life')) throw new Error('Bearing life calculator is not nested under Mechanical Engineering.');
    await page.locator('#mx-subcategories [data-subcat="Pumps & Hydraulics"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Hydraulic cylinder force and speed') || !(await page.locator('#lg').innerText()).includes('Pneumatic cylinder free-air consumption')) throw new Error('Hydraulic and pneumatic cylinder calculators are not nested under Mechanical Engineering.');
    await page.locator('#mx-subcategories [data-subcat="Machine Design"]').click();
    if (!(await page.locator('#lg').innerText()).includes('Power screw jack torque')) throw new Error('Screw jack calculator is not nested under Mechanical Engineering / Machine Design.');
    await page.locator('#lc [data-cat=""]').click();
    await page.locator('#lc [data-cat=""]').click();
    await page.locator('#iq').fill('');
    const libraryCalculatorCount = await page.locator('#lg .mx-list-row').count();
    if (libraryCalculatorCount < 40) throw new Error('Registered calculator library is incomplete: ' + libraryCalculatorCount);
    await page.locator('#lq').fill('ball mill critical speed');
    await page.waitForSelector('#lg .mx-list-link');
    await page.locator('#lg .mx-list-link').first().click();
    await page.waitForSelector('#rr');
    const calculatorTitle = (await page.locator('#main h1').innerText()).trim();
    if (!calculatorTitle || calculatorTitle === 'This workspace could not load') {
      throw new Error('Calculator workspace did not load.');
    }
    await page.locator('#f_D').fill('2.6');
    await page.locator('#f_d').fill('0.08');
    await page.waitForSelector('#rr .mx-hero', { timeout: 10000 });
    if (await page.locator('.mx-workbench .mx-c, .mx-workbench .mx-field-group').count()) {
      throw new Error('Nested cards or grouped input tiles are still present.');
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
    await page.locator('#lq').fill('ball mill critical speed');
    await page.locator('#lg .mx-list-link').first().click();
    await page.locator('#f_D').fill('2.6');
    await page.locator('#f_d').fill('0.08');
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
      homepageQuickCalculators: ['Basic Calculator','GST Calculator'],
      financeHierarchy: ['GST & Indirect Tax','Loans & EMI'],
      visibleNavigation: navText,
      visibleMainCategories: visibleMainCategoryCount,
      catalogueState,
      libraryCalculators: libraryCalculatorCount,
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
