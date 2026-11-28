package service

import (
	"context"
	"encoding/json"

	"github.com/senthilsweb/cardpress/internal/agent"
)

// DraftCheck is the grader's newest verdict on a draft.
type DraftCheck struct {
	DraftID   string `json:"draftId"`
	ProfileID string `json:"profileId"`
	Kind      string `json:"kind"`
	Title     string `json:"title,omitempty"`
	// Deleted says the draft is gone; its verdict is kept.
	Deleted  bool              `json:"deleted,omitempty"`
	Score    *int              `json:"score,omitempty"`
	PassMark int               `json:"passMark,omitempty"`
	Passed   bool              `json:"passed"`
	Round    int               `json:"round,omitempty"`
	Note     string            `json:"note,omitempty"`
	Items    []agent.CheckItem `json:"items,omitempty"`
	At       string            `json:"at"`
}

// keepChecks records the verdicts of a reply against the drafts they were about.
func (c *Chat) keepChecks(ctx context.Context, st *agent.Studio, checks []agent.Check) error {
	if st == nil {
		return nil
	}
	for _, k := range checks {
		draft := st.PostID
		if k.Kind == KindArticle {
			draft = st.ArticleID
		}
		if draft == "" {
			continue
		}
		items, err := json.Marshal(k.Items)
		if err != nil {
			return err
		}
		if k.Items == nil {
			items = []byte("[]")
		}
		var score any
		if k.Score != nil {
			score = *k.Score
		}
		if _, err := c.db.ExecContext(ctx, `INSERT INTO draft_checks (id, draft_id, conversation_id, profile_id, kind, title, score, pass_mark, passed, round, note, items, created_at)
			VALUES (?, ?, ?, ?, ?, COALESCE((SELECT title FROM drafts WHERE id = ?), ''), ?, ?, ?, ?, ?, ?, ?)`,
			newID(), draft, st.ConversationID, st.ProfileID, k.Kind, draft, score, k.PassMark, boolInt(k.Passed), k.Round, k.Note, string(items), c.stamp()); err != nil {
			return err
		}
	}
	return nil
}

const newestChecks = `SELECT k.draft_id, k.profile_id, k.kind, COALESCE(d.title, k.title), d.id IS NULL, k.score, k.pass_mark, k.passed, k.round, k.note, k.items, k.created_at
	FROM draft_checks k LEFT JOIN drafts d ON d.id = k.draft_id
	WHERE k.id = (SELECT id FROM draft_checks WHERE draft_id = k.draft_id ORDER BY created_at DESC, id DESC LIMIT 1)`

func (c *Chat) scanChecks(ctx context.Context, query string, args ...any) ([]DraftCheck, error) {
	rows, err := c.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	out := []DraftCheck{}
	for rows.Next() {
		var k DraftCheck
		var passed int
		var items string
		if err := rows.Scan(&k.DraftID, &k.ProfileID, &k.Kind, &k.Title, &k.Deleted, &k.Score, &k.PassMark, &passed, &k.Round, &k.Note, &items, &k.At); err != nil {
			rows.Close()
			return nil, err
		}
		k.Passed = passed != 0
		_ = json.Unmarshal([]byte(items), &k.Items) // a card that cannot be read is shown without its lines
		out = append(out, k)
	}
	return out, closeRows(rows)
}

// Checks are the newest verdict on each of a brand's drafts, newest first, for someone who may see the brand.
func (c *Chat) Checks(ctx context.Context, profileID string) ([]DraftCheck, error) {
	if err := brandVisible(ctx, c.db, profileID); err != nil {
		return nil, err
	}
	return c.scanChecks(ctx, newestChecks+` AND k.profile_id = ? ORDER BY k.created_at DESC`, profileID)
}

// CheckSummary is how grading has gone over the brands a person may see.
type CheckSummary struct {
	// Graded is how many drafts have a verdict; Passed how many of those passed; Average the mean score of those with
	// a scorecard, nil when none has one.
	Graded  int          `json:"graded"`
	Passed  int          `json:"passed"`
	Average *int         `json:"average,omitempty"`
	Recent  []DraftCheck `json:"recent"`
}

// CheckSummary counts the newest verdicts of one brand, or of every brand the caller may see, and lists the latest few.
func (c *Chat) CheckSummary(ctx context.Context, profileID string) (CheckSummary, error) {
	var all []DraftCheck
	var err error
	if profileID != "" {
		all, err = c.Checks(ctx, profileID)
	} else {
		scope, args := brandScope(ctx)
		all, err = c.scanChecks(ctx, newestChecks+` AND k.profile_id IN (SELECT id FROM profiles WHERE archived_at IS NULL`+scope+`) ORDER BY k.created_at DESC`, args...)
	}
	if err != nil {
		return CheckSummary{}, err
	}
	s := CheckSummary{Graded: len(all), Recent: append([]DraftCheck{}, all...)}
	sum, scored := 0, 0
	for _, k := range all {
		if k.Passed {
			s.Passed++
		}
		if k.Score != nil {
			sum += *k.Score
			scored++
		}
	}
	if scored > 0 {
		avg := (sum + scored/2) / scored
		s.Average = &avg
	}
	if len(s.Recent) > 8 {
		s.Recent = s.Recent[:8]
	}
	for i := range s.Recent {
		s.Recent[i].Items, s.Recent[i].Note = nil, ""
	}
	return s, nil
}
