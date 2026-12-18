import { expect, type Locator, test } from "@playwright/test";
import { products } from "../content/products";

/**
 * Intent (written before reading the implementation): on every case-study
 * page, a results value that wraps onto more lines pushes its label down. The
 * value's painted text never overlaps the label beneath it, for any value
 * format, at any width. The same holds for the proof strip's value/label pairs.
 *
 * This measures the text itself, not a box around it. For a value with a
 * provenance trigger, that is the underlined span inside the trigger button.
 * The button's own box includes transparent tap-target padding, so measuring
 * it would report overlap where nothing is painted. The <dd> cannot be used
 * either: a negative margin on the trigger leaves the <dd> short of its own
 * text, which is how this bug hid.
 *
 * Supersedes results-prose-overlap.spec.ts. That spec covered only prose
 * rows on one page; the same overlap was live on wrapped stat rows on
 * /work/tracegauge and /work/shelfsense at 390px.
 */
const TOLERANCE_PX = 1;
const WIDTHS = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
] as const;

async function textBox(value: Locator) {
  const underlined = value.locator("button > span:not(.sr-only)").first();
  const target = (await underlined.count()) > 0 ? underlined : value;
  return target.boundingBox();
}

for (const viewport of WIDTHS) {
  test(`results values never overlap their label on any case study at ${viewport.width}px`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.setViewportSize(viewport);
    let checked = 0;
    for (const p of products) {
      const response = await page.goto(`/work/${p.slug}`);
      expect(response?.ok(), `/work/${p.slug} loads`).toBe(true);
      const rows = page.locator("[data-case-article] dl .case-chip");
      const count = await rows.count();
      for (let i = 0; i < count; i++) {
        const row = rows.nth(i);
        const valueBox = await textBox(row.locator(".case-chip-value"));
        const labelBox = await row.locator(".case-chip-label").boundingBox();
        expect(valueBox, `${p.slug} row ${i} value`).not.toBeNull();
        expect(labelBox, `${p.slug} row ${i} label`).not.toBeNull();
        expect
          .soft(
            valueBox!.y + valueBox!.height,
            `${p.slug} row ${i}: value text bottom vs label top`
          )
          .toBeLessThanOrEqual(labelBox!.y + TOLERANCE_PX);
        checked++;
      }
      // The proof strip above the article uses the same trigger, value above label.
      const items = page.locator("[data-proof-item]");
      const n = await items.count();
      for (let i = 0; i < n; i++) {
        const item = items.nth(i);
        const valueBox = await textBox(item.locator("[data-proof-value]"));
        const labelBox = await item.locator("[data-proof-label]").boundingBox();
        expect(valueBox, `${p.slug} proof ${i} value`).not.toBeNull();
        expect(labelBox, `${p.slug} proof ${i} label`).not.toBeNull();
        expect
          .soft(
            valueBox!.y + valueBox!.height,
            `${p.slug} proof ${i}: value text bottom vs label top`
          )
          .toBeLessThanOrEqual(labelBox!.y + TOLERANCE_PX);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(20);
  });
}
