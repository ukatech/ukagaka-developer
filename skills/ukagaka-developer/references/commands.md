# コマンド

スキルのスクリプト（`scripts/`）の一覧と、終了コードの意味。表は 1 行で用途をつかむためのもので、オプションなどは表の下の「詳細」にある。

- `<ps>` は `powershell -NoProfile -ExecutionPolicy Bypass -File` の略。呼び方と作業フォルダ（ゴーストのルート。別の場所からは `-GhostRoot`、または環境変数 `UKADEV_GHOST_ROOT`）は `SKILL.md` の「このスキルのフォルダ」のとおり。
- SHIORI は `ghost/master/descript.txt` の `shiori` と、`ghost/master` の dll から判別する（華和梨は `shiori.dll` と、`kawarirc.kis` か `kawari.ini` があるもの）。`check-dic` `lint` `shiori` `update-shiori` は、判別した SHIORI のスクリプト（`scripts/shiori/<yaya|satori|kawari>/`）に引数をそのまま渡す。オプションは SHIORI ごとに違う（`references/yaya/commands.md`、`references/satori/commands.md`、`references/kawari/commands.md`）。

## 一覧

| コマンド | 内容 | 終了コード |
|---|---|---|
| `<ps> scripts/doctor.ps1` | 開発環境を診断し、足りないものの用途と入手方法を表示する。何も変更しない（`-Json` で機械向けの出力） | 0 必須はそろっている / 1 必須が足りない |
| `<ps> scripts/setup.ps1` | tamacs.exe をホームフォルダにビルドし、ツールをダウンロードする。最後に doctor の結果を表示する | 0 成功 / 1 失敗、または必須が足りない |
| `<ps> scripts/init-ghost.ps1` | ゴーストに無い入門用のファイルを、`templates/` から作る。あるファイルは変えない | 0 / 1 |
| `<ps> scripts/check-dic.ps1` | このゴーストの SHIORI に辞書を実際に読み込ませ、エラーを表示する（SSP は要らない） | 0 OK / 1 エラー / 3 確かめられない（tamacs.exe をビルドできない、dll が古くて `Set_loghandler` が無い、華和梨で kosui.exe が無い） |
| `<ps> scripts/lint.ps1` | 辞書を実行せずに調べる静的検査 | 0 / 1（里々: error があった。YAYA: 辞書の読み込みエラーなど。華和梨: `-Strict` で指摘があった）/ 3 確かめられない（tamacs.exe をビルドできない、里々が Mc206-1 より古い、YAYA の dll かシステム辞書が古い、華和梨で kosui.exe が無い） |
| `<ps> scripts/check-shell.ps1` | `ssp.exe --offline-dump` でシェルを検査する（Error / Warning / Notice）。問題の定義位置（`shell/master/surfaces.txt:Line=123`）も表示する | 0 OK / 1 Error あり / 3 SSP が見つからない |
| `<ps> scripts/check.ps1` | check-dic、check-shell、lint を順に実行する | 0 / 1 |
| `<ps> scripts/check-custom.ps1 -AllowCustom` | ゴーストが `.github/ghost-checks.json` に登録した独自の点検を実行する | 0 OK（登録なしも）/ 1 失敗・登録の誤り / 3 実行していない・確かめられない |
| `<ps> scripts/shiori.ps1 ...` | SSP を使わずに、このゴーストの SHIORI に SHIORI リクエストを 1 回送って、結果を表示する | 0 / 1 失敗 / 2 処理中に SHIORI がエラーを出した / 3 tamacs.exe をビルドできない、dll が古い（華和梨は Phase 9 でない） |
| `<ps> scripts/update-shiori.ps1` | このゴーストの SHIORI を最新に更新する。更新の後で辞書チェックを行い、失敗したら元に戻す | 0 / 1 失敗 / 2（YAYA）システム辞書に手作業が要る |
| `<ps> scripts/run-ssp.ps1` | このフォルダのゴーストを、試験用の SSP で起動する | 0 起動した（`-Stop` は閉じた、または動いていなかった）/ 1 応答なし、起動できない / 2 起動したが、エラーログに Error か Critical が増えた / 3 SSP が見つからない |
| `<ps> scripts/sstp.ps1 ...` | 起動中の SSP に、再読み込み、さくらスクリプトの再生、イベント、`-Execute` を送る | 0 / 1 エラー応答 / 2 エラーログに Error か Critical が増えた / 3 SSP に接続できない（`-Balloon` で 1 枚も撮れなかったときも 2。`-Execute GetStatus` は 0 / 1 / 3） |
| `<ps> scripts/ssp-log.ps1` | 起動中の SSP のログを表示する（読み取りのみ） | 0 / 1 ログを読めない、`-Wait` の間に新しい項目が来なかった / 2 Error か Critical がある / 3 SSP に接続できない |
| `<ps> scripts/dump-surface.ps1 -Surface 0,5,10` | サーフェスを surfaces.txt の定義どおりに重ね合わせた PNG を作り、そのパスを表示する（ゴーストは起動しない） | 0 全部出た / 1 1 枚も出ない、引数の誤り / 2 見つからない番号があった、`-Animation` のコマが 1 枚も出なかった、`-Bind` のカテゴリやパーツが見つからなかった、または SSP がエラーを記録した / 3 SSP が見つからない |
| `<ps> scripts/image.ps1 <サブコマンド> ...` | 画像を調べる・編集する・比べる・拡大して見る（主にシェルの画像）。書き出すのは 32bit RGBA PNG | 0 / 1 失敗（引数の誤り、読めないファイル、未知の操作）/ 2 `edit` は書いたが、そのままでは SSP がアルファを使わない（隣に `.pna` がある、シェルに `seriko.use_self_alpha,1` が無い） |
| `<ps> scripts/setup-image-mcp.ps1` | （任意）画像生成 MCP サーバーをホームフォルダに入れる | 0 入れた / 1 失敗 / 3 Node.js か npm が無い |
| `python scripts/face-compose.py ...` | （任意）生成した顔を立ち絵に位置合わせして貼る | 0 書いた / 2 書いたが見直しが要る（位置が 1px を超えてずれた、元の線が 10 画素を超えて残った）/ 1 失敗 / 3 Python のパッケージが無い |
| `<ps> scripts/build-nar.ps1` | nar と、ネットワーク更新ファイル（`updates2.dau`、`updates.txt`）を作る | 0 / 1 失敗 / 3 SSP が見つからない |
| `<ps> scripts/build-site.ps1` | GitHub Pages に出すファイル一式を `build/site/` に作る | 0 / 1 失敗 |
| `<ps> scripts/log-window.ps1` | 里々のログ受信ウインドウ（tamacsw.exe）を開く | 0 開いた / 1 ビルドか起動に失敗 |
| `<ps> scripts/migrate-from-devkit.ps1` | 旧 AI 開発キットをゴーストから取り除く | 0 / 1 失敗 / 2 手作業が残る |
| `<ps> scripts/update-skill.ps1` | コピーで入れたスキルを GitHub の最新に更新する | 0 / 1 失敗 |

