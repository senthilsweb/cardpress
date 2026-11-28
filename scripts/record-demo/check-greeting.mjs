// Browser check of the writing contracts: Greeting is a choice beside Post and Article, ticking it unticks Post, the
// studio sends a greeting job, and the writer saves through the greeting's own tool.
import { BASE, setup } from "./setup.mjs";

const out = process.argv[2] || ".";
const { ctx, api, close } = await setup({ width: 1280, height: 900, scale: 1 });
const problems = [];
try {
  const page = await ctx.newPage();
  page.on("pageerror", (e) => problems.push(`page: ${e.message}`));
  await page.goto(`${BASE}/studio/`);
  await page.getByRole("button", { name: "New", exact: true }).first().click();
  const ticks = page.getByRole("group", { name: "What to write" });
  const greeting = ticks.getByRole("button", { name: "Greeting" });
  await greeting.click();
  if (await ticks.getByRole("button", { name: "Post" }).getAttribute("aria-pressed") !== "false") problems.push("Post stays ticked with Greeting");
  await page.getByLabel("Message", { exact: true }).fill("Wish our readers a happy Thanksgiving.");
  await page.screenshot({ path: `${out}/greeting-ticked.png` });
  await page.getByRole("button", { name: "Send", exact: true }).first().click();
  await page.getByText("The greeting post and the words on its card are saved.").first().waitFor({ timeout: 30000 });
  await page.screenshot({ path: `${out}/greeting-saved.png` });
  const drafts = await api("GET", "/drafts?profileId=templrpress");
  const list = drafts.drafts ?? drafts;
  if (!list.some((d) => d.title === "Thanksgiving")) problems.push(`not saved: ${list.map((d) => d.title)}`);
} catch (e) {
  problems.push(String(e));
} finally {
  await close();
}
console.log(problems.length ? problems.join("\n") : "ok");
process.exit(problems.length ? 1 : 0);
