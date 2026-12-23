# 赤間瑠衣 ポートフォリオ

[Astro](https://astro.build) でつくった静的サイトです。作品は1つにつき1フォルダで、画像・スライド・動画はフォルダに置くだけで表示されます。

## 手元で動かす

Node.js 22.23.4 以上が必要です。

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # 型チェックと本番ビルド
```

## 作品を追加する

```sh
npm run new my-app
```

`src/content/works/my-app/index.mdx` ができます。文章を書き、`draft: true` の行を消すと公開されます。下書きは `npm run dev` のときだけ見えます。

### 画像・スライド・動画

ファイルを作品のフォルダに置きます。それだけでページの最後の「資料」に並びます。本文の好きな場所に出したいときは、ファイル名を書きます。

```mdx
<Media file="screen.png" caption="トップ画面" />
<Media file="slides.pdf" caption="発表スライド" />
<Media file="demo.mp4" caption="操作の様子" />
<Media url="https://youtu.be/xxxxxxxxxxx" caption="デモ動画" />
```

| 種類 | 使えるもの |
| --- | --- |
| 画像 | png / jpg / webp / avif / gif / svg（svg 以外は自動で軽くなります） |
| スライド | pdf（PowerPoint や Google スライドは PDF に書き出す）、Google スライドの共有 URL |
| 動画 | mp4 / webm / mov、YouTube の URL |
| 埋め込み | Figma、Google ドライブの URL、Speaker Deck などの埋め込み用 URL |

GitHub は100MBを超えるファイルを受け付けません。長い動画は YouTube（限定公開でも可）をおすすめします。

### 表紙

`cover: ./cover.png` で指定します（比率は3:2）。なければ `pattern` の絵柄が自動で入ります。

## 編集する場所

| 変えたいもの | ファイル |
| --- | --- |
| 名前、自己紹介、スキル、受賞、インターン、連絡先 | `src/site.ts` |
| 作品 | `src/content/works/` |
| 色、文字、余白 | `src/styles/global.css` の先頭 |
| トップの盤面 | `src/scripts/board.ts` |

## 公開

`main` ブランチに変更を送ると、Vercel が https://rui0415-portfolio.vercel.app を自動で更新します。ほかのブランチには、確認用の URL が別に作られます。

## 完成したら

`src/site.ts` の `noindex` は、いま `true`（検索結果に出ない設定）です。`false` にしてください。
