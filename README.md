# NGLS · WACV 2027

[Parameter Efficient Domain Adaptive Object Detection via Noise-Guided Layer Selection](https://arxiv.org/abs/2612.14474)

## 預覽與部署

查看[散布圖動畫預覽](preview/scatter.mp4)、[桌機截圖](preview/desktop.jpg)或[手機截圖](preview/mobile.jpg)。

首頁以[互動動畫](index.html#scatter)作為主視覺。將滑桿從 Low similarity 拖向 High similarity，或按 Play 播放，散布圖和街景活化圖就會同步變化。兩端取自論文圖 1，中間畫面以插值和交叉淡化示意。滑桿位置不代表實測的餘弦相似度。

網站使用本機字型、圖片和 PDF，影片由 [YouTube](https://youtu.be/vlpT00uQP2o) 嵌入。直接開啟 `index.html` 時也會載入同一個 iframe，但 YouTube 可能限制播放。要測試播放，請在這個目錄執行下列指令後開啟 [本機頁面](http://127.0.0.1:8000/#video)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

部署靜態網站時，將 `index.html` 和整個 `static/` 放在同一層。站內連結採相對路徑。社群預覽的 `og:image` 網址沿用海報 QR code 指向的 `aiiu-lab.github.io/NGLS/` 路徑。如改用其他網址，請同步更新這項設定及海報 QR code。

## 素材與維護

| 位置 | 內容 |
| --- | --- |
| `index.html` | 英文頁面、論文摘要改寫、實驗表、BibTeX、作者及研究連結 |
| `static/css/index.css`、`static/js/index.js` | 響應式排版、活化圖切換、結果篩選及引用複製 |
| `static/files/poster.pdf` | `Poster_Codex/three-layer/poster-3layer.pdf` |
| `static/js/scatter.js`、`static/js/tsne-data.js` | 圖 1 的滑桿、播放控制和兩個相似度層各 251 組 t-SNE 座標 |
| `static/images/fig1-*.png`、`static/images/tsne-*.svg` | 圖 1 的兩張活化圖，以及列印或停用 JavaScript 時顯示的散布圖 |
| `static/files/method.pdf`、`static/images/method.png` | 論文圖 3 的向量版與網頁預覽 |
| `static/images/` | 補充資料的三個街景。檔名含 `before` 為調適前，`high` 和 `low` 分別表示高、低相似度層 |
| `static/videos/` | `ngls.jpg` 用於社群預覽。原始 MP4 和英、繁中 WebVTT 字幕留存備用，部署時可省略 |
| `static/files/results.csv`、`static/files/ngls.bib` | 六種領域轉移的 13 組比較與 WACV 引用資料 |

DRU、PETS、IRG、CAT 使用論文表 1–3 中帶星號的重現結果作為基準。CEASC 使用表 4。AP50 的差值以點數表示，峰值記憶體為調適期間的 GPU 保留量。參數減幅沿用論文數值，表中參數量已四捨五入。

更換影片時，更新 `index.html` 中的 YouTube iframe 網址。播放器使用 YouTube 上的字幕。

更新圖 1 時，在保留原專案目錄結構的環境執行 `python3 tools/sync_scatter.py`。腳本從修訂版論文複製活化圖，讀取 Codex 影片使用的 `Poster_Codex/assets/tsne-{low,high}.tex`，再用 SciPy 配對兩張圖中移動距離較短的點組。配對只用於動畫，保留各圖內原本的乾淨與加噪輸出配對。瀏覽網頁無需安裝 SciPy。

編輯 CSV 或 BibTeX 時，同步更新 `index.html` 的表格或引用文字，並執行 `python3 tools/sync_local.py` 更新 `static/js/local-files.js`。此檔只在直接開啟本機 HTML 時載入，以支援離線下載。一般網站使用原始檔案。

## 模板與授權

頁面改編自 Park 等人的 [Nerfies](https://nerfies.github.io/) [網站模板](https://github.com/nerfies/nerfies.github.io)，依 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 分享網站設計。保留頁尾來源，移除原站追蹤碼，並以原生 JavaScript 實作互動。論文、圖片、影片和海報各自保留原有權利。

Bulma 0.9.1 採用 [MIT 授權](static/css/LICENSE-Bulma.txt)。[Google Sans](static/fonts/OFL-GoogleSans.txt) 和 [Noto Sans](static/fonts/OFL-NotoSans.txt) 以 SIL OFL 1.1 授權，網站使用 WOFF2 字型子集。
