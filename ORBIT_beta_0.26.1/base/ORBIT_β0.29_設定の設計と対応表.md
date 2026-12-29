# ORBIT β 0.29　設定の設計と対応表

0.29 で「設定の画面」を一から作り直した時の設計書です。機能・値・保存データは消していません。消したのは「画面の形と考え方」だけです。

## 1. やめた物（前の画面と考え方）

| 前の物 | どこにあったか | 0.29 での行き先 |
|---|---|---|
| 長押しの編集のカプセル（下の「完了・設定・置く…」）と上の帯（u22・u36） | ホーム | 上の細い帯（やめる・↶↷・完了）＋下の板（`CX.sheet`）。カプセルと帯は隠す（`#app.cxed`） |
| ホームの設定の板（`#sheet`／`#sbox`、タブ「見た目・操作・ページと控え・このアプリ」、2×2 の札） | ホーム | 板の「目次」（`CX.atlas`）。`settings()` はここへ |
| 「変えたい物を押すと…」の板（`panel()` の入口） | ホーム | 物を押す → 輪で囲む → 板がその物の設定（`CX.target`） |
| ORBIT Studio（分類の札の一覧 → 項目の長い一覧 → 詳しい画面、下書き → プレビュー → 適用） | Studio | 舞台（本物のホームを小さく映す）＋同じ板。変えた所は舞台にすぐ映り、そのままホームに入る（試し書きを入れた時だけ「適用」） |
| 分類 21（Studio）と 4 タブ（ホームの板）の2本立て | 両方 | 1本の正本（`cx.js` の 26 の対象・4 つのまとまり） |

前の Studio のファイルは控えとして残しています（`studio_v028.html`・`studio2_v028.js`・`studio_v028.css`。組み立てには使いません）。

## 2. 新しい考え方

1. **物から直接**：変えたい物（時計・ドック・アイコン・フォルダ・ウィジェット・ページの印・背景）をホームの上で押す。光の輪がその物を囲み、板がその物の設定になる。次の物を押すと、輪は閉じずに形を変えて移る。
2. **その場で映る**：値はすぐホームに映る。すべらせている間も指に付いてくる。
3. **よく使う物だけ先に**：板の「のぞく」段には、その物のよく使う設定だけ。上げると全部、「もっと細かく」で細かい物。
4. **関連が一緒に出る**：対象ごとに「一緒に変えることが多い物」を下に出す。
5. **1本の取り消し**：↶↷ は配置（運ぶ・消す）と設定を1本の順番で戻す。「やめる」はこの回をまるごと入る前に戻す。終わると「変更の記録」に残る（30回）。
6. **ホームと Studio は同じ物**：同じ正本（`cx.js`）・同じ部品（`cxui.js`）・同じ見た目（`cx.css`）・同じ保存（`ob:s`・`ob:cx`）。

## 3. 画面の組み立て

### ホーム（長押し → 編集の舞台）
- ホームは少し縮んで角が丸まる。上に細い帯（やめる／↶ ↷／完了）、下にガラスの板。
- 板の段：のぞく（道具＝置く・背景・ページ・選ぶ・Studio と、探す）／半分／ほぼ全部。指に付いてきて、離した速さで止まる段が決まる。下へ払うと閉じる。
- 板を上げると、ホームは選んだ物が見える所まで動く（カメラ）。板とカメラは同じ1つの動き。
- 選んだ物がアイコン・フォルダ・ウィジェットの時は、その物だけの操作（名前・絵・外す…＝前の長押しメニューと同じ中身）を板の上に横並び。
- 深い専用画面（壁紙の画像・世界の中身・置く・モーションエディター・ウィジェットエディター・自動切り替え・ジェスチャーを試す）は今の画面のまま、この板から開く。閉じると板に戻る。

### Studio
- 暗い部屋に、いまのホーム（本物を小さく映した物）が1枚。上に細い帯（戻る／ORBIT Studio／↶ 変更 n ↷／ホームへ）、下に同じ板。
- 舞台の物を押すと、ホームの編集と同じ輪と板。舞台の外を押すと目次へ戻る。
- 板の高さに合わせて舞台の大きさが毎コマ変わる。板を下げきると舞台が大きくなる（見るだけの時）。
- 「変更 n」を押し続けると、Studio を開いた時の姿を舞台に映す（比べる）。離すと今の姿。
- 試し書き（このアプリ → 入れると、「適用」までホームに入らない）。前の「下書き→適用」が好きな人向け。初期は切。
- 1つのアイコンだけの操作は「ホームでこの物を編集」でホームの編集へ（その物を選んだ状態で開く）。

