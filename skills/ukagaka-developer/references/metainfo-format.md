# metainfo の書式

`.ukagaka/` の中身（フォルダ、`descript.txt`、`languages`、タグ、`links/`）、ゴーストの `descript.txt` への書き足し、UUID の計算。作者に勧める場面と、置き場所の決め方、作る手順は `references/workflows/metainfo.md`。

## フォルダの構成

ゴーストのフォルダの直下（`ghost/` や `shell/` と同じ階層）に `.ukagaka/` を置く。GitHub にリポジトリがあるなら、デフォルトブランチのルートにも同じものを置く（リポジトリのルートがゴーストのフォルダなら、同じ場所）。例: `https://github.com/<owner>/<repo>/tree/master/.ukagaka`

```
.ukagaka/
  descript.txt      必須。ゴーストの基本情報
  preview/          任意。プレビュー画像（フォルダも中身も任意）
    sakura.png        sakura と kero の 2 枚を推奨（動くなら sakura.apng / kero.apng）。kero1.png、kero2.png なども可
    kero.png
  icon.png          任意。アイコン
  links/            任意。関連リンクの情報（txt を任意の数）
  infos/            任意。Web アプリ向けの追加情報（txt を任意の数）
  jump_to.txt       別の metainfo フォルダへ移すとき（このフォルダが非推奨のときだけ。アプリが移転を確かめるのはネット上のフォルダ。ゴーストの中の .ukagaka に置いてもよいが、意味はあまりない）
```

## `.ukagaka/descript.txt`

UTF-8。**1 行目は `//meta info`**。`キー,値` の行を並べる。行末までの `//` はコメント（`://` は URL なのでコメントではない）。

```
//meta info
type,ghost
name,<ゴーストの名前>
uuid,<UUID。下の「UUID」>
sakura.name,<\0 のキャラクター名>
kero.name,<\1 のキャラクター名>
has_terms,0
craftman,<作者名>
craftmanurl,<作者の URL>
homeurl,<ゴーストの homeurl>
languages,Japanese
```

| キー | 必須 | 内容 |
|---|---|---|
| `type` | 必須 | `ghost` 固定 |
| `name` | 必須 | ゴーストの名前 |
| `craftman` | 必須 | 作者 |
| `craftmanurl` | 必須 | 作者へのリンク |
| `uuid` | 必須 | 一意な識別子（下の「UUID」） |
| `languages` | 必須 | ゴーストが対応する言語。**英語の名前**（Unicode CLDR の英語の言語名）で書き、複数は `,` で区切る。`ja` のような言語コードではない（下の「`languages`」） |
| `sakura.name` | `type` が `ghost` のとき必須 | メインキャラクターの名前 |
| `kero.name` | 任意 | 相方の名前。複数いれば `kero1.name`、`kero2.name` のように区別する |
| `has_terms` | 任意 | `terms.txt` があれば 1、なければ 0（省略は 0。`terms.txt` は https://ukatech.shillest.net/ukadoc-spec/manual_directory.html ） |
| `icon` | 任意 | アイコンのリンク。省略すると、`.ukagaka/icon.png` があればそれ |
| `homeurl` | 任意 | ゴーストの `descript.txt` の `homeurl` と同じ意味の値（ネットワーク更新の URL）。ゴーストが持つものをそのまま写す |
| `uuid_base` | 任意 | UUID の衝突を避けるための追加の文字列 |
| `tags` | 任意 | ゴーストの特徴を表すタグ。複数は `,` で区切る（下の「タグ」） |

- `icon.png` は、ゴーストの `icon.ico` に 256px の PNG が入っているなら、そのまま取り出せる（`scripts/image.ps1` では ICO を扱わない）。確かめたやり方は次のとおり。

  ```powershell
  $b = [IO.File]::ReadAllBytes('ghost/master/icon.ico')
  $n = [BitConverter]::ToUInt16($b, 4)
  for ($i = 0; $i -lt $n; $i++) {
      $e = 6 + 16 * $i
      if ($b[$e] -eq 0) {   # 幅 0 は 256px
          $size = [BitConverter]::ToUInt32($b, $e + 8)
          $off = [BitConverter]::ToUInt32($b, $e + 12)
          if ($b[$off] -eq 0x89 -and $b[$off + 1] -eq 0x50) {   # PNG の署名
              [IO.File]::WriteAllBytes('.ukagaka/icon.png', $b[$off..($off + $size - 1)])
          }
      }
  }
  ```

  256px が BMP 形式の ICO なら、この方法は使えない。
- `preview/` は、シェルの立ち絵（`surface0.png` など）を複製するのが手早い。シェルのライセンスが許すかは、先に確かめる（`GHOST.md`）。立ち絵を作り直したら、複製も入れ替える。
- `homeurl` は、ゴーストが持つ `homeurl`（ネットワーク更新の URL）をそのまま写す。UUID の元になる値でもある（下の「UUID」）。
- 項目の意味や値が確かでないときは、推測で書かず、仕様ページ（https://ukatech.shillest.net/metainfo-standard/ ）を読む。

