// Takes the user guide's screenshots from the throwaway CardPress: the chat with its scorecard, details, the full
// preview, the library, the dashboard, the calendar, the settings pages and the background picker.
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { BASE, setup } from "./setup.mjs";

const OUT = path.resolve(import.meta.dirname, "../../web/guide/img");
const W = 1456, H = 839;
const { ctx, api, card, paragraphs, close } = await setup({ width: W, height: H, scale: 1, tiers: true });
try {
  const page = await ctx.newPage();
  const quiet = async () => {
    await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {}); // an open chat keeps a connection
    // nothing in view is still loading (a closed section of Details may say so out of sight)
    await page.waitForFunction(() => ![...document.querySelectorAll("p, div, span")].some((el) => {
      if (el.childElementCount > 1 || el.textContent.trim() !== "Loading…") return false;
      const r = el.getBoundingClientRect(), top = r.width && r.height ? document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) : null;
      return !!top && (el === top || el.contains(top));
    }));
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(W - 3, H - 3); // no hover state in the picture
    await sleep(1200);
  };
  const open = async (url) => { await page.goto(BASE + url); await quiet(); };
  const shot = async (name, clip = { x: 0, y: 0, width: W, height: H }) => {
    await page.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 85, clip });
    console.log("wrote", name);
  };
  const button = (name, within = page) => within.getByRole("button", { name, exact: true }).first();

  // more people than the one recording, for the list of users
  for (const [firstName, lastName, role] of [["Priya", "Raman", "editor"], ["Daniel", "Cho", "writer"]]) {
    await api("POST", "/users", { firstName, lastName, email: `${firstName.toLowerCase()}@templrpress.example`, password: "cardpress-test-password", role });
  }

  // ---- the chat: a greeting asked for with a picture, the reply, its scorecard and the headline options ----
  await open("/studio/");
  await button("New").click();
  await button("Greeting", page.getByRole("group", { name: "What to write" })).click();
  await page.getByLabel("Choose files").setInputFiles({ name: "team-photo.png", mimeType: "image/png", buffer: await picture("#f3ead2", "#0a3b33") });
  await page.getByText("team-photo.png").first().waitFor();
  await page.getByLabel("Message", { exact: true }).fill("Write a short Thanksgiving greeting to our readers.");
  await quiet();
  await shot("chat-ask");
  await button("Send").click();
  await page.getByText("Score 88% (pass mark 80%)").first().waitFor({ timeout: 30000 });
  await quiet();
  await shot("post-chat");

  // the scorecard: the chat column alone, so its words can be read
  await page.getByText("Scorecard", { exact: true }).click();
  const table = page.getByRole("table", { name: "Scorecard" });
  await table.waitFor();
  const column = await page.getByText("Score 88% (pass mark 80%)").first().evaluate((el, table) => {
    let box = el.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    const r = box.getBoundingClientRect();
    box.scrollTop += el.getBoundingClientRect().top - r.top - 24; // the check's line just under the top
    return { x: r.left, y: r.top, width: r.width, height: Math.min(r.height, table.getBoundingClientRect().bottom - r.top + 76) };
  }, await table.elementHandle());
  await quiet();
  await shot("scorecard", column);
  await page.getByText("Scorecard", { exact: true }).click();

  // another headline is kept, then the same post in Details and in the full preview
  await page.getByRole("radio", { name: /Giving Thanks/ }).click();
  await button("Save as version").click();
  await page.getByText(/Saved: Post v\d/).first().waitFor();
  await button("Details").click();
  await page.getByText("Card words", { exact: true }).first().evaluate((el) => el.scrollIntoView({ block: "start" }));
  await quiet();
  await shot("post-details");
  await button("Full preview").click();
  await quiet();
  await shot("post-preview");
  await page.keyboard.press("Escape");

  // ---- around the app ----
  await open("/library/");
  await page.getByText("88%").first().waitFor();
  const end = await page.getByText(/^1–\d+ of \d+$/).first().boundingBox();
  await shot("library", { x: 0, y: 0, width: W, height: Math.min(H, Math.round(end.y + end.height + 40)) });
  await open("/dashboard/");
  await page.getByRole("region", { name: "Draft checks" }).getByText("88%").first().waitFor();
  await shot("dashboard");
  await open("/calendar/");
  await shot("calendar");

  // ---- settings: a dialog over the page in use, pictured on its own ----
  const dialog = page.getByRole("dialog", { name: "Settings" });
  const settings = async (name, id, prepare) => {
    await open(`/settings/${id}/`);
    const box = await dialog.boundingBox(); // measured first: an open menu hides the dialog from the page's outline
    if (prepare) { await prepare(); await quiet(); }
    await shot(name, box);
  };
  await settings("brands", "brands", () => page.getByRole("button", { name: "Actions for CardPress" }).click());
  await settings("brand-new", "brands", async () => {
    await button("New brand").click();
    await page.getByLabel(/Brand name/).fill("TemplrPress Labs");
    await page.getByLabel("Upload: Logo image").setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: await picture("#0a3b33", "#f5b301") });
    await page.getByRole("img", { name: "The logo" }).waitFor();
  });
  await settings("social", "social");
  await settings("assistant-overview", "assistant");
  await settings("brand-assistant", "brand-assistant");
  await settings("writing-guides", "guides", () => page.getByRole("radio", { name: "Split" }).click());
  await settings("users", "users");
  await settings("security-log", "security", async () => {
    await page.getByRole("tab", { name: "Log" }).click();
    await page.getByRole("table", { name: "Security events" }).waitFor();
  });

  // ---- the background picker: a greeting with its words written, so every background is shown carrying them ----
  const greeting = { ...card("greeting", "mesh", "autumn-cream", "Happy", "Thanksgiving!", "With thanks to every reader."), sizeId: "li-square" };
  await api("POST", "/drafts", { profileId: "templrpress", kind: "post", title: "", doc: paragraphs("Happy Thanksgiving from TemplrPress."), hashtags: [], altText: "", unicodeStyles: false, design: greeting });
  await open("/studio/");
  await button("Design").click();
  await button("Browse backgrounds").click();
  const picker = page.getByRole("dialog");
  await button("Seasonal greetings", picker).click();
  await button("Harvest frame", picker).click();
  await quiet();
  await shot("picker");
} finally {
  await close();
}

// A small square picture with a "T" on it, drawn in the browser: something to attach and to use as a logo.
async function picture(back, front) {
  const p = await ctx.newPage();
  await p.setContent(`<div id="p" style="width:160px;height:160px;border-radius:36px;background:${back};color:${front};font:700 104px system-ui,sans-serif;display:grid;place-items:center">T</div>`);
  const buffer = await p.locator("#p").screenshot({ type: "png", omitBackground: true });
  await p.close();
  return buffer;
}