## 4. 情報の構成（26 の対象・4 つのまとまり）

正本は `cx.js` の `def(...)`。下は自動で書き出した一覧です（`k` は保存の名前。「道具」は押すと専用の画面や操作）。

### ホームの上

- **背景**（`wall`）すぐ出る：world・dyn／関連：glass・mat・motion
  - 世界 `world`／自分の画像を壁紙にする `道具 wall:img`／世界の中身 `道具 world:more`／さし色 `dyn`／色をくわしく選ぶ `道具 dyn`／背景の動きの量 `amb`／世界の演出 `ft.world`／時間で光が変わる `tod`／相棒 `pet`／自分の壁紙の上にも世界を重ねる `wpWorld`／ページをめくった時の壁紙 `wpMove`／Android の壁紙もそろえる `道具 syswp`（細かく アプリ版）／端末の壁紙を使う `wall`（細かく アプリ版）／世界の背景の色 `bg`（細かく）／背景の色あい `bgHue`（細かく）／さし色の明るさ `dynL`（細かく）／背景の動きの速さ `spd`（細かく）／季節 `season`（細かく）／天気（自分で選ぶ） `wx`（細かく）／相棒の姿 `petForm`（細かく）
- **時計**（`clock`）すぐ出る：ckFont・ckSize／関連：wall・page
  - 時計の字 `ckFont`／大きさ `ckSize`／太さ `ckWt`／位置 `ckPos`／日付 `ckDate`／時計を出す `clock`／色 `ckCol`（細かく）／字の間 `ckLs`（細かく）
- **アイコン**（`icon`）すぐ出る：isz・ish／関連：folder・glass・notif
  - 大きさ `isz`／形 `ish`／名前を出す `labels`／通知の数 `badge`／名前の大きさ `lsz`／アイコンパック `ipack`／パックに無いアプリを確かめる `道具 icx:miss`（細かく）／ライブアイコン `ft.live`／ライブの更新 `ltRate`（細かく）／文字の大きさ `txz`（細かく）
- **フォルダ**（`folder`）すぐ出る：ft.folderAnim・smartN／関連：icon・drawer
  - アイコンの場所から開く `ft.folderAnim`／「最近」「よく使う」に出す数 `smartN`／中に アプリの近道 `ft.fsc`／中のアプリを一覧に出さない `dHideFolder`／カバー `ft.cover`／スマートフォルダを置く `道具 widget`
- **ウィジェット**（`widget`）すぐ出る：wFrameDef・stkSwipe／関連：icon・page
  - 置く `道具 widget`／新しく置く物に素材の枠 `wFrameDef`／すべてに枠を付ける `道具 frameAll`／すべての枠を外す `道具 frameNone`／スタックを上下に払って切り替え `stkSwipe`／スタックを自動でめくる `stackSec`／ウィジェットエディター `ft.cw`（細かく）／新しいウィジェットを作る `道具 cw:new`（細かく）／自作ウィジェットのライブラリ `道具 cw:lib`（細かく）
- **ドック**（`dock`）すぐ出る：dockN・dockBg／関連：glass・icon・page
  - 置ける数 `dockN`／ドックの板 `dockBg`／高さ `dockH`／下からの位置 `dockB`／ドックを出す `dockOn`／板の濃さ `dockOp`（細かく）／横の余白 `dockM`（細かく）／ドックのページ `dockPg`（細かく）
- **ページ**（`page`）すぐ出る：dotSt・pgLoop／関連：layout・wall
  - ページの一覧 `道具 pages`／ページの印 `dotSt`／ループする `pgLoop`／印の場所 `dotPos`／ホームボタンで戻るページ `homePg`（細かく）