## `languages`

ゴーストが対応する言語を、**英語の名前**で書く。名前は Unicode CLDR の英語の言語名にそろえる（ブラウザの `Intl.DisplayNames` が英語で返す名前と同じ）。複数は `,` で区切る。

```
languages,Japanese,English
```

| 言語 | 書く値 |
|---|---|
| 日本語 | `Japanese` |
| 英語 | `English` |
| 簡体字中国語 | `Simplified Chinese` |
| 繁体字中国語 | `Traditional Chinese` |
| 韓国語 | `Korean` |
| ドイツ語 | `German` |
| ロシア語 | `Russian` |
| フランス語 | `French` |
| スペイン語 | `Spanish` |

- 一覧にない言語も同じ形の英語名で自由に書ける。大文字・小文字は区別されないが、一覧のとおりに書く。
- SSP の言語一覧にある `Chinese-Simplified`、`Chinese-Traditional` は、アプリが別名として受け付けてよいが、書くときは `Simplified Chinese`、`Traditional Chinese` にする。
- 対応する言語は辞書とシェルから推測せず、**作者に聞く**。

## タグ（`tags`）

Web アプリがゴーストの検索・絞り込み・一覧に使う。作者の自己申告で、任意。

```
tags,all-ages,original,female,comedy,timer
```

- `,` で区切って並べる。前後の空白と空のタグは無視される。タグに `,` と `//` は書けない。1 つ 32 文字まで、20 個までが目安。
- 推奨タグの一覧は規格の `recommended_tags.csv`（https://github.com/ukatech/metainfo-standard/blob/master/recommended_tags.csv ）。ここに写さず、付けるたびに読む（一覧は増える）。
  - `id` 列（`all-ages`、`original`、`female`、`slice-of-life`、`timer` など）を書くのが推奨。日本語の表示名（`ja` 列）や別名（`aliases` 列）で書いても、アプリは同じタグとして扱う。
  - `category` 列は `rating`（年齢区分）、`warning`（注意書き）、`origin`（出自）、`character`（キャラクター）、`mood`（雰囲気・世界観）、`feature`（機能）、`status`（状態）。
  - 一覧にないタグ（`嫌ゴ`、`擬人化` など）も自由に書ける。書いたとおりに表示される。
- **年齢区分（`all-ages`、`r15`、`r18`）は 1 つだけ書く。** 書かないと「不明」で、全年齢向けとはみなされない。性的・暴力的な表現があるなら、`warning` のタグ（`sexual`、`violence` など）も添える。
- 言語、キャラクターの人数、SHIORI の種類のように、ほかの項目やゴーストのファイルからわかることは、タグにしない。
- 選び方: `GHOST.md`、readme、辞書（メニューの機能）から、キャラクター、雰囲気、機能を拾って案を作り、作者に見せて決める。年齢区分と出自（`original` か `fan-work` か）は、作者の判断が要る。迷うものは付けずに作者に聞く。
- タグは `.ukagaka/descript.txt` の `tags` に書く。ゴーストの `descript.txt` に `metainfo.tags` として書く方法は廃止された（下の「ゴーストの `descript.txt` に書き足す」）。metainfo フォルダを持たないゴーストでも、`.ukagaka/descript.txt` だけをゴーストに含めれば、タグを付けられる（ネット上の置き場所は要らない）。
- 「タグだけ付けたい」と言われたら、`.ukagaka/descript.txt`（必須項目と `tags`）だけを作る。必須項目は `homeurl`（なければ名前）から UUID を作って埋める。あとでネット上の URL を決めると UUID が変わるので、そのときは作り直す。

## `.ukagaka/links/`

任意。規格で決まっているのは次の 2 つ。どちらも、書き方は 2 通り。

| ファイル | 使うとき |
|---|---|
| `mirror_repo.txt` | ゴーストのファイルがこのリポジトリでは更新されず、ミラーのリポジトリがあるとき。GitHub リポジトリの URL |
| `nar_release_repo.txt` | nar がこのリポジトリでリリースされず、別のリポジトリでリリースされるとき。GitHub リポジトリの URL |

- 単純: URL を 1 行だけ書く。
- 複雑: UTF-8、`//` でコメントを書ける。`link,<URL>` が必須。`nar_file_name,<nar のファイル名>` は任意（リリースのリポジトリでの nar の名前を Web アプリに伝える）。
- 規格にないファイルはファイル名に Web アプリの名前か略称を含める（例: `GCS_link.txt`）。

`.ukagaka/infos/` は、Web アプリ向けの追加情報を置く txt の置き場。形式は Web アプリごとに決まるので、頼まれたときだけ、そのアプリの仕様を調べる。

## ゴーストの `descript.txt` に書き足す

