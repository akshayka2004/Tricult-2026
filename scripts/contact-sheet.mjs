// Combines captured intro stills into one review image per device and part.
import { chromium } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";

const LAYOUT = { desktop: { columns: 3, width: 560 }, mobile: { columns: 6, width: 270 } };

const browser = await chromium.launch();
for (const [device, { columns, width }] of Object.entries(LAYOUT)) {
  const dir = `artifacts/${device}`;
  for (const part of ["bag", "cultures", "reveal"]) {
    const cells = readdirSync(dir)
      .filter((f) => f.startsWith(`${part}-`))
      .map((f) => {
        const data = readFileSync(`${dir}/${f}`).toString("base64");
        const time = f.slice(part.length + 1, -4);
        return `<figure><img src="data:image/png;base64,${data}"><figcaption>${time}s</figcaption></figure>`;
      })
      .join("");
    const page = await browser.newPage({
      viewport: { width: columns * width + (columns + 1) * 8, height: 200 },
    });
    await page.setContent(
      `<style>body{margin:0;padding:8px;background:#333;display:grid;gap:8px;grid-template-columns:repeat(${columns},${width}px)}figure{margin:0;position:relative}img{width:100%;display:block}figcaption{position:absolute;left:0;bottom:0;background:#000;color:#fff;font:14px sans-serif;padding:2px 6px}</style>${cells}`,
    );
    await page.screenshot({ path: `artifacts/sheet-${device}-${part}.png`, fullPage: true });
    await page.close();
  }
}
await browser.close();
