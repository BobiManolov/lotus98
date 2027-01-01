import assert from "node:assert/strict";
import { test } from "node:test";
import { HOME_START, panesForWidth } from "@/content/homeCalculator";
import { emptyWindow, layoutsFor, samePanes } from "@/lib/dogramaForm";
import { priceWindow } from "@/lib/dogramaOffer";
import { homeQuote, homeWindow } from "@/lib/homeWindow";

const WIDTHS = Array.from({ length: 51 }, (_, i) => 500 + i * 50);

test("Началната страница дава същата цена като калкулатора", () => {
  assert.ok(homeQuote(homeWindow(HOME_START)).price);
  for (const w of WIDTHS) {
    for (const height of ["500", "1400", "2200"]) {
      const width = String(w);
      const quote = homeQuote(homeWindow({ width, height }));
      assert.ok(quote.price, `${width} × ${height}: ${quote.message}`);
      assert.equal(quote.price, priceWindow({ ...emptyWindow(), width, height, panes: panesForWidth(w) })?.price100);
    }
  }
});

test("Всяко разделяне от началната страница го има и в калкулатора", () => {
  for (const w of WIDTHS) assert.ok(layoutsFor("vivaplast").some((l) => samePanes(l.panes, panesForWidth(w))), String(w));
});

test("При невъзможен размер няма цена, а съобщение", () => {
  for (const width of ["", "abc", "14", "140", "1400,5", "99999"]) {
    const quote = homeQuote(homeWindow({ ...HOME_START, width }));
    assert.equal(quote.price, null, width);
    assert.ok(quote.message, width);
  }
});
