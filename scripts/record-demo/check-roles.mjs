// Browser check of the chat for everyone: a writer signs in, writes in their own brand with the assistant acting as
// them, sees no key of the assistant's among their own, and an editor does the same.
import { BASE, setup } from "./setup.mjs";

const out = process.argv[2] || ".";
const { ctx, api, close } = await setup({ width: 1280, height: 900, scale: 1 });
const browser = ctx.browser();
const problems = [];
try {
  for (const [role, name] of [["writer", "Wren"], ["editor", "Ed"]]) {
    const email = `${role}@cardpress.test`, password = "cardpress-test-password";
    await api("POST", "/users", { email, password, firstName: name, lastName: "Test", role });
    const own = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const call = async (method, url, data) => {
      const res = await own.request.fetch(`${BASE}/api/v1${url}`, { method, data: data && JSON.stringify(data), headers: { origin: BASE, "content-type": "application/json" } });
      if (!res.ok()) throw new Error(`${role} ${method} ${url}: ${res.status()} ${(await res.text()).slice(0, 200)}`);
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    };
    await call("POST", "/auth/login", { email, password });
    const brand = (await api("GET", "/state")).profiles[0];
    await call("POST", "/profiles", { ...brand, id: `${role}-brand`, name: `${name}'s brand` });
    await call("PUT", "/preferences/activeProfile", `${role}-brand`);
    const page = await own.newPage();
    page.on("pageerror", (e) => problems.push(`${role} page: ${e.message}`));
    await page.goto(`${BASE}/studio/`);
    await page.getByRole("button", { name: "New", exact: true }).first().click();
    await page.getByLabel("Message", { exact: true }).fill("Wish our readers a happy Thanksgiving.");
    await page.getByRole("button", { name: "Send", exact: true }).first().click();
    await page.getByText("The greeting post and the words on its card are saved.").first().waitFor({ timeout: 30000 });
    await page.screenshot({ path: `${out}/chat-${role}.png` });
    const drafts = await call("GET", `/drafts?profileId=${role}-brand`);
    if (!(drafts.drafts ?? drafts).some((d) => d.title === "Thanksgiving")) problems.push(`${role}: the draft was not saved`);
    const keys = (await call("GET", "/api-keys")).keys;
    if (keys.length) problems.push(`${role}: the assistant's key is listed: ${keys.map((k) => k.name)}`);
    await own.close();
  }
  const made = (await (await fetch("http://127.0.0.1:18301/stand-in/vaults")).json()).vaults;
  if (made !== 2) problems.push(`vaults made: ${made}`);
} catch (e) {
  problems.push(String(e));
} finally {
  await close();
}
console.log(problems.length ? problems.join("\n") : "ok");
process.exit(problems.length ? 1 : 0);
