# 表情を増やす（顔だけを描き直して貼る）

## 使うとき

作者が「表情を増やして」「新しい表情を作って」「画像生成で表情差分を作って」「表情の合成が汚いので直して」と言ったとき。立ち絵（ふつうは surface0）の顔の部分だけを画像生成 AI に描き直させ、元の立ち絵に貼って、新しいサーフェスを作る。髪、服、体は元の立ち絵と 1 ドットも変えない。

スキル自身は絵を描かない。画像を編集できる画像生成 AI が要る。

シェルへの入れ方は 2 つある。新しく作るなら、2 を勧める（作者が 1 を望めば 1 にする）。

1. 合成済みの画像: 立ち絵に顔を貼った `surface<N>.png` を、表情の数だけ置く。
2. 顔の部品と `element`: 顔のところだけの部品 `face<N>.png`（左上を立ち絵の左上にそろえ、顔のまわり以外は透明）を置き、`surfaces.txt` の `element` で SSP に立ち絵と重ねさせる（手順 7）。立ち絵 1 枚ぶんの画像が表情ごとに要らないので nar が軽くなり（231x460 の立ち絵で、1 表情あたり約 140KB が約 12KB に）、立ち絵の顔の外（髪、服、体）を直せば全部の表情に効き、表情を直すときは部品を差し替えるだけで済む。立ち絵の顔のまわり（輪郭、前髪）を変えたときは、部品も作り直す。

画像の編集の一般的な手順と確かめ方は `references/workflows/edit-shell-image.md`。この文書はその上に、顔を差し替えるときの手順と落とし穴を足したもの。

## 前提

- **画像生成 AI を使うのは、作者が了承したときだけ。** 作品に生成 AI の絵を入れるかどうかは、作者が決めること（配布先の決まり、界隈の受け止め方、作者の方針がある）。「表情を増やして」と頼まれただけでは了承とみなさない。画像生成 AI で描き直すこと、生成した絵がシェルに入って配布されること、API を使うなら作者の費用がかかることを伝えて、はっきり了承を得てから進める。了承が無ければ、ここで止める（作者が自分で描いた顔を貼るなら、手順 4 からの貼り方と確かめ方は使える）。`GHOST.md` に作者の方針が書いてあれば、それに従い、了承を得たら方針を書き足すことを提案する。
- 画像生成 AI が手元に無いときは、作者に、どれを使うかを尋ねる。エージェントから呼べるものが無く、作者が望むなら、スキルに同梱の gpt-image の MCP（OpenAI の画像 API。作者の API キーで、使った分が課金される）を入れられる（手順 0）。入れるかどうかも作者が決める。作者が別の画像生成 AI で描いて画像を渡してくれるなら、それでもよい。
- `GHOST.md` で、シェルのライセンスが改変を許すことを確かめる（`edit-shell-image.md` の「前提」）。
- 他のゴーストのシェルの絵を、生成の参考画像として渡さない（`references/ai-guidelines.md`）。
- 画像を読めるエージェントであること。仕上がりの判断は、拡大した画像を見ないとできない。

## 落とし穴（先に読む）

伺かの作者は 4〜6 倍に拡大して継ぎ目を見る。次のどれかが残った合成は、できていないものとして扱う。

- 二重の眉: 前髪の間から、元の立ち絵の眉が透けて、新しい眉と並ぶ。
- 元の目の名残: 閉じた目の上や、見開いた目の外に、元の目の線が薄く残る。
- 前髪の房の二重: 新しい顔の前髪と元の前髪が、少しずれて重なる。
- 眉の分岐: 元の線と新しい線がつながって、眉が枝分かれして見える。

原因はおおよそ 3 つ。

1. **貼る範囲の縁を、広くぼかした。** ぼかした帯では元の線が半透明で残る。4px ぼかすと、眉や目の上の線がはっきり透ける。
2. **貼る範囲が狭い。** 眉（前髪の下に隠れている部分も）や目の上の線が範囲の外に出ていると、元の線がそのまま残る。
3. **生成した顔の位置がずれている。** 前髪の房や顔の輪郭が、元の立ち絵と 1〜3px ずれると、合成のしかたでは直らない。**生成し直すほうが早い。** 今の立ち絵とは別の絵（前のバージョンの立ち絵、全身を描き直させた絵など）から作った顔は、たいていずれている。
   - 髪で位置が合っていても、**顔の中身（目と口）だけが数ドット下や上にずれている**ことがある（別の絵から作った顔で、顔の描き方の比率が違うとき）。継ぎ目は出ないので、上の 3 つの点検では見つからない。目の高さを、ほかの表情と比べて確かめる（手順 5）。

