---
name: ukagaka-developer
description: 伺か（ukagaka）のゴーストを作る・直す。SHIORI は YAYA、里々（SATORI）、華和梨（KAWARI Phase 9。Phase 8 と、kawari.ini の Phase 7 のゴーストも shiori.dll を 9 に差し替えて扱う）。辞書（トーク、ランダムトーク、メニュー、マウス反応など。華和梨は kawarirc.kis か kawari.ini と、そこから読む辞書）を書く、シェル（サーフェス、画像）を直す、辞書やシェルのエラーを調べて直す、SSP で動かして試す、nar やネットワーク更新ファイルを作る、yaya.dll や satori.dll、華和梨の shiori.dll を更新する、旧 AI 開発キット（tools/ と AGENTS.md）から移行する、といったとき。ghost/master/descript.txt のあるフォルダが対象。さくらスクリプト、SHIORI イベント、SSP、SSTP、surfaces.txt の扱いも含む。
allowed-tools:
  - 'Bash(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/doctor.ps1*)'
  - 'Bash(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/check.ps1*)'
  - 'Bash(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/check-dic.ps1*)'
  - 'Bash(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/check-shell.ps1*)'
  - 'Bash(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/lint.ps1*)'
  - 'Bash(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/shiori.ps1*)'
  - 'Bash(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/dump-surface.ps1*)'
  - 'Bash(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/ssp-log.ps1*)'
  - 'Bash(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/image.ps1 info *)'
  - 'Bash(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/image.ps1 view *)'
  - 'PowerShell(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/doctor.ps1*)'
  - 'PowerShell(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/check.ps1*)'
  - 'PowerShell(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/check-dic.ps1*)'
  - 'PowerShell(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/check-shell.ps1*)'
  - 'PowerShell(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/lint.ps1*)'
  - 'PowerShell(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/shiori.ps1*)'
  - 'PowerShell(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/dump-surface.ps1*)'
  - 'PowerShell(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/ssp-log.ps1*)'
  - 'PowerShell(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/image.ps1 info *)'
  - 'PowerShell(powershell -NoProfile -ExecutionPolicy Bypass -File ${CLAUDE_SKILL_DIR}/scripts/image.ps1 view *)'
  - 'WebFetch(domain:ssp.shillest.net)'
  - 'WebFetch(domain:ukatech.shillest.net)'
  - 'WebFetch(domain:yaya-shiori.github.io)'
---

# ukagaka-developer

伺か（ukagaka）のゴーストを、AI と一緒に作る・直すためのスキル。対応する SHIORI は YAYA、里々（SATORI）、華和梨（KAWARI）Phase 9。華和梨の Phase 8 と Phase 7（`kawari.ini`）のゴーストも、`shiori.dll` を 9 に差し替えれば辞書を書き換えずに動くので扱う（`references/kawari/update.md`）。Phase 6 以前は対象外。作者（ユーザー）は創作に集中し、決まった作業（環境の準備、チェック、動作確認、nar の作成、SHIORI の更新）はこちらで引き受ける。

作者はスキルの名前もコマンドも知らず、「〜して」と普通の言葉で頼む。何ができるかを聞かれたときや、準備を終えたときは、「〜と頼んでください」の形で例を示す。

## このスキルのフォルダ

この文書（`SKILL.md`）のあるフォルダを「スキルのフォルダ」と呼ぶ。以降の `scripts/`、`references/`、`templates/` は、すべてそこからの相対パス。

```
SKILL.md
scripts/       実行する。共通のものは直下、SHIORI 固有のものは shiori/yaya/、shiori/satori/、shiori/kawari/
references/    引く。必要な文書だけを読む（下の「こう頼まれたら」と「資料」）
  workflows/   作業ごとの手順書
  yaya/        YAYA の辞書の書き方、チェック、更新、コマンド（satori/、kawari/ も同じ）
templates/     ゴーストに足す入門用ファイル（GHOST.md など）の元
```

