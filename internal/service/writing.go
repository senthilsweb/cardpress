package service

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"slices"

	"github.com/senthilsweb/cardpress/internal/agent"
	"github.com/senthilsweb/cardpress/internal/content"
)

// KindGreeting is a seasonal greeting: a way of writing, saved as a post.
const KindGreeting = "greeting"

const (
	maxRequestSources = 50
	maxSourceTitle    = 300
)

// writingRequest is the job CardPress sends for one item. Its JSON must fit the kind's request schema.
type writingRequest struct {
	Kind           string   `json:"kind"`
	DraftID        string   `json:"draftId"`
	ConversationID string   `json:"conversationId"`
	Ask            string   `json:"ask"`
	FirstDraft     bool     `json:"firstDraft"`
	Sources        []string `json:"sources"`
	Audience       string   `json:"audience,omitempty"`
	Topic          string   `json:"topic,omitempty"`
	ReviewNotes    string   `json:"reviewNotes,omitempty"`
}

// contracted says the assistant's agents work to the writing contracts.
func (c *Chat) contracted() bool {
	a, ok := c.agent.(agent.Contracted)
	return ok && a.Contracts()
}

// requests builds, checks and keeps the writing job of each ticked kind. greeting says the post is to be a greeting.
func (c *Chat) requests(ctx context.Context, st *agent.Studio, req ChatRequest, greeting bool) error {
	titles := []string{}
	for _, s := range req.sources {
		if len(titles) < maxRequestSources {
			titles = append(titles, clip(s, maxSourceTitle))
		}
	}
	for _, kind := range st.Write {
		draft := st.PostID
		if kind == KindArticle {
			draft = st.ArticleID
		}
		d, err := c.Studio.GetDraft(ctx, draft)
		if err != nil {
			return err
		}
		w := writingRequest{Kind: kind, DraftID: d.ID, ConversationID: st.ConversationID, Ask: req.ask, FirstDraft: DraftText(d.Doc) == "",
			Sources: titles, Audience: d.Audience, Topic: d.Topic, ReviewNotes: d.ReviewNotes}
		if greeting && kind == KindPost {
			w.Kind = KindGreeting
		}
		if err := content.CheckWriting(w.Kind, "request", w); err != nil {
			return fmt.Errorf("the writing request for %s does not fit its schema: %w", d.ID, err)
		}
		b, err := json.Marshal(w)
		if err != nil {
			return err
		}
		if _, err := c.db.ExecContext(ctx, `INSERT INTO writing_requests (draft_id, conversation_id, kind, data, created_at) VALUES (?, ?, ?, ?, ?)
			ON CONFLICT (draft_id) DO UPDATE SET conversation_id = excluded.conversation_id, kind = excluded.kind, data = excluded.data, created_at = excluded.created_at`,
			d.ID, st.ConversationID, w.Kind, string(b), c.stamp()); err != nil {
			return err
		}
		st.Requests = append(st.Requests, agent.WritingRequest{Kind: w.Kind, DraftID: d.ID, Data: string(b)})
	}
	return nil
}

// WritingRequest is the job last sent for a draft, as JSON; nil when none was. The caller has checked that the draft may
// be seen.
func (c *Chat) WritingRequest(ctx context.Context, draftID string) (map[string]any, error) {
	var raw string
	err := c.db.QueryRowContext(ctx, `SELECT data FROM writing_requests WHERE draft_id = ?`, draftID).Scan(&raw)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var out map[string]any
	if err := json.Unmarshal([]byte(raw), &out); err != nil {
		return nil, err
	}
	return out, nil
}

// greetingTicked says a greeting was asked for. It is written as the post, so it takes the post's place.
func greetingTicked(write []string) bool { return slices.Contains(write, KindGreeting) }
