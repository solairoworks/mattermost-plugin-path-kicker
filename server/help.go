package main

import (
	"bytes"
	"embed"
	"html/template"
	"net/http"
	"regexp"
	"strings"
)

//go:embed help_*.html
var helpFiles embed.FS

// helpPages holds a page per language, under its file name.
var helpPages = template.Must(template.ParseFS(helpFiles, "help_*.html"))

// urlPattern stops at the first character that isn't ASCII, because Japanese has no space after a URL.
var urlPattern = regexp.MustCompile(`https?://[!#-;=?-~]+`)

// noticePart is a piece of the notice: either plain text or a link.
type noticePart struct {
	Text string
	URL  string
}

func splitNotice(notice string) []noticePart {
	notice = strings.TrimSpace(notice)
	var parts []noticePart
	end := 0
	for _, match := range urlPattern.FindAllStringIndex(notice, -1) {
		url := strings.TrimRight(notice[match[0]:match[1]], ".,;:!?'")
		if !strings.Contains(url, "(") {
			url = strings.TrimRight(url, ")")
		}
		if match[0] > end {
			parts = append(parts, noticePart{Text: notice[end:match[0]]})
		}
		parts = append(parts, noticePart{URL: url})
		end = match[0] + len(url)
	}
	if end < len(notice) {
		parts = append(parts, noticePart{Text: notice[end:]})
	}
	return parts
}

// serveHelp writes the page named in the request. After an error nothing has been written.
func serveHelp(w http.ResponseWriter, r *http.Request, notice string) error {
	page := helpPages.Lookup(strings.TrimPrefix(r.URL.Path, "/"))
	if page == nil {
		http.NotFound(w, r)
		return nil
	}

	var body bytes.Buffer
	if err := page.Execute(&body, map[string]any{"Notice": splitNotice(notice)}); err != nil {
		return err
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Content-Security-Policy", "default-src 'none'; style-src 'self'; frame-ancestors 'none'")
	w.Header().Set("Cache-Control", "no-store")
	_, _ = w.Write(body.Bytes())
	return nil
}