- スクリプトは `powershell -NoProfile -ExecutionPolicy Bypass -File <スキルのフォルダ>/scripts/<名前>.ps1 ...` で呼ぶ。Claude Code では `${CLAUDE_SKILL_DIR}/scripts/doctor.ps1` のように書ける（展開されないエージェントでは、スキルのフォルダのフルパスに読み替える）。**作業フォルダはゴーストのルート**（`ghost/` と `shell/` が並んでいるフォルダ）。別の場所からは `-GhostRoot <フォルダ>`。
- スキルのフォルダには**書き込まない**（プラグインの更新で置き換わる）。スクリプトはゴーストのフォルダにも何も増やさず、ビルドした道具や設定はホームフォルダ（`%LOCALAPPDATA%\ukagaka-developer`）に置く。

## 作業を始める前に

1. **ゴーストのルートの `GHOST.md` を読む。** ゴーストの名前、キャラクターと使えるサーフェス、ライセンス、辞書の構成、トークの書き方など、このゴースト固有の情報はそこにある。無い、または先頭に `<!-- devkit:ghost-template -->` が残っている（まだ書かれていない）ときは、`references/workflows/setup.md` に沿って下書きすることを作者に提案する。
2. **`scripts/doctor.ps1` を実行する**（何も変更しない）。ゴーストのルートと SHIORI、足りないもの、直し方が出る。`required` が足りなければ、ほかの作業の前に `references/workflows/setup.md` を提案する。
3. **SHIORI に合った `dictionary.md` を読む。** 辞書を書く・直すときは、`references/yaya/dictionary.md`、`references/satori/dictionary.md`、`references/kawari/dictionary.md` のどれかを先に読む。3 つは文法も、トークの書き方も、拾えるエラーも別物。華和梨では doctor の次の行も見る。
   - `KAWARI Phase 9` が missing: `shiori.dll` が古い。ほかの作業の前に `references/kawari/update.md` による更新を提案する。
   - `a Phase 7 ghost`: 辞書の書き方も確かめ方も別。`references/kawari/dictionary.md` の「Phase 7 のゴースト」を読む。
   - `UTF-8 dictionaries` が missing: 辞書が Shift_JIS。編集の前に `references/kawari/dictionary.md` の「文字コード」を読む。
4. doctor の `old development kit` が missing なら、旧 AI 開発キット（`tools/`、`docs/agents/` など）が残っていて、エージェントに 2 組の指示が届く。`references/workflows/migrate-from-devkit.md` による移行を提案する。

## こう頼まれたら

対応する手順書を**読んでから**作業する。

| 作者の言い方（例） | 読むもの |
|---|---|
| 「セットアップして」「始めたい」「足りないものを入れて」「GHOST.md を書いて」 | `references/workflows/setup.md` |
| 「チェックして」「エラーが出ていないか見て」「辞書のエラーを直して」「lint かけて」 | `references/workflows/check.md`（と、SHIORI の `check.md`） |
| 「トークを書いて」「ランダムトークを足して」「メニューを作って」「反応を直して」 | SHIORI の `dictionary.md`（`references/yaya/`、`references/satori/`、`references/kawari/`） |
| 「SSP で試して」「動かして見せて」「このトークを再生して」 | `references/workflows/try-in-ssp.md` |
| 「シェルの画像を直して」「画像を編集して」「表情のパーツを作って」「32bit PNG にして」 | `references/workflows/edit-shell-image.md` |
| 「表情を増やして」「新しい表情を作って」「画像生成で表情差分を作って」「表情の合成が汚いので直して」 | `references/workflows/add-expression.md`（画像生成 AI は作者が了承したときだけ） |
| 「nar を作って」「配布用のファイルを作って」「リリースしたい」「更新ファイルを作って」 | `references/workflows/build-nar.md`（GitHub Actions は `ci.md`） |
| 「GitHub Pages で配りたい」「ネットワーク更新を自動にしたい」「homeurl を移したい」「配布先を変えたい」 | `references/workflows/pages.md` |
| 「SHIORI を最新にして」「YAYA を更新して」「システム辞書を更新して」「YAYA 6 にして」「里々を更新して」「華和梨 9 にして」「（SHIORI の）バージョンを教えて」 | `references/workflows/update-shiori.md` と、SHIORI の `update.md` |
| 「辞書を UTF-8 にして」「Shift_JIS の辞書を直したい」（華和梨） | `references/kawari/dictionary.md` の「文字コード」 |
| 「このゴーストの決まりを自動で確かめたい」「トークの書き方のチェックを足したい」「同じ間違いを繰り返さないようにしたい」 | `references/workflows/custom-checks.md` |
| 「自分のゴーストを作りたい」「テンプレート（サンプル）から独立させたい」 | `references/workflows/new-ghost.md` |
| 「metainfo を付けたい」「`.ukagaka` フォルダを作って」「ゴーストにタグを付けたい」「UUID を作りたい」「ゴーストキャプターさくらに載せたい」「GitHub に公開したい」 | `references/workflows/metainfo.md` |
| 「旧キットを外して」「tools フォルダを片付けたい」「開発キットからスキルに移したい」 | `references/workflows/migrate-from-devkit.md` |
| 「里々のログを見たい」「ログ受信ウインドウを開いて」 | `references/commands.md`（`scripts/log-window.ps1`） |
| 「スキルを更新して」「ukagaka-developer を最新にして」 | `references/workflows/update-skill.md` |