仕上がりを手で直したくなったら（部品の一部を消して、立ち絵の線を使いたい、など）、**合成済みの画像や部品を直接いじらない。** 生成元から作り直したときに消えてしまう。消したい範囲を、消しマスク（グレースケールで、白が消すところ）として生成元の画像の横に保存し、手順 6 の `--erase` で当てる。

## 手順

0. （任意）画像生成 AI を用意する。作者が画像生成 AI の使用を了承し、エージェントから呼べるものが無く、同梱の MCP を入れることにも同意したときだけ行う。
   - Node.js 18 以上が要る。`powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup-image-mcp.ps1` で、ホームフォルダに写して依存を入れる（終了コード: 0 入れた / 1 失敗 / 3 Node.js が無い）。Claude Code なら `-Register` を付けると登録もする（作者の設定が変わるので、付ける前に確かめる）。ほかのエージェントでは表示された `node <パス>` を MCP の設定に書いてもらう。詳しくは `mcp/gpt-image/README.md`。
   - **API キーは作者に自分のターミナルで保存してもらう**（表示された `node <パス>\server.mjs --set-key`、または環境変数 `OPENAI_API_KEY`）。会話にキーを貼ってもらわない。エージェントが代わりに入力しない。
   - 登録したらエージェントを開き直す必要がある。開き直した後、手順 1 から続ける。

1. 番号を決める。`surfaces.txt` と `GHOST.md` を見て空いている番号を選ぶ。0〜9 などの決まった番号は UKADOC の「サーフェスIDの割り振り」に合わせる（`SKILL.md` の「仕様を調べる」）。

2. 頭の部分を切り出す。`scripts/image.ps1 view shell/master/surface0.png -Zoom 2` で、頭（髪の毛先から顎の下まで）を囲む正方形 `X,Y,S`（左上と一辺）を決める。顔の周りに、髪や帽子がいくらか入るくらいにする。

   ```
   <ps> scripts/image.ps1 edit shell/master/surface0.png -Out <作業フォルダ>/head.png 'crop X,Y,S,S' 'flatten white' 'resize 1024x1024 filter=lanczos'
   ```

   **生成の入力は必ず今の立ち絵から切り出したこの `head.png` にする。** 立ち絵を描き直したら、作ってある表情もすべて、新しい `head.png` から生成し直す。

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
   - 顔の外（髪の上など）に描かれた記号（怒りマーク、汗、音符）は、次の手順で切り落とされる。残したいものは手順 4 で範囲を足す。要らないなら `Do not add symbols` と書く。
   - 生成した画像はゴーストのリポジトリの開発用フォルダ（nar に入らない所。`.narignore` で外す）に保存しておく。一時フォルダの画像は消える。合成のしかたを直したときに、生成し直さずに作り直せる。

4. 顔だけを貼る（基本の方法。`scripts/image.ps1` だけでできる）。

   ```
   <ps> scripts/image.ps1 edit new:<立ち絵の幅>x<高さ> -Out <作業フォルダ>/mask.png 'ellipse ex,ey,ew,eh color=white' 'blur 1.5'
   <ps> scripts/image.ps1 edit <生成した画像> -Out <作業フォルダ>/face.png 'resize SxS filter=lanczos' 'canvas <幅>x<高さ> X,Y' 'mask <作業フォルダ>/mask.png'
   <ps> scripts/image.ps1 edit shell/master/surface0.png -Out shell/master/surface<N>.png 'paste <作業フォルダ>/face.png'
   ```

   - 楕円 `ex,ey,ew,eh`（立ち絵の座標）は**眉（前髪の下に隠れている部分も）、目、口、頬をすべて含む広さ**にする。目の上の前髪が少し入ってもよい（手順 2 の `head.png` から生成していれば、髪はほとんど同じに描かれている）。顔の輪郭と、立ち絵の外側の髪には掛からないようにする。
   - ぼかしは 1〜2px にとどめる。継ぎ目が気になっても、ぼかしを増やさない（元の線が透ける）。
   - 顔の外の記号を残すときは、`mask.png` を作る操作に `'ellipse x,y,w,h color=white'` を足す（`blur` より前に）。
   - 部品と `element` で入れるなら、3 行目の `paste` はしない。2 行目の `face.png` が部品になる（楕円の外は透明）。右と下の透明な部分は、`scripts/image.ps1 info <作業フォルダ>/face.png` が表示する見えている範囲の右下まで `crop 0,0,<右端+1>,<下端+1>` で切り落とし、`shell/master/face<N>.png` に書き出す（左上は切らない。`0,0` に重ねるため）。

