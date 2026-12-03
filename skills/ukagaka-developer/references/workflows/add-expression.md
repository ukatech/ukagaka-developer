# 表情を増やす（顔だけを描き直して貼る）

## 使うとき

作者が「表情を増やして」「新しい表情を作って」「画像生成で表情差分を作って」「表情の合成が汚いので直して」と言ったとき。立ち絵（ふつうは surface0）の顔の部分だけを画像生成 AI に描き直させ、元の立ち絵に貼って、新しいサーフェスを作る。髪、服、体は元の立ち絵と 1 ドットも変えない。

スキル自身は絵を描かない。画像を編集できる画像生成 AI が要る。

画像の編集の一般的な手順と確かめ方は `references/workflows/edit-shell-image.md`。この文書は、その上に、顔を差し替えるときの手順と落とし穴を足したもの。

## 前提

- **画像生成 AI を使うのは、作者が了承したときだけ。** 作品に生成 AI の絵を入れるかどうかは、作者が決めること（配布先の決まり、界隈の受け止め方、作者の方針がある）。「表情を増やして」と頼まれただけでは了承とみなさない。画像生成 AI で描き直すこと、生成した絵がシェルに入って配布されること、API を使うなら作者の費用がかかることを伝えて、はっきり了承を得てから進める。了承が無ければ、ここで止める（作者が自分で描いた顔を貼るなら、手順 4 からの貼り方と確かめ方は使える）。`GHOST.md` に作者の方針が書いてあれば、それに従い、了承を得たら方針を書き足すことを提案する。
- 画像生成 AI が手元に無いときは、作者に、どれを使うかを尋ねる。エージェントから呼べるものが無く、作者が望むなら、スキルに同梱の gpt-image の MCP（OpenAI の画像 API。作者の API キーで、使った分が課金される）を入れられる（手順 0）。入れるかどうかも作者が決める。作者が別の画像生成 AI で描いて画像を渡してくれるなら、それでもよい。
- `GHOST.md` で、シェルのライセンスが改変を許すことを確かめる（`edit-shell-image.md` の「前提」）。
- 他のゴーストのシェルの絵を、生成の参考画像として渡さない（`references/ai-guidelines.md`）。
- 画像を読めるエージェントであること。仕上がりの判断は、拡大した画像を見ないとできない。

## 落とし穴（先に読む）

伺かの作者は、4〜6 倍に拡大して継ぎ目を見る。次のどれかが残った合成は、できていないものとして扱う。

- **二重の眉**: 前髪の間から、元の立ち絵の眉が透けて、新しい眉と並ぶ。
- **元の目の名残**: 閉じた目の上や、見開いた目の外に、元の目の線が薄く残る。
- **前髪の房の二重**: 新しい顔の前髪と元の前髪が、少しずれて重なる。
- **眉の分岐**: 元の線と新しい線がつながって、眉が枝分かれして見える。

原因はおおよそ 3 つ。

1. **貼る範囲の縁を、広くぼかした。** ぼかした帯では元の線が半透明で残る。4px ぼかすと、眉や目の上の線がはっきり透ける。
2. **貼る範囲が狭い。** 眉（前髪の下に隠れている部分も）や目の上の線が範囲の外に出ていると、元の線がそのまま残る。
3. **生成した顔の位置がずれている。** 前髪の房や顔の輪郭が、元の立ち絵と 1〜3px ずれると、合成のしかたでは直らない。**生成し直すほうが早い。** 今の立ち絵とは別の絵（前の版の立ち絵、全身を描き直させた絵など）から作った顔は、たいていずれている。

## 手順

0. （任意）画像生成 AI を用意する。作者が画像生成 AI の使用を了承し、エージェントから呼べるものが無く、同梱の MCP を入れることにも同意したときだけ行う。
   - Node.js 18 以上が要る。`powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup-image-mcp.ps1` で、ホームフォルダに写して依存を入れる（終了コード: 0 入れた / 1 失敗 / 3 Node.js が無い）。Claude Code なら `-Register` を付けると登録もする（作者の設定が変わるので、付ける前に確かめる）。ほかのエージェントでは、表示された `node <パス>` を MCP の設定に書いてもらう。詳しくは `mcp/gpt-image/README.md`。
   - **API キーは、作者に自分のターミナルで保存してもらう**（表示された `node <パス>\server.mjs --set-key`、または環境変数 `OPENAI_API_KEY`）。会話にキーを貼ってもらわない。エージェントが代わりに入力しない。
   - 登録したらエージェントを開き直す必要がある。開き直した後、手順 1 から続ける。

