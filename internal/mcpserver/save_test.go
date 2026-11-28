package mcpserver

import (
	"context"
	"maps"
	"strings"
	"testing"

	"github.com/modelcontextprotocol/go-sdk/mcp"
)

// A writer's answer is held to its kind's schema: anything missing, extra or over a limit is refused, with the reason,
// and nothing is saved. What fits is saved to the draft of that kind.
func TestTheSaveToolsAreHeldToTheirSchemas(t *testing.T) {
	r := newRig(t, stubFetcher{})
	if _, err := r.db.Exec(`INSERT INTO profiles (id, owner_id, data, position, updated_at) VALUES ('p', '', '{"id":"p","name":"P"}', 0, '')`); err != nil {
		t.Fatal(err)
	}
	cs := connect(t, r.deps)
	made := func(kind string) (string, any) {
		_, d := call(t, cs, "create_draft", map[string]any{"profileId": "p", "kind": kind})
		return d["id"].(string), d["revision"]
	}
	post, rev := made("post")
	good := map[string]any{"draftId": post, "revision": rev, "title": "Contracts", "body": "Short contracts cut breakages.",
		"hashtags": []any{"DataContracts"}, "altText": "A card.", "headline": "Contracts that fit", "note": "Led with the number."}
	refused := func(tool string, args map[string]any, want string) {
		t.Helper()
		res, err := cs.CallTool(context.Background(), &mcp.CallToolParams{Name: tool, Arguments: args})
		said := ""
		if err != nil {
			said = err.Error()
		} else if res.IsError {
			said = errText(res)
		}
		if said == "" || !strings.Contains(said, want) {
			t.Errorf("%s: wanted %q, got %q", tool, want, said)
		}
	}
	with := func(k string, v any) map[string]any {
		m := maps.Clone(good)
		if v == nil {
			delete(m, k)
		} else {
			m[k] = v
		}
		return m
	}
	for _, required := range []string{"draftId", "revision", "title", "body", "hashtags", "altText", "headline", "note"} {
		refused("save_post", with(required, nil), required)
	}
	refused("save_post", with("campaign", "x"), "campaign")
	refused("save_post", with("summary", "x"), "summary")
	refused("save_post", with("body", strings.Repeat("a", 3001)), "maxLength")
	refused("save_post", with("title", ""), "minLength")
	refused("save_post", with("hashtags", []any{"two words"}), "pattern")
	if d, _ := r.studio.GetDraft(context.Background(), post); d.Title == "Contracts" {
		t.Fatal("a refused answer was saved")
	}
	res, out := call(t, cs, "save_post", good)
	if res.IsError || out["title"] != "Contracts" || out["body"] != "Short contracts cut breakages." {
		t.Fatalf("%q %v", errText(res), out)
	}

	article, arev := made("article")
	whole := map[string]any{"draftId": article, "revision": arev, "title": "Contracts in eight weeks", "body": "## Why\n\nBecause.",
		"summary": "What changed.", "altText": "A card.", "headline": "Eight weeks", "note": "Kept it short."}
	refused("save_post", map[string]any{"draftId": article, "revision": arev, "title": "T", "body": "B", "hashtags": []any{}, "altText": "A", "headline": "H", "note": "N"}, "not the kind")
	if res, out := call(t, cs, "save_article", whole); res.IsError || out["summary"] != "What changed." {
		t.Fatalf("%q %v", errText(res), out)
	}

	greeting, grev := made("post")
	wish := map[string]any{"draftId": greeting, "revision": grev, "occasion": "diwali", "title": "Diwali greeting", "body": "Happy Diwali.",
		"hashtags": []any{}, "altText": "A card.", "headline": "Happy Diwali", "headlineOptions": []any{"Bright Diwali", "With light"}, "note": "Use Diyas."}
	one := maps.Clone(wish)
	one["headlineOptions"] = []any{"Only one"}
	refused("save_greeting", one, "minItems")
	odd := maps.Clone(wish)
	odd["occasion"] = "holi"
	refused("save_greeting", odd, "enum")
	if res, out := call(t, cs, "save_greeting", wish); res.IsError || out["title"] != "Diwali greeting" {
		t.Fatalf("%q %v", errText(res), out)
	}
}
