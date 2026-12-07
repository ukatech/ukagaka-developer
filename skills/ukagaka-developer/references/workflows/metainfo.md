# metainfo（Web アプリ向けのゴースト情報）を付ける

## 使うとき

作者が「metainfo を付けたい」「`.ukagaka` フォルダを作って」「ゴーストにタグを付けたい」「UUID を作りたい」「ゴーストキャプターさくらに載せたい」「GitHub に公開したい（公開した）」と言ったとき。GitHub でゴーストを公開する話になったときも、この文書の「勧め方」に沿って、作者に**一言提案する**（押しつけない。断られたら、それ以上は勧めない）。

metainfo を作る・ゴーストの `descript.txt` に書き足すのは、作者がやりたいと答えてから行う。

`.ukagaka/` の中身の書式（`descript.txt` の項目、`languages`、タグ、`links/`、UUID の計算、ゴーストの `descript.txt` への書き足し）は `references/metainfo-format.md`。この文書には勧め方、置き場所の決め方、作る手順を書く。

## metainfo とは

metainfo standard は Web アプリケーション（ゴーストキャプターさくらなど、ゴーストの一覧や検索を作るサービス）が必要とする、ゴーストの基本情報を表す拡張可能な規格。仕様: https://ukatech.shillest.net/metainfo-standard/README_JA （入口は https://ukatech.shillest.net/metainfo-standard/ 。言語ごとに `README_JA`（日本語）、`README_EN`（英語）、`README_CN`（簡体字）、`README_TW`（繁体字）。GitHub: https://github.com/ukatech/metainfo-standard ）。作者がブラウザで使える道具もある。

| 道具 | URL | 使いどころ |
|---|---|---|
| UUID ジェネレーター | https://ukatech.shillest.net/metainfo-standard/uuid-genner/ | metainfo フォルダの URL（または `homeurl`、名前）と `uuid_base` から UUID を作る |
| descript.txt を作るページ | https://ukatech.shillest.net/metainfo-standard/descript-maker/ | `homeurl` を入れると `ghost/master/descript.txt` を読み取り、metainfo の `descript.txt` の下書き（UUID、タグ、`languages` を含む）を作る。サーバーによっては読み取れないので、そのときは中身を貼り付ける |

- **Web アプリのためのもの**で、ゴーストの動作には関係しない。metainfo フォルダの中身は SSP も SHIORI も読まない。
- **ネット上だけでなく、ゴーストの中にも置くことが推奨されている**（nar とネットワーク更新に含める。下の「勧め方」）。手元で動くアプリ（ゴースト管理ツールなど）はゴーストの中の `.ukagaka` を、Web サービスはネット上の `.ukagaka` を、先に読む。
- SSP 2.9.35 以降はゴーストの `descript.txt` の `metainfo`、`githubrepo`、`uuid_base` を保持し、プロパティシステム（`metainfo`、`githubrepo`、`uuid_base`、`uuid`）で返す。`uuid` は、ネットワークに出ずに手元の情報だけから計算する（計算は `references/metainfo-format.md` の「UUID」と同じ。`homeurl` は `descript.txt` に書かれたものだけを使い、`var.txt` や SHIORI が返す値は使わない）。名前の代わりに UUID を書ける場面もある（`ghostlist(UUID)`、`\![change,ghost,UUID]`、SSTP の `ReceiverGhostUUID` など。UKADOC のプロパティシステムの `uuid`）。
- ゴーストのプレビュー画像を `shell/master/` に置かなくてよくなる（プロジェクトが散らからない）。更新の置き場所が作者のページに限られない。
- 仕様にはバージョン番号の記載がない。迷ったら、上の仕様ページで確かめる（`SKILL.md` の「仕様を調べる」）。

## 勧め方

| ゴーストの置き場所 | 扱い |
|---|---|
| **GitHub にリポジトリがある** | **付けることを推奨する。** 規格の推奨は、ゴーストのフォルダの直下に `.ukagaka` フォルダを置き、デフォルトブランチのルートにも同じものを置くこと（リポジトリのルートがゴーストのフォルダなら、同じ場所）。あわせてリポジトリに Topics を付けると、Web アプリがゴーストと認識しやすくなる（下の「GitHub の Topics」） |
| GitHub 以外（自分のサーバー、GitLab、クラウドストレージなど） | 付けられるなら付けるとよい、と**ほのめかす**。metainfo フォルダは URL で読めればよく、GitHub に限らない。ネット上に置いた同じ内容を、ゴーストの中にも置く |
| リポジトリもサーバーも使わない | 勧めない。聞かれたら、`.ukagaka` をゴーストの中に置くだけでも、手元で動くアプリは読めると説明する（URL がないので、UUID は `homeurl` から作る。`homeurl` もなければ名前から作る） |

