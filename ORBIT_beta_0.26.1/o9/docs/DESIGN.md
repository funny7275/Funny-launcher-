---
version: alpha
name: ORBIT 9
description: 宇宙の静けさを持つ Android ランチャー。黒い空に1色の灯り、ばねで動く石と板。
colors:
  bg: "#000000"
  ink: "#F2EFE8"
  sub: "#8D8A84"
  line: "rgba(242,239,232,.12)"
  line2: "rgba(242,239,232,.22)"
  accent: "#E9A54B"
  danger: "#FF7A6E"
typography:
  numeric:
    fontFamily: Jost
  japanese:
    fontFamily: Zen Kaku Gothic New
---

# ORBIT 9 DESIGN.md

ibelick/ui-skills の create-design-md（リポジトリの形）に沿って、src/orbit.css の `:root` と `MP`（ばね）から書いた。ここに無い値を新しく作らない。

## Overview
黒い空（`bg`）に、紙のような白（`ink`）と、選べる1色の灯り（`accent`、初期は琥珀）だけ。面は「石」（丸い押す物）と「板」（下から出る plate）の2種類。動きは時間ではなく、ばねで決める。

## Colors
- 1つの画面で灯りの色は `accent` の1色だけ。強調を足したい時は `ink` の濃さで分ける。
- 失敗・消すの色は `danger` だけ。成功に色は使わない（押した物が少し縮んで戻る）。
- 線は `line`（ふだん）と `line2`（強め）の2段。見やすくする設定（`.hc`）では `sub` と `line` が明るくなる。

## Typography
- 数字・英字は `numeric`（Jost）、日本語は `japanese`。APK では英数字の書体を中に入れ、日本語は端末の書体。
- 時計・電池・通知の数は幅をそろえる（tabular-nums）。数字が変わっても横に揺れない。

## Motion
| 名前 | k | c | 使う所 |
|---|---|---|---|
| press | 900 | 34 | 押した瞬間。速く、揺れない |
| release | 560 | 19 | 離した時。少しだけ跳ね返る |
| snap | 210 | 23 | 席に止まる・板が閉じる |
| morph | 150 | 19 | 型の切り替え。大きく、ゆっくり |
| bloom | 430 | 23 | メニュー・板が開く |
| lift | 620 | 28 | 持ち上げる・追う |
| drift | 90 | 15 | 周りが引かれる |

- 動かすのは transform と opacity だけ。大きな面のぼかし（blur）は動かさない。`transition: all` は使わない。
- 「動きの強さ」：豊か＝c を 0.82 倍／控えめ＝k を 0.7 倍／止める＝動かさない。端末の「動きを減らす」も止めると同じ。
- 追加の動き（`MK`）は入る時だけ（ずらし・線・粒・数の追いかけ）。押した時の手応えは 200ms 以内。
- 描画の繰り返しは、ホームが見えている時だけ。隠れた・画面が上に乗った時は止める。

## Components
- 石（`.stone`）：見た目 40px。押せる所は 48px 以上（見えない広がりで足す）。
- 板（`.sheet`）：下から bloom で出て snap で閉じる。中の行は少しずつずれて出る。読み上げでは「ダイアログ」。
- 角の丸み：板の中の面は 12〜18px、ボタンは高さの半分（丸）。

## Do / Don't
- する：消す操作には短い「戻す」をつける。失敗の文には次にする事を書く。
- しない：成功のたびの「〜しました」。紫や多色のグラデーション。光（glow）を押せる印にすること。
