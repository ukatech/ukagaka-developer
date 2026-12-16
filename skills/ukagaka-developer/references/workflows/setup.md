# 初回セットアップの代行

## 使うとき

作者が「セットアップして」「始めたい」「準備して」「環境を整えて」「足りないものを入れて」「GHOST.md を書いて」と言ったとき。`scripts/doctor.ps1` で不足が見つかったときも、ほかの作業に入る前にこれを提案する。

作者には創作に集中してもらい、決まった作業はこちらで引き受ける。ただし、アプリのインストールなど作者の PC に関わる操作は、何のために必要かを説明して了承を得てから行う。

## 手順

1. 診断する: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/doctor.ps1 -Json`
   - 各項目の `level` は `required`（ないとチェックが動かない）、`recommended`、`optional`。`purpose` が用途、`fix` が直し方。`shiori` が `yaya`、`satori`、`kawari` のどれか（SHIORI）、`home` がホームフォルダ。
   - `ghost` が ok でないときは、ゴーストのルート（`ghost/` と `shell/` が並んでいるフォルダ）で作業しているか確かめる。`-GhostRoot` でも指定できる。
   - SHIORI が古いと出たら（YAYA の `yaya.dll` が 500 系、里々の `SATORI build` が ok でないか `(ACP build)`、華和梨の `KAWARI Phase 9` が ok でない）、SHIORI の `update.md` に沿って更新を勧める（`references/workflows/update-shiori.md`）。里々で `SATORI build` が ok でないのは、descript.txt が UTF-8 なのに `satori.dll` が ACP 版のとき。
   - 華和梨の `kosui.exe` が ok でなければ、手順 3 の `setup.ps1` が入れる。`UTF-8 dictionaries` が ok でなければ、辞書が Shift_JIS なので、`references/kawari/dictionary.md` の「文字コード」に沿って、UTF-8 に変換するかを作者に聞く。
   - `old development kit` が ok でなければ、`references/workflows/migrate-from-devkit.md` を提案する。
2. 足りないアプリがあれば、用途を一言で説明して、入手を提案する。**インストールは必ず了承を得てから行う。**
   - **Git**（推奨）: 変更履歴と GitHub での自動チェック・リリース。`fix` に winget のコマンドがあれば、了承を得てから実行する（`winget install --id Git.Git -e`）。winget がなければダウンロード先を案内する。
   - **SSP**（推奨）: 2.9.08 以降。https://ssp.shillest.net/ から入手してもらう。入っているのに見つからないときは、`ssp.exe` の場所を聞いて、ホームフォルダの `local.json` に書く（`references/commands.md` の「ホームフォルダ」。または環境変数 `SSP_PATH`）。見つかったのに `ssp` が ok でないときは、バージョンが古いので更新を提案する。
   - アプリを入れた直後は PATH が反映されていないことがある。見つからないままなら、ターミナル（エージェント）を起動し直してもらう。
3. `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup.ps1` を実行する。tamacs.exe をビルドし、YAYA で git clone したフォルダならシステム辞書の submodule を、華和梨なら kosui.exe を取得する（後の 2 つはネットワークに出る）。最後に出る doctor の結果で、`required` がすべて ok になったか確かめる。
4. ゴーストのルートに入門用のファイルが足りなければ（`GHOST.md`、`AGENTS.md`、`CLAUDE.md`、`.narignore` など）、`powershell -NoProfile -ExecutionPolicy Bypass -File scripts/init-ghost.ps1 -DryRun` で作るものを確かめ、作者に伝えてから、`-DryRun` を外して実行する（あるファイルは変えない）。`.narignore` に開発用ファイルの除外が無ければ `-NarignoreDevBlock` を付ける。GitHub を使うなら `-Workflow`（`references/workflows/ci.md`）。
5. `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check.ps1` で、辞書とシェルと lint のチェックが通ることを確かめる。
6. doctor の `ghost-profile` が ok でなければ（`GHOST.md` が無い、または先頭に `<!-- devkit:ghost-template -->` が残っている）、`GHOST.md` を下書きする。
   - 無ければ手順 4 の `init-ghost.ps1` が SHIORI に合った空の書式を作る。
   - YAYA: `ghost/master/descript.txt`、`ghost/master/yaya.txt`、辞書（`dic/` 以下のファイル名と、どのイベントがどこにあるか）。里々: `ghost/master/descript.txt`、`ghost/master/satori_conf.txt`（`＊初期化` の初期値と、`＠SAORI` に登録した SAORI）、辞書（`ghost/master/dic*.txt` のファイル名と、どのイベント（`＊OnBoot` など）がどこにあるか。名前のない `＊` はランダムトーク）。華和梨（Phase 7 のゴーストは `kawarirc.kis` の代わりに `kawari.ini` の `dict` の並びと `locale`。`references/kawari/dictionary.md` の「Phase 7 のゴースト」）: `ghost/master/descript.txt`、`ghost/master/kawarirc.kis`（`load` する辞書の並び、`saoriregist`、保存に使う `save` のファイル）、`System.Callback.OnGET` の振り分け（イベントのエントリ名の付け方）、辞書の文字コード（`scripts/doctor.ps1` の `UTF-8 dictionaries`）。
   - どれも、`shell/master/surfaces.txt` と `surfacetable.txt`、`shell/master/descript.txt`（シェルの作者とライセンス）、既存のトークを読んで埋める。
   - 「使えるサーフェス」の表情の説明は、`surfacetable.txt` や既存のトークで使われている場面に加えて、画像を読めるなら実際の見た目で確かめる: `scripts/dump-surface.ps1 -Surface 0-9 -Backlog -Sheet`（`\1` 側は `-Scope 1`）。当たり判定の名前と位置は、`-Surface 0 -Collision` で見られる。
   - 人物像やトークの決まりは、既存の台詞から読み取れる範囲にとどめ、推測で足さない。わからない欄は空けたまま、作者に聞く。
   - 下書きを見せて確かめてもらい、了承を得てから書き込む。書き終えたら先頭のマーカーの 2 行を消す。
7. 作者が望めば `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/run-ssp.ps1` でゴーストを起動して見せる（デスクトップにゴーストが現れる。試験用の SSP が別に立つので、見せ終わったら `scripts/run-ssp.ps1 -Stop` で閉じてよいか聞く）。
8. 最後に次のことを伝える。
   - 仕様検索 MCP（ukagaka-doc）は、Claude Code では初回に承認を求められる。ほかのエージェントでは `SKILL.md` の「仕様を調べる」に沿って登録する。
   - GitHub でゴーストを公開している（する予定）なら、`SKILL.md` の「ゴーストを公開するとき」のとおり metainfo を一言勧める。
   - 次にできること。作者はコマンド名を知らないので、**「〜と頼んでください」の形で 2〜3 個示す**。例:「トークを書いて」「SSP で動かして見せて」「自分のゴーストにしたい」。