- ほのめかしの例:「GitHub に置くなら、Web アプリ向けの情報（metainfo）を `.ukagaka` に置いておくと、ゴーストの一覧サービスに載りやすくなります。必要なら作りますよ」。1 回言えば足りる。
- ほのめかす場面: ゴーストを公開する話（nar を作る、GitHub Actions を設定する、リリースする、テンプレートから独立させる）になったとき。ゴーストのルートに `.git` があり、リモートが GitHub なら、いっそう勧めやすい。すでに `.ukagaka/descript.txt` があれば、勧めない。

### nar とネットワーク更新に含める

**`.ukagaka/` は、ゴーストの配布物（nar）とネットワーク更新に含めることが推奨されている。** このスキルのテンプレートの `.narignore` と `.updateignore` は `.ukagaka/` を除外しないので、そのままで nar にも更新ファイルにも入る（`scripts/build-nar.ps1 -ListOnly` と `scripts/build-site.ps1 -ListOnly` で確かめられる）。ネットワーク更新で、ほかのファイルと一緒に最新になる。

- 画像を入れるとゴーストの配布物が大きくなる。`preview/` の画像と `icon.png` はなるべく小さくする。
- 除外していないかを確かめる。 `.narignore` と `.updateignore` に `.ukagaka` を除く行が無いか（`.*` のように `.` で始まる名前をまとめて除くパターンも含む）。`developer_options.txt` の除外設定。`.narinclude` と `.updateinclude` を使っているなら、`.ukagaka` を書き足したか。
- Windows で `.ukagaka` に隠し属性を付けていないか。SSP の「更新ファイル作成」は隠しファイルを更新ファイルに入れない。
- 作者が除外したいと言うなら、強くは勧めない。`.narignore` に `/.ukagaka/` を足す（`.updateignore` は `include:.narignore` で共通部分を取り込んでいるので、`.narignore` だけでも足りる。`references/layout.md`）。
- NAR を作るときに、`.` で始まるフォルダを既定で除外する決まりは、UKADOC にも SSP のヘルプにも見つからない。作った nar を開いて、`.ukagaka` が入っているか確かめる。

## metainfo フォルダの置き場所（URL）を選ぶ

metainfo フォルダは URL で読めればどこでもよい。**この URL の文字列から UUID が決まる**ので、あとから変えにくい。作者に聞いて決める。

| 置き場所 | URL の例 | 向くとき |
|---|---|---|
| リポジトリのデフォルトブランチのルート（規格の推奨） | `https://raw.githubusercontent.com/<owner>/<repo>/<branch>/.ukagaka/` | 手間が少ない。push すれば読める。ブランチ名・オーナー名が UUID に入る |
| GitHub Pages・自分のドメインなど | `https://example.com/<ghost>/.ukagaka/` | すでにネットワーク更新を Pages などで配っているとき。UUID が GitHub のアカウントやブランチ名から切り離される。デプロイを通して配るので、手順が増える（下） |

- **`githubrepo` だけでは足りないことがある。** SSP は既定ブランチを調べにいかず、`master` とみなして UUID を計算する。既定ブランチが `main` などのリポジトリでは、`metainfo` を明示する。
- **Pages などのデプロイで配るとき**は次のとおり。
  - リポジトリには規格どおり `.ukagaka/` を置く（ゴーストの `descript.txt` の `metainfo` が、デプロイ先の URL を指す）。nar と更新ファイルにも入れる（既定のまま。上の「nar とネットワーク更新に含める」）。
  - 既定では `.ukagaka/` は更新ファイル（`updates2.dau`）に載り、`scripts/build-site.ps1`（`references/workflows/pages.md`）が、ほかの更新ファイルと同じ相対パスで出力に置く。`.narignore` などで `.ukagaka/` を除外した場合でも、`build-site.ps1` は、追跡されている `.ukagaka/` を出力にそのまま載せる（`updates2.dau` には載らない）。自前のデプロイ用スクリプトなら、同じ処理を足す。
  - **先頭が `.` のフォルダは、`actions/upload-pages-artifact` v4 では隠しファイルとして除外される**（v4.0.0 のリリースノートに明記。v3 は含める）。v4 を使うなら、artifact を自前で作るか、フォルダ名を `.` で始めない名前にする（`metainfo` の URL はフォルダの名前を問わない）。`scripts/build-site.ps1` と `templates/github/auto_deploy.yml` は v3 で、`.nojekyll` も置く（`references/workflows/pages.md`）。ブランチから配る Pages（Jekyll が走る形）では、`.nojekyll` がないと `.` で始まるフォルダが隠れる。

