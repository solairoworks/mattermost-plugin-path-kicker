package main

import (
	"net/http"
	"sync/atomic"

	"github.com/mattermost/mattermost/server/public/plugin"
)

// settings are the values from the System Console.
type settings struct {
	AdminNotice string
}

// Plugin shows the help, because only the server can read the admin's notice.
type Plugin struct {
	plugin.MattermostPlugin

	// settings is nil until they have been read for the first time.
	settings atomic.Pointer[settings]
}

// OnConfigurationChange runs before the plugin starts and after every change in the System Console.
func (p *Plugin) OnConfigurationChange() error {
	var loaded settings
	if err := p.API.LoadPluginConfiguration(&loaded); err != nil {
		return err
	}
	p.settings.Store(&loaded)
	return nil
}

// ServeHTTP answers requests to /plugins/{plugin_id}, except those to /public.
func (p *Plugin) ServeHTTP(_ *plugin.Context, w http.ResponseWriter, r *http.Request) {
	// The host sets this header only for a valid session. The notice may name internal servers and
	// folders, so nobody else gets it.
	notice := ""
	if current := p.settings.Load(); current != nil && r.Header.Get("Mattermost-User-Id") != "" {
		notice = current.AdminNotice
	}
	if err := serveHelp(w, r, notice); err != nil {
		p.API.LogError("Failed to show the help", "err", err)
		http.Error(w, "internal error", http.StatusInternalServerError)
	}
}
