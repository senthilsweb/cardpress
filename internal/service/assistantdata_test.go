package service

import (
	"context"
	"strings"
	"testing"

	"github.com/senthilsweb/cardpress/internal/agent"
)

// Every tier of the database is listed with its models; only those the assistant offers can be chosen; and a tier the
// database does not know is shown as the assistant describes it.
func TestTheTierList(t *testing.T) {
	spy := &tieredAgent{tiers: []agent.Tier{{ID: "standard", Name: "Plain"}, {ID: "own", Name: "Own", Models: []agent.TierModel{{Role: "Coordinator", Model: "some-model"}}}}}
	c := newChat(t, spy, &fakeFetcher{})
	got, err := c.TierList(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	var said []string
	for _, x := range got {
		line := x.Name
		if x.Offered {
			line += "*"
		}
		for _, m := range x.Models {
			line += " " + m.Role + "=" + m.Model
		}
		said = append(said, line)
	}
	want := []string{
		"Standard* coordinator=Claude Haiku 5.5 post=Claude Haiku 5.5 article=Claude Sonnet 5.5 greeting=Claude Haiku 5.5",
		"Strong coordinator=Claude Sonnet 5.5 post=Claude Sonnet 5.5 article=Claude Opus 5.5 greeting=Claude Sonnet 5.5",
		"Best coordinator=Claude Opus 5.5 post=Claude Opus 5.5 article=Claude Opus 5.5 greeting=Claude Opus 5.5",
		"Own* Coordinator=some-model",
	}
	if strings.Join(said, "\n") != strings.Join(want, "\n") {
		t.Fatalf("%s", strings.Join(said, "\n"))
	}
}

// The database's default guides are there even for an assistant that brings no house style, which a brand can save with changes; its
// writers are said not to read guides yet.
func TestTheDefaultGuides(t *testing.T) {
	c, ctx := newChat(t, &spyAgent{}, &fakeFetcher{}), context.Background()
	if _, err := c.db.Exec(`INSERT INTO profiles (id, owner_id, data, position, updated_at) VALUES ('p', '', '{"name":"Acme"}', 0, '')`); err != nil {
		t.Fatal(err)
	}
	v, err := c.Guides(ctx, "p")
	if err != nil || v.Followed {
		t.Fatalf("%v %+v", err, v)
	}
	for _, g := range v.Guides {
		if g.Ours == "" || g.Body != "" {
			t.Fatalf("%s: %q %q", g.Kind, g.Ours, g.Body)
		}
		if _, err := cleanGuide(g.Ours + "\n- One line of ours."); err != nil {
			t.Errorf("the default %s guide cannot be saved with a change: %v", g.Kind, err)
		}
	}
	guided := newChat(t, &guidedAgent{}, &fakeFetcher{})
	if _, err := guided.db.Exec(`INSERT INTO profiles (id, owner_id, data, position, updated_at) VALUES ('p', '', '{}', 0, '')`); err != nil {
		t.Fatal(err)
	}
	if _, err := guided.db.Exec(`DELETE FROM assistant_guide_defaults WHERE kind = 'post'`); err != nil {
		t.Fatal(err)
	}
	// the assistant's own is shown only where the database has none
	if v, err = guided.Guides(ctx, "p"); err != nil || !v.Followed || v.Guides[0].Ours != "Our style." || !strings.HasPrefix(v.Guides[1].Ours, "# Writing guide") {
		t.Fatalf("%v %+v", err, v)
	}
}
