# SHIORI（yaya.dll、satori.dll、華和梨の shiori.dll）の更新

## 使うとき

作者が「SHIORI を最新にして」「YAYA を更新して」「yaya.dll を更新して」「システム辞書を更新して」「YAYA 6（600 系）にして」「里々を更新して」「satori.dll を更新して」「華和梨を更新して」「華和梨 9 にして」「（SHIORI の）バージョンを教えて」と言ったとき。`scripts/doctor.ps1` で SHIORI が古いと分かったとき（YAYA の 500 系、里々の ACP 版、華和梨の Phase 8 以前）は、作者に提案するだけにする。

**作者にはっきり頼まれたときだけ行う。** バージョンを聞かれただけなら、手順 1 の `-DryRun` で答える。

SHIORI ごとに違うこと（バージョンの体系、強く勧める更新、スクリプトが置き換えるもの、固有の手順）は、先に SHIORI の `update.md` を読む。

| SHIORI | 更新するもの | 読むもの |
|---|---|---|
| YAYA | `yaya.dll` と、システム辞書 yaya-dic | `references/yaya/update.md` |
| 里々 | `satori.dll`、`satorite.exe`（残っていれば `saori/ssu.dll`） | `references/satori/update.md` |
| 華和梨 | `shiori.dll` | `references/kawari/update.md` |

## 手順

1. 確認だけを行う: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/update-shiori.ps1 -DryRun`。バージョンや系列のオプション（`-Tag`、YAYA の `-Series`、里々の `-Variant`）は、作者が指定したときだけ付ける。今のバージョン（`current`）と更新先（`release`）を短く伝え、SHIORI の `update.md` にある伝えることも添える。`already up to date` なら、そう伝えて終わる。
2. SSP でこのゴーストが動いていると、dll が使用中で置き換えられない。ゴーストを終了してもらう。
3. 了承を得てから、`-DryRun` を外して実行する。スクリプトは置き換えた後に `scripts/check-dic.ps1` を実行し、失敗したら元に戻す。
4. 変わったことを伝える。出力の `notes` のリリースノートと、SHIORI の更新履歴（SHIORI の `update.md`）を読み、挙動や互換性が変わる修正があれば要約する。
5. 確かめる。`scripts/shiori.ps1 -Event OnBoot` などで応答が返ること（SHIORI の `update.md` にある確かめ方）。作者が SSP で試したいと言えば、`references/workflows/try-in-ssp.md` で起動する。
6. git の作業コピーなら、コミットするかを聞く。dll はバイナリなので、コミットメッセージにバージョン（`satori.dll を Mc206-2 に更新` など）を書くと後で追える。
7. ネットワーク更新で配布しているゴーストなら、`scripts/build-nar.ps1 -UpdateOnly` で更新ファイルを作り直すことを提案する（`references/workflows/build-nar.md`）。

オプションの一覧は SHIORI の `commands.md` にある。
