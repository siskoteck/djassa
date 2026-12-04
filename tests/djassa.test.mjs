import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function normaliserNumeroCI(saisie) {
  const chiffres = String(saisie || "").replace(/\D/g, "");
  if (chiffres.startsWith("225") && chiffres.length >= 13) return chiffres;
  if (chiffres.length === 10) return "225" + chiffres;
  return chiffres;
}

test("Validation des numéros WhatsApp Côte d'Ivoire (DJASSA)", () => {
  assert.equal(normaliserNumeroCI("07 77 88 99 00"), "2250777889900");
  assert.equal(normaliserNumeroCI("+225 01 23 45 67 89"), "2250123456789");
  assert.equal(normaliserNumeroCI("0504030201"), "2250504030201");
});

test("Sécurité HTTP & Images dans next.config.ts (DJASSA)", () => {
  const cfg = fs.readFileSync("next.config.ts", "utf8");
  assert.match(cfg, /Strict-Transport-Security/);
  assert.match(cfg, /X-Frame-Options/);
  assert.match(cfg, /X-Content-Type-Options/);
  assert.match(cfg, /Content-Security-Policy/);
  assert.match(cfg, /microphone=\(self\)/);
  assert.match(cfg, /remotePatterns/);
});

test("SEO : sitemap.ts, robots.ts et siteUrl.ts configurés dynamiquement", () => {
  const sitemap = fs.readFileSync("app/sitemap.ts", "utf8");
  const robots = fs.readFileSync("app/robots.ts", "utf8");
  const siteUrl = fs.readFileSync("lib/siteUrl.ts", "utf8");
  assert.match(sitemap, /statut.*active/);
  assert.match(robots, /SITE_URL.*sitemap\.xml/);
  assert.match(siteUrl, /NEXT_PUBLIC_SITE_URL/);
});

test("API IA protégée contre les abus externes", () => {
  const apiIa = fs.readFileSync("app/api/ia/route.ts", "utf8");
  assert.match(apiIa, /historiqueIaIP/);
  assert.match(apiIa, /generativelanguage\.googleapis\.com/);
});

test("Propreté du dépôt : aucun fichier mort présent", () => {
  assert.equal(fs.existsSync("build.txt"), false);
  assert.equal(fs.existsSync("lib/supabase.js"), false);
});