## 詳細

### 環境の準備（`doctor.ps1`、`setup.ps1`、`init-ghost.ps1`）

- `doctor.ps1`: Git、SSP、チェック用ツール、`GHOST.md`、旧キットの残りなどを診断し、ゴーストのルートと SHIORI、ホームフォルダも表示する。
- `setup.ps1`: tamacs.exe をビルドし（使うときにも自動でビルドされる）、`scripts/tools.json` のツールのうち、このゴーストに要るもの（今は華和梨の kosui.exe）をダウンロードする。YAYA で git clone したフォルダなら、システム辞書の submodule も取得する。`-Tool kosui` で指定、`-Force` で入れ直す。
- `init-ghost.ps1`: 作るのは `GHOST.md`、`AGENTS.md`、`CLAUDE.md`、`.narignore`、`.updateignore`、`.gitattributes`、`.editorconfig`。`-NarignoreDevBlock` で既存の `.narignore` に開発用ファイルの除外を足し、`-Workflow` で `.github/workflows/auto_check.yml` を、`-Deploy` で `.github/workflows/auto_deploy.yml`（`references/workflows/pages.md`）を作る。`-DryRun` で確認のみ。

### 点検（`check-dic.ps1`、`lint.ps1`、`check.ps1`、`check-custom.ps1`）

- `check-dic.ps1` と `lint.ps1`: 何を調べるかとオプションは SHIORI ごとに違う（SHIORI の `commands.md` と `check.md`）。
- `check.ps1`: 里々では `-Run` を check-dic に渡す。`-SkipShell`、`-SkipLint` で手順を省く。`-RequireAll` で、飛ばした手順（ツールが無いもの、`check-custom` の一覧だけの表示）があるときも 1 にする。ゴーストに `.github/ghost-checks.json` があると、最後に `check-custom` の一覧を表示する（実行はしない。`skipped`）。
- `check-custom.ps1`: `-AllowCustom` が無いと一覧だけを表示する（GitHub Actions では実行する）。`-Ci` は失敗を注釈にする。`references/workflows/custom-checks.md`。

### SHIORI へのリクエストと更新（`shiori.ps1`、`update-shiori.ps1`）

