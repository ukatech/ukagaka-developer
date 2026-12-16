# metainfo（Web アプリ向けのゴースト情報）を付ける

## 使うとき

作者が「metainfo を付けたい」「`.ukagaka` フォルダを作って」「ゴーストにタグを付けたい」「UUID を作りたい」「ゴーストキャプターさくらに載せたい」「GitHub に公開したい（公開した）」と言ったとき。ゴーストを公開する話になったときも、下の「勧め方」に沿って一言提案する（押しつけない。断られたら、それ以上は勧めない）。作る・ゴーストの `descript.txt` に書き足すのは、作者がやりたいと答えてから。

`.ukagaka/` の書式（`descript.txt` の項目、`languages`、タグ、`links/`、UUID の計算、ゴーストの `descript.txt` への書き足し）は `references/metainfo-format.md`。

## metainfo とは

Web アプリ（ゴーストキャプターさくらなど、ゴーストの一覧や検索を作るサービス）が使う、ゴーストの基本情報の規格。仕様: https://ukatech.shillest.net/metainfo-standard/README_JA （ほかの言語は `README_EN`、`README_CN`、`README_TW`）。作者がブラウザで使える道具もある。

| 道具 | URL | 使いどころ |
|---|---|---|
| UUID ジェネレーター | https://ukatech.shillest.net/metainfo-standard/uuid-genner/ | metainfo フォルダの URL（または `homeurl`、名前）と `uuid_base` から UUID を作る |
| descript.txt を作るページ | https://ukatech.shillest.net/metainfo-standard/descript-maker/ | `homeurl` から `ghost/master/descript.txt` を読み、metainfo の `descript.txt` の下書き（UUID、タグ、`languages` を含む）を作る。読み取れないサーバーでは中身を貼り付ける |

- ゴーストの動作には関係しない。`.ukagaka/` の中身は SSP も SHIORI も読まない。
- ネット上だけでなく、ゴーストの中にも置くことが推奨されている（下の「nar とネットワーク更新に含める」）。手元で動くアプリはゴーストの中の `.ukagaka` を、Web サービスはネット上の `.ukagaka` を先に読む。
- SSP 2.9.35 以降は、ゴーストの `descript.txt` の `metainfo`、`githubrepo`、`uuid_base` から、ネットに出ずに `uuid` を計算し、プロパティシステムで返す。名前の代わりに UUID を書ける場面もある（`\![change,ghost,UUID]`、SSTP の `ReceiverGhostUUID` など。UKADOC のプロパティシステムの `uuid`）。

## 勧め方

| ゴーストの置き場所 | 扱い |
|---|---|
| **GitHub にリポジトリがある** | **付けることを推奨する。** ゴーストのフォルダの直下と、デフォルトブランチのルートに `.ukagaka` を置く（リポジトリのルートがゴーストのフォルダなら同じ場所）。リポジトリの Topics も勧める（下の「GitHub の Topics」） |
| GitHub 以外（自分のサーバー、GitLab、クラウドストレージなど） | 付けられるなら付けるとよい、と**ほのめかす**。metainfo フォルダは URL で読めればよい。ネット上に置いた同じ内容を、ゴーストの中にも置く |
| リポジトリもサーバーも使わない | 勧めない。聞かれたら、ゴーストの中に置くだけでも手元のアプリは読めると説明する（UUID は `homeurl`、なければ名前から作る） |

例:「GitHub に置くなら、Web アプリ向けの情報（metainfo）を `.ukagaka` に置いておくと、ゴーストの一覧サービスに載りやすくなります。必要なら作りますよ」。すでに `.ukagaka/descript.txt` があれば勧めない。

## nar とネットワーク更新に含める

**`.ukagaka/` は、nar とネットワーク更新に含めることが推奨されている。** テンプレートの `.narignore` と `.updateignore` は除外しないので、そのままで両方に入る（`scripts/build-nar.ps1 -ListOnly`、`scripts/build-site.ps1 -ListOnly` で確かめる）。

- 除外していないかを確かめる: `.narignore` と `.updateignore` の行（`.*` のように `.` で始まる名前をまとめて除くパターンも）、`developer_options.txt` の除外設定、`.narinclude` / `.updateinclude` を使っているなら `.ukagaka` を書き足したか、Windows で `.ukagaka` に隠し属性が付いていないか（SSP の「更新ファイル作成」は隠しファイルを入れない）。
- 画像を入れると配布物が大きくなる。`preview/` の画像と `icon.png` はなるべく小さくする。
- 作者が除外したいと言うなら、強くは勧めない。`.narignore` に `/.ukagaka/` を足す（`.updateignore` は `include:.narignore` で取り込んでいる）。

