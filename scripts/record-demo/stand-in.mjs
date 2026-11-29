// A scripted stand-in for the Managed Agents API, so a recording costs nothing and says the same words every time.
// Like the real writer it saves through the app's MCP server, with an API key of the person recording. No AI is used.
import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";

const POST = {
  body: "Happy Thanksgiving from TemplrPress.\n\nThank you for reading, testing and telling us what to fix. This year's templates are better because of you.\n\nWishing you and your family a good day.",
  hashtags: ["HappyThanksgiving", "TemplrPress", "GivingThanks"],
  card: { eyebrow: "Happy", headline: "Thanksgiving!", subtitle: "With thanks to every reader and contributor.", signature: "From all of us\nat TemplrPress" },
  altText: "A Thanksgiving greeting card from TemplrPress with autumn leaves.",
};

export function startStandIn({ app, key, port }) {
  const sessions = new Map();
  const vaults = new Map(); // a person's vault and the key it holds

  // one MCP call: a fresh session each time keeps this short
  async function rpc(method, params, session, notify = false, token = key()) {
    const res = await fetch(`${app}/mcp`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${token}`, ...(session ? { "mcp-session-id": session } : {}) },
      body: JSON.stringify({ jsonrpc: "2.0", method, params, ...(notify ? {} : { id: 1 }) }),
    });
    const raw = await res.text();
    if (notify || !raw) return { session: res.headers.get("mcp-session-id") };
    const data = raw.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5));
    return { session: res.headers.get("mcp-session-id"), body: JSON.parse(data.at(-1) ?? raw) };
  }
  async function tool(name, args, token = key()) {
    const { session } = await rpc("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "stand-in", version: "1" } }, undefined, false, token);
    await rpc("notifications/initialized", {}, session, true, token);
    const { body } = await rpc("tools/call", { name, arguments: args }, session, false, token);
    if (body.error || body.result?.isError) throw new Error(`${name}: ${JSON.stringify(body).slice(0, 300)}`);
    return body.result.structuredContent ?? JSON.parse(body.result.content[0].text);
  }

  function emit(s, event) {
    const ev = { id: `sevt_${s.id}_${++s.n}`, processed_at: "2026-01-01T00:00:00Z", ...event };
    s.events.push(ev);
    for (const send of s.listeners) send(ev);
    return ev;
  }

  async function run(s, text, outcome) {
    // the tools act as whoever the session's vault belongs to
    const call = (name, args) => tool(name, args, vaults.get(s.vault) ?? key());
    // a session at its spending limit stops instead of working; each reply costs 4 cents
    if (s.budget && s.cents + 4 > s.budget) {
      s.cents = s.budget;
      emit(s, { type: "session.status_idle", stop_reason: { type: "budget_reached" } });
      return;
    }
    const block = text.split("<studio>\n")[1].split("\n</studio>")[0];
    const studio = Object.fromEntries(block.split("\n").map((l) => [l.slice(0, l.indexOf(": ")), l.slice(l.indexOf(": ") + 2)]));
    const used = (name) => emit(s, { type: "agent.mcp_tool_use", name, input: {}, mcp_server_name: "cardpress" });
    try {
      // "ask me" shows a question with buttons, and writes nothing
      if (text.includes("ask me")) {
        const ask = {
          conversationId: studio.conversationId, outcome: "needs_answer", message: "The article draft is ready; the post is not written yet.",
          question: "Write the post as well?", answers: ["Yes", "No", "Only a short one, for later this week"],
        };
        const use = emit(s, { type: "agent.mcp_tool_use", name: "report_reply", input: ask, mcp_server_name: "cardpress" });
        await call("report_reply", ask);
        emit(s, { type: "agent.mcp_tool_result", mcp_tool_use_id: use.id, is_error: false });
        if (outcome) {
          emit(s, { type: "session.status_idle", stop_reason: { type: "end_turn" } });
          emit(s, { type: "span.outcome_evaluation_start", iteration: 0 });
          emit(s, { type: "span.outcome_evaluation_end", result: "satisfied", iteration: 0, explanation: "ok" });
        }
        emit(s, { type: "session.status_idle", stop_reason: { type: "end_turn" } });
        return;
      }
      emit(s, { type: "session.thread_created", agent_name: "greetings-writer", session_thread_id: "t" });
      await sleep(600);
      used("get_draft");
      const draft = await call("get_draft", { id: studio.post });
      // saved through the tool of the job's kind, as a writer does; the job is read with the draft
      const job = draft.writingRequest?.kind ?? "post";
      const whole = { draftId: studio.post, revision: draft.revision, title: "Thanksgiving", body: POST.body, hashtags: POST.hashtags, altText: POST.altText, headline: POST.card.headline, note: "From the stand-in." };
      if (job === "greeting") Object.assign(whole, { occasion: "thanksgiving", headlineOptions: ["Giving Thanks", "With Gratitude"] });
      used(`save_${job}`);
      await call(`save_${job}`, whole);
      used("update_card_text");
      await call("update_card_text", { draftId: studio.post, changes: POST.card });
      used("offer_choices");
      await call("offer_choices", {
        conversationId: studio.conversationId, draftId: studio.post,
        fields: [{ field: "headline", options: [{ value: "Thanksgiving!" }, { value: "Giving Thanks", note: "quieter" }, { value: "With Gratitude", note: "formal" }] }],
      });
      const report = {
        conversationId: studio.conversationId, outcome: "done", message: "The greeting post and the words on its card are saved.",
        points: ["Thanks readers and contributors", "Signed from the team"], next: "Pick a headline, or ask for more.",
      };
      const use = emit(s, { type: "agent.mcp_tool_use", name: "report_reply", input: report, mcp_server_name: "cardpress" });
      await call("report_reply", report);
      emit(s, { type: "agent.mcp_tool_result", mcp_tool_use_id: use.id, is_error: false });
    } catch (e) {
      console.error("stand-in:", e.message);
      emit(s, { type: "agent.message", content: [{ type: "text", text: `The stand-in failed: ${e.message}` }] });
    }
    s.cents += 4;
    if (outcome) {
      emit(s, { type: "session.status_idle", stop_reason: { type: "end_turn" } });
      emit(s, { type: "span.outcome_evaluation_start", iteration: 0 });
      await sleep(400);
      emit(s, { type: "span.outcome_evaluation_end", result: "satisfied", iteration: 0, explanation: "<scorecard>\n1 | Stored | must | pass | The record is there.\n3 | Opening | 12 | 9 | The point comes in the second line.\n9 | Card headline | 10 | 10 | Short and not from the text.\n11 | Asked for | 20 | 18 | The tone is close.\n</scorecard>\nMove the main point into the first line." });
    }
    emit(s, { type: "session.status_idle", stop_reason: { type: "end_turn" } });
  }

  const files = [], attached = []; // what was uploaded, and what was put into a session
  const server = createServer(async (req, res) => {
    const path = req.url.split("?")[0];
    const reply = (body, code = 200) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
    let raw = "";
    for await (const chunk of req) raw += chunk;
    if (req.method === "POST" && path === "/v1/sessions") {
      const id = `sesn_${sessions.size + 1}`;
      const cap = Number(JSON.parse(raw || "{}").budget?.max_list_cost?.amount) || 0;
      sessions.set(id, { id, events: [], listeners: new Set(), n: 0, cents: 0, budget: cap, vault: JSON.parse(raw || "{}").vault_ids?.[0] });
      return reply({ id, type: "session" });
    }
    if (req.method === "POST" && path === "/v1/vaults") { const id = `vlt_${vaults.size + 1}`; vaults.set(id, ""); return reply({ id, type: "vault" }); }
    const held = /^\/v1\/vaults\/([^/]+)\/credentials$/.exec(path);
    if (req.method === "POST" && held) { vaults.set(held[1], JSON.parse(raw || "{}").auth?.token); return reply({ id: "vcrd_1", type: "vault_credential" }); }
    if (req.method === "GET" && path === "/stand-in/vaults") return reply({ vaults: vaults.size });
    if (req.method === "POST" && path.startsWith("/v1/files")) { files.push(raw.length); return reply({ id: `file_${files.length}`, type: "file", filename: "upload", size_bytes: raw.length }); }
    if (req.method === "POST" && path.endsWith("/resources")) { attached.push(JSON.parse(raw || "{}")); return reply({ id: `sesrsc_${attached.length}`, type: "file", ...JSON.parse(raw || "{}") }); }
    if (req.method === "GET" && path === "/stand-in/attached") return reply({ files: files.length, attached });
    if (req.method === "POST" && path === "/v1/messages") { // the check of a writing guide: one with REFUSE in it is refused
      const refused = raw.includes("REFUSE");
      return reply({ id: "msg_1", type: "message", role: "assistant", model: "stand-in", stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 },
        content: [{ type: "text", text: JSON.stringify({ accepted: !refused, reason: refused ? "A line asks for work other than writing." : "" }) }] });
    }
    const s = sessions.get(/^\/v1\/sessions\/([^/]+)/.exec(path)?.[1]);
    if (!s) return reply({ type: "error", error: { type: "not_found_error", message: "no session" } }, 404);
    const about = (x) => ({ id: x.id, usage: { list_cost: { amount: String(x.cents), currency: "USD" }, active_seconds: 5, input_tokens: x.cents * 100, cache_read_input_tokens: x.cents * 400 }, budget: x.budget ? { type: "limit", max_list_cost: { amount: String(x.budget), currency: "USD" } } : null });
    if (req.method === "POST" && !path.endsWith("/events")) { // an update of the session: its spending limit
      const cap = Number(JSON.parse(raw || "{}").budget?.max_list_cost?.amount);
      if (cap) s.budget = cap;
      return reply(about(s));
    }
    if (req.method === "POST") {
      const sent = (JSON.parse(raw || "{}").events ?? []).map((e) => {
        const ev = emit(s, e);
        if (e.type === "user.message") void run(s, e.content[0].text, false);
        if (e.type === "user.define_outcome") void run(s, e.description, true);
        return ev;
      });
      return reply({ data: sent });
    }
    if (path.endsWith("/stream")) {
      res.writeHead(200, { "content-type": "text/event-stream" });
      res.flushHeaders();
      const send = (e) => res.write(`event: message\ndata: ${JSON.stringify(e)}\n\n`);
      s.listeners.add(send);
      res.on("close", () => s.listeners.delete(send));
      return;
    }
    if (path.endsWith("/events")) return reply({ data: s.events, next_page: null });
    reply(about(s));
  });
  server.listen(port, "127.0.0.1");
  return () => { server.closeAllConnections(); server.close(); };
}
