# YAYA（yaya.dll とシステム辞書）の更新

YAYA に固有のこと。全体の手順は `references/workflows/update-shiori.md`。

yaya.dll（YAYA 本体）とシステム辞書（[yaya-dic](https://github.com/YAYA-shiori/yaya-dic)）は、組にして更新する（システム辞書は、新しい YAYA で入った関数を使うことがある）。片方だけを頼まれたときも、もう一方も勧める。作者が片方だけでよいと言ったら、`-SkipSystemDic`（yaya.dll だけ）か `-SkipDll`（システム辞書だけ）を付ける。

## 500 系のゴーストでは、YAYA 6 への更新を強く推奨する

更新されているのは 600 系（YAYA 6。`Tc6xx`）だけで、500 系（`Tc5xx`）は致命的な問題のバックポートが検討される程度のサポート対象外。系列は `scripts/doctor.ps1` の `yaya.dll 6, 07, …` の先頭の数で分かる。500 系なら作者に YAYA 6 への更新を強く推奨する（推奨するだけで、頼まれるまで更新しない）。伝えることは次のとおり。

- `yaya.dll` を置き換えるだけ（drop-in）で、辞書とセーブファイルはほぼそのまま動く。気にするのは、新しいシステム関数（`IHASH` など）と同じ名前の関数や変数がある場合など（yaya-docs の `other/changes-600.md`）。
- 新しく使えるもの: ハッシュと入れ子、JSON / XML / YAML / TOML / SQLite、配列をループで育てるときの高速化、正規表現エンジンの更新（Tc606-6）。
- 600 系で保存したセーブファイルを 500 系に戻すと、ハッシュや入れ子を含む変数が崩れる。更新の前に `yaya_variable.cfg` のバックアップを取ってもらう。
- 系列を変えるには `-Series 6` を付ける（付けないと 500 系の最新になる）。
- 作者が見送ったら、600 系の機能を使わずに作業する（`references/yaya/dictionary.md` の「YAYA のバージョン」）。

## システム辞書の場所と形

古いゴーストのシステム辞書は `ghost/master/dic/system/` にあるとは限らない。`ghost/master/system/` の下や、`ghost/master/` の直下に、古い名前（`yaya_shiori3.dic` など）で置かれていることもある。形も、git の submodule、git で管理された普通のファイル、git で管理されていないファイル（nar をインストールしたフォルダなど）とさまざま。決めつけず、ゴーストが実際にどのファイルを読み込んでいるか（`ghost/master/yaya.txt` から `include` と `dic` / `dicdir` の行をたどる）を調べてから対応する。

## scripts/update-shiori.ps1 がすること（YAYA）

- yaya.dll: yaya-shiori のリリースの `yaya.zip` から、**手元の yaya.dll と同じ系列**のいちばん新しいバージョンを取る（`-Tag` で指定もできる）。500 系は 500 系のまま、600 系は 600 系のまま。新しい系列があれば `newer` の行で知らせるだけで、系列を変えるのは `-Series 6` / `-Series 5` を付けたときだけ。手元が 500 系なら、`NOTICE` の行で YAYA 6 への更新を推奨する。手元より古いバージョンは `-Tag`、`-Series`、`-Force` のどれかが無ければ入れない。yaya.dll が無いときは最新の正式版の系列を取る。
- システム辞書: yaya-dic にはリリースもタグも無いので、既定のブランチの最新のコミットを取る。`ghost/master/dic/system/`、`ghost/master/system/` の順に、今の yaya-dic の構成（`yaya_base/shiori3.dic` がある）のフォルダを探す。

| システム辞書のフォルダ | 動作 |
|---|---|
| git のチェックアウト（submodule など。フォルダに `.git` がある） | `git fetch` して最新のコミットに切り替える。未コミットの変更や、yaya-dic に無いコミットがあるときは何もしない |
| 普通のファイル | 最新のコミットの zip から、変わったファイルを置き換え、無いファイルを作る。作者が設定のために変えることのある `yaya_base/config.dic` と `_loading_order.txt` は、手元と違えば置き換えず、新しいものを `<ファイル>.yaya-dic-new` として横に置く。yaya-dic に無いファイルは `extra` と表示して残す |
| どちらでもない（古い名前で置かれている、`yaya_base/` が無い） | 何もしない |

- yaya.dll、システム辞書の順に置き換え、それぞれの後で `scripts/check-dic.ps1` を実行する。失敗したら、その部分を戻し、その先は更新しない。システム辞書を更新できない状態のときは、yaya.dll も変えない。
- 終了コード: 0 更新した・最新だった・確認のみ / 1 失敗 / 2 システム辞書に手作業が要る。

## 確認（-DryRun）の結果

yaya.dll の `current` / `release`（`newer` の行があれば新しい系列が出ていること）と、システム辞書の場所、形（`kind`）、`current` / `latest`、普通のファイルなら `update` / `create` / `CONFLICT` / `extra` の行を伝える。終了コードが 2 なら、出力に応じて先に片付ける。

- `another layout than yaya-dic`: 古い構成。`references/yaya/system-dic-restructure.md` へ進む。
- `no system dictionary was found`: git clone したフォルダなら、`scripts/setup.ps1` で submodule を取得する。そうでなければ、上の「システム辞書の場所と形」に沿って探す。
- `uncommitted changes`: システム辞書のフォルダに手が入っている。`git -C <フォルダ> diff` を作者に見せ、残すかを相談する。残すなら `git -C <フォルダ> stash` で退避して更新し、`stash pop` で戻す（ぶつかったら新しいものをもとにマージする）。システム辞書の不具合を直したものなら、上流の yaya-dic への提案も勧める。
- `not in the history`: 手元でコミットしたか、フォークを使っている。どうするかを作者に聞き、勝手に切り替えない。

## 実行の後で

- `<ファイル>.yaya-dic-new` が残ったら（終了コード 2）、1 つずつ片付ける。`git diff --no-index <ファイル> <ファイル>.yaya-dic-new` で差分を読み、新しいものをもとに、手元の設定（`config.dic` の `#globaldefine` の値、`_loading_order.txt` で読むようにした・外した辞書など）を活かしたマージ案を作って見せる（手元が古いままだっただけなら、新しいものをそのまま使う）。了承を得てから元のファイルに書き込み、`.yaya-dic-new` を消して、`scripts/check-dic.ps1` を通す。
- `extra` の行があれば、そのファイルがどこかから読み込まれていないか（各 `_loading_order.txt`、`yaya.txt` とそこから `include` しているファイル）を確かめる。古い yaya-dic のファイル（`yaya_shiori3.dic` など）でどこからも読まれていなければ、作者に確認して消す。作者が置いたファイルなら、ゴーストの辞書のフォルダ（`dic/` の下など）に移すことを提案する。
- 確かめる: `scripts/shiori.ps1 -Eval '1+2'` が `3` を返す（システム辞書の `??` の処理を通る）。
- 変わったことは、yaya.dll は出力の `notes`、システム辞書は git なら `changes`、普通のファイルなら `history` の URL のコミット一覧から読む。
- submodule を更新したら、ゴーストのリポジトリで submodule のフォルダ（例: `ghost/master/dic/system`）の変更もコミットしないと、新しいバージョンが記録されない。
