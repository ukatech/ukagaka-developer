# 差分のマスクで顔を貼る（`scripts/face-compose.py`）

画像生成 AI が描き直した頭の画像を立ち絵に位置合わせし、顔の楕円の中で立ち絵と違うところだけを貼る任意の道具（`references/workflows/add-expression.md` の手順 6）。Python 3 と `numpy`、`opencv-python`、`Pillow` が要る。入っていなければ、入れる前に作者に確かめる（`python -m pip install numpy opencv-python pillow`）。

```
python scripts/face-compose.py <生成した画像> --head X,Y,S,S --face cx,cy,rx,ry --out shell/master/surface<N>.png
```

## しくみ

- 生成した顔を立ち絵に精密に位置合わせし（顔の周りの髪、帽子、襟で合わせる）、楕円 `--face`（中心と半径）の中で**立ち絵と違うところだけ**を貼る。新しい顔の線と、新しい顔には無い元の線（元の眉や目）の両方が貼る範囲に入るので、元の線は残らない。
- 貼る範囲の芯は不透明のまま、ぼかしは外側の、両方の画像が一致しているところだけに入れる。範囲の外は立ち絵と 1 画素も変わらず、アルファも立ち絵のまま。

## オプション

- `--head X,Y,S,S`: 生成の入力にした頭の範囲（`add-expression.md` の手順 2 で決めた値）。
- `--face cx,cy,rx,ry`: 貼る楕円。`add-expression.md` の手順 4 の楕円と同じくらいの広さにする（`cx = ex + ew/2`、`rx = ew/2`）。
- `--extra x,y,w,h`: 顔の外の記号（怒りマークなど）のために、貼る範囲を足す。
- `--base`: 元の立ち絵を変える。
- `--force`: すでにあるファイルを上書きする（既定では書かない）。
- `--part`: 立ち絵全体ではなく、`element` で重ねる顔の部品を書く（`--out shell/master/face<N>.png`）。左上は立ち絵の左上のままで、右と下の透明な部分は切り落とす。重ねた姿は `--part` なしで書く画像と同じになる。
- `--erase <消しマスク.png>`: 手で直した範囲を当てる。グレースケールで、左上は立ち絵の左上。255 で顔を消して立ち絵のままにし、0 で残す。消した範囲の元の線は `ghost_px` に数えない。

## 結果と終了コード

結果を 1 行の JSON（`shift`、`changed`、`ghost_px`）で表示する。

- `shift`: 位置合わせで動かした量（ピクセル）。ふつうは 0.2 以下。
- `ghost_px`: 元の線が透けて残った画素の数。0〜数個なら問題ない。

| 終了コード | 意味 |
|---|---|
| 0 | 書いた |
| 2 | 書いたが見直しが要る（`shift` が 1 を超えた、`ghost_px` が 10 を超えた）。生成した顔の位置がずれているので、`add-expression.md` の手順 3 で生成し直す |
| 1 | 失敗 |
| 3 | Python のパッケージが無い |

仕上がりの確かめ方は `add-expression.md` の手順 5 と同じ。
