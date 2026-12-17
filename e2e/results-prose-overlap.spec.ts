import { expect, test } from "@playwright/test";

/**
 * Intent (written before reading the implementation): a wrapped prose value
 * pushes the label/detail beneath it down, and never overlaps it, at every
 * width. So for every prose-format results row, the bottom of the value's
 * painted box must be at or above the top of the row's label.
 *
 * The painted box is the provenance trigger button inside the value, not the
 * <dd>: the bug was a negative margin on that button, which left the <dd> box
 * short of its own text, so a <dd>-based check passes while the text overlaps.
 */
const TOLERANCE_PX = 1;
const WIDTHS = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
] as const;

for (const viewport of WIDTHS) {
  test(`reviewiq prose results values do not overlap their label at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/work/reviewiq");

    const rows = page.locator('[data-case-article] dl .case-chip:has(.case-chip-value[data-format="prose"])');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      const value = row.locator('.case-chip-value[data-format="prose"] button');
      const label = row.locator(".case-chip-label");
      const valueBox = await value.boundingBox();
      const labelBox = await label.boundingBox();
      expect(valueBox, `prose row ${i} value button`).not.toBeNull();
      expect(labelBox, `prose row ${i} label`).not.toBeNull();
      expect(valueBox!.y + valueBox!.height).toBeLessThanOrEqual(labelBox!.y + TOLERANCE_PX);
    }
  });
}
