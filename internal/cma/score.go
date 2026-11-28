package cma

import (
	"regexp"
	"strconv"
	"strings"

	"github.com/senthilsweb/cardpress/internal/agent"
)

const (
	defaultPassMark = 80
	maxCheckNote    = 3000
	maxCheckItems   = 40
)

var cardBlock = regexp.MustCompile(`(?s)<scorecard>(.*?)</scorecard>`)

// scorecard reads the grader's scorecard out of its explanation: a line for each criterion,
// "number | name | must or points | pass, fail or points given | why". It returns the criteria, the points given as a
// percentage of the points possible, whether every must-pass criterion passed, and the explanation without the card.
// ok is false when there is no card to read. The percentage is worked out here, not taken from the grader.
func scorecard(text string) (items []agent.CheckItem, percent int, musts bool, rest string, ok bool) {
	m := cardBlock.FindStringSubmatchIndex(text)
	if m == nil {
		return nil, 0, false, text, false
	}
	rest = strings.TrimSpace(text[:m[0]] + " " + text[m[1]:])
	musts = true
	possible, got := 0, 0
	for _, line := range strings.Split(text[m[2]:m[3]], "\n") {
		f := strings.SplitN(line, "|", 5)
		if len(f) < 4 || len(items) >= maxCheckItems {
			continue
		}
		for i := range f {
			f[i] = strings.TrimSpace(f[i])
		}
		n, err := strconv.Atoi(strings.TrimSuffix(f[0], "."))
		if err != nil || f[1] == "" {
			continue
		}
		it := agent.CheckItem{N: n, Name: shorten(f[1], 60)}
		if len(f) == 5 {
			it.Why = shorten(f[4], 300)
		}
		if strings.EqualFold(f[2], "must") {
			it.Must, it.Passed = true, strings.EqualFold(f[3], "pass")
			musts = musts && it.Passed
		} else {
			points, err1 := strconv.Atoi(f[2])
			given, err2 := strconv.Atoi(f[3])
			if err1 != nil || err2 != nil || points <= 0 || points > 100 {
				continue
			}
			it.Points, it.Got = points, min(max(given, 0), points)
			it.Passed = it.Got == it.Points
			possible += it.Points
			got += it.Got
		}
		items = append(items, it)
	}
	if len(items) == 0 {
		return nil, 0, false, text, false
	}
	percent = 100
	if possible > 0 {
		percent = (got*100 + possible/2) / possible
	}
	return items, percent, musts, rest, true
}

// verdict is the grader's word on a draft as the studio keeps it. satisfied is what the grader concluded. A draft the
// grader did not pass but whose card meets the mark, with every must-pass criterion passing, counts as passed: the
// card is the measure.
func verdict(kind string, round int, satisfied bool, explanation string, mark int) agent.Check {
	if mark <= 0 {
		mark = defaultPassMark
	}
	c := agent.Check{Kind: kind, Round: round, Passed: satisfied}
	items, percent, musts, rest, ok := scorecard(explanation)
	if ok {
		c.Items, c.Score, c.PassMark = items, &percent, mark
		c.Passed = satisfied || (musts && percent >= mark)
		explanation = rest
	}
	if !c.Passed || ok {
		c.Note = shorten(explanation, maxCheckNote)
	}
	return c
}
