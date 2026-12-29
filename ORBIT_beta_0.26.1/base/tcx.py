# 0.29：試験の道具（新しい設定の板＝CX をふつうの指の操作で動かす）
# ・板の中の部品は本物の操作（押す・すべらせる）で動かす。値を直接書き換えない
SH=".cx-sh.on"
def slide(E,k,val,root=SH):
    """すべらせる部品を、その値の位置で押す（押しただけ＝その位置へ）。"""
    return E("""(([k,v,root])=>{const s=document.querySelector(root+' [data-rng="'+k+'"]');if(!s)return null;s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect(),mn=+s.getAttribute('aria-valuemin'),mx=+s.getAttribute('aria-valuemax'),x=r.left+(v-mn)/(mx-mn)*r.width,y=r.top+r.height/2;
     const o={bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:7,button:0,isPrimary:true};s.dispatchEvent(new PointerEvent('pointerdown',o));s.dispatchEvent(new PointerEvent('pointerup',o));return +s.getAttribute('aria-valuenow')})""",[k,val,root])
def seg(E,k,v,root=SH):
    """区切り・並べて選ぶ：値 v（JSON の形で比べる）を押す。"""
    import json
    return E("""(([k,v,root])=>{const b=[...document.querySelectorAll(root+' [data-seg="'+k+'"]')].find(b=>b.dataset.v===v);if(!b)return false;b.click();return true})""",[k,json.dumps(v,ensure_ascii=False),root])
def sw(E,k,root=SH):
    return E("""(([k,root])=>{const b=document.querySelector(root+' [data-sw="'+k+'"]');if(!b)return null;b.click();return b.getAttribute('aria-checked')})""",[k,root])
def more(E,root=SH):
    """「もっと細かく」を開く（開いていなければ）。"""
    return E("""(root=>{const b=document.querySelector(root+' .cx-pg:last-child [data-more]');if(!b)return false;if(!b.classList.contains('on'))b.click();return true})""",root)
def tgo(E,tid,root=SH):
    return E("""(([t,root])=>{const b=document.querySelector(root+' .cx-pg:last-child [data-tgo="'+t+'"]');if(!b)return false;b.click();return true})""",[tid,root])
def sel(E):
    return E("FX.CXH&&FX.CXH.sel?FX.CXH.sel.tid:null")
def wallpt(E):
    """編集中のホームで、背景（何も無い所）を押せる位置。"""
    return E("(()=>{for(let y=150;y<640;y+=8)for(let x=24;x<370;x+=12){const h=FX.cxHit(x,y);if(h&&h.tid==='wall'){const e=document.elementFromPoint(x,y);if(e&&e.closest('#home'))return [x,y]}}return null})()")
def act(E,label,root=SH):
    """板の中の、字で探したボタンを押す。"""
    return E("""(([l,root])=>{const b=[...document.querySelectorAll(root+' .cx-pg:last-child button')].find(b=>b.textContent.includes(l));if(!b)return false;b.click();return true})""",[label,root])
def keys_in(E,tid,keys):
    """Studio／ホームの正本で、その対象にその設定（保存の名前）があるか。"""
    return E("(([t,ks])=>{const T=CX.T[t];if(!T)return false;const have=new Set(T.items.map(i=>i.k).filter(Boolean));return ks.every(k=>have.has(k))})",[tid,keys])
def labels_in(E,tid,words):
    return E("(([t,ws])=>{const T=CX.T[t];if(!T)return false;const s=T.n+' '+T.items.map(i=>(i.l||'')+' '+(typeof i.d==='string'?i.d:'')).join(' ');return ws.every(w=>s.includes(w))})",[tid,words])
