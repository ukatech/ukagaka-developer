<!-- devkit:ghost-template -->
<!-- 上の行は「まだ書き終えていない」しるしです。書き終えたら、上の行とこの行を消してください。 -->

# GHOST.md

このゴーストに固有の情報です。AI エージェントは作業の前に、`ukagaka-developer` スキルの指示（`AGENTS.md` のスタブが案内します）とあわせて読みます。
作者が自由に書き換えるファイルで、スキルの更新で上書きされることはありません。

## このゴーストについて

- 名前（`ghost/master/descript.txt` の `name`）:
- キャラクター（`sakura.name` / `kero.name`）:
- 作者（`craftman` / `craftmanw`）:
- 配布先・ネットワーク更新の URL（`homeurl` を返すエントリなど）:
- 元にしたテンプレートやゴースト、使っているミドルウェア（OpenKEEPS、KLAFT など。無ければ「なし」）:
- SHIORI: 華和梨（`shiori.dll`、Phase とバージョン）
- 辞書の文字コード: （UTF-8 / Shift_JIS。Shift_JIS のファイルが残っているなら、どれか）
- 華和梨の仕様書: https://ukatech.shillest.net/kawari-docs/ （構文と KIS コマンドは推測で書かず、ここで確かめる）

## ライセンス

- `shiori.dll`（華和梨）: BSD 2-Clause License（https://github.com/ukatech/kawari の `LICENSE`）
- 辞書:
- シェル: （作者と利用条件。改変した画像の配布や商用利用ができるか）
- ミドルウェア、SAORI など、そのほかの同梱物:

## 辞書の構成

- `kawarirc.kis` が読み込む辞書（`load` の順。Phase 7 のゴーストは `kawari.ini` の `dict` の順）:
- 暗号化した辞書（`.kaw` など）と、その元の辞書のありか（暗号化した辞書は直接編集しない）:
- SAORI の登録（`saoriregist` の別名、パス、`preload` かどうか）:
- 保存（`save` / `savecrypt` / `textsave` で書くファイル、どのイベントで書いて、どこで `load` するか）:
- デバッグ用の設定（`loglevel` / `logfile` / `debugger`）が残っていないか:

## イベントと辞書ファイルの対応

- **振り分け**（`System.Callback.OnGET` の定義があるファイルと行、イベントのエントリ名の付け方）: （例: `kawarirc.kis` 5 行目。`On` で始まる ID は `event.<ID>`、それ以外は `resource.<ID>`。Phase 7 のゴーストは `System.Callback.OnGET` が無く、大文字を含む ID が `event.<ID>`、全部小文字の ID が `resource.<ID>`）
- NOTIFY（`System.Callback.OnNOTIFY`）:

| ファイル（`ghost/master/`） | 主な中身 |
|---|---|
| | ランダムトーク、起動・終了 |
| | 本体のイベント（インストール、ネットワーク更新、消滅、選択肢、キー入力など） |
| | マウス反応、メニュー |
| | ゴーストの切り替え、コミュニケート |
| | リソース（`homeurl`、おすすめサイト、ボタン名など） |
| | 時報・日付 |
| | そのほか |

新しいイベントに反応させるときに書く場所とエントリ名:

- ランダムトーク（どのエントリから選ばれ、間隔はどこで決まるか）:
- 本体のイベント:
- マウス反応（`OnMouseDoubleClick` などの Reference の扱い）:
- 時報・日付:
- メニュー:

## キャラクターとサーフェス

| スコープ | キャラクター | 人物像（一人称、口調、性格） | 使えるサーフェス |
|---|---|---|---|
| `\0` | | | |
| `\1` | | | |

| 番号 | キャラクター | 表情・内容 | 使い方の例 |
|---|---|---|---|
| | | | |

- 当たり判定（`surfaces.txt` の `collision`）:
- 画像がない番号、トークで使わないサーフェス:
- シェルの一覧（`shell/` 以下と、その作者）:

## トークの書き方

（`\0` `\1` の切り替え、`\w` の使い方、改行の入れ方、1 行の長さ、ユーザーの呼び方、複数の言い方を `,` で並べるか、長いトークを `( )` のブロックで書くかなど、このゴーストの決まり。既存のトークから短い例を載せるとよい）

## 独自のルール

（このゴーストの開発で、エージェントに守ってほしいこと）

## テンプレートから独立させるときの追加項目

- [ ] `install.txt`（`name` `directory` `refresh` `refreshundeletemask`）
- [ ] `ghost/master/descript.txt`（`name` `sakura.name` `kero.name` `craftman*` `icon` `homeurl` `id`）
- [ ] `shell/master/descript.txt` と、シェルのライセンス・クレジット
- [ ] ネットワーク更新の URL と `updates2.dau`
- [ ] ポータルサイト、おすすめサイト、意見の投稿先の URL
- [ ] 辞書に直接書かれたゴースト名・キャラクター名（インストール完了、ゴースト切り替え、コミュニケート、メニュー）
- [ ] 元のゴーストに固有の台詞
- [ ] 使わない実験用の辞書、SAORI を消す
- [ ] `readme.txt` を書き直す
- [ ] クレジット（元にしたゴーストと作者、ミドルウェア）
- [ ] この `GHOST.md` を新しいゴーストの内容に書き直し、この節は済んだら消す
