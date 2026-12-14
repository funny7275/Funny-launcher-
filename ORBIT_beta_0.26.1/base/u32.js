/* ── 0.26：性能（第2段階 第3グループ：検索・一覧・フォルダ）──
   ・タブを替えた時、選んだタブを真ん中へ寄せるために、262個のアプリを並べ直した直後に位置を読んでいた（その場で全部の配置を計算させていた）
     → 次の描画のついでに読む。寄せる動きは同じ */
{const t0=dTabDraw;let q=0;dTabDraw=function(){const k=DTB._k;DTB._k=DTAB;const r=t0.apply(this,arguments);DTB._k=k;if(!q)q=requestAnimationFrame(()=>{q=0;const a=DTB.querySelector('.dtl .on'),L=DTB.querySelector('.dtl');if(a&&L&&DTB._k!==DTAB){DTB._k=DTAB;L.scrollLeft=Math.max(0,a.offsetLeft-L.clientWidth/2+a.offsetWidth/2)}});return r}}
