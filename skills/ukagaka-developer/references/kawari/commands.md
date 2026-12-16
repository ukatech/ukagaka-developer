# 華和梨のコマンド

華和梨のゴーストで `check-dic` `lint` `shiori` `update-shiori` が実行する `scripts/shiori/kawari/` の使い方。共通のコマンドは `references/commands.md`。`<ps>` は `powershell -NoProfile -ExecutionPolicy Bypass -File` の略。

対象は `shiori.dll` が Phase 9 のゴースト。Phase 7 のゴースト（`kawari.ini`）は、スクリプトが自動でそのモードになる（できること・できないことは `references/kawari/dictionary.md` の「Phase 7 のゴースト」）。辞書の検査には kosui.exe（華和梨のコンソール版）を使い、`<ps> scripts/setup.ps1` がホームフォルダの `bin/kawari/` に入れる。

| コマンド | 内容 | 終了コード |
|---|---|---|
| `<ps> scripts/check-dic.ps1` | `kosui --check` の**安全モード**（ファイルを書かない、SAORI を読まない、SSP に送らない。`=kis` は実行する）で辞書を読み込み、エラーと警告を表示する。Phase 7 のゴーストは読み込みの誤りだけ | 0 OK / 1 エラー / 3 確かめられない（kosui.exe が無い、古い） |
| `<ps> scripts/lint.ps1` | 辞書を**実行せずに**調べる静的検査（K-W2001〜K-W2004）。イベントでしか呼ばれない単語も含めて全部見る。Phase 7 のゴーストの単語は調べない（何もせずに 0） | 0（`-Strict` なら指摘が無い）/ 1 `-Strict` で指摘があった、kosui.exe が調べられなかった / 3 kosui.exe が無い、古い |
| `<ps> scripts/shiori.ps1 -Eval '${sentence}'` | SSP を使わずに、このゴーストの `shiori.dll` に SHIORI リクエストを 1 回送り、そのあとに華和梨が出したエラー・警告を表示する（下の「華和梨の文字列を試す」） | 0 / 1 失敗（応答が無い、エラー応答など）/ 2 処理中に華和梨がエラーか警告を出した / 3 tamacs.exe をビルドできない、`shiori.dll` が Phase 9 でない（Phase 7 のゴーストでは 9.3.1 より古い） |
| `<ps> scripts/update-shiori.ps1` | `ghost/master/shiori.dll` を最新リリースに更新する（`references/kawari/update.md`） | 0 / 1 失敗 |
| `<ps> scripts/shiori/kawari/convert-utf8.ps1` | Shift_JIS の辞書を、BOM なしの UTF-8 に変換する。既定は確認のみ。**作者の了承を得てから** `-Apply`（元のファイルはホームフォルダの `backups/` に退避）。Phase 9 でない、Phase 7 のゴーストでは止まる（`references/kawari/dictionary.md` の「文字コード」） | 0 / 1 失敗、変換できないファイルがあった |

## オプション

- `check-dic.ps1`: `-Event OnBoot,OnClose` で、読み込みの後にイベントを SSP と同じ形で実行し、実行時のエラーも探す（安全モードのまま。`-Reference '0,0,0,0,Head'`。ID と Reference は ASCII だけ。Phase 7 のゴーストでは使えない）。`-Decl` で空のエントリの読み出し（K-W0003）も、`-Strict` で警告も失敗にし、`-Ci` で GitHub Actions の注釈を出す。
- `lint.ps1`: `-Strict` で指摘を失敗にする。`-Ci` で注釈。誤りでない指摘の抑え方は `references/kawari/check.md`。
- `shiori.ps1`: `-Eval` は下の「華和梨の文字列を試す」。`-Event <ID> -Reference '0,0,0,0,Head'` は SSP と同じ形の GET（`-Notify` で NOTIFY、`-Header 'Name: value'` でヘッダを足す）。`-Request` は生のリクエスト。`-Decl` で K-W0003 も出す。呼ぶたびに `ghost/master` の一時コピーで辞書を読み込み直す（`OnBoot` などは先に送らない）。
- `update-shiori.ps1`: `-DryRun` で確認のみ、`-Tag v9.3.3` でバージョンを指定、`-Force` で手元より古いバージョンも入れる、`-ZipPath` で手元の zip を使う。

## 華和梨の文字列を試す（`scripts/shiori.ps1`）

`-Eval` は、渡した文字列を辞書の単語と同じように評価させる（`$(eval ...)`）。

```
<ps> scripts/shiori.ps1 -Eval '$[ 1 + 2 ]'                          → 3
<ps> scripts/shiori.ps1 -Eval '${sentence}'                         → エントリ sentence の単語を 1 つ選んで評価する
<ps> scripts/shiori.ps1 -Eval '$(get event.OnBoot)'                 → 全部の単語を評価してつなげる
<ps> scripts/shiori.ps1 -Eval '$(size user) $(date %Y/%m/%d)'       → KIS のコマンド
<ps> scripts/shiori.ps1 -Event OnBoot                               → イベントとして実行する（System.Callback.OnGET を通る）
<ps> scripts/shiori.ps1 -Event OnSecondChange -Reference '0,0,0,1'  → Reference を付ける
<ps> scripts/shiori.ps1 -Event version                              → On で始まらない ID はリソースとして送る
```

- `-Eval` は 1 行（改行は空白にする）。Phase 7 のゴーストでは Phase 7 の単語として評価する。
- 評価は、辞書の読み込みが終わった直後の状態で行われる（イベントで値を入れるエントリは空のまま）。`setstr` などで変えた値は次の呼び出しに残らない。
- `-Event` の ID がどのエントリに届くかは、ゴーストの `System.Callback.OnGET` の振り分けしだい（`references/kawari/dictionary.md`）。Phase 7 のゴーストでは、ID に大文字があれば `event.<ID>`、全部小文字なら `resource.<ID>` を評価する。
- 結果は、華和梨が返した文字列そのまま（さくらスクリプト）。バイト値 1・2 は `<01>` `<02>` と表示する。辞書が `System.Response.Charset` を Shift_JIS にしているゴーストでは、応答の日本語が化けて表示される。
- **安全モードではない。** `saoriregist ... preload` の SAORI は読み込まれ、`callsaori` は本当に SAORI を呼ぶ。実行時のエラーだけを安全に見るなら、`scripts/check-dic.ps1 -Event <ID>` を使う。