## 作業のルール

1. **辞書や `ghost/master/` の設定を変更したら、必ず `scripts/check-dic.ps1` を通す。** エラーが残ったゴーストは、YAYA では緊急モードで起動してほとんど話さなくなり、里々と華和梨では辞書が正しく読み込まれない。`scripts/check.ps1` は、`check-dic`、シェルのチェック、`lint` を順に行う（`shell/` を変更したら `scripts/check-shell.ps1` も通す）。
2. **辞書の関数やトークを書いたり直したりしたら、`scripts/shiori.ps1` で実際に呼び出して**、返すスクリプトと実行時のエラー（読み込みのチェックでは見つからない）を確かめる。ファイルの書き込み、外部プログラムの実行、SAORI の呼び出しをする関数やトークは、本当に動く（SAORI の中には、画面を塗りつぶすものもある）。中身を読んで、作者に断ってから呼ぶ。
3. **SSP で動かして確かめるときは、先に `scripts/run-ssp.ps1` で試験用の SSP を立ててから** `scripts/sstp.ps1` で送る。立てていないと、作者がふだん使っている SSP（9801）に送ってしまう（`references/workflows/try-in-ssp.md`）。
4. 仕様（さくらスクリプトのタグ、SHIORI イベントの名前と Reference、YAYA・里々・華和梨の関数、`descript.txt` や `surfaces.txt` の項目）を**推測で書かない**。確かでないときは下の「仕様を調べる」で確かめる。
5. 文字コードは UTF-8（BOM なし）、改行は LF、辞書のインデントは YAYA がタブ、里々は行頭の指定の位置にタブ（`.editorconfig` と、SHIORI の `dictionary.md`）。元からある文書（`readme.txt` など）の文字コードは変えない。**Shift_JIS の辞書（古い華和梨のゴーストに多い）は、UTF-8 前提の道具で編集しない**（`references/kawari/dictionary.md` の「文字コード」）。
6. **編集しないもの**: SHIORI 本体（`yaya.dll`、`satori.dll`、`satorite.exe`、華和梨の `shiori.dll`）、華和梨の暗号化した辞書（`.kaw` など。元の辞書を直して暗号化し直す）、YAYA のシステム辞書（`ghost/master/dic/system/` または `ghost/master/system/`。変更が要るなら上流の yaya-dic に提案する）、実行時に作られるファイル（`yaya_variable.cfg`、`satori_savedata.*`、`profile/` など）。SHIORI 本体とシステム辞書は `references/workflows/update-shiori.md` の手順で更新する。
7. 既存のトークや作者が書いた台詞を、頼まれていないのに大量に書き換えたり消したりしない。未使用の関数、変数、単語群が見つかっても、報告するだけにする。
8. シェルの画像は `GHOST.md` でライセンスを確かめるまで編集しない（改変を禁じているシェルがある）。画像の編集には `scripts/image.ps1` を使う（書き出すのは 32bit RGBA PNG）。
9. **作者の確認を取ってから行うこと**: アプリのインストール、SSP へのゴーストのインストール、SHIORI やスキルの更新、旧キットの除去、リリース、ネットワーク更新ファイルのアップロード、リポジトリの設定の変更、git のコミットと push など、手元のファイル編集を超える操作。ネットワークに出る操作（ダウンロード、GitHub への問い合わせ）は、確認だけ（`-DryRun`）でも一言伝えてから行う。upstream（親リポジトリ）への PR は、作者が明示的に許可するまで一切しない。
10. `scripts/` の外から ukagaka-developer のスクリプトを書き換えない。足したい機能はゴーストの側に置くか（点検なら `.github/ghost-checks.json` に登録できる。`references/workflows/custom-checks.md`）、https://github.com/ukatech/ukagaka-developer に提案する。ゴーストの側に PowerShell のスクリプトを置くときは、Windows PowerShell 5.1 でも動くように、**ASCII 文字だけで**書く（BOM のないファイルの日本語は 5.1 で文字化けする）。

