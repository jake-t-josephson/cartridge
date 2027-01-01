import { chromium } from "@playwright/test";

const [site] = process.argv.slice(2);
const AT_ONCE = 6;
const PHONE = { width: 390, height: 844 };

const { entries } = await (await fetch(`${site}/index.json`)).json();
const stories = Object.values(entries).filter(({ type }) => type === "story");
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
const problems = [];

async function measure(page, { id, title, name }) {
  await page.goto(`${site}/iframe.html?id=${id}&viewMode=story`);
  await page.locator("#storybook-root > *").first().waitFor({ state: "attached" });
  await page.waitForTimeout(150);
  const over = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return scrollWidth - clientWidth;
  });
  if (over > 0) problems.push(`${title} / ${name} is ${over}px wider than a phone`);
}

const waiting = [...stories];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    const page = await browser.newPage({ viewport: PHONE });
    for (let story = waiting.shift(); story; story = waiting.shift())
      try {
        await measure(page, story);
      } catch (error) {
        problems.push(`${story.title} / ${story.name}: ${error.message.split("\n")[0]}`);
      }
  }),
);
await browser.close();

for (const problem of problems) console.error(problem);
console.log(`${stories.length} stories at ${PHONE.width}px, ${problems.length} problems`);
process.exitCode = problems.length || !stories.length ? 1 : 0;
