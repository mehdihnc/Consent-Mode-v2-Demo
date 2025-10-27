import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const DOMAINS_FILE = path.join(ROOT_DIR, "domains.txt");
const OUTPUT_CSV = path.join(ROOT_DIR, "consent_audit.csv");
const LOG_FILE = path.join(ROOT_DIR, "consent_audit.log");

const NAV_TIMEOUT_MS = 30000;
const NETWORK_IDLE_TIMEOUT_MS = 5000;
const ACCEPT_ATTEMPTS = 6;
const ACCEPT_RETRY_DELAY_MS = 2000;
const POST_CONSENT_WAIT_MS = 10000;

const CMP_SELECTORS = [
  "[data-cmp-accept]",
  "[data-testid='uc-accept-all-button']",
  "[aria-label*='Accepter']",
  "[aria-label*='Tout accepter']",
  "[aria-label*='Accept all']",
  "[class*='acceptAll']",
  "[class*='AcceptAll']",
  "[id*='acceptAll']",
  "[id*='AcceptAll']",
  "button[title*='Accepter']",
  "button[title*='Tout accepter']",
  "button[name*='accept']",
  "button[name*='Agree']",
  "button[aria-label*='Accept all']",
  "button:has-text('Accepter')",
  "button:has-text('Tout accepter')",
  "button:has-text('Agree')",
  "button:has-text('Accept all')",
  ".cmp-accept",
  "#accept",
  "#acceptAll",
  "#didomi-notice-agree-button",
  "#didomiPopupView-submit-button",
  "#onetrust-accept-btn-handler",
  ".ot-pc-accept-all",
  ".ot-sdk-container [data-component*='accept-all']",
  ".didomi-components-button--accept",
  ".didomi-consent-popup__actions__button--accept",
  ".axeptio_btn_acceptAll",
  "#hs-eu-confirmation-button",
];

const GA_MATCHERS = [
  "googletagmanager.com/gtm.js",
  "googletagmanager.com/gtag/js",
  "www.google-analytics.com/analytics.js",
  "www.google-analytics.com/g/collect",
  "www.google-analytics.com/r/collect",
  "www.googletagmanager.com/a",
  "stats.g.doubleclick.net",
  "googleads.g.doubleclick.net",
  "securepubads.g.doubleclick.net",
  "adservice.google.com",
  "adservice.google.be",
  "adservice.google.fr",
  "pagead2.googlesyndication.com",
];

function isTrackingRequest(url) {
  const normalized = url.toLowerCase();
  return GA_MATCHERS.some((matcher) => normalized.includes(matcher.toLowerCase()));
}

async function readDomains() {
  const content = await fs.readFile(DOMAINS_FILE, "utf8").catch(() => "");
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));
}

async function logMessage(level, message, domain = "") {
  const timestamp = new Date().toISOString();
  const prefix = domain ? `${domain} - ` : "";
  const line = `[${timestamp}] [${level}] ${prefix}${message}\n`;
  await fs.appendFile(LOG_FILE, line).catch(() => {});
  if (level === "ERROR") {
    console.error(`[${level}] ${prefix}${message}`);
  } else if (level === "WARN") {
    console.warn(`[${level}] ${prefix}${message}`);
  }
}

async function findAcceptLocator(page) {
  for (let attempt = 0; attempt < ACCEPT_ATTEMPTS; attempt += 1) {
    for (const selector of CMP_SELECTORS) {
      try {
        const locator = page.locator(selector).first();
        const count = await locator.count();
        if (count > 0) {
          await locator.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
          await locator.waitFor({ state: "visible", timeout: 2000 }).catch(() => {});
          return locator;
        }
      } catch (error) {
        // Ignore and try next selector
      }
    }
    await page.waitForTimeout(ACCEPT_RETRY_DELAY_MS);
  }
  return null;
}

async function auditDomain(browser, domain) {
  const result = { domain, before: 0, after: 0, flag: "ERROR" };
  const targetUrl = `https://${domain}`;

  let context;
  try {
    context = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await context.newPage();
    let consentGranted = false;

    page.on("request", (request) => {
      if (!isTrackingRequest(request.url())) {
        return;
      }
      if (consentGranted) {
        result.after += 1;
      } else {
        result.before += 1;
      }
    });

    await logMessage("INFO", "Audit started", domain);
    await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT_MS });
    await page.waitForLoadState("networkidle", { timeout: NETWORK_IDLE_TIMEOUT_MS }).catch(() => {});
    await page.waitForTimeout(2000);

    const acceptLocator = await findAcceptLocator(page);
    if (!acceptLocator) {
      throw new Error("CMP accept control not found");
    }

    consentGranted = true;
    await acceptLocator.click({ timeout: 5000 }).catch(async () => {
      consentGranted = false;
      throw new Error("CMP accept click failed");
    });

    await page.waitForTimeout(POST_CONSENT_WAIT_MS);

    result.flag = result.before === 0 && result.after > 0 ? "OPPORTUNITY" : "LOW";
    await logMessage(
      "INFO",
      `Audit completed (before=${result.before}, after=${result.after}, flag=${result.flag})`,
      domain
    );
  } catch (error) {
    await logMessage("ERROR", error.message, domain);
    result.flag = "ERROR";
  } finally {
    if (context) {
      await context.close().catch(() => {});
    }
  }

  return result;
}

function toCsv(results) {
  const header = "domain,before,after,flag";
  const lines = results.map(
    (entry) => `${entry.domain},${entry.before},${entry.after},${entry.flag}`
  );
  return [header, ...lines].join("\n");
}

async function main() {
  const domains = await readDomains();
  if (domains.length === 0) {
    console.error("No domains to audit. Provide at least one entry in domains.txt.");
    process.exitCode = 1;
    return;
  }

  const browser = await chromium.launch({ headless: true });
  const results = [];
  try {
    for (const domain of domains) {
      const startTime = Date.now();
      const outcome = await auditDomain(browser, domain);
      const duration = Date.now() - startTime;
      if (duration > NAV_TIMEOUT_MS) {
        await logMessage("WARN", `Exceeded per-domain time budget (${duration}ms)`, domain);
      }
      results.push(outcome);
    }
  } finally {
    await browser.close();
  }

  const csv = toCsv(results);
  await fs.writeFile(OUTPUT_CSV, `${csv}\n`, "utf8");
  console.log(csv);
}

const invokedScript = process.argv[1]
  ? pathToFileURL(path.resolve(process.argv[1])).href
  : null;

if (invokedScript === import.meta.url) {
  main().catch(async (error) => {
    await logMessage("ERROR", error.message, "GLOBAL");
    console.error("Audit failed:", error);
    process.exitCode = 1;
  });
}