## 仕様を調べる

さくらスクリプトのタグ、SHIORI イベントの名前と Reference、YAYA・里々・華和梨の関数や文法、設定ファイルの項目は、推測で書かず、次の順で確かめる。

1. **MCP サーバー `ukagaka-doc`**（UKADOC、SSP ヘルプ、YAYA docs、里々 docs、華和梨 docs などの検索。`https://ssp.shillest.net/ukadoc/mcp`）。Claude Code ではプラグインに入っている（初回に承認が要る）。ほかのエージェントでは HTTP（Streamable HTTP）のサーバーとして登録する。
   - `search_docs` の query はスペースを含まない単語 1 つ（`OnSurfaceRestore`、`\q`、`選択肢`）。絞り込みは `source`（`ukadoc` / `ssp_help` / `yaya_docs` / `satori_docs` / `kawari_docs`）と `category` で行う。0 件なら短い語に分解し、日本語の説明語、英語のタグ名、上位概念から引き直す。本文は `get_doc` で読む。内容は定期的なスナップショットで、最新でないことがある。
2. **一次資料を読む。**
   - UKADOC: https://ukatech.shillest.net/ukadoc-spec/ の `<名前>.html`。さくらスクリプト `list_sakura_script`、SHIORI イベント `list_shiori_event`、SHIORI リソース `list_shiori_resource`、ゴーストの descript.txt `descript_ghost`、シェルの descript.txt `descript_shell`、surfaces.txt `descript_shell_surfaces`、バルーン `descript_balloon`、プロパティシステム `list_propertysystem`、SHIORI/3.0 `spec_shiori3`、SAORI と本体内蔵モジュール `spec_saori_ex`、SSTP `spec_sstp`、install.txt / .narignore / .updateignore / delete.txt `descript_install`、ネットワーク更新 `dev_update`
   - metainfo（`.ukagaka/`）: https://ukatech.shillest.net/metainfo-standard/ （GitHub: https://github.com/ukatech/metainfo-standard ）
   - YAYA: yaya-docs https://yaya-shiori.github.io/yaya-docs/ 、本体 https://github.com/YAYA-shiori/yaya-shiori 、システム辞書 https://github.com/YAYA-shiori/yaya-dic
   - 里々: satori-docs https://ukatech.shillest.net/satori-docs/ （`ukatech.github.io/satori-docs/` はここに転送される）、本体 https://github.com/ukatech/satoriya-shiori
   - 華和梨: kawari-docs https://ukatech.shillest.net/kawari-docs/ （生の Markdown は `kis/set.md` のようにリポジトリと同じパスで読める。AI 向けの案内は `llms.txt`）、本体 https://github.com/ukatech/kawari
   - 各資料の中の構成は SHIORI の `dictionary.md` の冒頭にある。
