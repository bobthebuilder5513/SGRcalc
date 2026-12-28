const { chromium } = require('playwright');
const fs = require('node:fs');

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
    // Offline SGR AI: natural phrasing, percentage and ambiguity handling.
    await page.locator('#sgr-ai-launch').click();
    await page.locator('#sgr-ai-input').fill('700 kw motor is howmuch hp');
    await page.locator('#sgr-ai-form button').click();
    await page.waitForFunction(() => (document.querySelector('#sgr-ai-log')?.innerText||'').includes('938.72 hp'));
    await page.locator('#sgr-ai-input').fill('356 out of 452 what is percentage');
    await page.locator('#sgr-ai-form button').click();
    await page.waitForFunction(() => (document.querySelector('#sgr-ai-log')?.innerText||'').includes('78.761062%'));
    await page.locator('#sgr-ai-input').fill('1 running ft is howmuch sq ft');
    await page.locator('#sgr-ai-form button').click();
    await page.waitForFunction(() => (document.querySelector('#sgr-ai-log')?.innerText||'').includes('need the width'));
    await page.locator('#sgr-ai-panel .sgr-ai-close').click();

    const navText = (await page.locator('#mx-nav').innerText()).replace(/\\s+/g, ' ');
    for (const item of ['Home', 'Categories', 'Basic Calculator', 'Equation Solver', 'Compare & Graph', 'Engineering Studio', 'Unit Converter', 'Formula Builder', 'History']) {
      if (!navText.includes(item)) throw new Error('Navigation item is hidden: ' + item);
    }

    // SGRcalc 2.0 command bar: Indian number parsing and deterministic EMI launch.
    await page.locator('#mx-q').fill('EMI for ₹5 lakh at 9% for 3 years');
    await page.waitForTimeout(250);
    const commandDiagnostic = await page.evaluate(() => ({
      core: typeof window.SGRCommandCore,
      input: document.querySelector('#mx-q')?.value,
      panelHidden: document.querySelector('#mx-dd')?.hidden,
      panelText: document.querySelector('#mx-dd')?.innerText,
      registry: typeof M === 'undefined' ? -1 : M.length,
      emiScore: typeof M === 'undefined' || !window.SGRCommandCore ? null : window.SGRCommandCore.rank(M, 'EMI for ₹5 lakh at 9% for 3 years', 1)[0]?.score
    }));
    if (await page.locator('#mx-dd [data-index]').count()===0) throw new Error('Command bar suggestions missing: '+JSON.stringify(commandDiagnostic));
    if (!(await page.locator('#mx-dd').innerText()).includes('Loan EMI')) throw new Error('Natural-language EMI match was not suggested.');
    await page.locator('#mx-q').press('Enter');
    await page.waitForFunction(() => location.hash === '#/tool/emi');
    await page.waitForSelector('#f_P');
    const emiInputs = await page.evaluate(() => ({P:document.querySelector('#f_P')?.value,a:document.querySelector('#f_a')?.value,n:document.querySelector('#f_n')?.value}));
    if (Number(emiInputs.P)!==500000 || Number(emiInputs.a)!==9 || Number(emiInputs.n)!==36) throw new Error('Command bar failed to extract EMI inputs: '+JSON.stringify(emiInputs));
    const emiResult = await page.locator('#rr .mx-hero b').count();
    if (emiResult !== 1) throw new Error('EMI did not calculate immediately from complete command inputs. Result='+await page.locator('#rr').innerText()+'; title='+await page.locator('#main h1').innerText());
    const emiAmount = Number((await page.locator('#rr .mx-hero b').innerText()).replace(/,/g,''));
    if (!Number.isFinite(emiAmount) || emiAmount <= 0) throw new Error('EMI result is not a positive finite value: '+emiAmount);

    await page.locator('#mx-q').fill('electrcity bill');
    await page.waitForSelector('#mx-dd:not([hidden])');
    const electricitySuggestions=(await page.locator('#mx-dd').innerText()).toLowerCase();
    if (electricitySuggestions.includes('advertising ctr')) throw new Error('Electricity typo incorrectly matched Advertising CTR.');
    if (!electricitySuggestions.includes('electricity')) throw new Error('Electricity query did not show a relevant fallback.');
    await page.locator('#mx-q').fill('BMI');
    await page.waitForFunction(() => (document.querySelector('#mx-dd')?.innerText||'').includes('No BMI calculator is registered yet'), null, {timeout:10000});
    if (!(await page.locator('#mx-dd').innerText()).includes('No BMI calculator is registered yet')) throw new Error('Unsupported BMI query did not show safe alternatives.');
    await page.locator('#mx-q').fill('how much cement for my slab');
    await page.waitForFunction(() => {
      const panel=document.querySelector('#mx-dd');
      return panel && panel.innerText.includes('Rectangular concrete volume and wastage');
    }, null, {timeout:10000});
    if (!(await page.locator('#mx-dd').innerText()).includes('Rectangular concrete volume and wastage')) throw new Error('Slab query did not suggest the concrete volume calculator.');
    await page.locator('#mx-q').fill('');
    await page.locator('#mx-q').fill('1 metre to feet');
    await page.locator('#mx-q').press('Enter');
    await page.waitForFunction(() => (document.querySelector('#mx-msg')?.innerText||'').includes('3.280839'));
    if (!(await page.locator('#mx-msg').innerText()).includes('3.280839')) throw new Error('Command bar unit conversion failed.');
    await page.locator('#mx-q').fill('');
    // Command-bar checks navigate away from Home; return before testing Home shortcuts.
    await page.locator('#mx-nav a[data-k="home"]').click();
    await page.waitForSelector('[data-go-basic]');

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
    await page.waitForSelector('#lcat');
    await page.locator('#lcat').selectOption('finance');
    if (await page.locator('#lcat').inputValue() !== 'finance' || !(await page.locator('#mx-cat-desc').innerText()).trim()) throw new Error('Finance parent category did not open or its description is missing.');
    await page.locator('#lsub').selectOption('GST & Indirect Tax');
    if (await page.locator('#lg .mx-list-row').count() < 1) throw new Error('GST subcategory should contain at least one working GST calculator.');
    if (!(await page.locator('#lg').innerText()).includes('GST invoice split')) throw new Error('GST calculator is not nested under Finance.');
    if (await page.locator('#lg .mx-planned-row').count() !== 16) throw new Error('GST planned backlog entries are not visible.');
    await page.locator('#lsub').selectOption('Loans & EMI');
    if (!(await page.locator('#lg').innerText()).includes('Loan EMI')) throw new Error('Loan EMI is not nested under Finance.');
    for (const tool of ['Loan amortization and interest schedule summary','Flat-rate versus reducing-balance loan comparison','Effective annual loan cost including upfront fees']) {
      if (!(await page.locator('#lg').innerText()).includes(tool)) throw new Error(tool + ' is not nested under Finance / Loans & EMI.');
    }
    await page.locator('#lsub').selectOption('Economics');
    if (await page.locator('#lg .mx-planned-row').count() !== 16) throw new Error('Economics planned calculators are not nested beneath Finance.');
    for (const tool of ['Inflation and purchasing-power calculator','Price elasticity using the midpoint method','GDP deflator from nominal and real GDP']) {
      if (!(await page.locator('#lg').innerText()).includes(tool)) throw new Error(tool + ' is not nested under Finance / Economics.');
    }
    await page.locator('#lsub').selectOption('Investments & Returns');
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
    await page.locator('#lsub').selectOption('Costing, Pricing & Profit');
    if (!(await page.locator('#lg').innerText()).includes('Break-even') || !(await page.locator('#lg').innerText()).includes('Gross profit margin')) throw new Error('Business costing calculators are not nested under Finance.');

    await page.locator('#lsub').selectOption('Business Finance & Cash Flow');
    if (!(await page.locator('#lg').innerText()).includes('Debt service coverage ratio') || !(await page.locator('#lg').innerText()).includes('Simple payback')) throw new Error('Cash-flow tools are not nested under Finance.');
    if (!(await page.locator('#lg').innerText()).includes('Working-capital requirement from operating days')) throw new Error('Operating-days working capital tool is not nested under Finance / Business Finance & Cash Flow.');
    await page.locator('#lsub').selectOption('Accounting & Bookkeeping');
    if (!(await page.locator('#lg').innerText()).includes('Straight-line depreciation')) throw new Error('Depreciation is not nested under Finance / Accounting.');
    if (!(await page.locator('#lg').innerText()).includes('Written-down-value depreciation estimator')) throw new Error('WDV depreciation is not nested under Finance / Accounting.');
    await page.locator('#lsub').selectOption('Foreign Exchange & Trade Finance');
    if (!(await page.locator('#lg').innerText()).includes('Foreign-exchange conversion after spread and fees')) throw new Error('FX conversion is not nested under Finance / Foreign Exchange & Trade Finance.');
    await page.locator('#lcat').selectOption('mathematics');
    await page.locator('#lsub').selectOption('Percentages & Ratios');
    if (!(await page.locator('#lg').innerText()).includes('Percentage change') || !(await page.locator('#lg').innerText()).includes('Simplify and scale')) throw new Error('Percentage and ratio calculators are not nested under Mathematics.');
    await page.locator('#lsub').selectOption('Statistics & Probability');
    if (!(await page.locator('#lg').innerText()).includes('Weighted average')) throw new Error('Weighted average is not nested under Mathematics / Statistics.');
    await page.locator('#lsub').selectOption('Algebra');
    if (!(await page.locator('#lg').innerText()).includes('Quadratic equation') || !(await page.locator('#lg').innerText()).includes('Arithmetic sequence')) throw new Error('Algebra calculators are not nested under Mathematics.');
    await page.locator('#lsub').selectOption('Geometry & Mensuration');
    if (!(await page.locator('#lg').innerText()).includes('Heron') || !(await page.locator('#lg').innerText()).includes('Circle')) throw new Error('Geometry calculators are not nested under Mathematics.');
    await page.locator('#lcat').selectOption('business-management');
    await page.locator('#lsub').selectOption('Inventory & Working Capital');
    if (!(await page.locator('#lg').innerText()).includes('Cash conversion cycle') || !(await page.locator('#lg').innerText()).includes('Inventory turnover')) throw new Error('Working-capital calculators are not nested under Business & Management.');
    await page.locator('#lsub').selectOption('Sales & Revenue');
    if (!(await page.locator('#lg').innerText()).includes('Sales target attainment') || !(await page.locator('#lg').innerText()).includes('Tiered sales commission')) throw new Error('Sales performance and commission are not nested under Business & Management.');
    for (const tool of ['Weighted sales pipeline and expected revenue forecast','Average order value, units per order and revenue per unit','Sales target attainment, daily run rate and required pace']) {
      if (!(await page.locator('#lg').innerText()).includes(tool)) throw new Error(tool + ' is not nested under Business & Management / Sales & Revenue.');
    }
    await page.locator('#lsub').selectOption('Marketing Metrics');
    if (!(await page.locator('#lg').innerText()).includes('Marketing ROAS') || !(await page.locator('#lg').innerText()).includes('Customer acquisition cost')) throw new Error('Marketing performance calculators are not nested under Business & Management.');
    for (const tool of ['Customer lifetime value (gross profit) and LTV:CAC','Break-even ROAS and target-profit advertising return','Customer churn, retention and net customer growth']) {
      if (!(await page.locator('#lg').innerText()).includes(tool)) throw new Error(tool + ' is not nested under Business & Management / Marketing Metrics.');
    }
    await page.locator('#lsub').selectOption('Operations & Productivity');
    if (!(await page.locator('#lg').innerText()).includes('Revenue per employee and payroll-to-revenue ratio')) throw new Error('Revenue per employee is not nested under Business & Management / Operations & Productivity.');
    await page.locator('#lsub').selectOption('Project Management');
    if (!(await page.locator('#lg').innerText()).includes('Earned value project performance and cost forecast')) throw new Error('Earned value management is not nested under Business & Management / Project Management.');
    await page.locator('#lsub').selectOption('Procurement & Vendor Analysis');
    if (!(await page.locator('#lg').innerText()).includes('Compare supplier quotes')) throw new Error('Supplier landed-cost comparison is not nested under Business & Management.');
    await page.locator('#lcat').selectOption('construction-architecture');
    await page.locator('#lsub').selectOption('Concrete & Reinforcement');
    if (!(await page.locator('#lg').innerText()).includes('Rectangular concrete volume') || !(await page.locator('#lg').innerText()).includes('Reinforcement bar weight')) throw new Error('Concrete and reinforcement tools are not nested under Construction & Architecture.');
    for (const tool of ['Rectangular beam formwork contact area','Rectangular column formwork contact area','Slab soffit and exposed-edge formwork area']) {
      if (!(await page.locator('#lg').innerText()).includes(tool)) throw new Error(tool + ' is not nested under Construction & Architecture / Concrete & Reinforcement.');
    }
    await page.locator('#lsub').selectOption('Masonry & Walls');
    if (!(await page.locator('#lg').innerText()).includes('Masonry block quantity') || !(await page.locator('#lg').innerText()).includes('Masonry block and mortar')) throw new Error('Masonry quantity and mortar tools are not nested under Construction & Architecture.');
    if (!(await page.locator('#lg').innerText()).includes('Plaster mortar volume, cement bags and sand quantity')) throw new Error('Plaster mortar quantity is not nested under Construction & Architecture / Masonry & Walls.');
    await page.locator('#lsub').selectOption('Painting & Finishes');
    if (!(await page.locator('#lg').innerText()).includes('Paint quantity, coats and container count')) throw new Error('Paint quantity is not nested under Construction & Architecture / Painting & Finishes.');
    await page.locator('#lsub').selectOption('Flooring & Tiling');
    if (!(await page.locator('#lg').innerText()).includes('Floor tile quantity')) throw new Error('Tile quantity tool is not nested under Construction & Architecture.');
    await page.locator('#lcat').selectOption('civil-structural');
    await page.locator('#lsub').selectOption('Earthwork & Quantity Surveying');
    if (!(await page.locator('#lg').innerText()).includes('Excavation volume with sloped side walls') || !(await page.locator('#lg').innerText()).includes('Loose backfill volume')) throw new Error('Excavation and backfill tools are not nested under Civil & Structural Engineering / Earthwork.');
    await page.locator('#lsub').selectOption('Water & Drainage');
    if (!(await page.locator('#lg').innerText()).includes('Roof rainwater harvesting yield and tank storage check')) throw new Error('Rainwater harvesting is not nested under Civil & Structural Engineering / Water & Drainage.');
    await page.locator('#lsub').selectOption('Roads & Pavements');
    if (!(await page.locator('#lg').innerText()).includes('Road pavement layer')) throw new Error('Road pavement quantity is not nested under Civil & Structural Engineering.');
    await page.locator('#lsub').selectOption('Foundations & Geotechnical');
    if (!(await page.locator('#lg').innerText()).includes('Rankine active earth pressure')) throw new Error('Retaining-wall earth pressure is not nested under Foundations & Geotechnical.');
    await page.locator('#lcat').selectOption('civil-structural');
    await page.locator('#lsub').selectOption('RCC & Structural Design');
    if (!(await page.locator('#lg').innerText()).includes('RCC')) throw new Error('RCC tools are not nested under Civil & Structural Engineering.');
    if (await page.locator('#lg .mx-list-row').count() < 1) throw new Error('RCC subcategory has no active calculators.');
    await page.locator('#lcat').selectOption('mechanical-engineering');
    await page.locator('#lsub').selectOption('Machine Design');
    if ((await page.locator('#lg').innerText()).includes('RCC')) throw new Error('RCC calculators leaked into Mechanical Engineering.');
    await page.locator('#lcat').selectOption('mathematics');
    await page.locator('#lsub').selectOption('Percentages & Ratios');
    await page.locator('#lg a.mx-list-link[href="#/tool/percentage-change"]').click();
    await page.waitForSelector('#f_mode');
    await page.locator('#f_mode').selectOption('from-original');
    await page.locator('#f_old').fill('200');
    await page.locator('#f_pct').fill('15');
    await page.waitForSelector('#rr .mx-hero');
    const pctResult = await page.locator('#rr').innerText();
    if (!pctResult.includes('30') || !pctResult.includes('230')) throw new Error('Reverse percentage calculation failed: ' + pctResult);
    await page.locator('#mx-nav a[data-k="eng"]').click();
    await page.locator('#lcat').selectOption('mechanical-engineering');
    await page.locator('#lsub').selectOption('Bearings & Lubrication');
    if (!(await page.locator('#lg').innerText()).includes('Rolling bearing basic L10 life')) throw new Error('Bearing life calculator is not nested under Mechanical Engineering.');
    await page.locator('#lsub').selectOption('Gearboxes & Power Transmission');
    for (const tool of ['Open-belt drive exact length and pulley wrap angles','Crossed-belt drive exact length and wrap angle','Roller-chain length and even-link selection']) {
      if (!(await page.locator('#lg').innerText()).includes(tool)) throw new Error(tool + ' is not nested under Mechanical Engineering / Gearboxes & Power Transmission.');
    }
    await page.locator('#lsub').selectOption('Pumps & Hydraulics');
    if (!(await page.locator('#lg').innerText()).includes('Hydraulic cylinder force and speed') || !(await page.locator('#lg').innerText()).includes('Pneumatic cylinder free-air consumption')) throw new Error('Hydraulic and pneumatic cylinder calculators are not nested under Mechanical Engineering.');
    for (const tool of ['Hydraulic pump flow, shaft power and drive torque','Hydraulic motor output speed, torque and power','Compressed-air receiver fill time with continuous demand']) {
      if (!(await page.locator('#lg').innerText()).includes(tool)) throw new Error(tool + ' is not nested under Mechanical Engineering / Pumps & Hydraulics.');
    }
    await page.locator('#lsub').selectOption('HVAC & Airflow');
    if (!(await page.locator('#lg').innerText()).includes('Air-compressor specific power and specific energy')) throw new Error('Compressor specific power is not nested under Mechanical Engineering / HVAC & Airflow.');
    await page.locator('#lsub').selectOption('Machine Design');
    if (!(await page.locator('#lg').innerText()).includes('Power screw jack torque') || !(await page.locator('#lg').innerText()).includes('Solid shaft minimum diameter from torque and allowable shear')) throw new Error('Screw jack or shaft sizing calculator is not nested under Mechanical Engineering / Machine Design.');
    await page.locator('#lcat').selectOption('');
    const libraryCalculatorCount = await page.locator('#lg .mx-list-row').count();
    if (libraryCalculatorCount < 40) throw new Error('Registered calculator library is incomplete: ' + libraryCalculatorCount);
    await page.locator('#lq').fill('ball mill critical speed');
    await page.waitForSelector('#lg .mx-list-link');
    await page.locator('#lg a.mx-list-link[href="#/tool/mill-critical"]').waitFor();
    await page.evaluate(() => window.openMod('mill-critical'));
    await page.waitForFunction(() => location.hash === '#/tool/mill-critical');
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
    await page.locator('#lg a.mx-list-link[href="#/tool/mill-critical"]').waitFor();
    await page.evaluate(() => window.openMod('mill-critical'));
    await page.waitForSelector('#f_D');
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

    // Capture the requested responsive/theme review set.
    fs.mkdirSync('artifacts/screenshots', {recursive:true});
    await page.setViewportSize({width:1366,height:900});
    await page.evaluate(() => { document.documentElement.dataset.theme='light'; location.hash='#/home'; });
    await page.waitForFunction(() => document.querySelector('#main h1')?.textContent.trim()==='SGRcalc');
    await page.waitForTimeout(250);
    await page.screenshot({path:'artifacts/screenshots/1366-light.png',fullPage:true});
    await page.evaluate(() => { document.documentElement.dataset.theme='dark'; });
    await page.waitForTimeout(150);
    await page.screenshot({path:'artifacts/screenshots/1366-dark.png',fullPage:true});
    await page.setViewportSize({width:390,height:844});
    await page.evaluate(() => { document.documentElement.dataset.theme='light'; });
    await page.waitForTimeout(150);
    await page.screenshot({path:'artifacts/screenshots/390-light.png',fullPage:true});
    await page.evaluate(() => { document.documentElement.dataset.theme='dark'; });
    await page.waitForTimeout(150);
    await page.screenshot({path:'artifacts/screenshots/390-dark.png',fullPage:true});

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
