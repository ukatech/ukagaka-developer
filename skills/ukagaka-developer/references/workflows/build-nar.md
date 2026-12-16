# nar とネットワーク更新ファイルの作成

## 使うとき

作者が「nar を作って」「配布用のファイルを作って」「配布用に固めて」「リリースしたい」「更新ファイルを作って」「ネットワーク更新の準備をして」と言ったとき。**作者にはっきり頼まれたときだけ行う。**

`scripts/build-nar.ps1` は `ssp.exe --offline-tool` で作る（ゴーストは起動せず、SSP が動いていても作れる）。GitHub Actions と `-Builtin` のときだけは SSP を使わずにスクリプト自身が nar を作る（更新ファイルは作れない）。

## 手順

1. `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check.ps1` を通す。error が残っているうちは作らない。
2. `scripts/build-nar.ps1 -ListOnly` で、入るファイルと除外されるファイルを見て、個人データ、ローカル設定、ビルド生成物が混ざっていないか確かめる。
   - 開発用のファイルとリポジトリ用のファイルは、`.narignore` の開発用ブロックが除外する（一覧は `references/layout.md` の `.narignore`）。入っていると `-ListOnly` の最後に `note: ... development file(s) are included` と出るので、`scripts/init-ghost.ps1 -NarignoreDevBlock` でブロックを足す。
   - SSP はフォルダの中身をそのまま固めるので、git が追跡していないファイルも入る。入れたくないものがあれば、`.narignore` に足すか消すかを作者に確かめる。
   - `.ukagaka/`（metainfo）は nar とネットワーク更新に含めることが推奨されている。除外されていないか見る（`references/workflows/metainfo.md`）。まだ無ければ、`SKILL.md` の「ゴーストを公開するとき」のとおり一言勧める。
   - `.narinclude`（ホワイトリスト形式）は SSP が読むが、`-ListOnly` では一覧を出せない。
3. 作る。
   - nar: `scripts/build-nar.ps1` で、`build/<install.txt の directory>.nar` と、同じフォルダに `updates2.dau` と `updates.txt` を作る。
   - 更新ファイルだけ: `scripts/build-nar.ps1 -UpdateOnly`。
   - 出力先は `-OutFile <nar のパス>` で変えられる（更新ファイルはその横）。
4. 作者が望んだときだけ `-Install` を付けて SSP にインストールする（SSP 側の同じゴーストが上書きされるので、先に確認を取る）。
5. ネットワーク更新では、ゴーストのファイルと一緒に `updates2.dau` と `updates.txt` を、サーバーのゴーストのルート（`homeurl` の URL）に置く。アップロードは作者に任せる。

GitHub Actions での自動リリースは `references/workflows/ci.md`、GitHub Pages での配布は `references/workflows/pages.md`。
