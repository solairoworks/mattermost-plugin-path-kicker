package main

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/mattermost/mattermost/server/public/plugin/plugintest"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"github.com/stretchr/testify/require"
)

func get(t *testing.T, notice, path, userID string) *httptest.ResponseRecorder {
	t.Helper()
	api := &plugintest.API{}
	api.On("LoadPluginConfiguration", mock.Anything).Run(func(args mock.Arguments) {
		args.Get(0).(*settings).AdminNotice = notice
	}).Return(nil)
	p := &Plugin{}
	p.SetAPI(api)
	require.NoError(t, p.OnConfigurationChange())

	r := httptest.NewRequest(http.MethodGet, path, nil)
	if userID != "" {
		r.Header.Set("Mattermost-User-Id", userID)
	}
	w := httptest.NewRecorder()
	p.ServeHTTP(nil, w, r)
	return w
}

func TestNoticeComesBeforeTheSetup(t *testing.T) {
	for path, headings := range map[string][2]string{
		"/help_ja.html": {"システム管理者からのお知らせ", "使う前の準備"},
		"/help_en.html": {"Notice from your system admin", "Before you start"},
	} {
		w := get(t, "Ask the help desk.\nExtension 100", path, "user1")
		assert.Equal(t, http.StatusOK, w.Code)
		body := w.Body.String()
		title := strings.Index(body, "<h2>"+headings[0]+"</h2>")
		text := strings.Index(body, "Ask the help desk.\nExtension 100")
		setup := strings.Index(body, "<h2>"+headings[1]+"</h2>")
		assert.True(t, title > 0 && title < text && text < setup, "%s: %d %d %d", path, title, text, setup)
	}
}

func TestNoticeIsLeftOut(t *testing.T) {
	for name, w := range map[string]*httptest.ResponseRecorder{
		"without a session": get(t, "secret", "/help_ja.html", ""),
		"when it is empty":  get(t, " \n", "/help_ja.html", "user1"),
	} {
		assert.Equal(t, http.StatusOK, w.Code, name)
		assert.NotContains(t, w.Body.String(), "お知らせ", name)
		assert.NotContains(t, w.Body.String(), "secret", name)
		assert.Contains(t, w.Body.String(), "使う前の準備", name)
	}
}

func TestNoticeIsPlainText(t *testing.T) {
	body := get(t, `<script>alert(1)</script> javascript:alert(1) \\server\share`, "/help_ja.html", "user1").Body.String()
	assert.Contains(t, body, `&lt;script&gt;alert(1)&lt;/script&gt; javascript:alert(1) \\server\share`)
	assert.NotContains(t, body, "<a ")
}

func TestOtherPathsAreNotFound(t *testing.T) {
	for _, path := range []string{"/", "/help_fr.html", "/plugin.go"} {
		assert.Equal(t, http.StatusNotFound, get(t, "", path, "user1").Code, path)
	}
}

func TestSplitNotice(t *testing.T) {
	for notice, want := range map[string][]noticePart{
		"": nil,
		"手順はhttps://example.com/a?b=1&c=2を参照": {{Text: "手順は"}, {URL: "https://example.com/a?b=1&c=2"}, {Text: "を参照"}},
		"(http://intra/x).":         {{Text: "("}, {URL: "http://intra/x"}, {Text: ")."}},
		"https://example.com/a_(b)": {{URL: "https://example.com/a_(b)"}},
		"ftp://example.com":         {{Text: "ftp://example.com"}},
	} {
		assert.Equal(t, want, splitNotice(notice), notice)
	}
}
