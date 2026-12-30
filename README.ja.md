# Path Kicker

[English](README.md)

Mattermostの投稿に書かれたWindowsのファイルやフォルダのパスを、エクスプローラーで開くためのプラグインです。

![投稿の中のパスと、エクスプローラーで開くボタン](docs/screenshot.ja.png)

- コードブロックにパスを1つ書くと、マウスを乗せたときに、コピーボタンの横にフォルダのボタンが出ます。押すと、エクスプローラーが開き、そのファイルが選択されます。
- 文中で `` `Z:\folder\file.xlsx` `` のように書いたパスは、リンクになります。
- 書式バーのサッカーボールのボタンを押すと、パスを貼るためのコードブロックが入ります。
- ドライブのパス(`Z:\...`)と共有フォルダ(`\\server\share\...`)を開けます。`\` は `¥` や `￥` でもかまいません。

## 必要なもの

- Mattermost 11.7以降。Linuxのサーバー(x86-64かARM)で動いているもの
- Windows 10か11。Windows以外のパソコンやスマホでは、ボタンもリンクも出ません。
- 使う人ごとの、パソコンの設定(下の「パソコンの設定」)

このプラグインはインターネットに接続しないので、社内だけのネットワークでも使えます。

## 入れ方

1. [Releases](https://github.com/solairoworks/mattermost-plugin-path-kicker/releases/latest)から、プラグイン(`.tar.gz`)と `path-kicker-windows-setup.zip` をダウンロードします。
2. **システムコンソール > プラグイン > プラグイン管理** で `.tar.gz` をアップロードし、有効にします。アップロードできないときは、Mattermostの `config.json` で `PluginSettings.EnableUploads` を `true` にして、Mattermostを再起動してください。
3. 使う人に、次の「パソコンの設定」をしてもらいます。

## パソコンの設定

Windowsのユーザーごと、パソコンごとに1回必要です。管理者の権限は要りません。

1. `path-kicker-windows-setup.zip` を展開します。
2. `setup-mm-pathkicker.ps1` を `C:\` の直下に、`setup-mm-pathkicker.bat` をデスクトップに置きます。
3. `.bat` をダブルクリックします。
4. Mattermostの **設定 > Path Kicker** で、「パス展開ボタンの表示」を「表示する」にします。
5. 初めてパスを開くときに、リンクを開いてよいか確認されます。許可してください。

ps1を別のフォルダに置くときは、`.bat` の `PS1_PATH` の行を書き換えます。元に戻すときは、`uninstall-mm-pathkicker.bat` を実行します。こちらにも同じ `PS1_PATH` の行があります。

`.ps1` を直接実行できないパソコンでも、`.bat` からなら動きます。ただし、グループポリシーでPowerShellのスクリプトが禁止されているパソコンでは動きません。

## 設定

使う人の設定は、Mattermostの **設定 > Path Kicker** にあります。使い方の説明も、ここの「ヘルプを開く」から読めます。

| 設定 | 選べるもの |
| --- | --- |
| パス展開ボタンの表示 | 表示しない(初めの値)、表示する |
| ファイルパスが記述されている場合の挙動 | 該当ファイルを選択した状態で、フォルダを展開する(初めの値)、ファイルを開く |

管理者の設定は、**システムコンソール > プラグイン > Path Kicker** にあります。

| 設定 | 内容 |
| --- | --- |
| システム管理者からのお知らせ | ヘルプの「使う前の準備」の前に表示する文。`.bat` の置き場所や問い合わせ先などを書きます。書けるのは文字だけで、URLはリンクになります。ログインしている人(ゲストを含む)にだけ表示されます。 |

## 安全のために

- 設定をしたパソコンでは、どのWebサイトからも `mm-pathkicker://` のリンクを呼び出せます。そのため、リンクを受け取る処理は、ドライブと共有フォルダのパスだけを開きます。
- 「ファイルを開く」にしても、プログラムやスクリプトは起動せず、フォルダを開きます。
- 共有フォルダを開くと、Windowsはそのサーバーにサインインしようとします。知らないサーバーのパスは開かないでください。

## 開発

`.nvmrc` のNode.js、`go.mod` のGo、Makeが必要です。

```bash
make dist                                      # dist/ に .tar.gz を作る
cd webapp && npm test && npm run lint && npm run check-types
go test ./server/...                           # ヘルプとお知らせのテスト
pwsh windows-client/handler.test.ps1           # Windows側のテスト。どのOSでも動く
```

`v1.0.1` のようなタグを付けてリリースを作ると、GitHubがそこにプラグインとWindows用のファイルを置きます。GitHubのReleasesの画面で作っても、タグをpushしてもかまいません。

## ライセンス

[Apache License 2.0](LICENSE)です。Mattermostの公式のひな形([mattermost-plugin-starter-template](https://github.com/mattermost/mattermost-plugin-starter-template)、同じライセンス)から作りました。

このプラグインは、Mattermost, Inc.の製品ではありません。同社との提携や、同社による推奨もありません。Mattermostは、Mattermost, Inc.の商標です。
