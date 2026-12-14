/* ── 0.26：性能（第2段階 第1グループ：待機中の処理）──
   ・同じ心拍で重なった「全体の描き直し」は1回にまとめる（前は 20秒ごとの描き直しが2本、30秒・60秒にもあり、重なると続けて2回描いていた） */
let RSQ=0;function renderSoon(){if(RSQ)return;RSQ=1;Promise.resolve().then(()=>{RSQ=0;render()})}
