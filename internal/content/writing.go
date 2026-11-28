package content

import (
	"embed"
	"encoding/json"
	"fmt"

	"github.com/google/jsonschema-go/jsonschema"
)

// The writing contracts (generated from the typed models in the agent project): what a writer is asked and what it
// answers, for each kind of writing, and the limits in plain words. Requests are checked against them before they are
// kept, and a reply's schema is the input of the writer's save tool.
//
//go:embed writing/*.json
var writing embed.FS

// WritingKinds are the kinds that have a contract.
var WritingKinds = []string{"post", "article", "greeting"}

// WritingSchema is one half ("request" or "response") of one kind's contract.
func WritingSchema(kind, half string) (*jsonschema.Schema, error) {
	b, err := writing.ReadFile("writing/" + kind + "." + half + ".schema.json")
	if err != nil {
		return nil, fmt.Errorf("there is no %s schema for %q", half, kind)
	}
	s := &jsonschema.Schema{}
	if err := json.Unmarshal(b, s); err != nil {
		return nil, fmt.Errorf("the %s %s schema cannot be read: %w", kind, half, err)
	}
	return s, nil
}

// CheckWriting says why a value does not fit one half of a kind's contract. The value is checked as its JSON.
func CheckWriting(kind, half string, value any) error {
	s, err := WritingSchema(kind, half)
	if err != nil {
		return err
	}
	resolved, err := s.Resolve(nil)
	if err != nil {
		return err
	}
	b, err := json.Marshal(value)
	if err != nil {
		return err
	}
	var plain any
	if err := json.Unmarshal(b, &plain); err != nil {
		return err
	}
	return resolved.Validate(plain)
}

// WritingLimits are each kind's lengths in plain words, for a person writing a guide.
func WritingLimits() map[string][]string {
	out := map[string][]string{}
	if b, err := writing.ReadFile("writing/writing-limits.json"); err == nil {
		_ = json.Unmarshal(b, &out) // a test reads it
	}
	return out
}
