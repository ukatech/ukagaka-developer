# 里々（satori.dll）の更新

里々に固有のこと。全体の手順は `references/workflows/update-shiori.md`。

## 里々のバージョンと 2 つの系統

- バージョン記号は `McXYY-Z`（例: `Mc206-2`）。`X` が 2 なら **Unicode 版**（`Mc2XX`。里々 2。UTF-8 の辞書を読める現行の系統で、このスキルが前提にしている）、1 なら **ACP 版**（`Mc1XX`。里々 1。システムのコードページで辞書を読む古い系統）。機能を足すと `YY` が、バグ修正で `Z` が上がる。
- バージョンは DLL の中の `phase McXYY-Z` で分かる（`scripts/doctor.ps1` と `scripts/update-shiori.ps1` が表示する。`scripts/shiori.ps1 -Event version` でも返る）。
- 配布は [ukatech/satoriya-shiori](https://github.com/ukatech/satoriya-shiori/releases) のリリースの `satori.zip`（`satori.dll`、`satorite.exe`、`saori\ssu.dll`）。今の `satori.dll` は ssu を内蔵しているので、`saori/ssu.dll` と `＠SAORI` の ssu の行は要らない（古いゴーストには残っていることがある）。
- 更新履歴は satori-docs の `other/unicode-changes`（`McXYY-Z での修正`）。里々 2 の紹介は `other/satori2-launch`。

## ACP 版（里々 1）のゴーストでは、里々 2 への更新を強く推奨する

更新されているのは Mc2XX だけで、ACP 版は致命的な問題のバックポートが検討される程度のサポート対象外。`scripts/doctor.ps1` の `SATORI build` に `(ACP build)` と出たら、作者に里々 2（Unicode 版）への更新を強く推奨する（推奨するだけで、頼まれるまで更新しない）。伝えることは次のとおり。

- `satori.dll` を置き換えるだけ（drop-in）で、辞書もセーブデータもそのまま動く（Shift_JIS の辞書もそのまま読める）。
- トークの組み立てが速くなる（大きな辞書では数倍から十数倍）。正規表現（`regex_` 関数）、選択肢の引数、UTF-8 の辞書、静的検査 ShioriLint（Mc206-1 以降）が使える。
- 里々 1 の挙動に頼った書き方は結果が変わる（`^` がべき乗になる、など。`references/satori/dictionary.md` の「里々のバージョン」）。
- 一度里々 2 で起動すると、セーブデータが UTF-8 になって戻せない。`satori_savedata.txt` と `satori_savebackup.txt`（暗号化していれば `.sat`）、できればゴースト全体のバックアップを先に取ってもらう。
- 更新には `-Variant Unicode` を付ける（付けないと ACP 版の最新になる）。
- 作者が見送ったら、里々 2 の機能を使わずに作業する。

逆に、ACP 版へ戻すことを頼まれたら、辞書と `descript.txt` の文字コードも Shift_JIS に戻す必要があることを先に伝える（Unicode 版で保存したセーブデータは、ACP 版では化けることがある。`descript.txt` が `charset,UTF-8` なら Unicode 版が前提）。

## scripts/update-shiori.ps1 がすること（里々）

- **手元の `satori.dll` と同じ系統**のいちばん新しいリリース（プレリリースを含む。`-StableOnly` で除く）の `satori.zip` を取り、GitHub が公開している SHA256 と照合する。`satori.dll` が無いときは Unicode 版。系統を変えるのは `-Variant Unicode` / `-Variant Acp` を付けたときだけ。手元が ACP 版なら、`NOTICE` の行で Unicode 版への更新を推奨する。
- **ゴーストにあるファイルだけ**を置き換える（`satori.dll`、`satorite.exe`、`saori/ssu.dll`）。`satori.dll` が無いゴーストに入れるときは `-Force` が要る。
- 更新前後のバージョン（`current` / `new`、各ファイルの `same` / `replace`）を表示する。手元より古いリリースは `-Tag`、`-Variant`、`-Force` のどれかが無ければ入れない。
- 終了コード: 0 更新した・最新だった・確認のみ / 1 失敗。

## 確かめる

- `scripts/check-dic.ps1 -Run`: 名前が単純な文を全部実行するので、展開の挙動が変わっていないかを見つけやすい。
- `scripts/shiori.ps1 -Event OnBoot` と `-Event OnTalk` が応答を返す。
