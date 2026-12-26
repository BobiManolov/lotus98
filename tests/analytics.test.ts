/** Google Analytics и Ads: къде се зареждат, какво съгласие получават и кои бисквитки се трият. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { SITE } from "@/content/site";
import { cookieDomains, isLiveHost, isRevokedStorage, numberFromHref, toGoogleConsent } from "@/lib/analytics";
import { CONSENT_MAX_AGE_MS, CONSENT_VERSION, parseConsent } from "@/lib/cookieConsent";

test("Google се зарежда само на истинския адрес, със или без www", () => {
  const live = new URL(SITE.url).hostname;
  assert.ok(isLiveHost(live));
  assert.ok(isLiveHost(`www.${live}`));
  for (const host of ["localhost", "127.0.0.1", "192.168.0.10", "lotus98.vercel.app", "lotus98-git-analytics.vercel.app", `${live}.example.com`, `test.${live}`]) {
    assert.equal(isLiveHost(host), false, host);
  }
});

test("четирите разрешения на Consent Mode следват избора", () => {
  assert.deepEqual(toGoogleConsent({ analytics: true, marketing: false }), {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  assert.deepEqual(Object.values(toGoogleConsent({ analytics: false, marketing: true })), ["denied", "granted", "granted", "granted"]);
});

test("при отказ се трият само бисквитките, за които няма съгласие", () => {
  const names = ["_ga", "_ga_Y4XJZD7Q0M", "_gid", "_gcl_au", "_gcl_aw", "_gcl_ls", "_gac_UA-1", "lotos98:contacts-view", "lotos98:cookie-consent", "lotos98:dograma-offer", "_gallery"];
  const revoked = (analytics: boolean, marketing: boolean) => names.filter((n) => isRevokedStorage(n, { analytics, marketing }));
  assert.deepEqual(revoked(true, true), []);
  assert.deepEqual(revoked(true, false), ["_gcl_au", "_gcl_aw", "_gcl_ls", "_gac_UA-1"]);
  assert.deepEqual(revoked(false, true), ["_ga", "_ga_Y4XJZD7Q0M", "_gid", "lotos98:contacts-view"]);
  assert.equal(revoked(false, false).length, 8);
  assert.deepEqual(cookieDomains("www.lotos98.eu"), ["www.lotos98.eu", "lotos98.eu"]);
});

test("номерът се чете от tel: и viber: линковете", () => {
  assert.equal(numberFromHref("tel:+359894724164"), "+359894724164");
  assert.equal(numberFromHref("viber://chat?number=%2B359894724164"), "+359894724164");
});

test("съгласие, дадено преди Analytics, вече не важи", () => {
  const saved = (patch: object) => parseConsent(JSON.stringify({ necessary: true, analytics: true, marketing: true, version: CONSENT_VERSION, timestamp: Date.now(), ...patch }));
  assert.equal(saved({ version: 1 }), null);
  assert.equal(saved({ timestamp: Date.now() - CONSENT_MAX_AGE_MS - 1 }), null);
  assert.equal(saved({})?.maps, false);
  assert.equal(saved({ maps: true })?.maps, true);
});