## metainfo フォルダの置き場所（URL）を選ぶ

**この URL の文字列から UUID が決まる**ので、あとから変えにくい。作者に聞いて決める。

| 置き場所 | URL の例 | 向くとき |
|---|---|---|
| リポジトリのデフォルトブランチのルート（規格の推奨） | `https://raw.githubusercontent.com/<owner>/<repo>/<branch>/.ukagaka/` | 手間が少ない。push すれば読める。ブランチ名・オーナー名が UUID に入る |
| GitHub Pages・自分のドメインなど | `https://example.com/<ghost>/.ukagaka/` | すでにネットワーク更新を Pages などで配っているとき。UUID が GitHub のアカウントやブランチ名から切り離される |

- **既定ブランチが `master` でないリポジトリでは、`metainfo` を明示する。** SSP は既定ブランチを調べず、`githubrepo` だけなら `master` とみなして UUID を計算する。
- Pages などのデプロイで配るときは、リポジトリには規格どおり `.ukagaka/` を置き、ゴーストの `descript.txt` の `metainfo` でデプロイ先の URL を指す。`scripts/build-site.ps1`（`references/workflows/pages.md`）は、追跡されている `.ukagaka/` を出力に置く（`.narignore` で除外していても）。自前のデプロイなら同じ処理を足す。
- **先頭が `.` のフォルダは、`actions/upload-pages-artifact` v4 では除外される**（v3 は含める。このスキルの `auto_deploy.yml` は v3）。ブランチから配る Pages（Jekyll が走る形）では、`.nojekyll` が無いと `.` で始まるフォルダが隠れる。

## GitHub の Topics

リポジトリの About の Topics に、ゴーストなら `ukagaka`、`ukagaka-ghost`、`sirefaso`、`sosiremi`、バルーンなら `ukagaka`、`ukagaka-balloon`、`sirefaso`、`sosiremi` を付けることが推奨されている（metainfo の仕様ページにあるのは `ukagaka-ghost` だけ。ほかは https://changelog.de10.moe/entry/2023/01/04/081731 ）。設定は作者に任せる（エージェントが `gh repo edit --add-topic` で行うときは確認を取る）。ゴーストとバルーンが同じリポジトリにあるときは、両方を付けてよいか聞く。

## 手順

1. 作者に確かめる（推測で決めない）。
   - 公開する場所（GitHub のリポジトリの URL、デフォルトブランチの名前）。
   - 作者名、作者の URL、対応する言語（`references/metainfo-format.md` の「`languages`」）。名前、キャラクター名、`homeurl` は、`ghost/master/descript.txt` と `GHOST.md` から読み取れる。
   - タグを付けるか。付けるなら、案を作って見せ、年齢区分と出自を決めてもらう（`references/metainfo-format.md` の「タグ」）。
   - プレビュー画像とアイコンの扱い。シェルの画像を使うなら、`GHOST.md` でシェルのライセンスを確かめる。画像は、作者が用意したもの、または作者が了承した合成画像（`scripts/dump-surface.ps1`）を使う。
2. `.ukagaka/descript.txt` を作り、UUID を計算して入れる。`preview/`、`icon.png`、`links/` は、作者が望むものだけ作る。
3. `ghost/master/descript.txt` に `metainfo`（と `githubrepo`）を書き足す。metainfo の `descript.txt` に `uuid_base` を書いたなら、`uuid_base` も書く。書く前に作者に見せる。
4. `scripts/check.ps1` を通す。`scripts/build-nar.ps1 -ListOnly`（Pages で配るなら `scripts/build-site.ps1 -ListOnly` も）で、`.ukagaka/` が入っているかを確かめる。
5. GitHub のリポジトリには Topics を勧める。
6. push は作者が望んだときだけ。metainfo の URL は、push してデフォルトブランチに入る（デプロイで配るなら、デプロイが終わる）まで読めないことを伝える。push のあと、`.ukagaka/descript.txt` と `preview/sakura.png` の URL が読めるか確かめる（`curl -sI <URL>` で 200 か）。
