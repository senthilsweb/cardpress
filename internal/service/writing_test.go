package service

import (
	"context"
	"encoding/json"
	"strings"
	"testing"

	"github.com/senthilsweb/cardpress/internal/content"
)

type contractedAgent struct{ spyAgent }

func (*contractedAgent) Contracts() bool { return true }

// Each kind has a request and a response schema that CardPress can read, refuses other fields, and its limits are no
// looser than the server's; each has its limits in plain words.
func TestTheWritingContracts(t *testing.T) {
	for _, kind := range content.WritingKinds {
		for _, half := range []string{"request", "response"} {
			s, err := content.WritingSchema(kind, half)
			if err != nil {
				t.Fatal(err)
			}
			if _, err := s.Resolve(nil); err != nil {
				t.Fatalf("%s %s: %v", kind, half, err)
			}
			if s.AdditionalProperties == nil || len(s.Required) == 0 {
				t.Errorf("%s %s is not strict", kind, half)
			}
			if half != "response" {
				continue
			}
			item := KindPost
			if kind == "article" {
				item = KindArticle
			}
			for name, p := range s.Properties {
				field, ok := content.Server[name]
				if !ok || p.MaxLength == nil {
					continue
				}
				most := field.MaxLength
				if by := field.ByKind[item]; by > 0 {
					most = by
				}
				if most > 0 && *p.MaxLength > most {
					t.Errorf("%s.%s allows %d, the server %d", kind, name, *p.MaxLength, most)
				}
			}
		}
		if len(content.WritingLimits()[kind]) == 0 {
			t.Errorf("no limits in words for %s", kind)
		}
	}
}

// A message's writing jobs are built to their schemas, kept for the writers, and gone with the conversation.
func TestTheWritingRequests(t *testing.T) {
	spy := &contractedAgent{}
	spy.out.Reply = "Done."
	c, ctx := newChat(t, spy, &fakeFetcher{}), context.Background()
	studio := New(c.db)
	c.Studio = studio
	if _, err := c.db.Exec(`INSERT INTO profiles (id, owner_id, data, position, updated_at) VALUES ('p', '', '{}', 0, '')`); err != nil {
		t.Fatal(err)
	}
	conv, err := c.Start(ctx, "p", "", pasted)
	if err != nil {
		t.Fatal(err)
	}
	_, emit := collect()
	say := func(words string, write ...string) {
		t.Helper()
		if err := c.SendWith(ctx, conv.ID, words, ChatRequest{Write: write}, emit); err != nil {
			t.Fatal(err)
		}
	}
	say("Wish our readers a happy Diwali.", "greeting")
	st := spy.inputs[len(spy.inputs)-1].Studio
	if len(st.Requests) != 1 || st.Requests[0].Kind != "greeting" || strings.Join(st.Write, ",") != "post" || st.PostID == "" {
		t.Fatalf("%+v", st)
	}
	got, err := c.WritingRequest(ctx, st.PostID)
	if err != nil || got["kind"] != "greeting" || got["ask"] != "Wish our readers a happy Diwali." || got["firstDraft"] != true || got["draftId"] != st.PostID {
		t.Fatalf("%v %v", err, got)
	}
	if err := content.CheckWriting("greeting", "request", got); err != nil {
		t.Fatal(err)
	}
	say("Now the post and the article.", "post", "article")
	var kinds []string
	for _, r := range spy.inputs[len(spy.inputs)-1].Studio.Requests {
		var v map[string]any
		if err := json.Unmarshal([]byte(r.Data), &v); err != nil || content.CheckWriting(r.Kind, "request", v) != nil {
			t.Fatalf("%s: %v", r.Data, err)
		}
		kinds = append(kinds, r.Kind)
	}
	if strings.Join(kinds, ",") != "post,article" {
		t.Fatalf("%v", kinds)
	}
	if got, _ = c.WritingRequest(ctx, st.PostID); got["kind"] != "post" {
		t.Fatalf("the newest job is the one read: %v", got)
	}
	if err := c.Delete(ctx, conv.ID); err != nil {
		t.Fatal(err)
	}
	if got, _ = c.WritingRequest(ctx, st.PostID); got != nil {
		t.Fatalf("the words stayed: %v", got)
	}
}
