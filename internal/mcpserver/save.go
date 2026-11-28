package mcpserver

import (
	"context"
	"errors"

	"github.com/modelcontextprotocol/go-sdk/mcp"

	"github.com/senthilsweb/cardpress/internal/content"
	"github.com/senthilsweb/cardpress/internal/service"
)

// savedIn is the part of a writer's answer that is kept in the draft. Which fields each kind has, and which it must
// have, is the kind's response schema: the tool's input is checked against it before this is filled.
type savedIn struct {
	DraftID  string    `json:"draftId"`
	Revision int       `json:"revision"`
	Title    string    `json:"title"`
	Body     string    `json:"body"`
	Summary  *string   `json:"summary"`
	Hashtags *[]string `json:"hashtags"`
	AltText  string    `json:"altText"`
	Topic    *string   `json:"topic"`
}

var saveAbout = map[string]string{
	"post":     "Save a whole LinkedIn post to its draft: every required field, within the limits, and no other field.",
	"article":  "Save a whole article to its draft: every required field, within the limits, and no other field.",
	"greeting": "Save a whole seasonal greeting to its post draft: every required field, within the limits, and no other field.",
}

// addSave offers the save tool of one kind of writing. Its input schema is the kind's response schema, so a reply with
// anything missing, extra or over a limit is refused with the reason.
func addSave(s *mcp.Server, t tools, kind string, a *mcp.ToolAnnotations) {
	schema, err := content.WritingSchema(kind, "response")
	if err != nil {
		panic(err) // the schema is built into the program, and a test reads it
	}
	mcp.AddTool(s, &mcp.Tool{Name: "save_" + kind, Title: "Save the writing", Annotations: a, InputSchema: schema,
		Description: saveAbout[kind] + " revision is the one you read. The headline and the other options are not drawn on the card by this: report them. It publishes nothing."},
		func(ctx context.Context, _ *mcp.CallToolRequest, in savedIn) (*mcp.CallToolResult, writtenOut, error) {
			return t.save(ctx, kind, in)
		})
}

func (t tools) save(ctx context.Context, kind string, in savedIn) (*mcp.CallToolResult, writtenOut, error) {
	if err := mayWrite(ctx); err != nil {
		return nil, writtenOut{}, toolError(err)
	}
	before, err := t.draft(ctx, in.DraftID)
	if err != nil {
		return nil, writtenOut{}, toolError(err)
	}
	item := service.KindPost
	if kind == "article" {
		item = service.KindArticle
	}
	if before.Kind != item {
		return nil, writtenOut{}, errors.New("This draft is not the kind this tool saves: it is saved as " + before.Kind + ".")
	}
	d, eff, err := t.d.Writer.PatchDraft(ctx, in.DraftID, service.DraftPatch{Revision: in.Revision, Title: &in.Title, Body: &in.Body,
		Summary: in.Summary, Hashtags: in.Hashtags, AltText: &in.AltText, Topic: in.Topic})
	if err != nil {
		return nil, writtenOut{}, toolError(err)
	}
	return nil, writtenOut{describe(d), eff}, nil
}
