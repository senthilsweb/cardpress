package service

import (
	"context"
	"database/sql"
	"errors"
)

// TierInfo is a tier as the settings show it: what it is called, which model does what, and whether the assistant
// offers it. The names and models come from the database (assistant_tiers); what can be chosen from the assistant.
type TierInfo struct {
	ID      string      `json:"id"`
	Name    string      `json:"name"`
	About   string      `json:"about,omitempty"`
	Offered bool        `json:"offered"`
	Models  []RoleModel `json:"models"`
}

// RoleModel is who does a part of the work ("coordinator", "post", "article", "greeting", or the assistant's own words
// for a tier the database does not know) and the model's name.
type RoleModel struct {
	Role  string `json:"role"`
	Model string `json:"model"`
}

// TierList is every tier the database knows, in its order, and any other the assistant offers.
func (c *Chat) TierList(ctx context.Context) ([]TierInfo, error) {
	out := []TierInfo{}
	rows, err := c.db.QueryContext(ctx, `SELECT id, name, about FROM assistant_tiers ORDER BY position, id`)
	if err != nil {
		return nil, err
	}
	at := map[string]int{}
	for rows.Next() {
		t := TierInfo{Models: []RoleModel{}}
		if err := rows.Scan(&t.ID, &t.Name, &t.About); err != nil {
			rows.Close()
			return nil, err
		}
		at[t.ID] = len(out)
		out = append(out, t)
	}
	if err := closeRows(rows); err != nil {
		return nil, err
	}
	rows, err = c.db.QueryContext(ctx, `SELECT t.tier_id, t.role, COALESCE(m.name, t.model_id) FROM assistant_tier_models t
		LEFT JOIN assistant_models m ON m.id = t.model_id
		ORDER BY t.tier_id, CASE t.role WHEN 'coordinator' THEN 1 WHEN 'post' THEN 2 WHEN 'article' THEN 3 WHEN 'greeting' THEN 4 ELSE 5 END, t.role`)
	if err != nil {
		return nil, err
	}
	for rows.Next() {
		var tier string
		var m RoleModel
		if err := rows.Scan(&tier, &m.Role, &m.Model); err != nil {
			rows.Close()
			return nil, err
		}
		if i, ok := at[tier]; ok {
			out[i].Models = append(out[i].Models, m)
		}
	}
	if err := closeRows(rows); err != nil {
		return nil, err
	}
	for _, offered := range c.Tiers() {
		i, known := at[offered.ID]
		if !known {
			i = len(out)
			out = append(out, TierInfo{ID: offered.ID, Name: offered.Name, Models: []RoleModel{}})
		}
		out[i].Offered = true
		if len(out[i].Models) == 0 {
			for _, m := range offered.Models {
				out[i].Models = append(out[i].Models, RoleModel{Role: m.Role, Model: m.Model})
			}
		}
	}
	return out, nil
}

// guideDefault is the guide a brand starts from for one kind; empty when the database holds none.
func (c *Chat) guideDefault(ctx context.Context, kind string) (string, error) {
	var body string
	err := c.db.QueryRowContext(ctx, `SELECT body FROM assistant_guide_defaults WHERE kind = ?`, kind).Scan(&body)
	if errors.Is(err, sql.ErrNoRows) {
		return "", nil
	}
	return body, err
}