3. それでもわからなければ Web 検索する。

関数の戻り値や細かい挙動は、調べたうえで `scripts/shiori.ps1 -Eval` でこのゴーストの dll に評価させて確かめられる。調べものは小さく速いモデルのサブエージェントに任せるとよい（Claude Code のプラグインには `ukagaka-researcher` が入っている）。

## 資料

必要になったときに読む。

| 資料 | 中身 |
|---|---|
| `references/commands.md` | スクリプトの一覧、オプション、終了コード、SSP の探し方、ホームフォルダ |
| `references/yaya/commands.md`、`references/satori/commands.md`、`references/kawari/commands.md` | SHIORI ごとの `check-dic` `shiori` `lint` `update-shiori` の使い方 |
| `references/image-editing.md` | `scripts/image.ps1` の操作の一覧 |
| `references/face-compose.md` | `scripts/face-compose.py`（生成した顔を立ち絵に貼る任意の道具）の使い方 |
| `references/metainfo-format.md` | metainfo（`.ukagaka/`）の書式、UUID の計算 |
| `references/yaya/aya-lilith.md` | YAYA のあやりりす / あやりりす EX（簡易記法）の勘所と、つまずきやすいところ |
| `references/yaya/system-dic-restructure.md` | YAYA の古い構成のシステム辞書を、今の yaya-dic の構成に再編する手順 |
| `references/layout.md` | ゴーストのディレクトリ構成。どのファイルが何をするか、実行時に作られるもの |
| `references/standalone.md` | テンプレートから独立させるとき、配布する前に変えるものの一覧 |
| `references/ai-guidelines.md` | AI を使ったゴースト制作のガイドラインと、AI がやりがちな失敗 |

## ゴーストを公開するとき

ゴーストを GitHub で公開する話になったら（リポジトリを作る、GitHub Actions を設定する、nar をリリースする、テンプレートから独立させる）、Web アプリ向けの情報 metainfo（`.ukagaka/`）を付けることを一言勧める。GitHub 以外で公開するときは、付けられるなら付けるとよいと軽くほのめかす。すでにあるか、断られたら、それ以上は勧めない。勧め方と作り方は `references/workflows/metainfo.md`。

## AI を使ったゴースト制作の約束

伺かは、作者が手作りしたゴーストを配り合う文化の上に成り立っている（詳しくは `references/ai-guidelines.md`）。

- 他のゴーストの台詞、シェル画像、辞書を、コピーしたり言い換えたりして持ち込まない。参考にしてよいのは公開されている仕様と、このゴースト自身の辞書（元にしたテンプレートやサンプルゴーストを含む）だけ。
- 実在の人物を模したキャラクターを作らない。AI の側から既存のキャラクターを持ち込まない。
- 生成したトークは、作者が読んで確かめてから公開するものとして書く。数を増やすための大量生成はしない。
- 画像生成 AI でシェルの絵（表情など）を描かせるのは、作者がはっきり了承したときだけ（`references/workflows/add-expression.md`）。
- 頼まれていないのに、ユーザーの PC に影響する処理（`\![open,...]`、`\![execute,...]`、`\-`、外部プログラムの実行、ファイルの書き込み、SAORI の読み込みなど）を書かない。

## 里々で発展的な処理をするとき

選択肢やメニュー、一覧表示などの画面づくり、好感度のような仕組みが里々で作れるかの判断、動作の検証には、第三者のスキル ukagaka-satori-helper（MIT License、https://github.com/earlduant/ukagaka-satori-helper ）が役に立つ。同梱はしていない。入っていなければ、使うかを作者に提案し、了承を得てから入れる（Claude Code: `claude plugin marketplace add earlduant/ukagaka-satori-helper` のあと `claude plugin install ukagaka-satori-helper --scope project`。Codex など: GitHub から ZIP を取得し、`skills/ukagaka-satori-helper/` を `.agents/skills/` に置く）。入れても、上の「作業のルール」は変わらない。
