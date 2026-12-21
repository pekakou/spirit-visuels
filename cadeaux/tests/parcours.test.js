/* Tests de parcours (Playwright). Usage : node tests/parcours.test.js [URL]
   URL par défaut : http://127.0.0.1:8123/ (servir le dossier cadeaux/ avec un serveur statique). */
const { chromium } = require("playwright");
const assert = require("assert");
const BASE = process.argv[2] || "http://127.0.0.1:8123/";
const SHOTS = process.env.SHOTS_DIR || "";

const results = [];
async function t(name, fn) {
  try { await fn(); results.push(["OK", name]); }
  catch (e) { const loc = ((e.stack || "").split("\n").find((l) => l.includes("parcours.test.js")) || "").trim(); results.push(["ÉCHEC", name + " : " + e.message.split("\n").slice(0, 4).join(" | ") + " " + loc]); }
}
const num = (s) => parseInt(s.replace(/\D/g, ""), 10);

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  for (const [label, viewport] of [["mobile", { width: 390, height: 844 }], ["ordinateur", { width: 1280, height: 900 }]]) {
    const ctx = await browser.newContext({ viewport });
    const page = await ctx.newPage();
    page.setDefaultTimeout(5000);
    page.on("pageerror", (e) => errors.push(label + " : " + e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/ERR_(NAME|CONNECTION|TUNNEL|PROXY)|Failed to load resource/.test(m.text())) errors.push(label + " : " + m.text()); });
    const shot = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${label}-${n}.png`, fullPage: true }); };

    await t(`[${label}] accès protégé : le catalogue renvoie vers la connexion`, async () => {
      await page.goto(BASE + "#/catalogue");
      await page.waitForSelector("text=Votre cadeau.");
      assert(page.url().endsWith("#/login"));
    });
    await t(`[${label}] connexion : refus d'un numéro invalide`, async () => {
      await page.fill("#tel", "07 12");
      await page.click("button[type=submit]");
      await page.waitForSelector("text=Saisissez un numéro à 10 chiffres.");
    });
    await t(`[${label}] connexion valide puis catalogue avec 1 200 points`, async () => {
      await page.fill("#tel", "07 12 34 56 78");
      await page.fill("#code", "482 913");
      await shot("1-connexion");
      await page.click("button[type=submit]");
      await page.waitForSelector("[data-testid=solde]");
      assert.strictEqual(num(await page.textContent("[data-testid=solde]")), 1200);
      await shot("2-catalogue");
    });
    await t(`[${label}] prochain cadeau : encore 200 points (casque audio, 1 400)`, async () => {
      await page.waitForSelector("text=Encore 200 points");
    });
    await t(`[${label}] filtre par catégorie`, async () => {
      await page.click("role=tab[name='Bons d\\'achat']");
      assert.strictEqual(await page.locator("article.card").count(), 1);
      await page.click("role=tab[name='Tous les cadeaux']");
      assert.strictEqual(await page.locator("article.card").count(), 11);
    });
    await t(`[${label}] recherche, tri et favoris`, async () => {
      await page.fill("#q", "enceinte");
      assert.strictEqual(await page.locator("article.card").count(), 1);
      await page.fill("#q", "zzz");
      await page.waitForSelector("text=Aucun cadeau ne correspond");
      await page.fill("#q", "");
      await page.selectOption("select", "decroissant");
      assert((await page.locator("article.card h3").first().textContent()).includes("Tablette"));
      await page.selectOption("select", "pertinence");
      await page.click("button.fav[aria-label*='Enceinte']");
      await page.click("role=tab[name='Mes favoris']");
      assert.strictEqual(await page.locator("article.card").count(), 1);
      await page.click("button.fav[aria-label*='Enceinte']");
      await page.waitForSelector("text=Aucun favori pour le moment");
      await page.click("role=tab[name='Tous les cadeaux']");
    });
    await t(`[${label}] une carte affiche l'écart de points quand le solde est insuffisant`, async () => {
      await page.waitForSelector("article[data-gift=tab] >> text=Encore 2 300 pts");
    });
    await t(`[${label}] article trop cher : commande bloquée`, async () => {
      await page.goto(BASE + "#/article/tab");
      assert(await page.locator("button[type=submit]").isDisabled());
    });
    await t(`[${label}] commande de l'enceinte : validation exigée puis débit de 900 points`, async () => {
      await page.goto(BASE + "#/article/spk");
      await shot("3-article");
      await page.click("button.btn");
      await page.waitForSelector("text=Indiquez l'adresse de livraison.");
      await page.fill("#adr", "Cocody, rue des Jardins");
      await page.fill("#ctc", "07 00 00 00 00");
      await page.click("button.btn");
      await page.waitForSelector("text=validée");
      await page.waitForSelector("text=COMMANDE N° 00129");
      assert(await page.textContent(".phone-body").then((s) => s.includes("300")));
      await shot("4-confirmation");
    });
    await t(`[${label}] solde du catalogue = 300 après commande`, async () => {
      await page.goto(BASE + "#/catalogue");
      assert.strictEqual(num(await page.textContent("[data-testid=solde]")), 300);
    });
    await t(`[${label}] administration : transmettre puis signaler une rupture`, async () => {
      await page.goto(BASE + "#/admin");
      await page.waitForSelector("text=à suivre");
      await shot("5-admin");
      const row = page.locator("tr[data-order='00129']");
      await row.getByRole("button", { name: "Transmettre", exact: true }).click();
      await page.locator("tr[data-order='00129']").getByRole("button", { name: "Signaler une rupture" }).click();
      await page.waitForSelector("tr[data-order='00129'] .chip-choix_attendu");
    });
    await t(`[${label}] suivi : trois remplacements proposés, aucun choix sans sélection`, async () => {
      await page.goto(BASE + "#/suivi");
      await page.waitForSelector("section.choice");
      assert.strictEqual(await page.locator("section.choice input[type=radio]").count(), 3);
      await shot("6-suivi-choix");
      await page.click("section.choice .btn");
      await page.waitForSelector("text=Sélectionnez un article.");
    });
    await t(`[${label}] choix d'un remplacement moins cher : points restitués`, async () => {
      // Enceinte 900 : le plus proche est 800 (bons) -> écart négatif, restitué
      await page.locator("section.choice label.alt", { hasText: "Bons d'achat" }).click();
      await page.click("section.choice .btn");
      await page.waitForSelector("section.choice", { state: "detached" });
      await page.goto(BASE + "#/catalogue");
      assert.strictEqual(num(await page.textContent("[data-testid=solde]")), 400);
    });
    await t(`[${label}] panier : ajout, quantité, limites du solde, validation en une commande`, async () => {
      await page.evaluate(() => localStorage.clear());
      await page.goto(BASE + "#/login");
      await page.reload();
      await page.waitForSelector("text=Votre cadeau.");
      await page.click("button[type=submit]");
      await page.waitForSelector("[data-testid=solde]");
      assert.strictEqual(num(await page.textContent("[data-testid=solde]")), 1200);
      // ajoute le petit-déjeuner (600) et le trophée (400) = 1000
      await page.click("article[data-gift=pdej] button.add");
      await page.click("article[data-gift=troph] button.add");
      // reste 200 : plus aucun cadeau ajoutable, l'écart s'affiche
      assert.strictEqual(await page.locator("button.add").count(), 0);
      await page.waitForSelector("article[data-gift=troph] >> text=Encore 200 pts");
      await shot("7-catalogue-panier");
      await page.goto(BASE + "#/panier");
      await page.waitForSelector("[data-testid=total-panier]");
      assert.strictEqual(num(await page.textContent("[data-testid=total-panier]")), 1000);
      await shot("8-panier");
      // le + est bloqué par le solde
      assert(await page.locator("[data-line=troph] button[aria-label^='Ajouter un exemplaire']").isDisabled());
      // retirer le trophée libère 400 points
      await page.click("[data-line=troph] button[aria-label^='Retirer un exemplaire']");
      assert.strictEqual(await page.locator("[data-line=troph]").count(), 0);
      assert.strictEqual(num(await page.textContent("[data-testid=total-panier]")), 600);
      // + sur le petit-déjeuner : 1200 au total, accepté (solde 1200)
      await page.click("[data-line=pdej] button[aria-label^='Ajouter un exemplaire']");
      assert.strictEqual(num(await page.textContent("[data-testid=total-panier]")), 1200);
      // validation sans adresse : refusée
      await page.click("button.btn[type=submit]");
      await page.waitForSelector("text=Indiquez l'adresse de livraison.");
      await page.fill("#p-adr", "Cocody, rue des Jardins");
      await page.fill("#p-ctc", "07 00 00 00 00");
      await page.click("button.btn[type=submit]");
      await page.waitForSelector("text=validées");
      assert((await page.textContent(".phone-body")).includes("−1" ) || (await page.textContent(".phone-body")).includes("1200") || (await page.textContent(".phone-body")).includes("1\u202f200"));
      await shot("9-panier-confirmation");
      await page.goto(BASE + "#/catalogue");
      assert.strictEqual(num(await page.textContent("[data-testid=solde]")), 0);
      await page.goto(BASE + "#/panier");
      await page.waitForSelector("text=Votre panier est vide.");
      await page.goto(BASE + "#/admin");
      assert.strictEqual(await page.locator("tr[data-order='00129'], tr[data-order='00130']").count(), 2);
    });
    await t(`[${label}] panier : article trop cher refusé depuis la fiche`, async () => {
      await page.goto(BASE + "#/article/tab");
      assert(await page.locator("button:has-text('Ajouter au panier')").isDisabled());
    });
    await t(`[${label}] aucune barre de défilement horizontale (catalogue)`, async () => {
      if (label !== "mobile") return;
      const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert(o <= 0, "débordement de " + o + " px");
    });
    await t(`[${label}] déconnexion : retour à la connexion`, async () => {
      if (label !== "mobile") return;
      await page.goto(BASE + "#/catalogue");
      await page.locator(".tabbar").getByText("Quitter").click();
      await page.waitForSelector("text=Votre cadeau.");
    });
    await t(`[${label}] texte hostile affiché comme du texte (pas de HTML injecté)`, async () => {
      await page.goto(BASE + "#/article/%3Cimg%20src%3Dx%20onerror%3Dwindow.__xss%3D1%3E");
      assert.strictEqual(await page.evaluate(() => window.__xss), undefined);
    });
    await ctx.close();
  }
  await browser.close();

  results.forEach(([s, n]) => console.log(s.padEnd(6), n));
  if (errors.length) { console.log("Erreurs console/JS :"); errors.forEach((e) => console.log("  -", e)); }
  const bad = results.filter((r) => r[0] !== "OK").length + errors.length;
  console.log(bad ? `\n${bad} problème(s)` : `\nTous les tests passent (${results.length}).`);
  process.exit(bad ? 1 : 0);
})();
