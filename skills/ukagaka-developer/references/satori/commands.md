# 里々のコマンド

里々のゴーストで `check-dic` `lint` `shiori` `update-shiori` が実行する `scripts/shiori/satori/` の使い方。共通のコマンドは `references/commands.md`。`<ps>` は `powershell -NoProfile -ExecutionPolicy Bypass -File` の略。どれも `ghost/master` の一時コピーで里々を動かすので、本物のフォルダに `satori_savedata.txt` などは残らない。

| コマンド | 内容 | 終了コード |
|---|---|---|
| `<ps> scripts/check-dic.ps1` | tamacs.exe で `satori.dll` に辞書を読み込ませ、里々のログからエラーを探して表示する（拾うエラーは `references/satori/check.md`） | 0 OK / 1 エラー / 3 確かめられない（tamacs.exe をビルドできない、satori.dll が Mc201-10 より古くて `Set_loghandler` が無い） |
| `<ps> scripts/lint.ps1` | 辞書を**実行せずに**調べる静的検査（satori.dll の ShioriLint。Mc206-1 以降）。`ghost/master/dic01.txt(12) : error: 内容` の形で、error / warning / notice に分けて表示する | 0 error が無い（`-Strict` なら warning も無い）/ 1 error があった、応答が無い / 3 確かめられない（tamacs.exe をビルドできない、satori.dll が Mc206-1 より古い） |
| `<ps> scripts/shiori.ps1 -Eval '（calc、1+2）'` | SSP を使わずに、`satori.dll` に SHIORI リクエストを 1 回送り、そのあとに里々が出したエラー・警告を表示する（下の「里々の文を試す」） | 0 / 1 失敗（辞書の読み込みエラー、エラー応答など）/ 2 処理中に里々がエラーか警告を出した / 3 tamacs.exe をビルドできない、`Set_loghandler` が無い |
| `<ps> scripts/update-shiori.ps1` | `satori.dll` と `satorite.exe`（ゴーストに `saori/ssu.dll` があればそれも）を最新リリースに更新する（`references/satori/update.md`） | 0 / 1 失敗 |

## オプション

- `check-dic.ps1`: `-Run` で、名前が単純な文（`＊名前`。条件付きと、名前のない文を除く）を 1 回ずつ実行し、展開中のエラーも探す。`-Strict` で警告も失敗にする。`-Ci` で GitHub Actions の注釈、`-ShowLog` でログ全体。
- `lint.ps1`: `-Notice` で notice も表示する（既定では数だけ）。`-Strict` で warning も失敗にする。`-Ci` で注釈。
- `shiori.ps1`: `-Eval` は下の「里々の文を試す」。`-Event <ID> -Reference '0,0,0,0,Head'` は SSP と同じ形の GET（`-Notify` で NOTIFY、`-Header 'Name: value'` でヘッダを足す）。`-Request` は生のリクエスト。`-Plain` で自動ウェイトと自動改行を外す。呼ぶたびに辞書を読み込み直す（`OnBoot` などは先に送らない）。
- `update-shiori.ps1`: `-DryRun` で確認のみ、`-Variant Unicode` / `-Variant Acp` で系統を切り替え、`-Tag Mc206-2` でバージョンを指定、`-StableOnly` でプレリリースを除く、`-Force` で手元より古いバージョンや、`satori.dll` の無いゴーストにも入れる。

## 里々の文を試す（`scripts/shiori.ps1`）

`-Eval` は、渡した行を 1 行ずつ「トークの本文の 1 行」として里々に展開させる（`ShioriEcho`。ゴースト側でデバッグモードを有効にしておく必要はない）。

```
<ps> scripts/shiori.ps1 -Eval '（calc、1+2）'                            → 3 の入ったさくらスクリプト
<ps> scripts/shiori.ps1 -Eval '（メニュー）' -Plain                       → ＊メニュー を呼ぶ（-Plain: 自動ウェイトと自動改行を入れない）
<ps> scripts/shiori.ps1 -Eval '（call、あいさつ、太郎）'                  → 引数付きで文を呼ぶ（文の中では（A0）で参照）
<ps> scripts/shiori.ps1 -Eval "＄好感度＝１０`n（好感度）"               → 複数行は 1 つの文字列にして渡す。変数は同じ実行の次の行から見える
<ps> scripts/shiori.ps1 -Event OnTalk                                    → 名前のない文（ランダムトーク）を 1 つ実行する
<ps> scripts/shiori.ps1 -Event OnBoot                                    → イベントとして実行する（＊OnBoot）
<ps> scripts/shiori.ps1 -Event メニュー                                   → On で始まらない ID は、（メニュー）として展開される
```

- **名前で文や単語群を呼ぶには、`（名前）` と書く**。名前は関数（内蔵関数・ssu・`＠SAORI` に登録した SAORI）、単語群、文、変数、組み込み名の順に探される。`＊名前<タブ>条件` の文は条件が真のときだけ候補になる。
- 複数行は改行を含む 1 つの文字列（PowerShell なら ``"1行目`n2行目"``）にする。空行は捨てられる。
- 結果は、里々が作ったさくらスクリプト（UTF-8）。`-Plain` を付けずに得たものが、SSP が受け取るものに近い。
- 里々は選択肢 `\q[ラベル,ID]` の ID の後ろに、バイト値 1、ラベル、バイト値 1、通し番号を足す（表示では `<01>`）。`-Plain` では足した部分を外して表示する。
- 表示されるログ: 引数付きの呼び出しの名前違い（`（foo、1） not found.` は [error]）、名前が見つからない（`（名前） not found.` は [warning]。一度も代入していない変数もこう出る）、`式が計算不能です。`、引数の数の誤り、存在しないジャンプ先（`＞名前 not found.` は [note]）。読み方は `references/satori/check.md`。
