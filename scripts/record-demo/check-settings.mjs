// Browser check of every settings page: it opens at desktop and phone width without errors or sideways scrolling, the
// pages' actions work, and a screenshot of each is written.
import { BASE, setup } from "./setup.mjs";

const out = process.argv[2] || ".";
const { ctx, api, close } = await setup({ width: 1440, height: 900, scale: 1 });
const problems = [];
const PAGES = ["account", "appearance", "api-keys", "brands", "look", "social", "assistant", "brand-assistant", "guides", "users", "security"];
try {
  await api("POST", "/profiles", { id: "second", name: "Second Brand" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => problems.push(`page: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") problems.push(`console: ${m.text()}`); });
  const box = page.getByRole("dialog", { name: "Settings" });
  const open = async (id) => {
    await page.goto(`${BASE}/settings/${id}${id.includes("?") ? "" : "/"}`);
    await box.waitFor();
    await page.waitForLoadState("networkidle");
    await page.getByText("Loading…").waitFor({ state: "detached" }).catch(() => problems.push(`${id}: still loading`));
  };
  for (const id of PAGES) {
    await open(id);
    await page.screenshot({ path: `${out}/settings-${id}.png` });
  }

  // the brand list starts on the open brand, and choosing another changes only the page
  await open("brand-assistant");
  const brand = page.getByRole("combobox", { name: "Brand" });
  if (!(await brand.innerText()).includes("TemplrPress")) problems.push(`the brand to begin with: ${await brand.innerText()}`);
  if (!(await page.getByRole("radio", { name: "Strong" }).isDisabled())) problems.push("a tier that is not set up can be chosen");
  await page.getByLabel("Check first drafts").click();
  await brand.click();
  await page.getByRole("option", { name: /Second Brand/ }).click();
  await page.getByRole("button", { name: "Discard" }).click(); // what was typed is asked about
  await page.getByRole("combobox", { name: "Brand" }).filter({ hasText: "Second Brand" }).waitFor();
  await page.getByRole("tab", { name: "Writing guides" }).count();
  await box.getByRole("button", { name: "Writing guides" }).click();
  await page.getByRole("combobox", { name: "Brand" }).filter({ hasText: "Second Brand" }).waitFor();
  const state = await api("GET", "/state");
  if (state.preferences.activeProfile === "second") problems.push("choosing on the page opened the brand");

  // the actions at the top and in the rows
  await open("users");
  await page.getByRole("button", { name: "Add user" }).click();
  await page.getByRole("dialog", { name: "Add user" }).waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /^Actions for / }).first().click();
  await page.getByRole("menuitem", { name: "New password" }).click();
  await page.getByRole("dialog", { name: /^New password for/ }).waitFor();
  await page.screenshot({ path: `${out}/settings-users-password.png` });
  await page.keyboard.press("Escape");

  await open("api-keys");
  await page.getByRole("button", { name: "Create key" }).click();
  await page.getByLabel("Name").fill("Script");
  await page.getByRole("dialog", { name: "Create key" }).getByRole("button", { name: "Create key" }).click();
  await page.getByText("Copy the key now").waitFor();
  await page.screenshot({ path: `${out}/settings-api-keys-new.png` });
  await page.getByRole("button", { name: "Copy", exact: true }).click().catch(() => undefined);

  // a logo is added with a new brand, kept in its record as base64, and can be removed
  await open("brands");
  await page.getByRole("button", { name: "New brand" }).click();
  await page.getByLabel(/Brand name/).fill("Logo Brand");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAHElEQVR42mNkaPhfz0ABYBw1YNSAUQNGDRguBgBY9R/x3S3pHQAAAABJRU5ErkJggg==", "base64");
  await page.getByLabel("Upload: Logo image").setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: png });
  await page.getByRole("img", { name: "The logo" }).waitFor();
  await page.screenshot({ path: `${out}/settings-new-brand-logo.png` });
  await page.getByRole("button", { name: "Create brand" }).click();
  await page.getByText("Brand created").waitFor();
  const made = async () => (await api("GET", "/state")).profiles.find((p) => p.name === "Logo Brand");
  let logo = await made();
  if (!logo?.logoImage?.startsWith("data:image/png;base64,") || logo.mark !== "image") problems.push(`the new brand's logo: ${logo?.mark} ${logo?.logoImage?.slice(0, 30)}`);
  await open(`brands/?look=${logo.id}`);
  await page.getByRole("img", { name: "The logo" }).waitFor();
  await page.screenshot({ path: `${out}/settings-look-logo.png` });
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByText("Brand saved").waitFor();
  logo = await made();
  if (logo.logoImage || logo.mark !== "diamond") problems.push(`the logo was not removed: ${logo.mark}`);

  await open("brands");
  await page.getByRole("button", { name: "Actions for Second Brand" }).click();
  await page.screenshot({ path: `${out}/settings-brands-menu.png` });
  await page.getByRole("menuitem", { name: "Archive" }).click();
  await page.getByRole("dialog", { name: "Archive Second Brand?" }).getByRole("button", { name: "Archive" }).click();
  await page.getByRole("table", { name: "Archived brands" }).waitFor();
  await page.getByRole("button", { name: "Restore" }).click();
  await page.getByRole("table", { name: "Archived brands" }).waitFor({ state: "detached" });

  await open("security");
  await page.getByRole("tab", { name: "Log" }).click();
  await page.getByRole("table", { name: "Security events" }).waitFor();
  await page.screenshot({ path: `${out}/settings-security-log.png` });

  await page.setViewportSize({ width: 390, height: 800 });
  for (const id of PAGES) {
    await open(id);
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) problems.push(`${id}: scrolls sideways on a phone`);
    await page.screenshot({ path: `${out}/phone-${id}.png` });
    for (const b of await page.getByRole("button", { name: /^(Actions for |Revoke)/ }).all()) {
      const r = await b.boundingBox();
      if (r && r.x + r.width > 390) { problems.push(`${id}: a row's actions are off screen on a phone`); break; }
    }
  }
} catch (e) {
  problems.push(String(e));
} finally {
  await close();
}
console.log(problems.length ? problems.join("\n") : "ok");
process.exit(problems.length ? 1 : 0);
