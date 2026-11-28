package service

import (
	"encoding/json"
	"errors"
	"strings"
	"testing"
)

// A logo kept in a brand's record is a small picture in base64; a library picture is not judged here.
func TestABrandsLogo(t *testing.T) {
	record := func(logo string) json.RawMessage {
		b, _ := json.Marshal(map[string]string{"id": "p", "logoImage": logo})
		return b
	}
	for _, ok := range []string{"", "data:image/png;base64,aGVsbG8=", "data:image/webp;base64,aGVsbG8=", "asset:abc"} {
		if _, err := profileHead(record(ok)); err != nil {
			t.Errorf("%q: %v", ok, err)
		}
	}
	for _, bad := range []string{"data:text/html;base64,aGVsbG8=", "data:image/svg+xml;base64,aGVsbG8=", "data:image/png,plain", "data:image/png;base64,###",
		"data:image/png;base64," + strings.Repeat("AAAA", maxLogoChars/4)} {
		if _, err := profileHead(record(bad)); !errors.Is(err, ErrInvalid) {
			t.Errorf("%q: %v", bad[:30], err)
		}
	}
}