1. 番号を決める。`surfaces.txt` と `GHOST.md` を見て空いている番号を選ぶ。0〜9 などの決まった番号は、UKADOC の「サーフェスIDの割り振り」に合わせる（`SKILL.md` の「仕様を調べる」）。

2. 頭の部分を切り出す。`scripts/image.ps1 view shell/master/surface0.png -Zoom 2` で、頭（髪の毛先から顎の下まで）を囲む正方形 `X,Y,S`（左上と一辺）を決める。顔の周りに、髪や帽子がいくらか入るくらいにする。

   ```
   <ps> scripts/image.ps1 edit shell/master/surface0.png -Out <作業フォルダ>/head.png 'crop X,Y,S,S' 'flatten white' 'resize 1024x1024 filter=lanczos'
   ```

   **生成の入力は、必ず今の立ち絵から切り出したこの `head.png` にする。** 立ち絵を描き直したら、作ってある表情もすべて、新しい `head.png` から生成し直す。

3. 画像生成 AI に、表情だけを描き直させる（作者が了承していること。「前提」）。API を使う生成は 1 回ごとに作者の費用がかかるので、何枚出すかの見込みも伝えておく。出力は入力と同じ 1024x1024 の正方形。編集の細かさ（complexity など）を選べるなら low にすると、元の絵から離れにくい。1 回に 2 枚出して、良いほうを選ぶ。プロンプトは英語のほうが安定し、変えるところと変えないところを分けて書く。

   ```
   Change ONLY the facial expression of this anime girl. New expression: <表情を具体的に>
   KEEP EXACTLY: the same art style, line weight, colors, the face outline / jawline / chin shape
   and position, the bangs (every hair strand of the fringe in the same shape and position, strand
   tips in the same place), one clean eyebrow per eye under the bangs, <髪型、帽子、服など、見えているものを具体的に>,
   framing, size and position of the head, white background.
   Do not move or redraw anything outside the face (eyes, eyebrows, mouth, cheeks). Do not add hands.
   ```

   - 外したくない特徴は、はっきり書く。そうしないと、似た別の表情に寄る（あわて顔の瞳が点になって驚き顔になる、鼻ちょうちんが小さなしずくになる、など）。例: `LARGE glossy teary irises (keep the normal iris size, NOT tiny dot pupils)`、`a LARGE round translucent snot bubble`。
   - 顔の外（髪の上など）に描かれた記号（怒りマーク、汗、音符）は、次の手順で切り落とされる。残したいものは、手順 4 で範囲を足す。要らないなら `Do not add symbols` と書く。
   - 生成した画像は、ゴーストのリポジトリの開発用フォルダ（nar に入らない所。`.narignore` で外す）に保存しておく。一時フォルダの画像は消える。合成のしかたを直したときに、生成し直さずに作り直せる。

4. 顔だけを貼る（基本の方法。`scripts/image.ps1` だけでできる）。

   ```
   <ps> scripts/image.ps1 edit new:<立ち絵の幅>x<高さ> -Out <作業フォルダ>/mask.png 'ellipse ex,ey,ew,eh color=white' 'blur 1.5'
   <ps> scripts/image.ps1 edit <生成した画像> -Out <作業フォルダ>/face.png 'resize SxS filter=lanczos' 'canvas <幅>x<高さ> X,Y' 'mask <作業フォルダ>/mask.png'
   <ps> scripts/image.ps1 edit shell/master/surface0.png -Out shell/master/surface<N>.png 'paste <作業フォルダ>/face.png'
   ```

   - 楕円 `ex,ey,ew,eh`（立ち絵の座標）は、**眉（前髪の下に隠れている部分も）、目、口、頬をすべて含む広さ**にする。目の上の前髪が少し入ってもよい（手順 2 の `head.png` から生成していれば、髪はほとんど同じに描かれている）。顔の輪郭と、立ち絵の外側の髪には掛からないようにする。
   - ぼかしは 1〜2px にとどめる。継ぎ目が気になっても、ぼかしを増やさない（元の線が透ける）。
   - 顔の外の記号を残すときは、`mask.png` を作る操作に `'ellipse x,y,w,h color=white'` を足す（`blur` より前に）。

