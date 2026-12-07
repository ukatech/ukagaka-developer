# 古い構成のシステム辞書の再編（YAYA）

`scripts/update-shiori.ps1` が `another layout than yaya-dic` と報告したときの手順。更新の全体の手順は `references/yaya/update.md`。

`references/yaya/update.md` の「注意」の節のとおり、古いゴーストのシステム辞書はさまざまな場所と形で置かれている。`scripts/update-shiori.ps1` はそのままでは更新できないので、作者の了承を得てから、今の yaya-dic の構成に辞書群を再編する。

### 1. 調べる（まだ何も変えない）

- `ghost/master/yaya.txt`、そこから `include` しているファイル（`system_config.txt` など）、緊急モードの `ghost/master/yaya_emerg.txt` を読み、システム辞書を読み込んでいる行（`dic, ...` / `dicdir, ...`）をすべて探す。
- 読み込まれているファイルのうち、どれがシステム辞書かを見分ける。yaya-dic は 2022 年 6 月にフォルダ分けと改名をしたので、それより前のゴーストでは次の名前になっている。

  | 古い名前 | 今の yaya-dic |
  |---|---|
  | `yaya_shiori3.dic` | `yaya_base/shiori3.dic` |
  | `yaya_optional.dic` | `yaya_base/optional.dic` |
  | `yaya_compatible.dic` | `yaya_base/compatible.dic` |
  | `yaya_config.txt`（古いテンプレートが `ghost/master/` に置いていた設定辞書）、`yaya_config.dic` | `yaya_base/config.dic` |
  | `aya_lilith.dic`、`aya_lilith_ex.dic` | `aya_lilith/aya_lilith.dic`、`aya_lilith/aya_lilith_ex.dic` |

  名前が違っていても、中身が yaya-dic と同じ辞書（`SHIORI3FW.`、古いバージョンでは `SHIORI_FW.` で始まる関数を定義している）なら、システム辞書として扱う。見分けがつかないものや、YAYA より前（文 / AYA）の辞書は、作者に相談する。
- 作者が手を入れたところを探す。
  - ゴーストが git で管理されていれば、`git log` でシステム辞書のファイルの変更履歴を見る。
  - そうでなければ、yaya-dic を一時フォルダに clone し、今の名前のパスの履歴（例: `git log --follow -- yaya_base/shiori3.dic`。改名の前もたどれる）から中身の近いバージョンを探して差分を取る（改行コードの違いは無視する）。
  - 特に引き継ぐもの: 設定辞書（`yaya_config.txt` / `config.dic`）の `#globaldefine` などの値、`yaya_optional.dic` や `yaya_compatible.dic` を読んでいたかどうか、あやりりす（`aya_lilith`）を使っていたかどうか。
  - システム辞書の関数そのものを書き換えていたら、ゴーストの辞書の側で実現できないか、上流の yaya-dic に提案するかを作者と相談する。
- 分かったこと（今の置き場所と読み込みの行、作者の変更、再編の案）を作者に見せ、了承を得る。

### 2. 再編する

置き場所はテンプレートから作ったゴーストと同じ `ghost/master/dic/system/` にする。既存の `ghost/master/system/` を使い続けたいと作者が言えば、そこでもよい（スキルのスクリプトはどちらにも対応している）。

1. yaya-dic を置く。
   - ゴーストを git で管理していて、作者が submodule を望むとき: `git submodule add https://github.com/YAYA-shiori/yaya-dic.git ghost/master/dic/system`。GitHub Actions でチェックやリリースをしているなら、checkout で submodule も取得する設定（`submodules: recursive`）になっているか確かめる。
   - それ以外（submodule を使わない、git を使っていない）: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/update-shiori.ps1 -SkipDll -SystemDicDir dic/system` で、空のフォルダに最新の yaya-dic を置く。`system/` を使うときは古いファイルを片付けてから `-SystemDicDir system` にする。
2. 作者の設定を引き継ぐ。`yaya_base/config.dic` の値と、`_loading_order.txt` で読む辞書（`optional.dic`、`compatible.dic`、`aya_lilith`）を、調べた結果に合わせる。書き方は yaya-dic の `README.md` と各フォルダの `_loading_order.txt` を読んで合わせる。submodule の中のファイルを変えると、更新のたびに退避と復元が要るようになることも伝える。
3. 読み込みの行を書き換える。`yaya.txt`、そこから `include` しているファイル、`yaya_emerg.txt` にある古いシステム辞書の行を消し、ほかの辞書より前に `dicdir, dic/system` の 1 行を置く（テンプレートでは `system_config.txt` に書き、`yaya.txt` と `yaya_emerg.txt` の最初で `include` している）。緊急モードでもシステム辞書が読まれるようにする。
4. 古いシステム辞書のファイルを消す（git で管理していれば `git rm`）。
5. ネットワーク更新で配布しているゴーストでは、利用者の環境に古いファイルが残る。消したファイルを `delete.txt` に書くことを提案する（書式は https://ukatech.shillest.net/ukadoc-spec/descript_install.html ）。
6. `GHOST.md` の辞書の構成の説明を、新しい置き場所に合わせて直す。

### 3. 確かめる

1. `scripts/check-dic.ps1` を通す。`charset.dic` が UTF-8 でないゴーストでは、文字化けによるエラーが出ていないか特に気をつける（yaya-dic の `_loading_order.txt` は、各ファイルを `UTF-8` と指定して読み込んでいる）。
2. `scripts/shiori.ps1 -Eval '1+2'` が `3` を返す。
3. `scripts/doctor.ps1` の `system dictionary` が新しい置き場所（例: `ghost/master/dic/system`）になっている。
4. `scripts/update-shiori.ps1 -DryRun` で、システム辞書が `already up to date` になる。続けて、`references/yaya/update.md` の「手順」に戻って yaya.dll も更新する。
5. 作者に SSP で起動して確かめてもらう（`references/workflows/try-in-ssp.md`）。起動、ランダムトーク、メニューなど、ふだんの動きを一通り見る。
6. git の作業コピーなら、変更をコミットするか聞く（勝手にコミットしない）。
