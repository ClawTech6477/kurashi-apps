/* ふりがなと、ことばの意味の部品。どの画面でも、これと yomi_dic.js だけで動く
   Yomi.html(文)      … 漢字に <ruby> を付け、江戸の言葉を押せる点線にする(タグはそのまま通す)
   Yomi.toks(文)      … [字, 読み(無ければ空), 組] の並び。絵の上に字を描く時に使う
   Yomi.set('1'|'2'|'0') … 1=むずかしい字だけ(初め) 2=ぜんぶ 0=なし
   {漢字|かんじ} と書けば、その読みを使う。data-y="no" の中は何もしない */
(function(g){
const E1='一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六',
E2='引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話',
E3='悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和';
const EZ=new Set(E1+E2+E3+'〇々'),KJ='々〇一-鿿',isK=new RegExp('['+KJ+']');
const NAMES=new Set('文次 十内 留吉 佐平 お蝶 清之助 玄庵 お藤 太一 松吉 三太 小春 与吉 角次郎'.split(' '));
const KT=g.KOTO,MP={};let mx=0;
const split=(w,y)=>{const ps=w.match(new RegExp('['+KJ+']+|[^'+KJ+']+','g'));const m=new RegExp('^'+ps.map(p=>isK.test(p)?'(.+?)':p.replace(/[ァ-ヶ]/g,c=>c)).join('')+'$').exec(y);if(!m)throw Error('読みが合わない: '+w+' '+y);let i=1;return ps.map(p=>isK.test(p)?[p,m[i++]]:[p,''])};
g.YOMI.trim().split(/\s+/).forEach(e=>{const[w,y]=e.split(':');if(!y||!isK.test(w))return;MP[w]=split(w,y);mx=Math.max(mx,w.length)});
for(const w in KT){MP[w]=split(w,KT[w][0]);mx=Math.max(mx,w.length)}
const miss=new Set(),cls=(p,w)=>KT[w]||NAMES.has(w)?'n':[...p].every(c=>EZ.has(c))?'e':'h';
function toks(s){const o=[];let i=0;while(i<s.length){if(s[i]=='{'){const j=s.indexOf('}',i),[a,b]=s.slice(i+1,j).split('|');split(a,b).forEach(([p,r])=>o.push([p,r,r?cls(p,a):'']));i=j+1;continue}let w='';for(let n=Math.min(mx,s.length-i);n>0;n--)if(MP[s.substr(i,n)]){w=s.substr(i,n);break}if(w){o.push([w,MP[w],'w',!!KT[w]]);i+=w.length}else{if(isK.test(s[i]))miss.add(s.slice(Math.max(0,i-4),i+5));o.push([s[i],'','']);i++}}return o}
const rb=(p,r,c)=>`<ruby class="${c}">${p}<rp>(</rp><rt>${r}</rt><rp>)</rp></ruby>`;
// 折り返してよい所。文節の折り返しを持たない Safari のため、語の頭に <wbr> を入れる
const HP=/([はがをにでともへやのてりいるくすただ、。」])(?=(この|その|どの|あなた|だれ|どんな|どう|どこ|ここ|これ|それ|いつか|いつ|もう|まだ|すぐ|だいじょうぶ|ください|ありません|あります|しません|します|しました|できます|みんな|なります|なりました|ません|まし))/g,HK=/[ぁ-ん]$/;
function text(s,seen,link){let pv='';return toks(s).map(t=>{const[w,,c]=t,b=(HK.test(pv)&&!/(^|[^ぁ-ん])[おご]$/.test(pv)&&(c=='w'||/^[ァ-ヶ「0-9]/.test(w)))||(/[、。]$/.test(pv)&&!/^[」』、。)]/.test(w));pv=(pv+w).slice(-6);return(b?'<wbr>':'')+one(t,seen,link)}).join('').replace(/(?<=^|>)[^<]+/g,m=>m.replace(HP,(a,p,q)=>q=='ません'||q=='まし'?a:p+'<wbr>'))}
function one([w,y,c,k],seen,link){{if(c!='w')return y?rb(w,y,c):w;const h=y.map(([p,r])=>r?rb(p,r,cls(p,w)):p).join('');if(k&&link&&!seen.has(w)){seen.add(w);return`<span role="button" tabindex="0" class="kt" data-k="${w}">${h}</span>`}return h}}
const VOID=/^(br|img|input|canvas|meta|link|hr|source)$/,NOL=/^(button|a|h1|h2|h3|summary|label|th|title|textarea|script|style|noscript|svg)$/,NO=/^(script|style|title|textarea|svg)$/;
function html(h){const seen=new Set(),st=[];return h.split(/(<[^>]+>)/).map(t=>{if(t[0]!='<'){if(!t)return t;const no=st.some(s=>s.no),nl=st.some(s=>s.nl);return no?t:text(t,seen,!nl)}const m=/^<(\/?)([a-z0-9]+)/i.exec(t);if(!m)return t;const n=m[2].toLowerCase();if(m[1]){for(let i=st.length-1;i>=0;i--)if(st[i].n==n){st.length=i;break}}else if(!VOID.test(n)&&!/\/>$/.test(t)){if(n=='section'||n=='details')seen.clear();st.push({n,no:NO.test(n)||/data-y="no"/.test(t),nl:NOL.test(n)||/data-y="nl"/.test(t)})}return t}).join('')}
const Y=g.Yomi={html,miss,mode:'1',seen:[],flat:s=>toks(s).flatMap(([w,y,c])=>c=='w'?y.map(([p,r])=>[p,r,r?cls(p,w):'']):[[w,y,c]]),show:c=>c&&Y.mode!='0'&&(c!='e'||Y.mode=='2'),strip:s=>s.replace(/\{([^|}]+)\|[^}]+\}/g,'$1')};
if(typeof document=='undefined')return;
const R=document.documentElement,LS=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch(e){return null}};
Y.set=m=>{Y.mode=m;R.dataset.yomi=m;LS('nagaya.yomi',m);document.querySelectorAll('[data-ym]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ym==m));dispatchEvent(new Event('yomi'))};
Y.sw=()=>`<div class="ys" role="group" aria-label="ふりがな"><span>ふりがな</span>${[['1','むずかしい字'],['2','ぜんぶ'],['0','なし']].map(([v,l])=>`<button type="button" data-ym="${v}" aria-pressed="${v==Y.mode}" data-y="no">${l}</button>`).join('')}</div>`;
Y.seen=(LS('nagaya.koto')||'').split(',').filter(w=>KT[w]);
let back=null;const box=document.createElement('div');box.id='kotoba';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','ことばの意味');
Y.open=w=>{const k=KT[w];if(!k)return;if(!Y.seen.includes(w)){Y.seen.push(w);LS('nagaya.koto',Y.seen.join(','))}const kn=Y.mode=='0'?w:w;box.innerHTML=`<div class="kb"><canvas></canvas><div><b data-y="no">${kn}</b><i>${k[0]}</i><p>${text(k[1],new Set(),false)}</p></div><button type="button" id="kx">とじる</button></div>`;box.hidden=false;Y.icon&&Y.icon(box.querySelector('canvas'),k[2]);box.querySelector('#kx').onclick=Y.close;box.querySelector('#kx').focus({preventScroll:true})};
Y.close=()=>{if(box.hidden)return false;box.hidden=true;back&&back.isConnected&&back.focus({preventScroll:true});return true};
document.addEventListener('click',e=>{const m=e.target.closest('[data-ym]');if(m)return Y.set(m.dataset.ym);const k=e.target.closest('[data-k]');if(k){e.preventDefault();back=k;return Y.open(k.dataset.k)}if(!box.hidden&&!e.target.closest('.kb'))Y.close()});
addEventListener('keydown',e=>{const k=(e.key=='Enter'||e.key==' ')&&e.target.closest&&e.target.closest('span[data-k]');if(k){e.preventDefault();e.stopImmediatePropagation();back=k;return Y.open(k.dataset.k)}if(e.key=='Escape'&&Y.close())e.stopImmediatePropagation()},true);
document.body.append(box);const q=LS('nagaya.yomi');Y.set(/^[012]$/.test(q||'')?q:'1');
})(typeof window!='undefined'?window:globalThis);