- **配置**（`layout`）すぐ出る：grid・padX／関連：page・icon
  - マス目 `grid`／左右の余白 `padX`／配置をロック `lock`／ホームの構成 `layout`／構成をくわしく `道具 lay`／置く先にアイコンがある時 `dropMode`／置いた時 `dropFx`／編集中にマス目を見せる `gridShow`（細かく）／マス目の形 `gridSt`（細かく）／運んでいる間もマス目 `gridDrag`（細かく）／置き場所の印 `slotSty`（細かく）／ホームの配置を最初に戻す `道具 lay:reset`（細かく）

### 見た目と感触

- **Liquid Glass**（`glass`）すぐ出る：lgClear・lgLight／関連：mat・wall・perf
  - ガラスの見本 `道具 glasspv`／透け具合 `lgClear`／光 `lgLight`／Liquid Glass `lgOn`／壁紙に合わせる `lgAdapt`／屈折 `lgRefr`／背景のぼかし `blurFx`
- **手ざわり**（`mat`）すぐ出る：feel.mat・feel.hue／関連：glass・motion・haptic
  - 素材 `feel.mat`／手ざわりの一式 `道具 matpre`／色 `feel.hue`／丸み `feel.r`／押した時の沈み `feel.sq`／厚み・影 `feel.dep`（細かく）／つや `feel.hl`（細かく）／表面の粒 `feel.grain`（細かく）／弾み（硬さ） `feel.k`（細かく）／粘り `feel.c`（細かく）
- **動き**（`motion`）すぐ出る：mo.pre・mo.spd／関連：haptic・perf・mat
  - 動きの型 `mo.pre`／速さ（大きいほどゆっくり） `mo.spd`／弾み `mo.bounce`／動きを試す `道具 demo`／アニメーション `ft.anim`／広がり方 `mo.from`／モーションエディター `道具 mo`／慣性 `mo.inertia`（細かく）／移動距離 `mo.dist`（細かく）／出始めの透明度 `mo.op`（細かく）／ぼかし `mo.blur`（細かく）／影 `mo.shadow`（細かく）／粒子（触った時の光） `mo.fx`（細かく）／場面の切り替え `tr`（細かく）／切り替えの速さ `trSpd`（細かく）／切り替えの光の色 `trHue`（細かく）／切り替えの粒の量 `trGrain`（細かく）
- **振動**（`haptic`）すぐ出る：hap／関連：motion・mat
  - 振動の強さ `hap`／振動を試す `道具 vibe`

### ふるまい

- **アプリ一覧**（`drawer`）すぐ出る：dview・dsort／関連：search・folder
  - 表示 `dview`／並び `dsort`／列 `dcols`／この時間によく使うアプリを上に `ft.sugg`／最近使ったアプリを上に `ft.recent`／お気に入りを上に `ft.fav`／新しく入れたアプリを上に `ft.newapps`／上のタブ `dTabs`／右に五十音・ABC の索引 `ft.dIndex`／開いた時の位置 `dPos`（細かく）／開いたらすぐ文字を打てる `dFocus`（細かく）／隠したアプリを戻す `道具 unhide`
- **検索**（`search`）すぐ出る：seng・ft.hist／関連：drawer・privacy
  - ウェブ検索 `seng`／検索の履歴を残す `ft.hist`／計算 `ft.calc`／単位・通貨の換算 `ft.sconv`／アプリの近道 `ft.scs`／設定・ORBIT の機能も探す `ft.sets`／一番合うアプリに操作を並べる `ft.sact`／タグ `ft.tags`／連絡先 `ft.sppl`（細かく）／カレンダーの予定 `ft.scal`（細かく）／ORBIT のメモ `ft.smemo`（細かく）／フォルダ `ft.sfold`（細かく）／検索の決めごと `道具 sx`（細かく）／検索の履歴を消す `道具 clearSq`
- **ジェスチャー**（`gesture`）すぐ出る：down・dtap／関連：haptic・pop・auto
  - 下へ払う `down`／空いた所を2回押す `dtap`／感じを試して調整する `道具 gs`
- **ポップアップ**（`pop`）すぐ出る：ft.pop・popSz／関連：icon・gesture
  - ポップアップ `ft.pop`／シャッター `ft.shutter`／板の大きさ `popSz`／開く向き `popDir`／板の見た目 `popBg`／板の濃さ `popOp`（細かく）／角の丸み `popRad`（細かく）
