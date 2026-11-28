// Browser check of scored grading and files: a picture is attached and put into the session, the reply shows the
// scorecard, and the score is in the library and on the dashboard.
import { BASE, setup } from "./setup.mjs";

const out = process.argv[2] || ".";
const { ctx, api, close } = await setup({ width: 1280, height: 900, scale: 1 });
const problems = [];
try {
  const page = await ctx.newPage();
  page.on("pageerror", (e) => problems.push(`page: ${e.message}`));
  await page.goto(`${BASE}/studio/`);
  await page.getByRole("button", { name: "New", exact: true }).first().click();
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAHElEQVR42mNkaPhfz0ABYBw1YNSAUQNGDRguBgBY9R/x3S3pHQAAAABJRU5ErkJggg==", "base64");
  await page.getByLabel("Choose files").setInputFiles({ name: "diagram.png", mimeType: "image/png", buffer: png });
  await page.getByText("diagram.png").first().waitFor();
  await page.getByLabel("Message", { exact: true }).fill("Write a post from this diagram.");
  await page.getByRole("button", { name: "Send", exact: true }).first().click();
  await page.getByText("Post check passed. Score 88% (pass mark 80%).").waitFor({ timeout: 30000 });
  await page.getByText("Scorecard", { exact: true }).click();
  const card = page.getByRole("table", { name: "Scorecard" });
  await card.getByText("9 / 12").waitFor();
  await card.getByText("Pass", { exact: true }).waitFor();
  await page.screenshot({ path: `${out}/scores-chat.png` });

  const sent = await (await fetch("http://127.0.0.1:18301/stand-in/attached")).json();
  if (sent.files !== 1 || sent.attached[0]?.mount_path !== "/s1-diagram.png") problems.push(`the picture was not put into the session: ${JSON.stringify(sent)}`);
  const got = await api("GET", "/checks?profileId=templrpress");
  if (got.summary.graded !== 1 || got.summary.average !== 88 || !got.checks[0].passed || got.checks[0].items.length !== 4) problems.push(`kept: ${JSON.stringify(got.summary)}`);

  await page.goto(`${BASE}/library/`);
  await page.getByText("88%").first().waitFor();
  await page.screenshot({ path: `${out}/scores-library.png` });

  await page.goto(`${BASE}/dashboard/`);
  const block = page.getByRole("region", { name: "Draft checks" });
  await block.getByText("88%").first().waitFor();
  await block.getByText("1 of 1").waitFor();
  await block.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${out}/scores-dashboard.png` });

  await page.goto(`${BASE}/settings/brand-assistant/`);
  await page.getByText("Checked revisions at most").waitFor();
  if (await page.getByRole("radio", { name: "Best" }).count()) problems.push("the Best tier is still listed");
} catch (e) {
  problems.push(String(e));
} finally {
  await close();
}
console.log(problems.length ? problems.join("\n") : "ok");
process.exit(problems.length ? 1 : 0);
