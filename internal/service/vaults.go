package service

import (
	"context"
	"database/sql"
	"errors"

	"github.com/senthilsweb/cardpress/internal/agent"
)

// AssistantKeys makes and ends the keys the assistant acts as people with.
type AssistantKeys interface {
	AssistantKey(ctx context.Context, userID string) (id, secret string, err error)
	EndKey(ctx context.Context, keyID string) error
}

// Personal says the assistant acts as whoever is chatting, so anyone who may write can use it in the brands they see.
func (c *Chat) Personal() bool {
	_, ok := c.agent.(agent.Personal)
	return ok && c.Keys != nil
}

// vaultFor is the vault the assistant uses to act as the caller: the person's own, made the first time they chat. It
// is empty when nobody is signed in or the assistant has only its own vault.
func (c *Chat) vaultFor(ctx context.Context) (userID, vault string, err error) {
	p, ok := PrincipalFrom(ctx)
	personal, can := c.agent.(agent.Personal)
	if !ok || p.User == nil || !can || c.Keys == nil {
		return "", "", nil
	}
	userID = p.User.ID
	c.vaults.Lock() // one at a time: two first messages must not make two vaults
	defer c.vaults.Unlock()
	err = c.db.QueryRowContext(ctx, `SELECT vault_id FROM assistant_vaults WHERE user_id = ?`, userID).Scan(&vault)
	if err == nil || !errors.Is(err, sql.ErrNoRows) {
		return userID, vault, err
	}
	keyID, secret, err := c.Keys.AssistantKey(ctx, userID)
	if err != nil {
		return "", "", err
	}
	vault, err = personal.NewVault(ctx, "CardPress "+userID, secret)
	if err != nil {
		_ = c.Keys.EndKey(context.WithoutCancel(ctx), keyID) // a key nothing holds is ended
		return "", "", agentErr("The agent could not be set up for you: %v", err)
	}
	if _, err = c.db.ExecContext(ctx, `INSERT INTO assistant_vaults (user_id, vault_id, key_id, created_at) VALUES (?, ?, ?, ?)`, userID, vault, keyID, c.stamp()); err != nil {
		return "", "", err
	}
	recordEvent(ctx, c.db, c.stamp(), EventAssistantKey, p.User.Email, "a key for the assistant to act as this person")
	return userID, vault, nil
}