- **通知**（`notif`）すぐ出る：badge・bdCol／関連：icon・privacy
  - アイコンに通知の数 `badge`／数の色 `bdCol`／数の形 `bdShape`／数の大きさ `bdSize`／数の場所 `bdPos`（細かく）／数に白いふち `bdRing`（細かく）／通知へのアクセス `道具 perm`／ORBIT のアプリ情報を開く `道具 appinfo`（細かく アプリ版）
- **自動切り替え**（`auto`）すぐ出る：auto.on／関連：gesture・backup
  - 自動切り替え `auto.on`／いまの場面で固定 `auto.lock`／切り替えの決まり `道具 rules`／決まり・モード・履歴を開く `道具 auto`

### しくみ

- **控え**（`backup`）すぐ出る：autoBk／関連：hist・preset
  - 毎日の控え `autoBk`／控え `道具 backup`
- **一式**（`preset`）すぐ出る：—／関連：mat・glass・wall
  - プリセット `道具 presets`
- **軽さ**（`perf`）すぐ出る：blurFx／関連：glass・motion
  - モード `道具 perfmode`／板のぼかし `blurFx`／背景を動かす `motion`／背景の描画 `q`／電池が20%以下なら背景を止める `eco`／端末の傾きで奥行き `tilt`（細かく）／動きの軽さを測る `道具 pm`（細かく）
- **プライバシー**（`privacy`）すぐ出る：—／関連：system・notif
  - 使ったアプリを記録する `ft.usage`／使った記録を消す `道具 clearUse`／見つけた物の記録を消す `道具 clearFound`／小さな秘密 `ft.secrets`（細かく）／世界の物に触れる `ft.wtouch`（細かく）／許可の状態 `道具 perm`
- **Android**（`system`）すぐ出る：—／関連：privacy・perf
  - 標準のホームアプリ `道具 perm`／Android の設定へ `道具 jump`
- **すべての機能**（`feats`）すぐ出る：—／関連：preset・about
  - 機能の ON/OFF `道具 feats`
- **変更の記録**（`hist`）すぐ出る：—／関連：backup
  - 変更の記録 `道具 hist`
- **このアプリ**（`about`）すぐ出る：—／関連：feats・backup
  - 使い方の案内をもう一度 `道具 onb`／初めての操作に一言そえる `ft.hints`／動かした後に「元に戻す」を出す `ft.undo`／設定だけを初期値に戻す `道具 resetSettings`／設定の出し方 `道具 cxpref`／困った時の記録 `道具 crash`／この版 `道具 aboutv`

### すべての機能（ON/OFF・`feats`）

- 見た目：Liquid Glass `lgOn`・時計 `clock`・ドック `dockOn`・アイコンの名前 `labels`・通知の数 `badge`・世界の演出 `ft.world`・相棒 `pet`・時間で光が変わる `tod`・自分の壁紙に世界を重ねる `wpWorld`・板のぼかし `blurFx`・ライブアイコン `ft.live`
- 操作：一覧：最近使った `ft.recent`・一覧：この時間によく使う `ft.sugg`・一覧：お気に入り `ft.fav`・一覧：新しく入れた `ft.newapps`・検索：計算 `ft.calc`・検索：アプリの近道 `ft.scs`・検索：設定・機能 `ft.sets`・検索の履歴 `ft.hist`・フォルダの近道 `ft.fsc`・ポップアップ `ft.pop`・カバー `ft.cover`・シャッター `ft.shutter`・動かした後の「元に戻す」 `ft.undo`・初めての一言 `ft.hints`
- 動き：アニメーション `ft.anim`・フォルダの開く動き `ft.folderAnim`・背景を動かす `motion`・世界の物に触れる `ft.wtouch`・小さな秘密 `ft.secrets`・ページめくりで壁紙がいつも動く `wpPar`・傾きで奥行き `tilt`
- 管理：使ったアプリの記録 `ft.usage`・自動切り替え `auto.on`・毎日の控え `autoBk`・電池が少ない時に止める `eco`

## 5. 前の入口 → 新しい行き先