- `shiori.ps1`: `-Eval` は YAYA のコード、里々の文、華和梨の文字列を評価する。`-Event <ID>` はイベントを送る。呼ぶたびに辞書を読み込み直し、本物のフォルダのセーブデータや変数は変わらない。
- `update-shiori.ps1`: 手順は `references/workflows/update-shiori.md`。`-DryRun` で確認のみ。

### SSP を動かして試す（`run-ssp.ps1`、`sstp.ps1`、`ssp-log.ps1`）

手順は `references/workflows/try-in-ssp.md`。

- `run-ssp.ps1`: このフォルダのゴーストを `ssp.exe --ghost` で直接起動する（インストール不要）。作者の SSP とは別の試験用 SSP（readonly。設定や起動履歴を保存せず、vanish してもフォルダを消さない）を立て、応答するまで待ち、起動時のトークが終わってからエラーログに増えたものを表示する。すでに動いていればそのまま。`-Stop` で閉じ、`-Shared` なら作者の SSP（9801）で動かす。`-SspArgs` で ssp.exe への追加の起動引数（`--time-shift=+3600` など。カンマ区切り）を足せる（新しく立てる試験用 SSP だけ）。
- `sstp.ps1`:
  - `-Reload ghost`（`shell`）: 再読み込みさせ、その間にエラーログに増えた警告・エラーを表示する。
  - `-Script '\0\s[0]テスト\e'`: さくらスクリプトを再生する。話し終わるのを待ってからエラーログを読み、SSP が解釈できなかったタグを `[GHOST/Script]` のエラーとして表示する。`-NoLog` でログを読まない。
  - `-Event OnAiTalk -Reference '...'`: イベントを発生させる。応答の `Script:` に、ゴーストが返したスクリプトが入り、それも `-Script` と同じように検査する。`-Ghost <\0 の名前>` で宛先を指定する。
  - `-Balloon`（`-Script` か `-Event` に付ける）: 話し終わった後の吹き出しを `balloon0.png`、`balloon1.png` にして、そのパスを表示する。`-BalloonScope 0,1,2` で撮るスコープを変える（既定は 0,1）。出力先は一時フォルダ（実行のたびに中の PNG を消す）。
  - `-Execute GetStatus`: ゴーストの今の状態（`talking`、`choosing`、`online`、`opening(...)` などのカンマ区切り）を表示する。
  - `-TimeoutSeconds` で、話し終わるのを待つ時間を変える。
- `ssp-log.ps1`: 既定はこのゴーストのエラーログ。`-Kind script` で再生されたスクリプト（ほかに `network` / `update`）、`-All` で発信元を問わず全部、`-Max` で件数、`-Json` で機械向けの出力。`-Type 文字列` で種類（スクリプトのログならイベント名）がそれを含むものだけ、`-Wait 秒` で新しい項目が来るまで待って、新しいものだけを表示する。

### サーフェスを見る（`dump-surface.ps1`）

`ssp.exe --offline-dump` で、表情、重ね合わせ、当たり判定、アニメーション、着せ替えを画像にする。出力先は一時フォルダ（実行のたびに中の PNG を消す）。シェルによっては改変した画像を配布できないので、ゴーストのフォルダやリポジトリに置かない。

- `-Surface 0,5,10`: 番号のほか、`0-7` のような surfaces.txt の拡張形式も使える。
- `-Backlog`: 顔のまわり（約 80×80）だけを切り抜く。`-Collision`: 当たり判定の形と名前を描き込む。`-Sheet`: 全部を番号付きで 1 枚に並べた `sheet.png` も作る。
- `-Animation <ID>`（番号か名前。1 つだけ）: そのアニメーションを `\i[ID]` と同じように再生し、パターンが進むたびの姿を `surface0_0000.png`、`surface0_0001.png`… と書く。
- `-Bind 'カテゴリ,パーツ;カテゴリ,パーツ,0'`: 着せ替えの状態を指定する（パーツを空か `__ALL__` にするとカテゴリ全体。基準はシェルの descript.txt の既定値）。見つからない指定は `bind part not found` と表示し、その指定だけ着せ替えずに画像を作る。
- `-Compare HEAD`（コミットやタグ、または別のフォルダにあるこのゴースト）: 同じサーフェスをそちらからも作って画素単位で比べ、違う画素の数と範囲、差が 32 を超える画素の数、最大の差を表示する。変わったサーフェスは、変わった範囲を拡大した前・後・違い（差が 32 を超える画素は赤、それ以下は黄）を `compare-<名前>.png` に書く。
- `-Scope <番号>`: スコープ（既定は 0）。`-Shell <名前>`: `shell/` の下のフォルダ名かシェルの名前（既定はゴーストの既定のシェル）。

