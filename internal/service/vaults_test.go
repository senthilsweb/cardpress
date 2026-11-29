package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"testing"

	"github.com/senthilsweb/cardpress/internal/agent"
)

// personalAgent is a spy that makes vaults and starts sessions with them.
type personalAgent struct {
	spyAgent
	vaults []string // the token each vault was made with
	with   []string // the vault each session was started with
	broken bool
}

func (a *personalAgent) NewVault(_ context.Context, _, token string) (string, error) {
	if a.broken {
		return "", errors.New("no")
	}
	a.vaults = append(a.vaults, token)
	return fmt.Sprintf("vlt-%d", len(a.vaults)), nil
}
func (a *personalAgent) Tiers() []agent.Tier { return []agent.Tier{{ID: "standard", Name: "Standard"}} }
func (a *personalAgent) CreateSessionOn(ctx context.Context, _ string) (string, error) {
	a.with = append(a.with, "")
	return a.CreateSession(ctx)
}
func (a *personalAgent) CreateSessionWith(ctx context.Context, _, vault string) (string, error) {
	a.with = append(a.with, vault)
	return a.CreateSession(ctx)
}

// Each person chats as themselves: a vault and a key are made on their first message and used again after; the key is
// not among their own, and cannot be revoked by them; an editor and a writer use their own brands only; and a
// conversation that was started with the server's vault is only the administrator's to continue.
func TestEachPersonChatsAsThemselves(t *testing.T) {
	spy := &personalAgent{}
	spy.out.Reply = "Done."
	c := newChat(t, spy, &fakeFetcher{})
	accounts := NewAccounts(c.db, AccountsOptions{})
	studio := New(c.db)
	c.Studio, c.Keys, c.OwnBrandsOnly = studio, accounts, true
	system := context.Background()
	person := func(email, role string) (User, context.Context) {
		t.Helper()
		u, err := accounts.Add(system, AdminCreateInput{SignupInput: SignupInput{Email: email, Password: "correct horse battery", FirstName: "A", LastName: "B"}, Role: role})
		if err != nil {
			t.Fatal(err)
		}
		return u, WithPrincipal(system, Principal{User: &u})
	}
	_, admin := person("admin@example.com", RoleAdmin)
	editor, asEditor := person("ed@example.com", RoleEditor)
	writer, asWriter := person("wri@example.com", RoleWriter)
	for id, owner := range map[string]string{"ed": editor.ID, "wr": writer.ID} {
		if _, err := c.db.Exec(`INSERT INTO profiles (id, owner_id, data, position, updated_at) VALUES (?, ?, '{}', 0, '')`, id, owner); err != nil {
			t.Fatal(err)
		}
	}
	if !c.Personal() {
		t.Fatal("not personal")
	}
	_, emit := collect()
	say := func(ctx context.Context, conv string) error { return c.Send(ctx, conv, "Write something.", emit) }

	mine, err := c.Start(asEditor, "ed", "", pasted)
	if err != nil {
		t.Fatal(err)
	}
	for range 2 {
		if err := say(asEditor, mine.ID); err != nil {
			t.Fatal(err)
		}
	}
	theirs, _ := c.Start(asWriter, "wr", "", pasted)
	if err := say(asWriter, theirs.ID); err != nil {
		t.Fatal(err)
	}
	if len(spy.vaults) != 2 || strings.Join(spy.with, ",") != "vlt-1,vlt-2" {
		t.Fatalf("one vault each, one session each: %v %v", spy.vaults, spy.with)
	}
	for i, who := range []User{editor, writer} {
		u, id, _, err := accounts.AuthenticateKey(system, spy.vaults[i])
		if err != nil || u.ID != who.ID {
			t.Fatalf("the vault's key acts as %s: %v %v", who.Email, u.Email, err)
		}
		if keys, _ := accounts.Keys(system, who.ID); len(keys) != 0 {
			t.Fatalf("the assistant's key is listed: %+v", keys)
		}
		if err := accounts.RevokeKey(system, who.ID, id); !errors.Is(err, ErrNotFound) {
			t.Fatalf("a person ended the assistant's key: %v", err)
		}
	}
	// nobody works in another person's brand, the administrator included
	for _, ctx := range []context.Context{asWriter, admin} {
		if err := say(ctx, mine.ID); err == nil {
			t.Fatal("a message in another person's brand")
		}
	}
	// a session left over from the server's own vault is started again as the person writing, and told what went before
	if _, err := c.db.Exec(`UPDATE conversations SET session_user = '' WHERE id = ?`, mine.ID); err != nil {
		t.Fatal(err)
	}
	if err := say(asEditor, mine.ID); err != nil {
		t.Fatal(err)
	}
	last := spy.inputs[len(spy.inputs)-1]
	if got := spy.with[len(spy.with)-1]; got != "vlt-1" || !last.Restarted {
		t.Fatalf("%q restarted=%v", got, last.Restarted)
	}
	if reply, _ := c.Get(asEditor, mine.ID); strings.Contains(reply.Messages[len(reply.Messages)-1].Content, restartNote) {
		t.Fatal("a switch was told as a lost session")
	}
}

// A vault that cannot be made says so, and leaves no key behind.
func TestAVaultThatCannotBeMade(t *testing.T) {
	spy := &personalAgent{broken: true}
	c := newChat(t, spy, &fakeFetcher{})
	accounts := NewAccounts(c.db, AccountsOptions{})
	c.Keys = accounts
	u, err := accounts.Add(context.Background(), AdminCreateInput{SignupInput: SignupInput{Email: "a@example.com", Password: "correct horse battery", FirstName: "A", LastName: "B"}, Role: RoleEditor})
	if err != nil {
		t.Fatal(err)
	}
	ctx := WithPrincipal(context.Background(), Principal{User: &u})
	if _, _, err := c.vaultFor(ctx); err == nil || !strings.Contains(err.Error(), "could not be set up") {
		t.Fatalf("%v", err)
	}
	var live int
	if err := c.db.QueryRow(`SELECT COUNT(*) FROM api_keys WHERE revoked_at = ''`).Scan(&live); err != nil || live != 0 {
		t.Fatalf("%d keys left, %v", live, err)
	}
}
