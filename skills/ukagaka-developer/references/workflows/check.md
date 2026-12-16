# ゴーストの一括チェック

## 使うとき

作者が「チェックして」「エラーが出ていないか見て」「おかしくない？」「辞書のエラーを直して」「lint かけて」「コミットする前に確認して」と言ったとき。辞書やシェルをまとめて変更した後、コミットや nar 作成の前にも自分から行ってよい。

## 手順

1. `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check.ps1` を実行する（里々は `-Run` を付けると、名前のある文を 1 回ずつ実行して実行時のエラーも探す）。check-dic、check-shell、lint を順に行う。
   - `skipped (tool not available)` は、ツール（tamacs.exe、華和梨の kosui.exe）が無いか、SSP が見つからない。`scripts/setup.ps1` を作者に一言断ってから実行するか、SSP の場所を指定してもらう（`references/commands.md` の「SSP の送り先と場所」）。
   - `skipped (not run on purpose)` は、ゴースト独自の点検（`.github/ghost-checks.json`）。一覧を表示するだけで実行しない。実行するときは `references/workflows/custom-checks.md` の「実行と許可」に沿う。
2. 結果は次の優先順で扱う。読み方と直し方は SHIORI の `check.md`（`references/yaya/check.md`、`references/satori/check.md`、`references/kawari/check.md`）にある。
   1. check-dic の error: 辞書が正しく読み込まれていない（YAYA は緊急モードで起動してしまう）。最優先で直す。
   2. check-shell の Error / Warning: 直す。`[SERIKO] shell/master/surfaces.txt:Line=123:Surface=10 ...` のように定義位置が出る（二重定義には先に定義された側の位置も付く）。位置の無い Notice は `Surface=` の番号から探す。Notice（使われていないサーフェスなど）は報告だけにする。`surfaces.txt` の重ね合わせ（`element` など）や当たり判定（`collision`）を直したときは、チェックが通っても位置のずれやパーツの抜けは見つからないので、画像を読めるなら `scripts/dump-surface.ps1 -Surface <番号>`（当たり判定は `-Collision`）で仕上がりを見る。画像そのものを直すときは `references/workflows/edit-shell-image.md`。
   3. lint: YAYA は参考情報。里々の error は書き方の誤りと確実に言えるものなので直し、warning は確かめて、直すかそのままでよい理由を作者に伝える。華和梨の指摘（K-W2xxx）はほとんどが綴りの誤りなので、確かめて直す。`SKIPPED` は SHIORI が古い（更新は作者に確かめる。`references/workflows/update-shiori.md`）。
3. 直したら 1 をもう一度実行し、error がなくなるまで繰り返す。直した関数やトークは `scripts/shiori.ps1` で実際に呼び出す（`SKILL.md` の「作業のルール」2。呼び方は SHIORI の `commands.md`。華和梨は、安全モードで実行時のエラーだけを見る `scripts/check-dic.ps1 -Event <ID>` もある）。終了コード 2 なら、表示された位置や内容を直す。
4. SSP でこのゴーストを動かしている場合は、`scripts/ssp-log.ps1` で実行時のエラーログも見る（終了コード 3 なら SSP が起動していないので飛ばす）。古いエラーも残っているので、直したものは `scripts/sstp.ps1 -Reload ghost` で読み込ませ、新しいエラーが出ないことを確かめる。華和梨は辞書のエラーを SSP に知らせないので、同じイベントを `scripts/shiori.ps1 -Event <ID>` で送って確かめる。
5. 最後に、直したことと残っている警告を短くまとめて報告する。
