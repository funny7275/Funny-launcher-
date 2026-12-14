# ORBIT — GitHub の公開 Skill での点検と直し（0.10.2）

最終更新：2026-11-16 ／ 版 0.10.2（versionCode 102）。動きのライブラリの話は `ORBIT_動きの道具箱.md`、見た目の決まりは `DESIGN.md`。

## 0. やり方
- GitHub で SKILL.md 形式の Skill を探して、**中身を読んだ（読むだけ。中のスクリプトは動かしていない）**。ORBIT に当てはまる決まりだけを使い、点検 → 直す → 確かめる、の順に進めた。
- Claude は Skill を入れっぱなしにはできない。代わりに「どの Skill のどの決まりで何を直したか」をこの文書とコード（`src/61_skills.js`・`src/r9b.css` の注釈）に残した。次の会話でもこれを読めば同じ点検ができる。
- Kotlin／Jetpack Compose 向けの Skill（chrisbanes/skills、compose-ui など）は多いが、ORBIT は Java ＋ WebView なので使っていない。

## 1. 使った Skill（13個）
| # | Skill（GitHub） | 何の Skill | ORBIT で見た事 |
|---|---|---|---|
| 1 | ibelick/ui-skills `fixing-motion-performance` | 動きの重さ | 大きな面のぼかし・`transition: all`・止まらない描画の繰り返し |
| 2 | ibelick/ui-skills `fixing-accessibility` | HTML の読み上げ・操作 | 開いた板の後ろ・Esc・選んだ物の輪・板のダイアログ化 |
| 3 | ibelick/ui-skills `baseline-ui` | 見た目の基本 | 数字の幅（tabular-nums）・押した手応え 200ms 以内 |
| 4 | ibelick/ui-skills `create-design-md` | DESIGN.md を作る | ORBIT の色・書体・ばね・部品の決まりを `DESIGN.md` に |
| 5 | vercel-labs/agent-skills `web-design-guidelines`（web-interface-guidelines） | 画面の決まり 100 項目 | `transition: all`・板の端のなぞり（overscroll）・失敗の文 |
| 6 | new-silvermoon/awesome-android-agent-skills `android-accessibility` | Android の読み上げ | 押せる所 48dp・名前・まとまり |
| 7 | krutikjain/android-agent-skills `android-security-best-practices` | Android の安全 | 公開している部品・WebView の橋・ログ・控え（backup） |
| 8 | OWASP/secure-agent-playbook `mobile-code-review`（MASVS-PLATFORM / CODE） | モバイルの安全の基準 | 外から来る合図（Intent）・WebView の橋・リリース版のログ |
| 9 | addyosmani/agent-skills `security-and-hardening` | 安全（STRIDE） | ほかのアプリの文字の仕掛け（XSS）・CSP |
| 10 | addyosmani/agent-skills `performance-optimization` | 速さは「まず測る」 | 起動の重い処理・描画の回数を数えた |
| 11 | addyosmani/agent-skills `observability-and-instrumentation` | 動きを見えるように | 不具合の記録（端末の中だけ） |
| 12 | anthropics/skills `webapp-testing` | Playwright での確かめ | 「まず見て、それから操作」の形で点検の道具を作った |
| 13 | content-designer/ux-writing-skill `ux-writing` | 画面の文章 | 失敗の文＝「何が・なぜ・どうする」 |

## 2. 点検で分かった事
| 点検 | 結果 | どうした |
|---|---|---|
| ほかのアプリが決める文字（アプリ名・通知・ショートカット・予定・曲名）に仕掛けを入れる | **動かなかった**（ORBIT の幕も） | そのまま。点検を tests/t_xss.py に残した |
| 外から ORBIT に送れる「open」の合図 | 画面側で決まった言葉だけ受けていた | Android 側でも決まった言葉だけに（二重に） |
| WebView の設定 | ファイル・content を読まない、中の住所だけ、INTERNET なし、backup なし：良い | そのまま |
| リリース版のログ | 画面の誤りや送られた文字を Android の共有ログに出していた | 検証版だけに |
| ホームの描画の繰り返し | 見えている時だけ・隠れたら 0・設定を開いたら 0：**元から良い** | そのまま |
| 板を開いた時の後ろのホーム | 画面全体を毎回ぼかしていた（重い） | ぼかしをやめ、薄くするだけ |
| `transition: all` | 2か所 | 動かす物を名指し |
| 名前の無いボタン | 0 | — |
| 板・画面が開いている間の後ろ | 読み上げで後ろのホームまで読めた | 後ろを読ませない・板は「ダイアログ」・閉じたら元の所へ |
| Esc | 効かない所があった | 戻るボタンと同じに |
| 押せる所の大きさ | 星 36〜39px・使い方の札 30px | 見た目はそのまま、押せる所だけ 48px 以上に |
| 失敗の文 | 次にする事が無い文が 13 | 「どうすればいいか」を足した |

## 3. 足した物
- **不具合の記録**（設定 → このアプリについて）：画面の誤りと、アプリが落ちた記録（どこで落ちたかだけ）を端末の中に残す。「写す」でまとめて写せる。**外へは送らない**。実機で何かあった時に写して送ってもらえば、原因を探せる。
- **CSP**（APK 版だけ）：外の物を読まない・外へ出ないことを、画面の側でも決めた。
- `DESIGN.md`：次に見た目を足す時の決まり。

## 4. 確かめ
- tests/t_skills.py（17）・t_v10.py（30）・t_mk.py（13）・t_xss.py が通る。tests/audit.py は点検の道具（名前の無いボタン・小さい押す所・描画の回数・重い処理）。
- **実機ではまだ。** 特に読み上げ（TalkBack）での動きは実機でしか分からない。

## 5. 使わなかった物と理由
| Skill | 理由 |
|---|---|
| chrisbanes/skills・compose-ui・compose-performance-audit など | Jetpack Compose（Kotlin）用。ORBIT は Java ＋ WebView |
| android-emulator-skill | この作業場所ではエミュレーターが動かない（仮想化なし） |
| anti-ui-slop（UIZZE） | 有料の参照につなぐ前提 |
| vercel-optimize・deploy-to-vercel | Web サイトの公開用 |

## 6. 残っている事
- WebView の橋（OrbitNative）は「中の住所だけ読む」ことで守っている。さらに固めるなら AndroidX の WebMessageListener（住所を指定できる）に移すが、外のライブラリが要るので見送り。
- CONTROL の場面ボタンは 39×42px（48 に少し足りない）。並びの都合で、実機で押しにくければ直す。
