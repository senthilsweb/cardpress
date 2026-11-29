package service

import (
	"context"
	"errors"
	"strings"
	"testing"

	"github.com/senthilsweb/cardpress/internal/agent"
)

// Each person has a monthly amount for the brands that have none of their own, across all of those brands; a brand with
// its own amount is held to that instead; and an administrator can change the amount or take it away.
func TestEachPersonsAmount(t *testing.T) {
	spy := &spyAgent{}
	spy.out = agent.Output{Reply: "Done.", Usage: &agent.Usage{TotalCents: 600}}
	c := newChat(t, spy, &fakeFetcher{})
	c.PersonCents = 1000
	for _, id := range []string{"a", "b", "own"} {
		if _, err := c.db.Exec(`INSERT INTO profiles (id, owner_id, data, position, updated_at) VALUES (?, 'u1', '{}', 0, '')`, id); err != nil {
			t.Fatal(err)
		}
	}
	system := context.Background()
	me := WithPrincipal(system, Principal{User: &User{ID: "u1", Email: "u1@example.com", Roles: []string{RoleEditor}}})
	if _, err := c.SetBrandAssistant(system, "own", BrandAssistant{Tier: "standard", Rounds: 3, MonthCents: 5000, AlertPercent: 80}); err != nil {
		t.Fatal(err)
	}
	var notices []string
	say := func(brand string) error {
		t.Helper()
		conv, err := c.Start(me, brand, "", pasted)
		if err != nil {
			t.Fatal(err)
		}
		return c.Send(me, conv.ID, "Write.", func(e ChatEvent) {
			if e.Name == "notice" {
				notices = append(notices, e.Data.(map[string]string)["text"])
			}
		})
	}
	left := func(brand string) any {
		t.Helper()
		n, err := c.allowance(me, brand)
		if err != nil {
			return err.Error()
		}
		if n == nil {
			return "none"
		}
		return *n
	}
	if got := left("a"); got != 1000 {
		t.Fatalf("to start with: %v", got)
	}
	if err := say("a"); err != nil {
		t.Fatal(err)
	}
	if got := left("b"); got != 400 {
		t.Fatalf("one amount across the person's brands: %v", got)
	}
	if err := say("b"); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(strings.Join(notices, " "), "You have used up your assistant budget") {
		t.Fatalf("%v", notices)
	}
	if err := say("a"); !errors.Is(err, ErrBudget) || !strings.Contains(err.Error(), personUsedUp) {
		t.Fatalf("%v", err)
	}
	// the brand with its own amount goes on, and what it costs does not count against the person
	if err := say("own"); err != nil {
		t.Fatal(err)
	}
	if b, _ := c.personBudget(me, "u1"); b.SpentCents != 1200 {
		t.Fatalf("%+v", b)
	}
	// someone else has their own amount; nobody signed in has none
	other := WithPrincipal(system, Principal{User: &User{ID: "u2", Roles: []string{RoleAdmin}}})
	if n, err := c.allowance(other, "a"); err != nil || n == nil || *n != 1000 {
		t.Fatalf("%v %v", n, err)
	}
	if n, err := c.allowance(system, "a"); err != nil || n != nil {
		t.Fatalf("%v %v", n, err)
	}
	if _, err := c.SetAssistant(system, AssistantSettings{PersonCents: 2000}); err != nil {
		t.Fatal(err)
	}
	if got := left("a"); got != 800 {
		t.Fatalf("raised: %v", got)
	}
	if _, err := c.SetAssistant(system, AssistantSettings{}); err != nil {
		t.Fatal(err)
	}
	if got := left("a"); got != "none" {
		t.Fatalf("taken away: %v", got)
	}
	if _, err := c.SetAssistant(system, AssistantSettings{PersonCents: -1}); !errors.Is(err, ErrInvalid) {
		t.Fatal(err)
	}
}
