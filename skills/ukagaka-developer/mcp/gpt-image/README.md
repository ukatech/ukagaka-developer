# gpt-image MCP（任意）

OpenAI の画像 API（gpt-image-2.6 系。flare / sunburst）で画像を生成・編集する MCP サーバーです。`references/workflows/add-expression.md` で、表情を描き直させるのに使えます。**作者が画像生成 AI を使うことを了承したときだけ**入れます。スキルを入れただけでは動きません。

| ツール | 内容 |
|---|---|
| `generate_image` | テキストから画像（png / jpeg / webp / gif / svg） |
| `edit_image` | 既存の画像の編集、参照画像からの生成（mask / markup も） |
| `configure` | 既定のモデル、保存先の設定と、今の設定の表示 |

## 必要なもの

- Node.js 18 以上
- OpenAI の API キー（作者のもの。使った分だけ作者に課金される）

## 入れ方

このフォルダはスキルの更新で置き換わるので、ここでは動かさない。`scripts/setup-image-mcp.ps1` が、ホームフォルダ（`%LOCALAPPDATA%\ukagaka-developer\mcp\gpt-image\`、または `UKADEV_HOME` の下）へ写して `npm ci` する。

```
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup-image-mcp.ps1            （写して npm ci。登録のコマンドを表示する）
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup-image-mcp.ps1 -Register  （Claude Code に user スコープで登録もする）
```

Claude Code 以外のエージェントでは、表示された `node <パス>\server.mjs` を、そのエージェントの MCP の設定に stdio のサーバーとして書く。

API キーは、**作者が自分のターミナルで**保存する（会話には貼らない）。

```
node "%LOCALAPPDATA%\ukagaka-developer\mcp\gpt-image\server.mjs" --set-key
```

環境変数 `GPT_IMAGE_API_KEY` か `OPENAI_API_KEY` があれば、そちらが優先される。保存先は `%APPDATA%\gpt-image-flare-mcp\config.json`（Windows 以外は `~/.config/gpt-image-flare-mcp/config.json`）。キーの入ったこのファイルを、ゴーストのリポジトリに入れない。`node server.mjs --status` で、今の設定（キーは伏せて）を見られる。

登録したら、エージェントを開き直す。生成した画像の既定の保存先は `~/Pictures/gpt-image-flare`（`configure` の `output_dir`、または呼び出しの `output_dir` で変えられる）。

## 外すとき

```
claude mcp remove gpt-image-flare --scope user
```

ホームフォルダの `mcp\gpt-image\` と、`%APPDATA%\gpt-image-flare-mcp\` を消す。

## ライセンス

MIT（`package.json`）。