5. 確かめる。`scripts/image.ps1 view shell/master/surface0.png shell/master/surface<N>.png <作業フォルダ>/face.png -Rect <顔の周り x,y,w,h> -Zoom 6` で、元の立ち絵、仕上がり、貼った顔を並べて見る。「落とし穴」の 4 つが無いかを、とくに眉、目の上、前髪、楕円の縁で確かめる。
   - 元の線が楕円の縁に残っていたら、楕円を広げるか、その場所に楕円を足して、手順 4 をやり直す。
   - 前髪の房が二重、輪郭がずれているなら、手順 3 で前髪と輪郭を保つよう念を押して、生成し直す。
   - 楕円をどう取っても、縁の元の線か、生成し直した髪の継ぎ目のどちらかが残るときは、手順 6 の方法を試す。
   - **目と口の高さも見る。** 仕上がりと、ほかの表情（とくに目閉じ）を同じ範囲で並べ、`-Grid` か、拡大した図に横線を引いて、目の線の高さを比べる。半目や目閉じの目の線は、立ち絵の開いた目の下まぶたのあたりに来るのが自然。数ドット下や上にずれていたら、手順 3 で生成し直す（落とし穴の 3）。部品と `element` で入れるなら、`dump-surface.ps1` で出した姿で比べる。

6. （任意）差分のマスクで貼る。`scripts/face-compose.py` が、生成した顔を立ち絵に位置合わせし、顔の楕円の中で立ち絵と違うところだけを貼る（元の線が残らない）。Python 3 と `numpy`、`opencv-python`、`Pillow` が要り、入っていなければ、入れる前に作者に確かめる。使い方、オプション（`--part`、`--erase` など）、終了コードは `references/face-compose.md`。

   ```
   python scripts/face-compose.py <生成した画像> --head X,Y,S,S --face cx,cy,rx,ry --out shell/master/surface<N>.png
   ```

   - `shift` が 1 を超えるか、`ghost_px` が 10 を超えると終了コード 2 になる。生成した顔の位置がずれているので、手順 3 で生成し直す。
   - 部品と `element` で入れるなら、`--part --out shell/master/face<N>.png` を付ける。
   - 確かめ方は手順 5 と同じ。

7. シェルの設定と仕上げ。
   - `surfaces.txt` の当たり判定（`collision`）が表情で共通なら、新しい番号もその行に足す。まばたきや口パクのパーツ（`animation`）は元の立ち絵の目と口の形なので、ほかの表情には付けない。
   - 部品と `element` で入れるなら、その番号の定義に 2 行を書く。`element0` があると `surface<N>.png` は使われないので、合成済みの画像は置かない（あれば消す）。部品の名前は `surface<N>.png` の形にしない。

     ```
     surface.append26
     {
     	element0,overlay,surface0.png,0,0
     	element1,overlay,face26.png,0,0
     }
     ```

     `surface.append` は、すでに定義のある番号（当たり判定の行に番号を足したもの、など）にしか効かない。定義が無ければ `surface26` の中に書く。書式は `SKILL.md` の「仕様を調べる」で確かめる（`element*`、`surface.append`）。
   - 表情を 1 枚の画像として使う道具（アイコン、メニュー、サムネイルを作るスクリプトなど）が `surface<N>.png` を読んでいたら、部品にしたあとは `scripts/dump-surface.ps1` が出す SSP の合成した姿を読むか、立ち絵と部品を重ねてから読むように直す。
   - `scripts/check-shell.ps1` を通し、git で管理しているなら `scripts/dump-surface.ps1 -Surface <番号の範囲> -Compare HEAD` で、変わったのが狙った番号だけで、違う範囲が顔の周りに収まっていることを確かめる。
   - その表情を使っている、ほかの画像（アイコン、メニュー、サムネイルなど）があれば作り直す。
   - `GHOST.md` の表情の表に、番号、表情、使い方を書き足す。生成元の画像の場所と、手順 4 か 6 のどちらで作ったか（楕円や `--head` `--face` の値、消しマスク）、合成済みの画像か部品かも書いておくと、後で作り直せる。

8. 作者に、作業前と作業後を拡大して並べた画像を見せる。見た目の最終判断は作者にしてもらう（`edit-shell-image.md` の手順 7）。

## 関連

- 画像の編集の手順: `references/workflows/edit-shell-image.md`
- `image.ps1` の操作: `references/image-editing.md`
- `face-compose.py` の使い方: `references/face-compose.md`
- コマンドの一覧: `references/commands.md`
