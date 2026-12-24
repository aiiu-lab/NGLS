# NGLS · WACV 2027

[Parameter Efficient Domain Adaptive Object Detection via Noise-Guided Layer Selection](https://arxiv.org/abs/2612.14474)

## Preview and deployment

[Scatter plot animation](preview/scatter.mp4) · [Layer selection animation](preview/method.mp4) · [All 18 layers at 4K](preview/method-4k.png) · [Desktop screenshot](preview/desktop.jpg) · [Mobile screenshot](preview/mobile.jpg)

The [interactive animation](index.html#scatter) at the top of the page shows how two layers respond to noise. Drag the slider from **Low similarity** to **High similarity** or press **Play** to see the t-SNE scatter plot and street scene activation map change together.

The two endpoints come from Figure 1 of the paper. Between them, the animation interpolates the point positions and crossfades the activation maps. The slider tracks animation progress and does not report measured cosine similarity.

In [How NGLS selects layers](index.html#method), press **Play** to follow the full process or choose a step to watch it on its own. Only the clean output continues to the next layer.

The diagram stays on one row and shows three layers on phones, nine at 1920px, twelve at 2560px and all eighteen at 3840px. These widths refer to the browser viewport in CSS pixels. Dots before the final layer indicate omitted steps.

The chart always scores all 18 layers. Drag the dashed line up or down, or focus the chart and use the arrow keys. Only layers with mean cosine similarity strictly above γ turn blue. **Reset** restores the poster’s example of 9 out of 18 layers. The feature maps, scores and threshold are illustrative.

All paper sections share the same margins. Each side margin grows from 5% on phones to 25% at 1920px and stays at 25% on wider screens. Figures, tables and the video use the available width. Long paragraphs stay centered in a column up to 760px wide.

### Run locally

The site serves fonts, images, and PDFs locally and embeds the video from [YouTube](https://youtu.be/vlpT00uQP2o). Opening `index.html` directly loads the same iframe, but YouTube may restrict playback. To test the video, run the following command from the project page directory and open the [video section](http://127.0.0.1:8000/#video).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

### Deploy the site

Place `index.html` and the entire `static/` directory side by side at the site root. Internal links use relative paths. The `og:image` URL for social previews uses the same base URL as the poster’s QR code, `aiiu-lab.github.io/NGLS/`. If the site moves, update both the `og:image` URL and the QR code.

## Assets and maintenance

| Path | Contents |
| --- | --- |
| `index.html` | The English project page, including the paper’s abstract, the results table, a BibTeX citation, and links to author profiles and related research |
| `static/css/index.css`, `static/js/index.js` | Responsive layout, activation map controls, results filters, and a button to copy the citation |
| `static/files/poster.pdf` | A copy of `Poster_Codex/three-layer/poster-3layer.pdf` |
| `static/js/scatter.js`, `static/js/tsne-data.js` | Slider and playback controls for Figure 1, plus 251 pairs of t-SNE points for each of the two layers |
| `static/images/fig1-*.png`, `static/images/tsne-*.svg` | Two activation maps from Figure 1 and static scatter plots for printing or viewing with JavaScript disabled |
| `static/js/method.js`, `static/css/method.css` | The three original feature map pairs and bar heights follow `Poster_Codex/three-layer/sections/method.tex`. Intermediate layers use rearrangements of those pairs. The initial cutoff is set in `index.html`. |
| `static/images/method-input.jpg`, `static/images/method-noise.jpg` | The COCO image and Gaussian noise texture from the poster. Each probe shows a different region of the texture. |
| `static/files/method.pdf`, `static/images/method.png` | Figure 3 from the paper, with a PDF link and a static fallback for print or disabled JavaScript |
| `static/images/` | Three street scenes from the supplementary material. In filenames, `before` indicates results before adaptation, while `high` and `low` identify the high- and low-similarity layers. |
| `static/videos/` | The social preview image (`ngls.jpg`), the original MP4, and WebVTT captions in English and Traditional Chinese. The MP4 and captions are optional for deployment. |
| `static/files/results.csv`, `static/files/ngls.bib` | Results for 13 comparisons across six domain shifts and the BibTeX citation for the WACV paper |

### Interpret the results

The baselines for DRU, PETS, IRG, and CAT are the reproduced results marked with an asterisk in Tables 1–3 of the paper. The CEASC baselines come from Table 4.

- **AP50** changes are expressed in points.
- **Peak GPU memory** is the maximum amount of GPU memory reserved during adaptation.
- **Trainable parameter counts** are rounded to the nearest 0.1 million. The percentage reductions come directly from the paper.

### Update the video

Replace the YouTube iframe URL in `index.html`. The embedded player uses captions hosted on YouTube.

### Regenerate Figure 1

Run `python3 tools/sync_scatter.py` from the site root. The script expects the original paper and poster source directories two levels above the site root. It copies the activation maps from the revised paper and reads the t-SNE coordinates from `Poster_Codex/assets/tsne-{low,high}.tex`, the same files used for the Codex video.

The two plots have independent layouts. For the animation, the script uses SciPy to match point pairs across plots while minimizing the sum of squared distances traveled. Each plot retains its original pairings of outputs for clean and noisy inputs. You only need SciPy to regenerate the figure.

### Update the results or citation

After editing the CSV or BibTeX file, update the corresponding table or citation in `index.html`. Run `python3 tools/sync_local.py` to regenerate `static/js/local-files.js`. The page loads this script only when you open the HTML file directly, so downloads work offline. The hosted site serves the original files.

## Template and licenses

This site adapts the [Nerfies](https://nerfies.github.io/) [website template](https://github.com/nerfies/nerfies.github.io) by Park et al. The site design is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). This version retains the footer attribution, removes the original tracking code, and uses vanilla JavaScript for interactivity. The respective rights holders retain their rights to the paper, images, videos, and poster.

Bulma 0.9.1 uses the [MIT License](static/css/LICENSE-Bulma.txt). The site uses WOFF2 subsets of [Google Sans](static/fonts/OFL-GoogleSans.txt) and [Noto Sans](static/fonts/OFL-NotoSans.txt), both licensed under the SIL Open Font License 1.1.
