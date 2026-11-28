package service

import (
	"context"
	"testing"

	"github.com/senthilsweb/cardpress/internal/agent"
)

// A reply's verdicts are kept against their drafts; the newest one is what a draft shows; the summary counts them; and
// they stay when the draft is deleted.
func TestChecksAreKept(t *testing.T) {
	c, ctx := newChat(t, &spyAgent{}, &fakeFetcher{}), context.Background()
	s := New(c.db)
	if _, err := c.db.Exec(`INSERT INTO profiles (id, owner_id, data, position, updated_at) VALUES ('p', '', '{}', 0, '')`); err != nil {
		t.Fatal(err)
	}
	post, _ := s.NewAssistantDraft(ctx, "p", KindPost)
	article, _ := s.NewAssistantDraft(ctx, "p", KindArticle)
	st := &agent.Studio{ProfileID: "p", ConversationID: "c", PostID: post.ID, ArticleID: article.ID}
	n := func(v int) *int { return &v }
	keep := func(k ...agent.Check) {
		t.Helper()
		if err := c.keepChecks(ctx, st, k); err != nil {
			t.Fatal(err)
		}
	}
	keep(agent.Check{Kind: "post", Round: 1, Score: n(70), PassMark: 80, Note: "Slow opening.", Items: []agent.CheckItem{{N: 3, Name: "Opening", Points: 12, Got: 6}}})
	keep(agent.Check{Kind: "post", Round: 2, Passed: true, Score: n(90), PassMark: 80}, agent.Check{Kind: "article", Round: 1})
	list, err := c.Checks(ctx, "p")
	if err != nil || len(list) != 2 {
		t.Fatalf("%v %+v", err, list)
	}
	byDraft := map[string]DraftCheck{}
	for _, k := range list {
		byDraft[k.DraftID] = k
	}
	if k := byDraft[post.ID]; !k.Passed || k.Score == nil || *k.Score != 90 || k.Round != 2 {
		t.Fatalf("the newest verdict: %+v", k)
	}
	if k := byDraft[article.ID]; k.Passed || k.Score != nil {
		t.Fatalf("%+v", k)
	}
	for _, id := range []string{"p", ""} {
		sum, err := c.CheckSummary(ctx, id)
		if err != nil || sum.Graded != 2 || sum.Passed != 1 || sum.Average == nil || *sum.Average != 90 || len(sum.Recent) != 2 {
			t.Fatalf("%q: %v %+v", id, err, sum)
		}
	}
	if err := s.DeleteDraft(ctx, post.ID); err != nil {
		t.Fatal(err)
	}
	// a deleted draft's verdict stays, marked, and the figures do not move
	list, _ = c.Checks(ctx, "p")
	sum, _ := c.CheckSummary(ctx, "p")
	gone := 0
	for _, k := range list {
		if k.Deleted {
			gone++
		}
	}
	if len(list) != 2 || gone != 1 || sum.Graded != 2 || sum.Average == nil || *sum.Average != 90 {
		t.Fatalf("%+v %+v", list, sum)
	}
}