5. 確かめる。`scripts/image.ps1 view shell/master/surface0.png shell/master/surface<N>.png <作業フォルダ>/face.png -Rect <顔の周り x,y,w,h> -Zoom 6` で、元の立ち絵、仕上がり、貼った顔を並べて見る。「落とし穴」の 4 つが無いかを、とくに眉、目の上、前髪、楕円の縁で確かめる。
   - 元の線が楕円の縁に残っていたら、楕円を広げるか、その場所に楕円を足して、手順 4 をやり直す。
   - 前髪の房が二重、輪郭がずれているなら、手順 3 で前髪と輪郭を保つよう念を押して、生成し直す。
   - 楕円をどう取っても、縁の元の線か、生成し直した髪の継ぎ目のどちらかが残るときは、手順 6 の方法を試す。

6. （任意）差分のマスクで貼る。Python 3 と `numpy`、`opencv-python`、`Pillow` が要る。入っていなければ、入れる前に作者に確かめる（`python -m pip install numpy opencv-python pillow`。作者の PC に入る）。

   ```
   python scripts/face-compose.py <生成した画像> --head X,Y,S,S --face cx,cy,rx,ry --out shell/master/surface<N>.png
   ```

   - 生成した顔を立ち絵に精密に位置合わせし（顔の周りの髪、帽子、襟で合わせる）、楕円 `--face`（中心と半径）の中で**立ち絵と違うところだけ**を貼る。新しい顔の線と、新しい顔には無い元の線（元の眉や目）の両方が貼る範囲に入るので、元の線は残らない。貼る範囲の芯は不透明のまま、ぼかしは外側の、両方の画像が一致しているところだけに入れる。範囲の外は立ち絵と 1 画素も変わらず、アルファも立ち絵のまま。
   - `--face` は、手順 4 の楕円と同じくらいの広さにする（`cx = ex + ew/2`、`rx = ew/2`）。顔の外の記号は `--extra x,y,w,h` で範囲を足す。すでにあるファイルには書かない（上書きは `--force`）。
   - 1 行の JSON を出す。`shift` は位置合わせで動かした量（ピクセル）で、ふつうは 0.2 以下。`ghost_px` は元の線が透けて残った画素の数で、0〜数個なら問題ない。`shift` が 1 を超えるか、`ghost_px` が 10 を超えると、終了コード 2 になる。そのときは生成した顔の位置がずれているので、手順 3 で生成し直す。
   - 終了コード: 0 書いた / 2 書いたが見直しが要る / 1 失敗 / 3 Python のパッケージが無い。
   - 確かめ方は手順 5 と同じ。

7. シェルの設定と仕上げ。
   - `surfaces.txt` の当たり判定（`collision`）が表情で共通なら、新しい番号もその行に足す。まばたきや口パクのパーツ（`animation`）は、元の立ち絵の目と口の形なので、ほかの表情には付けない。
   - `scripts/check-shell.ps1` を通し、git で管理しているなら `scripts/dump-surface.ps1 -Surface <番号の範囲> -Compare HEAD` で、変わったのが狙った番号だけで、違う範囲が顔の周りに収まっていることを確かめる。
   - その表情を使っている、ほかの画像（アイコン、メニュー、サムネイルなど）があれば作り直す。
   - `GHOST.md` の表情の表に、番号、表情、使い方を書き足す。生成元の画像の場所と、手順 4 か 6 のどちらで作ったか（楕円や `--head` `--face` の値）も書いておくと、後で作り直せる。

8. 作者に、作業前と作業後を拡大して並べた画像を見せる。見た目の最終判断は作者にしてもらう（`edit-shell-image.md` の手順 7）。

## 関連

- 画像の編集の手順: `references/workflows/edit-shell-image.md`
- `image.ps1` の操作: `references/image-editing.md`
- コマンドの一覧: `references/commands.md`