ゴーストの `ghost/master/descript.txt` に、次のどちらか（両方でもよい）を書くことが推奨されている。アプリがゴーストから metainfo フォルダにたどり着けるようになる。

```
metainfo,https://raw.githubusercontent.com/<owner>/<repo>/<branch>/.ukagaka/
githubrepo,https://github.com/<owner>/<repo>
```

- `metainfo` は metainfo フォルダの URL、`githubrepo` は GitHub プロジェクトの URL。効果は同じ。
- `ghost/master/descript.txt` は、ゴーストの本体の設定なので、**書き足す前に作者に確かめる**。書き足したら `scripts/check-dic.ps1` を通す（`SKILL.md` の「作業のルール」1）。文字コードと改行は今のままにする。
- metainfo を持たない既存のゴーストに、あとから metainfo と UUID を付けるときも、この書き足しで足りる。
- 既定ブランチが `master` でないリポジトリでは、`githubrepo` だけだと SSP が計算する UUID と合わない。`metainfo` も書く（`references/workflows/metainfo.md` の「metainfo フォルダの置き場所（URL）を選ぶ」）。
- ゴーストの `descript.txt` に `homeurl` が無いときは、UUID は `metainfo` の URL から決まる（`homeurl` は metainfo が無いときにだけ使われる）。
- metainfo の `descript.txt` に `uuid_base` を書いたら、ゴーストの `descript.txt` にも同じ値を接頭辞のない `uuid_base` として書く（ネットにつながずに UUID を計算できるように。SSP もこれを読む）。
- **廃止された書き方: `metainfo.` を頭に付けた項目**（`metainfo.tags`、`metainfo.languages`、`metainfo.uuid_base` など）。以前の規格は metainfo の `descript.txt` の項目を、ゴーストの `descript.txt` に `metainfo.` を付けて書けるとしていた。今は廃止されていて、`.ukagaka/` をゴーストに含めれば足りる。
  - **新しく書かない。** ゴーストの `descript.txt` に残っていたら、`metainfo.uuid_base` は `uuid_base` に書き直し、ほかの `metainfo.<項目>` は `.ukagaka/descript.txt` に移す。書き換えは作者に確かめてから行う。
  - アプリはこれらの項目を読まなくてよい。プレフィクスのない `metainfo`（metainfo フォルダの URL）は、廃止されていない。
- 項目が複数の場所にあるときは、アプリは、metainfo フォルダの `descript.txt`、ゴーストの `<項目>`（`name`、`sakura.name`、`kero.name`、`craftman`、`craftmanurl`、`homeurl` など、もとから同じ意味の項目だけ）の順に採る。ゴーストの `icon`（タスクトレイのアイコン）は metainfo の `icon`（画像のリンク）の代わりにはならない。
- ゴーストの `descript.txt` の文字コードは `charset` に従う。

## UUID

同じゴーストの別のバージョンや別のブランチを区別するための値。**metainfo の URL から決まる。**

1. `uuidvalue` を決める: metainfo フォルダの URL（なければ `homeurl`、それもなければゴーストの名前）。
2. `.ukagaka/descript.txt` に `uuid_base` があれば、`uuidvalue` の後ろに**区切りなしでつなぐ**。
3. `uuidvalue` を UTF-8 にして MD5 を取り、そのバイト列（16 進文字列ではない）を base64 にしたものが `uuid`。

公式の生成ツール（https://ukatech.shillest.net/metainfo-standard/uuid-genner/ 。入力欄は metainfo の URL（または homeurl か名前）と `uuid_base`）と同じ計算になる。作者がブラウザで使ってもよいし、PowerShell で計算してもよい（計算したら、公式ツールの結果とも照らすとよい）。`homeurl` があれば、https://ukatech.shillest.net/metainfo-standard/descript-maker/ が、UUID も含めて `.ukagaka/descript.txt` の下書きを作る。

```powershell
$value = 'https://raw.githubusercontent.com/<owner>/<repo>/<branch>/.ukagaka/' + ''   # 後ろに uuid_base をつなぐ
$md5 = [System.Security.Cryptography.MD5]::Create()
[Convert]::ToBase64String($md5.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($value)))
```

- **URL の文字が 1 つ違えば UUID も変わる。** 最後の `/` の有無、ブランチ名（`master` か `main` か）を、ゴーストの `descript.txt` の `metainfo` と合わせる。
- ネットにつながずに UUID を計算できるよう、metainfo の URL を `ghost/master/descript.txt` の `metainfo`（または `homeurl`）に書き、metainfo に `uuid_base` があれば、ゴーストの `descript.txt` にも `uuid_base` を書く。
- **他のゴーストの metainfo や UUID を写さない。** テンプレートから独立させるときは、`.ukagaka/` も、`uuid` も、`metainfo` の URL も、自分のものに変える（`references/standalone.md`）。URL を持たないゴーストは同じ名前の metainfo を持つゴーストと同一とはみなされない。
