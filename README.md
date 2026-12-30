# Path Kicker

[日本語](README.ja.md)

A Mattermost plugin that opens Windows file and folder paths in posts in File Explorer.

![Paths in a post and the button that opens one in Explorer](docs/screenshot.en.png)

- Write one path in a code block, and a folder button appears next to the copy button when you point at the block. It opens Explorer with the file selected.
- A path in inline code, such as `` `Z:\folder\file.xlsx` ``, becomes a link.
- The soccer ball in the formatting bar inserts a code block, ready to paste a path into.
- Drive paths (`Z:\...`) and shared folders (`\\server\share\...`) work. The backslash can also be typed as `¥` or `￥`.

## Requirements

- Mattermost 11.7 or later on a Linux server (x86-64 or ARM)
- Windows 10 or 11. On other computers and on phones, there are no buttons and no links.
- A small setup on each user's PC, described below

The plugin never connects to the internet, so it also works on networks without a connection.

## Installing

1. Download the plugin (`.tar.gz`) and `path-kicker-windows-setup.zip` from the [latest release](https://github.com/solairoworks/mattermost-plugin-path-kicker/releases/latest).
2. Upload the `.tar.gz` in **System Console > Plugins > Plugin Management**, and enable the plugin. If you can't upload it, set `PluginSettings.EnableUploads` to `true` in Mattermost's `config.json` and restart Mattermost.
3. Have each user set up their PC.

## Setting up a PC

Each Windows user does this once on each PC. It needs no administrator rights. The messages of the scripts are in Japanese.

1. Extract `path-kicker-windows-setup.zip`.
2. Put `setup-mm-pathkicker.ps1` directly under `C:\`, and `setup-mm-pathkicker.bat` on the desktop.
3. Double-click the `.bat`. It has worked when it shows `[完了]` (done).
4. In Mattermost, go to **Settings > Path Kicker** and set "Show the buttons for paths" to "Show".
5. The first time you open a path, you are asked whether to open the link. Allow it.

To keep the `.ps1` in another folder, change the `PS1_PATH` line in the `.bat`. To undo the setup, run `uninstall-mm-pathkicker.bat`, which has the same line.

The `.bat` also works on PCs where `.ps1` files can't be run directly, but not where a group policy forbids PowerShell scripts.

## Settings

Users find theirs in **Settings > Path Kicker** in Mattermost, together with a help page.

| Setting | Choices |
| --- | --- |
| Show the buttons for paths | Hide (the default) or Show |
| When the path leads to a file | Open the folder with the file selected (the default), or Open the file |

Administrators find theirs in **System Console > Plugins > Path Kicker**.

| Setting | What it does |
| --- | --- |
| Notice from the system admin | A text at the top of the help page, for example where to find the `.bat` and whom to ask. It is plain text, and URLs become links. Only people who are signed in see it, including guests. |

## Security

- Once a PC is set up, any website can call `mm-pathkicker://` links. The script that receives them therefore opens only drive and shared-folder paths.
- Even with "Open the file", programs and scripts are never started. Their folder opens instead.
- When you open a shared folder, Windows tries to sign in to that server. Don't open paths to servers that you don't know.

## Development

You need Node.js (the version in `.nvmrc`), Go (the version in `go.mod`) and Make.

```bash
make dist                                      # build the .tar.gz in dist/
cd webapp && npm test && npm run lint && npm run check-types
go test ./server/...                           # the help page and the notice
pwsh windows-client/handler.test.ps1           # the Windows side, on any OS
```

To release, create a release with a tag such as `v1.0.1`, on GitHub's release page or by pushing the tag. A workflow attaches the plugin and the files for Windows.

## License

[Apache License 2.0](LICENSE). Made from Mattermost's official [mattermost-plugin-starter-template](https://github.com/mattermost/mattermost-plugin-starter-template), which has the same license.

This plugin isn't a product of Mattermost, Inc., and isn't affiliated with or endorsed by it. Mattermost is a trademark of Mattermost, Inc.