### 画像の編集と、表情を増やす道具（`image.ps1`、`setup-image-mcp.ps1`、`face-compose.py`）

- `image.ps1`: サブコマンドは `info`、`edit`、`view`、`diff`。`references/image-editing.md`。
- `setup-image-mcp.ps1`: 同梱の画像生成 MCP サーバー（`mcp/gpt-image/`。OpenAI の画像 API）を、ホームフォルダに写して `npm ci` する。`-Register` で Claude Code に user スコープで登録する。API キーは尋ねず、保存済みかどうかだけを表示する。使う条件と手順は `references/workflows/add-expression.md` の手順 0。
- `face-compose.py`: `references/face-compose.md`。

### 配布（`build-nar.ps1`、`build-site.ps1`）

- `build-nar.ps1`: SSP（`ssp.exe --offline-tool`）で `build/<directory>.nar` と、`build/updates2.dau`・`build/updates.txt` を作る。`-UpdateOnly` で更新ファイルだけ、`-OutFile` で nar の出力先（更新ファイルはその横）、`-ListOnly` で `.narignore` から見た中身の一覧だけ、`-Install` で SSP にインストール。`-Builtin`（と GitHub Actions）では SSP を使わず、git が追跡しているファイルから nar だけを作る（`-FromWorkingTree` を足すと、フォルダにあるファイルから）。手順は `references/workflows/build-nar.md`。
- `build-site.ps1`: `build/site/` に、nar、ネットワーク更新ファイルとそこに載せたファイル、同梱バルーンの更新ファイル、`.ukagaka/`、紹介ページ（既定は `site/`。`-IntroDir`）を作る。git が追跡しているファイルだけを使い、SSP は要らない。`-ListOnly` で一覧、`-OutDir`、`-NarName`、`-OnlyUpdateFiles` / `-NamePrefix` で旧 homeurl 用の凍結した更新ファイル。手順は `references/workflows/pages.md`。

### そのほか

- `log-window.ps1`: SSP で動いているゴーストの里々が出すログを、リアルタイムに表示する（Esc でクリア、F5 で一時停止、Ctrl+S で保存。赤がエラー、橙が警告）。**ゴーストより先に開く**（里々は、最初にログを出すときに一度だけ受信ウインドウを探す）。tama（YAYA のログ受信ツール）とは同時に開けない。
- `migrate-from-devkit.ps1`: 既定は計画の表示だけ。`-Apply` で実行、`-Force` で作者が変えたキットのファイルも消す、`-AllowKitSource` で旧キットの配布元でも進める。`references/workflows/migrate-from-devkit.md`。
- `update-skill.ps1`: `-DryRun` で確認のみ、`-Ref` でバージョンを指定、`-Source` でローカルのフォルダか zip から、`-Target` で別のフォルダを更新。`references/workflows/update-skill.md`。

## SSP の送り先と場所

`scripts/sstp.ps1` と `scripts/ssp-log.ps1` は、`run-ssp.ps1` が立てた試験用 SSP が動いている間は、そのポートに送る。それ以外は 9801（作者がふだん使っている SSP）。`-Port` で指定もできる。

SSP の場所は次の順に探す: `-SspPath` 引数 → 環境変数 `SSP_PATH` → ホームフォルダの `local.json` の `sspPath` → （旧キットから移したゴーストでは）`tools/local.json` の `sspPath` → SSP にインストールされたフォルダなら `../../ssp.exe` → `.nar` のファイル関連付け。

## ホームフォルダ

スクリプトが作るもの（ビルドした tamacs.exe、ダウンロードしたツール、`local.json`、移行のバックアップ）は、スキルのフォルダでもゴーストのフォルダでもなく、**ホームフォルダ**に置く。

- 既定は `%LOCALAPPDATA%\ukagaka-developer`（環境変数 `UKADEV_HOME` で変えられる）。場所は `doctor.ps1` が表示する。
- `bin/`: ビルドした `tamacs-<ハッシュ>.exe` など（消してよい）と、ダウンロードしたツール（華和梨の `bin/kawari/kosui.exe`。消したら `scripts/setup.ps1` で入れ直す）。
- `local.json`: 各自の設定。今は SSP の場所だけ: `{"sspPath": "C:\\ssp\\ssp.exe"}`（JSON なので `\` を重ねる）。
- `backups/`: `migrate-from-devkit.ps1 -Apply` と、華和梨の `scripts/shiori/kawari/convert-utf8.ps1 -Apply` が退避したファイル。
