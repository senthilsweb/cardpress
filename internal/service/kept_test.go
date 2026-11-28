package service

import (
	"context"
	"testing"
	"time"

	"github.com/senthilsweb/cardpress/internal/agent"
)

// What a conversation cost is still on the dashboard after the conversation is deleted, under the name it had; and a
// post that went out is still counted after it is deleted from the library.
func TestWhatHappenedStaysCounted(t *testing.T) {
	spy := &spyAgent{}
	spy.out = agent.Output{Reply: "Done.", Usage: &agent.Usage{TotalCents: 42, ActiveSeconds: 3}}
	c, ctx := newChat(t, spy, &fakeFetcher{}), context.Background()
	if _, err := c.db.Exec(`INSERT INTO profiles (id, owner_id, data, position, updated_at) VALUES ('p', '', '{}', 0, '')`); err != nil {
		t.Fatal(err)
	}
	conv, err := c.Start(ctx, "p", "", pasted)
	if err != nil {
		t.Fatal(err)
	}
	_, emit := collect()
	if err := c.Send(ctx, conv.ID, "Go on", emit); err != nil {
		t.Fatal(err)
	}
	lib := NewLibrary(c.db)
	figures := func() Dashboard {
		t.Helper()
		d, err := lib.Dashboard(ctx, DashboardQuery{ProfileID: "p"}, c.now())
		if err != nil {
			t.Fatal(err)
		}
		return d
	}
	if d := figures(); d.Usage.CostCents != 42 || len(d.Usage.Largest) != 1 || d.Usage.Largest[0].Deleted {
		t.Fatalf("%+v", d.Usage)
	}
	if err := c.Delete(ctx, conv.ID); err != nil {
		t.Fatal(err)
	}
	d := figures()
	if d.Usage.CostCents != 42 || d.Usage.Replies != 1 || len(d.Usage.Largest) != 1 || !d.Usage.Largest[0].Deleted || d.Usage.Largest[0].Title == "" {
		t.Fatalf("the cost went with the conversation: %+v", d.Usage)
	}

	now := c.now().UTC().Format(time.RFC3339)
	for id, status := range map[string]string{"sent": JobPublished, "failed": JobFailed} {
		if _, err := c.db.Exec(`INSERT INTO publish_jobs (id, profile_id, status, body, image, created_at, updated_at, published_at) VALUES (?, 'p', ?, 'A post that went out.', x'00', ?, '', ?)`, id, status, now, now); err != nil {
			t.Fatal(err)
		}
	}
	if d = figures(); d.Posts.Total != 2 || d.Posts.Published != 1 || d.Posts.Removed != 0 {
		t.Fatalf("%+v", d.Posts)
	}
	pub := NewPublisher(c.db, nil, nil, time.Minute)
	for _, id := range []string{"sent", "failed"} {
		if err := pub.Delete(ctx, id); err != nil {
			t.Fatal(err)
		}
	}
	// the published one is still counted; the one that never went out is not
	if d = figures(); d.Posts.Total != 1 || d.Posts.Published != 0 || d.Posts.Removed != 1 {
		t.Fatalf("%+v", d.Posts)
	}
}