### 前の Studio の分類 → 新しい対象
| 前 | 新 | 前 | 新 |
|---|---|---|---|
| ホーム画面の構成 `layout` | 配置 `layout` | 通知 | 通知 `notif` |
| ホーム画面 `home` | 配置・ページ・ドック | 自動切り替え | 自動切り替え `auto` |
| アイコン | アイコン `icon` | システム連携 | Android `system` |
| フォルダ | フォルダ `folder` | プライバシー・権限 | プライバシー `privacy` |
| アプリ一覧 | アプリ一覧 `drawer` | バックアップ | 控え `backup` |
| ウィジェット・ライブタイル・ウィジェットエディター | ウィジェット `widget` | パフォーマンス | 軽さ `perf` |
| 検索 | 検索 `search` | 高度な設定 | このアプリ `about`・すべての機能 `feats` |
| ジェスチャー | ジェスチャー `gesture` | Liquid Glass | Liquid Glass `glass` |
| アニメーション | 動き `motion` | ポップアップ・カバー・シャッター | ポップアップ `pop` |
| 触覚・サウンド | 振動 `haptic` | 壁紙・テーマ | 背景 `wall`・手ざわり `mat` |
| プリセット・比べる | 一式 `preset` | 履歴 | 変更の記録 `hist` |

- 前の版の `ob:stgo`（「分類:項目」）も読める（`studio.js` の `OLDCAT`）。
- 試験で確かめた事：前の Studio にあった設定の名前 133 個は、すべて新しい正本か「すべての機能」に入っている（足りない物 0）。ホームの設定の板の項目（`isz`・`labels`・`badge`・`clock`・`lock`・`down`・`dockOn`・`dockN`・`dockOp`・`padX`・`gridShow`・`dockH`・`dockB`・`dockM`・`dockPg`・`pgLoop`・`dotSt`・`dotPos`・`dropMode`・`gridSt`・`dTabs`・`dtap`・`autoBk`・マス目）も全部ある。「ジェスチャーを試す」は道具 `gs`。

### ホームの設定の板の道具 → 新しい行き先
| 前 | 新 |
|---|---|
| 構成を選ぶ（laygo）・配置を最初に | 配置 `layout` の道具 `lay`・`lay:reset` |
| 自動切り替え・モーション・色（autogo・mogo・dygo） | 自動切り替え・動き・背景 の道具 |
| ページ（足す・名前・複製・消す・移動） | ページ `page`（ホームでは名前・複製・↑・消すがその場で） |
| 控え（取る・戻す・名前・消す・書き出し・読み込み） | 控え `backup` |
| Studio を開く | 板の道具「Studio」 |
| 計測（upm） | 軽さ `perf` の道具 `pm` |

## 6. 保存とデータの引き継ぎ

| キー | 中身 | 0.29 |
|---|---|---|
| `ob:s` | 設定と配置の本体 | **形は変えていない**（同じ名前・同じ値）。ホームも Studio もここだけを読む・書く |
| `ob:cx` | 新：お気に入り・最近変えた・変更の記録・好み（いつも細かく／試し書き） | 新しく作る。初回に `ob:st` から移す |
| `ob:st` | 前の Studio の好み（fav・rec・hist・adv・pv） | 読むだけ（消さない）。お気に入り・最近・記録・「いつも細かく」を `ob:cx` へ一度だけ移す |
| `ob:cmd` | Studio → ホームの頼み事 | 新しい形 `cx:<道具>`・`cx:t:<対象>`・`cx:sel:<対象>|<uid>` を足した（前の形もそのまま動く） |
| `ob:stgo` | ホーム → Studio の行き先 | 対象の名前、または前の「分類:項目」 |
| `ob:bk`・`ob:bk2` | 控え | そのまま |

前の版に戻しても、`ob:s` の形は同じなので配置と設定はそのまま読めます（`ob:cx` は前の版では使われないだけ）。

## 7. ホームと Studio が同じになる仕組み

```
cx.js   正本：対象と項目・初期値・プリセット・探す・取り消し（put がすべての変更の入口）・記録・ob:cx
cxui.js 部品：板・輪・つまみ・区切り・すべらせる・目次・対象の画面・専用部品（世界・字・手ざわり・マス目・控え・記録…）
cx.css  見た目（両方）
u38.js  ホームの入れ物（CX.host）：値をホームに映す（cxApply → 軽い道／重い物だけ loadState）・輪・カメラ・編集の舞台
studio.js Studio の入れ物（CX.host）：値を舞台へ（変えた所だけ postMessage）・ob:s へ重ねて書く・舞台から「押した物」を受け取る
```
