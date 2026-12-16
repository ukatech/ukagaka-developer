# GitHub Actions（辞書チェックと自動リリース）

ゴーストを GitHub で管理しているときの、push ごとの辞書チェックと、nar の自動リリースの作り方。スキルはゴーストのフォルダに入っていないので、ワークフローが**スキルのリポジトリを取得して**、そのスクリプトを実行する。

## 辞書チェック（`auto_check.yml`）

`powershell -NoProfile -ExecutionPolicy Bypass -File scripts/init-ghost.ps1 -Workflow` で、`.github/workflows/auto_check.yml`（元は `templates/github/auto_check.yml`）ができる（無いときだけ）。やることは次のとおり。

1. `actions/checkout`（YAYA のシステム辞書は submodule なので `submodules: recursive`）。
2. `git clone --depth 1 https://github.com/ukatech/ukagaka-developer.git $RUNNER_TEMP/ukagaka-developer`。
3. 華和梨のゴースト（`ghost/master/kawarirc.kis` か、Phase 7 の `kawari.ini` がある）なら、`scripts/setup.ps1 -Tool kosui` で kosui.exe を取る（ほかの SHIORI では何もしない）。
4. `scripts/check-dic.ps1 -Ci -GhostRoot $GITHUB_WORKSPACE`。`-Ci` で、エラーが GitHub Actions の注釈（アノテーション）になる。

- 里々（satori.dll Mc206-1 以降）の静的検査 ShioriLint を CI でも行うなら、`scripts/lint.ps1 -Ci -GhostRoot $GITHUB_WORKSPACE` の手順を足す（error は注釈になり、終了コード 1。warning も失敗にするなら `-Strict`）。テンプレートには入れていない: 既存のゴーストが辞書の error で急に失敗するため。華和梨の静的検査も同じ `scripts/lint.ps1 -Ci`（指摘は warning の注釈。失敗にするなら `-Strict`）。
- **Windows のランナー（`windows-latest`）で動かす**（tamacs.exe と kosui.exe が Windows の実行ファイルのため）。
- スキルは `main` の最新を取るので、スキルが更新されると、ゴーストを変えなくてもチェックの内容が変わる。固定したいときは clone に `--branch <タグまたはブランチ>` を付ける（今のところ、リポジトリにタグは無いので、コミットを固定するなら `git clone` のあとに `git -C ... checkout <SHA>`）。
- GitHub の API を使うスクリプト（華和梨の `setup.ps1 -Tool kosui`、`update-shiori.ps1` など）を CI で動かすときは、回数制限を避けるため `GITHUB_TOKEN` を環境変数に渡す（スクリプトが使う）。

## ゴースト固有の点検

ゴーストが `.github/ghost-checks.json` に点検を登録しているとき（`references/workflows/custom-checks.md`）、辞書チェックのあとに次の step があると、CI でも回る。`templates/github/auto_check.yml` には入っているが、**この step が入る前に作った `auto_check.yml` は自動では変わらない**ので、手で足す。

```yaml
      - name: custom checks
        # The checks of this ghost (.github/ghost-checks.json). Nothing is done when the file does not exist.
        if: ${{ !cancelled() }}
        shell: pwsh
        run: '& "$env:RUNNER_TEMP/ukagaka-developer/skills/ukagaka-developer/scripts/check-custom.ps1" -Ci -GhostRoot $env:GITHUB_WORKSPACE'
```

- 登録が無いゴーストでは 1 行出して終了コード 0 で終わる。GitHub Actions では、登録されたコマンドを `-AllowCustom` なしで実行する。
- `if: ${{ !cancelled() }}` は、辞書チェックが失敗しても点検を続けるため。
- 点検が呼ぶ Python などは、`windows-latest` のランナーに入っているものを使う（足りなければ、入れる step を前に足す）。

## nar の自動リリース

旧キットの `auto_release.yml` は push のたびに**既存のリリースとタグをすべて消して**作り直す作りだった。残したいリリースがあるゴーストでは、そのまま使わない。作り直すなら、nar を作る手順を次のようにする。

```yaml
      - name: get ukagaka-developer
        shell: pwsh
        run: git clone --depth 1 https://github.com/ukatech/ukagaka-developer.git "$env:RUNNER_TEMP/ukagaka-developer"
      - name: build nar
        # On GitHub Actions the nar is written by the script itself (git ls-files), not by SSP. .narignore decides what is left out.
        shell: pwsh
        run: '& "$env:RUNNER_TEMP/ukagaka-developer/skills/ukagaka-developer/scripts/build-nar.ps1" -OutFile $env:NAR_NAME -GhostRoot $env:GITHUB_WORKSPACE'
```

- GitHub Actions では SSP が無いので、`build-nar.ps1` は git が追跡しているファイルから自分で nar を作る（更新ファイルは作れない）。ubuntu のランナーでも動く（`pwsh`）。
- 開発用のファイルは `.narignore` の開発用ブロックが除外する。ブロックが無ければ `scripts/init-ghost.ps1 -NarignoreDevBlock`。
- 旧キットの「キットあり版の nar」（`auto_release_devkit.yaml`）は、スキルに移したら要らない。消す。

## そのほか

- デフォルトブランチのルートに `.ukagaka/`（metainfo）が無ければ、`SKILL.md` の「ゴーストを公開するとき」のとおり一言勧める。
- nar だけでなく、ネットワーク更新ファイル一式を GitHub Pages に出し、`homeurl` をそこに向けるなら、`references/workflows/pages.md`。

## 旧キットのワークフローを移す

旧キットの `tools/check-dic.ps1 -Ci` や `tools/build-nar.ps1` を呼ぶワークフローは、`tools/` が無くなると失敗する。`scripts/migrate-from-devkit.ps1` が `auto_check.yml` を替え、それ以外のワークフローは `STALE` として知らせる。上の例に沿って手で直す。