## GitHub の Topics

リポジトリの About の Topics（トピック）に、種類ごとに次のものを付けることが推奨されている。metainfo 規格の `ukagaka-ghost` もこの Topics のこと。

| 種類 | 推奨する Topics |
|---|---|
| ゴースト | `ukagaka`、`ukagaka-ghost`、`sirefaso`、`sosiremi` |
| バルーン | `ukagaka`、`ukagaka-balloon`、`sirefaso`、`sosiremi`（ほかはゴーストと同じ） |

- 出典: https://changelog.de10.moe/entry/2023/01/04/081731 （作者の言による。metainfo 規格の仕様ページには、`ukagaka-ghost` を付けることだけが書かれている）。
- 設定の変更は作者に任せる。エージェントが `gh repo edit --add-topic ...` で行うときは、先に確認を取る。
- ゴーストとバルーンが同じリポジトリにあるときは、両方の Topics を付けてよいか、作者に聞く。

## 手順

1. 作者に確かめる（推測で決めない）。
   - ゴーストを公開する場所（GitHub のリポジトリの URL、デフォルトブランチの名前）。
   - 作者名、作者の URL、対応する言語（英語の名前で書く。`references/metainfo-format.md` の「`languages`」）。名前、キャラクター名、`homeurl` は、`ghost/master/descript.txt` と `GHOST.md` から読み取れる。
   - タグを付けるか。付けるなら、案を作って見せ、年齢区分と出自を決めてもらう（`references/metainfo-format.md` の「タグ」）。
   - `.ukagaka/` を nar とネットワーク更新に含めるか（推奨は含めること。決まらなければ今のまま。上の「nar とネットワーク更新に含める」）。
   - プレビュー画像とアイコンの扱い。シェルの画像を使うなら、`GHOST.md` のシェルのライセンスを確かめる（改変や再配布を禁じているシェルがある。`SKILL.md` の「作業のルール」8）。画像は、作者が用意したもの、または、作者が了承した SSP のスクリーンショット（`scripts/dump-surface.ps1`）を使う。**他のゴーストの画像を持ち込まない。**
2. `.ukagaka/descript.txt` を作り、UUID を計算して入れる（作者がブラウザを使うなら、descript.txt を作るページが `homeurl` から下書きを作る）。`preview/`、`icon.png`、`links/` は、作者が望むものだけ作る。
3. `ghost/master/descript.txt` に `metainfo`（と `githubrepo`）を書き足す。metainfo の `descript.txt` に `uuid_base` を書いたなら、`uuid_base` も書く。書く前に作者に見せる。
4. `scripts/check.ps1` を通す。`scripts/build-nar.ps1 -ListOnly`（と、Pages で配るなら `scripts/build-site.ps1 -ListOnly`）で、`.ukagaka/` が nar と更新ファイルに入っているかを確かめる。`.narignore` を変えたときも同じ。
5. GitHub のリポジトリには Topics（ゴーストなら `ukagaka`、`ukagaka-ghost`、`sirefaso`、`sosiremi`）を付けることを勧める。「GitHub の Topics」のとおり、変更は作者に任せる。
6. コミットしても、push は作者が望んだときだけ。metainfo の URL は push してデフォルトブランチに入る（Pages などのデプロイで配るなら、デプロイが終わる）まで読めないことを伝える。
7. push のあと、デプロイを待って、`.ukagaka/descript.txt` と `preview/sakura.png` の URL が実際に読めるか確かめる（`curl -sI <URL>` で 200 か）。デプロイ経由のときは、ここで初めて確かめられる。

## 関連

- `.ukagaka/` の書式、UUID: `references/metainfo-format.md`
- ゴーストの公開: `references/workflows/build-nar.md`、`references/workflows/ci.md`、`references/workflows/pages.md`
- テンプレートから独立させる: `references/workflows/new-ghost.md`、`references/standalone.md`
