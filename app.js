(async()=>{
'use strict';

// Course, local progress and speech
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const json=(id)=>{const el=document.getElementById(id),data=JSON.parse(el.textContent);el.remove();return data};
const online=!document.getElementById('course');
const resources='https://github.com/xiaohutian8/Seoul-Korean-Companion/releases/latest/download/Seoul-Korean-Companion-offline.zip';
async function getJSON(path,timeout=25000){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeout);
 try{
  const r=await fetch(path,{signal:ctrl.signal,credentials:'omit',mode:'same-origin',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error('资源暂时无法加载');
  return await r.json()
 }finally{clearTimeout(timer)}
}
const book=online?await getJSON('./data/course.json'):json('course');
const D=book.days,U=book.units,voices=online?Object.create(null):json('voice');
const loads=new Map();
function loadSpeech(key){
 if(voices[key])return Promise.resolve();
 const id=book.audio?.[key];
 if(!/^(u\d{2}|intro|test[12][AB])$/.test(id))return Promise.reject(Error('未找到语音'));
 if(!loads.has(id)){
  const pending=getJSON('./audio/'+id+'.json').then(pack=>{
   for(const [text,mp3] of Object.entries(pack)){
    if(book.audio[text]===id)voices[text]=mp3
   }
   if(!voices[key])throw Error('语音包不完整')
  }).catch(error=>{loads.delete(id);throw error});
  loads.set(id,pending)
 }
 return loads.get(id)
}
const lecturePath=()=>online?'./lectures/'+lectureKey()+'.mp3':'data:audio/mpeg;base64,'+voices[lectureKey()];
const bundleLinks=()=>online?'<section class="resource downloads"><h3>离线学习</h3><p>电脑上解压后，打开里面的 HTML 就能断网学习。手机上可以直接用网页版，或把 PDF 和音频存到本机。</p><div class="row wrap"><a href="'+resources+'" rel="noopener noreferrer" target="_blank">完整离线包 ZIP ↗</a><a href="./review.pdf" target="_blank" rel="noopener noreferrer">复习册 PDF ↗</a></div></section>':'';
const main=$('#main'),topbar=$('#top'),modal=$('#modal'),body=$('#dialogbody');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFC').replace(/\s+/g,' ').trim();
const pad=v=>String(v).padStart(2,'0'), num=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const sh=(array)=>{const a=array.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const kr=str=>`<span lang="ko">${esc(str)}</span>`;
const paths={
 sound:'M4 9h3l5-4v14l-5-4H4z M15.5 8.5a5 5 0 0 1 0 7 M18.5 5.5a9 9 0 0 1 0 13',
 star:'m12 3 2.7 5.6 6.2.9-4.5 4.4 1.1 6.1-5.5-2.9L6.5 20l1-6.1-4.4-4.4 6.2-.9Z',
 next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',down:'m5 9 7 7 7-7',arrow:'M4 12h16m-6-6 6 6-6 6',
 close:'m6 6 12 12m0-12L6 18', ok:'m4 13 5 5L20 6', stop:'M6 6h12v12H6z',
 menu:'M4 6h16M4 12h16M4 18h16',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 book:'M12 6C8 4 5 4 2.5 5v14c2.5-1 5.5-1 9.5 1 4-2 7-2 9.5-1V5C19 4 16 4 12 6Zm0 0v14',
 redo:'M3 4v6h6M4 10a8.5 8.5 0 1 1 .5 6',more:'M4 12a1 1 0 1 0 0-.1zm8 0a1 1 0 1 0 0-.1zm8 0a1 1 0 1 0 0-.1z',
 listen:'M3 15v-3a9 9 0 0 1 18 0v3M3 14h4v7H5a2 2 0 0 1-2-2zm18 0h-4v7h2a2 2 0 0 0 2-2Z',
 layers:'m12 3 10 5-10 5L2 8zM3 12l9 5 9-5M3 16l9 5 9-5',
 flip:'M3 10a9 9 0 0 1 16-3l2 2M21 3v6h-6M21 14a9 9 0 0 1-16 3l-2-2M3 21v-6h6',
 pen:'m4 16-1 5 5-1L21 7l-4-4z M14 6l4 4',download:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
 check:'M4 4h16v16H4z M8 12l3 3 5-6',exit:'M13 4h7v7m0-7L9 15M9 5H4v15h15v-5',
 play:'M6 4v16l13-8Z',pause:'M9 5v14m6-14v14',card:'M4 7h16v13H4zm3-4h10',
 trash:'M3 6h18M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7'
};
const icon=(n,s=18)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" stroke="currentColor" fill="${['play','stop'].includes(n)?'currentColor':'none'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
const bt=(a,label,cls='',v='',attr='')=>`<button type="button" class="${cls}" data-a="${a}" data-v="${esc(v)}" ${attr}>${label}</button>`;
const ib=(a,ic,label,v='',cls='',attr='')=>bt(a,icon(ic),`icon ${cls}`,v,`aria-label="${esc(label)}" title="${esc(label)}" ${attr}`);
const audioBtn=(k,txt='',c='')=>txt?bt('say',icon('sound')+esc(txt),'sound '+c,k):ib('say','sound','朗读 '+k.replace(/^[남여]\|/,''),k,'sound '+c);
const progress=(a,b)=>`<progress aria-label="完成进度" value="${a}" max="${b}">${a}/${b}</progress>`;
let timer;
function toast(s){const e=$('#toast');(modal.open?modal:document.body).append(e);e.hidden=false;e.textContent=s;clearTimeout(timer);timer=setTimeout(()=>e.hidden=true,2900)}
const STORE='snu-hanyu-zh-v1',tabs=['导学','词汇','听词','双空','语法与语序','听力','阅读'],nums=[0,0,6,10,6,4,4],start=[0,0,0,6,16,22,26];
const keyFor=(day,i)=>day+'.'+i;
const qa=(id)=>{let [n,i]=id.split('.').map(Number);return D[n-1]?.q[i]};
const item=(id)=>{let [n,i]=id.split('.').map(Number);return D[n-1]?.w[i]};
const goodkey=(s,max)=>{if(!/^[1-9]\d?\.(0|[1-9]\d?)$/.test(s))return false;const [n,i]=s.split('.').map(Number);return num(n,1,68)&&num(i,0,max)};
const empty=()=>({book:STORE,day:1,tab:0,speed:1,resume:{},heard:{},exams:{},ans:{},marks:{},cards:{},miss:{},mastered:{},spoken:{},test:{},best:{}});
function filtered(obj){
 if(!obj||obj.book!==STORE)throw Error('请选择本书导出的学习记录');
 const d=empty();
 if(num(obj.day,1,68))d.day=obj.day;if(num(obj.tab,0,6))d.tab=obj.tab;
 if([.7,.85,1,1.15].includes(obj.speed))d.speed=obj.speed;
 for(let i=1;i<=68;i++){
  if(obj.heard?.[i]===true)d.heard[i]=true;
  if(num(obj.resume?.[i],1,Math.floor(D[i-1].talk.m[6][1])))d.resume[i]=obj.resume[i];
 }
 for(const ex of book.exams){
  const old=obj.exams?.[ex.v];
  if(Array.isArray(old)&&old.length===10)d.exams[ex.v]=[...ex.l.q,...ex.r.q].map((q,i)=>num(old[i],0,q.o.length-1)?old[i]:null)
 }
 for(const [id,v] of Object.entries(obj.ans||{})){
  if(!goodkey(id,29))continue;
  const q=qa(id);
  if(q.t==='s'){
   if(typeof v==='string'&&v.length<400&&v.split(' ').sort().join(' ')===q.o.slice().sort().join(' '))d.ans[id]=v;
  }else if(num(v,0,q.o.length-1))d.ans[id]=v;
 }
 for(const k of ['marks','miss','mastered','spoken'])for(const [id,v] of Object.entries(obj[k]||{})){
  if(v===true&&(k==='spoken'?(num(Number(id),1,34)&&String(Number(id))===id):goodkey(id,k==='miss'?29:19)))d[k][id]=true;
 }
 for(const [id,v] of Object.entries(obj.cards||{}))if(goodkey(id,19)&&num(v?.s,0,5)&&num(v?.due,0,999999))d.cards[id]={s:v.s,due:v.due};
 for(const k of ['test','best'])for(const [id,v] of Object.entries(obj[k]||{}))if(num(+id,1,k==='test'?68:34)&&String(+id)===id&&num(v,0,k==='test'?20:40))d[k][id]=v;
 return d;
}
function warn(s){$('#notice').textContent=s;$('#notice').hidden=false}
function read(){try{const x=localStorage.getItem(STORE);return x?filtered(JSON.parse(x)):empty()}catch{warn('当前浏览器无法读取学习记录。请先导出记录，或在可用的浏览器中导入备份。');return empty()}}
let state=read(),day=state.day,tab=state.tab,vol=D[day-1].v;
let panel='',page=0, drafts={},transcript={},reveal={},hideCN=false,flash=null,dictation=null,study=null,localReview='wrong',morePage=0,searchTerm='';
const current=()=>D[day-1],unitNo=n=>Math.ceil(n/2),unit=(d=current())=>U[unitNo(d.n)-1];
const done=(id)=>Object.hasOwn(state.ans,id);
const correct=(id)=>done(id)&&qa(id).a===state.ans[id];
const stats=(n,t=-1)=>{let a=0,b=0;for(let i=t<0?0:start[t];i<(t<0?30:start[t]+nums[t]);i++){const id=keyFor(n,i);if(done(id)){a++;if(correct(id))b++}}return [a,b]};
const saved=(k)=>Object.keys(state[k]);
const completed=()=>D.filter(d=>stats(d.n)[0]===30).length;
const serialDay=()=>{const t=new Date();return Math.floor(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000)};
const due=()=>saved('cards').filter(k=>state.cards[k].due<=serialDay());
const markCount=()=>saved('miss').length+due().length;
function save(){state.day=day;state.tab=tab;try{localStorage.setItem(STORE,JSON.stringify(state))}catch{warn('这里无法保存进度。关闭前请在「更多」里导出记录，换浏览器后可以导入。')}}
let play={run:0,el:null,src:null,queue:[],pos:0,paused:false};
const speedBtn=()=>bt('speed',state.speed+'×','soft small speed','','title="切换语速"');
function mediaUI(){
 $$('[data-a="pause"]').forEach(b=>{b.disabled=!play.el||play.loading;b.innerHTML=icon(play.paused?'play':'pause')+(play.paused?'继续':'暂停')});
 $$('[data-a="stop"]').forEach(b=>b.disabled=!play.el);
 $$('[data-a="speed"]').forEach(b=>b.textContent=state.speed+'×');
 $$('.playing').forEach(b=>b.classList.remove('playing'));
 if(play.el&&!play.paused) {
   if(play.src?.isConnected)play.src.classList.add('playing');
   $$('[data-a="say"]').filter(b=>b.dataset.v===play.queue[play.pos]).forEach(b=>b.classList.add('playing'));
 }
}
function stop(){
 stopLesson();
 play.src?.removeAttribute('aria-busy');play.loading=false;
 play.run++;const el=play.el;play.el=null;play.paused=false;
 if(el){el.onended=null;el.onerror=null;el.pause();el.removeAttribute('src');el.load()}
 play.queue=[];play.src=null;mediaUI()
}
function speak(seq,button){
 stop();
 play.queue=Array.isArray(seq)?seq:[seq];play.pos=0;play.src=button;const run=play.run;
 const el=play.el=new Audio();
 const fail=()=>{if(play.run===run){stop();toast(online?'播放失败，请重新点播放或使用离线包。':'音频没有播放，请用浏览器打开文件后再试。')}};
 function one(){
   if(run!==play.run)return;
   const b=voices[play.queue[play.pos]];
   if(!b){fail();return}
   play.loading=false;
   el.src='data:audio/mpeg;base64,'+b;
   el.playbackRate=state.speed;el.preservesPitch=true;
   el.play().catch(fail);mediaUI()
 }
 el.onended=()=>{if(run!==play.run)return;if(++play.pos===play.queue.length){stop();return}one()};
 el.onerror=fail;
 const missing=play.queue.filter(k=>!voices[k]);
 if(!online||!missing.length){one();return}
 play.loading=true;mediaUI();
 if(button)button.setAttribute('aria-busy','true');
 // Start the same player inside the tap so that mobile browsers can keep playing
 // when the requested voice pack arrives. Only silence plays during loading.
 el.onended=null;
 el.src='data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA';
 el.play().catch(()=>{});
 Promise.all(missing.map(loadSpeech)).then(()=>{
   if(run!==play.run)return;
   if(button)button.removeAttribute('aria-busy');
   el.onended=()=>{if(run!==play.run)return;if(++play.pos===play.queue.length){stop();return}one()};
   one()
 }).catch(()=>{
   if(run!==play.run)return;
   stop();toast('语音包加载失败，请再点一次播放，或下载离线包。')
 })
}
function pause(){const e=play.el;if(!e||play.loading)return;if(play.paused)e.play().catch(()=>toast('请重新播放'));else e.pause();play.paused=!play.paused;mediaUI()}
function speed(){const a=[.7,.85,1,1.15];state.speed=a[(a.indexOf(state.speed)+1)%a.length];if(play.el)play.el.playbackRate=state.speed;if($('#lecture'))$('#lecture').playbackRate=state.speed;save();mediaUI()}
function openBox(which,title,content,large=false,staticView=false){
 if(!staticView)stop();
 panel=which;modal.className=large?'large':'';
 body.innerHTML=`<div class="dialoghead"><h2 id="dialogtitle">${esc(title)}</h2>${ib('x','close','关闭','','plain')}</div><div class="dialoginner">${content}</div>`;
 if(!modal.open)modal.showModal();
 if(!staticView)modal.scrollTop=0;
}
function closeBox(){if(modal.open)modal.close();panel='';stop()}
function bottomLink(title,act,val='',extra=''){return bt(act,`<span>${esc(title)}</span>${icon('arrow')}`,'nextbtn '+extra,val)}
function head(){topbar.innerHTML=`<div class="navwrap">
 ${bt('home','<span class="logo" lang="ko">한</span><span class="brandcopy">韩语初级备考本<small>首尔大随课版</small></span>','brand plain')}
 <div class="actions">${bt('abc',icon('listen')+'发音<span class="wide">入门</span>','navlink')+bt('search',icon('search')+'查词','navlink')+bt('review',icon('redo')+'复习'+(markCount()?`<b class="count">${markCount()}</b>`:''),'navlink')+bt('more',icon('more')+'<span class="wide">更多</span>','navlink','','aria-label="更多、导出和资源"')}</div></div>`}

// Navigation and daily lesson
function contents(){
 const days=D.filter(d=>d.v===vol);const a=completed();
 let html=`<div class="sidehead"><div class="flex"><b>全书进度</b><span class="muted micro">${a} / 68 天</span></div>${progress(a,68)}
 <div class="vols">${['1A','1B','2A','2B'].map(v=>bt('vol',v,v===vol?'active':'',v,'aria-pressed="'+(v===vol)+'"')).join('')}</div></div><div class="unitlist">`;
 for(let i=0;i<days.length;i+=2){
   const d=days[i],on=unitNo(d.n)===unitNo(day),ok=stats(d.n)[0]+stats(d.n+1)[0]===60;
   html+=`<details data-dir="${d.n}" ${on?'open':''}><summary class="${on?'on':''}"><span class="index">${ok?icon('ok',15):pad(d.u)}</span>${esc(unit(d)[0])}${icon('down',15)}</summary>`;
   for(let j=0;j<2;j++){const f=days[i+j],a=stats(f.n)[0];html+=bt('day',`<span class="dayno">${pad(f.n)}</span><span>${esc(f.title)}</span>${a===30?icon('ok',15):a?`<span class="pip"></span>`:''}`,f.n===day?'daylink active':'daylink',f.n,f.n===day?'aria-current="step"':'')}
   html+='</details>';
 }
 html+=`</div><div class="sidefoot">${bt('map',icon('book')+'全部 34 课','plain')+bt('about',icon('layers')+'书末资料','plain')}</div>`;
 return html
}
function mapView(){
 const html=['1A','1B','2A','2B'].map(v=>`<section class="volume"><h3>第 ${v[0]} 册 · ${v}</h3>${D.filter(d=>d.v===v&&d.n%2).map(d=>`<article class="itemline"><div><b>${pad(d.u)} &nbsp;${unit(d)[0]}</b><div class="muted" lang="ko">${unit(d)[1]}</div></div><div class="row">${[d.n,d.n+1].map(n=>bt('day','第 '+n+' 天'+(stats(n)[0]===30?' ✓':''),n===day?'soft':'ghost',n)).join('')}</div></article>`).join('')}</section>`).join('');
 openBox('map','全书课序',`<p class="muted">第 1 册共 16 课，第 2 册重新从第 1 课编号。每课分两天，一天学一种情境。</p><div class="twos">${html}</div>`,true)
}
function ribbon(){
 const d=current(),u=unit(d),a=stats(day);
 return `<section class="hero">
 <div class="flex path"><div class="row">
 ${bt('toc',icon('menu',16)+'目录','mobile ghost small')}
 ${bt('map',`${d.v} &nbsp; 第 ${d.u} 课 &nbsp;·&nbsp; ${u[0]} ${icon('down',14)}`,'plain crumb')}<span class="wide subtle">/</span> <span class="wide" lang="ko">${u[1]}</span>
 </div><div class="row tiny">${ib('step','prev','前一天',-1,'ghost',day===1?'disabled':'')}<b>第 ${day} 天</b>${ib('step','next','后一天',1,'ghost',day===68?'disabled':'')}</div></div>
 <div class="flex herobody"><div><div class="eyebrow">DAY ${pad(day)} <i></i> ${day%2?'上篇 · 认识与表达':'下篇 · 应用与复习'}</div><h1>${d.title}</h1></div>
 <div class="counter"><span>${a[0]===30?'今日已完成':'今日练习'}</span><b id="total">${a[0]} <small>/ 30</small></b><div id="bar">${progress(a[0],30)}</div></div></div>
 </section>`
}
function navTabs(){
 return tabs.map((t,i)=>{const a=i>1?stats(day,i)[0]:0;return bt('tab',`${t}${i===1?'<small>20</small>':i>1?`<small>${a===nums[i]?'✓':a?a+'/'+nums[i]:nums[i]}</small>`:''}`,tab===i?'selected':'',i,tab===i?'aria-current="page"':'')}).join('')
}
function footer(){
 const c=stats(day);
 let first=nums.findIndex((x,i)=>i>=2&&stats(day,i)[0]<x);
 const next=tab<6?bottomLink(['学习 20 个词','开始听词','做双空题','练语法与语序','听对话','读短文'][tab],'tab',tab+1):
  first>1?bottomLink('继续未完的'+tabs[first],'tab',first):day<68?bottomLink('进入第 '+(day+1)+' 天','step',1):bottomLink('查看学习成果','review');
 return `<div class="lessonfooter"><span>${c[0]===30?'本日完成 · 答对 '+c[1]+' / 30':day%2?'同一课还有下篇':'学完可以做两天合练'}</span>${next}</div>`
}
function render(scroll=true){
 head();
 main.innerHTML=`<div class="frame"><aside id="toc">${contents()}</aside><main id="book">${ribbon()}<nav id="tabs" aria-label="学习环节">${navTabs()}</nav><div id="sheet">${tab===0?learn():tab===1?vocab():exercises()}</div><div id="end">${footer()}</div>
 <footer>首尔大随课版 &nbsp;·&nbsp; 独立编写 &nbsp;·&nbsp; 本机存档 ${bt('about','教材与整套课程','plain link')}${online?'<a href="'+resources+'" target="_blank" rel="noopener noreferrer">下载离线版</a>':''}</footer></main></div>`;
 if(scroll)window.scrollTo(0,0);

 const cur=$('#toc .daylink.active'),tc=$('#toc');if(cur&&cur.getBoundingClientRect().bottom>tc.getBoundingClientRect().bottom)tc.scrollTop=cur.offsetTop-tc.clientHeight/2;
 mediaUI();
}
function move(n,t=0){if(!num(n,1,68)||!num(t,0,6))return;closeBox();flash=null;dictation=null;study=null;hideCN=false;transcript={};reveal={};day=n;tab=t;vol=current().v;save();render()}
function pitch(i,txt,bottom=''){return `<div class="flex blocktitle"><h2>${i?'<small>'+i+'</small>':''}${txt}</h2>${bottom}</div>`}
function helpTerms(d=current()){
 return `<div class="helpwords"><span>辅助词 · ${d.e.length}</span>${d.e.map(([w,z])=>bt('say',`${kr(w)}<span>${z}</span>${icon('sound',14)}`,'chip',w)).join('')}</div>`
}
function spokenTask(){
 const u=unit(),n=unitNo(day);
 return `<section class="box challenge">${pitch('','两天合练 · '+u[0],bt('mix',icon('layers',15)+'40 词自测','ghost small',n))}<p>${u[2]}</p>
 <details><summary>先自己说，再对照示例</summary>
 <div class="example">${kr(u[3])} ${audioBtn(u[3])}<div class="cn">${u[4]}</div></div>
 ${bt('spoken',state.spoken[n]?icon('ok')+'已练过': '标记口头练习完成','soft',n)}</details>${checkpoint(current().v).n===day?stageStart(checkpoint(current().v)):''}</section>`
}
function learn(){
 const d=current(),u=unit(),old=d.previous.filter(Boolean).length,alt=day%2?day+1:day-1;
 return `<section class="box lead">
 ${pitch('',day%2?'今天怎么学':'接着上一天学',bt('abc',icon('listen',16)+'发音入门','soft small'))}
 ${lessonBanner()}
 <p>${esc(d.tip)}</p>
 <div class="goal"><span>本课目标</span><b>${u[2]}</b></div>
 <div class="trail">${[day%2?day:day-1,day%2?day+1:day].map(n=>bt('day',`<span>DAY ${pad(n)}</span>${D[n-1].title}`,n===day?'here':'',n)).join('')}</div>
 ${day===1?`<details class="hint"><summary>第一次学韩语？先看这份起步说明</summary><p>从「发音入门」听元音、辅音和收音，练习把字母拼成方块字。回到这里，听中文微课和两条例句，跟读 20 个词，再完成 30 题。每项可以分开做，换天不会清掉答案。</p><p>故事里有 ${kr('유나')} 尤娜、${kr('민수')} 民洙、${kr('지호')} 志浩和 ${kr('수진')} 秀珍。名字后加 ${kr('씨')} 是礼貌称呼，和熟人可以直接用名字。${kr('유나야')} 是在叫尤娜。</p><p>题目中 O 表示符合原文，X 表示不符。韩语语法符号 N 代表名词，V 代表动词，A 代表形容词。词典里的动词和形容词一般以 ${kr('다')} 结尾，去掉它可找到词干。</p></details>`:''}
 </section>
 ${pitch('', '今天的两个句型',speedBtn())}
 <div class="twos">${d.g.map((g,i)=>`<section class="box pattern"><span class="knum">0${i+1}</span><h3 lang="ko">${esc(g.key)}</h3><p>${esc(g.tip)}</p><div class="example"><div>${kr(g.k)} ${audioBtn(g.k)}</div><div class="cn">${esc(g.z)}</div></div></section>`).join('')}</div>
 <section class="box support">${helpTerms(d)}<p class="micro">辅助词只为读懂今天的材料。20 个主词里${old?'有 '+old+' 个此前出现过的词形，注意这次的含义':'都是第一次列入主词表的词形'}。</p></section>${day%2?'':spokenTask()}
 `
}
const badges=['礼貌体 · 现在','礼貌体 · 过去','尊敬 · 现在','尊敬 · 过去'];
function forms(w){
 if(!w[2].length)return '';
 const honor=['드시다','계시다','주무시다'].includes(w[0]);
 return `<div class="forms">${w[2].map((t,i)=>bt('say',`<small>${badges[honor?i+2:i]}${i>=2&&w[0]==='있다'?'（人在）':''}</small> <span>${kr(t)} ${icon('sound',14)}</span>`,'form',t)).join('')}</div>`
}
const repeatBadge=(d,i)=>d.previous[i]?`<span class="again">复现 · 第 ${d.previous[i]} 天</span>`:'';
function sentence(p){return `<div class="example">${p.cue?`<div>${kr(p.cue)}${audioBtn(p.cue)}</div>`:''}<div>${kr(p.k)} ${audioBtn(p.k)}</div><div class="cn">${esc(p.z)}</div></div>`}
function star(id){const yes=!!state.marks[id];return ib('star','star',yes?'移出收藏':'收藏这个词',id,'plain star'+(yes?' filled':''),'aria-pressed="'+yes+'"')}
function vocab(){
 const d=current(),n=d.n,seen=d.w.filter((w,i)=>state.mastered[keyFor(n,i)]).length;
 let html=`<div class="box wordbar"><div class="flex"><h2>今日主词 <span class="muted micro">${seen} / 20 已掌握</span></h2>${speedBtn()}</div><div class="row wrap">
 ${bt('flash',icon('layers')+'闪卡','primary')+bt('dict',icon('pen')+'听写 20 词','ghost')+bt('listPlay',icon('sound')+'连读','ghost')+bt('pause',icon('pause')+'暂停','ghost')+ib('stop','stop','停止朗读','','ghost')+bt('hideCN',hideCN?'显示释义':'遮住释义','ghost')}
 </div></div>`;
 html+=`<div class="wordgrid">${d.w.map((w,i)=>{const id=keyFor(n,i);return `<article id="word${i}" class="word box"><div class="flex"><span class="index">${pad(i+1)}</span>${repeatBadge(d,i)}<div class="row tiny">${ib('master','ok',state.mastered[id]?'取消掌握':'标为已掌握',id,'plain mark '+(state.mastered[id]?'filled':''),'aria-pressed="'+!!state.mastered[id]+'"')}${star(id)}</div></div>
 <div class="wordhead">${kr(w[0])}${audioBtn(w[0])}</div>${hideCN?bt('showCN','查看释义','plain link',id):`<p class="meaning">${w[1]}</p>`}
 <details><summary>${w[2].length?'变形与例句':'查看例句'}</summary>${forms(w)}${sentence(d.p[i>>1])}</details></article>`}).join('')}</div><div class="box support">${helpTerms(d)}</div>`;
 return html
}

// Exercises and bilingual feedback
const directions=['','','잘 듣고 맞는 단어를 고르세요.','잘 듣고 ㉠과 ㉡에 알맞은 말을 고르세요.','알맞은 말을 고르고 녹음 순서대로 배열하세요.','대화를 듣고 질문에 답하세요.','다음 글을 읽고 질문에 답하세요.'];
const directionsZH=['','','听单词，选出录音里的写法。','根据提示和录音，依次补上两个空。能有多种说法时，以录音原句为准。','前两题选合适的形式。后四题先听录音，再依次点选词块，复原听到的语序。','先完整听一遍对话，再抓住人物、时间和转折词。','先通读，再回到原文定位信息。O 表示符合材料，X 表示不符。'];
function clipSet(d,t){
 if(t==='l')return d.l.r.map(([r,k])=>r+'|'+k);
 return d.r.r.map(e=>e[1])
}
function bilingual(d,t,cn){
 if(t==='r'&&!cn)return '<div class="line passage"><div>'+kr(d.r.r.map(row=>row[1]).join(' '))+'</div></div>';

 return d[t].r.map(([r,k,z],i)=>`<div class="line ${r==='^'?'passage':''}">${r==='^'?'':`<span class="who ${r==='남'?'male':''}" lang="ko">${r}</span>`}<div>${kr(k)} ${audioBtn((r==='^'?'':r+'|')+k)}${cn?`<div class="cn">${esc(z)}</div>`:''}</div></div>`).join('')
}
function textPanel(t){
 const d=current(),listen=t==='l',i=listen?5:6,n=stats(day,i)[0],show=!listen||transcript[t];
 return `<div class="box material">
 <div class="flex"><b class="lab">${listen?'듣기':'읽기'} · ${pad(day)}</b><div class="row tiny">${speedBtn()}${bt('pause',icon('pause')+'暂停','ghost small')+ib('stop','stop','停止','','ghost small')}</div></div>
 <div class="row wrap">${bt('playText',icon(listen?'listen':'sound')+(listen?'播放对话':'朗读全文'),'primary',t)}
 ${listen?bt('script',show?'收起韩文':'查看韩文','ghost',t):''}</div>
 ${show?`<div class="lines">${bilingual(d,t,false)}</div>`:`<div class="track" aria-hidden="true">${Array.from({length:42},(_,i)=>`<i style="height:${5+Math.round(24*Math.abs(Math.sin(i*.57)*Math.cos(i*.22)))}px"></i>`).join('')}</div>`}
 </div>`
}
function translation(t){
 const n=stats(day,t==='l'?5:6)[0];
 if(!n)return '';
 const opened=Object.hasOwn(reveal,t)?reveal[t]:n===4;
 return `<div class="box translation">${bt('reveal',icon('book')+(opened?'收起逐句翻译':'查看完整逐句翻译')+icon('down',16),'plain link',t,'aria-expanded="'+opened+'"')}
 ${opened?`<div class="lines">${bilingual(current(),t,true)}</div>`:'<small class="muted">点上方即可查看，首次答完整组时自动展开。</small>'}</div>`
}
function exercises(){
 const d=current(),[a,b]=stats(day,tab);
 const list=Array.from({length:nums[tab]},(_,i)=>question(start[tab]+i)).join('');
 const t=tab===5?'l':'r';
 return `<div class="flex taskhead"><h2>${tabs[tab]} <span class="micro muted" id="sectotal">${a} / ${nums[tab]}</span></h2><div class="row">${tab<5?speedBtn():''}${a?bt('redoTab',icon('redo',15)+'重做本组','plain mini'):''}</div></div>
 <div class="note"><b lang="ko">${directions[tab]}</b><span>${directionsZH[tab]}</span></div>
 ${tab>=5?textPanel(t):''}<section id="problems">${list}</section><div id="fulltext">${tab>=5?translation(t):''}</div><div id="summary">${resultSummary()}</div>`
}
function resultSummary(){
 const [a,b]=stats(day,tab),[m,o]=stats(day);
 if(a<nums[tab])return '';
 return `<div class="result"><div><b>本组答对 ${b} / ${a}</b>${m===30?`<div>第 ${day} 天完成，共答对 ${o} / 30 题。${o===30?'全部正确！':'答错的题可在复习里重做。'}</div>`:''}</div>${bt('redoTab','重做本组','ghost small')}${b<a?bt('review','查看错题','soft small'):''}</div>${m===30&&day%2===0&&tab===6?spokenTask():''}`
}
function blank(p){
 const fill=(s,i)=>`<strong class="blank" lang="ko">${i===0?'㉠':'㉡'}</strong>`;
 return `<div class="koq" lang="ko">${p.s.map((s,i)=>esc(s)+(i<p.s.length-1?fill(s,i):'')).join('')}</div>`
}
function directionsFor(q,d){
 if(q.t==='h')return audioBtn(d.w[q.i][0],'播放单词','primary playword');
 if(q.t==='s')return audioBtn(d.p[q.i].k,'播放原句','primary playword')+'<span class="muted micro">按录音依次点选词块</span>';
 if(q.t==='p'){const p=d.p[q.i];return `<div class="stem">${p.cue?`<div class="cue">${kr(p.cue)} ${audioBtn(p.cue)}</div>`:''}${blank(p)}${audioBtn(p.k,'听原句','small ghost')}</div>`}
 if(q.t==='g')return blank(d.g[q.i]);
 const b=d[q.t].q[q.i];return `<div class="koq">${kr(b.k)}${audioBtn(b.k)}</div>`
}
function assemble(q,id){
 const seq=drafts[id]||[];
 return `<div class="assembly">
 <div class="chosen">${seq.length?seq.map((idx,i)=>bt('removeTile',kr(q.o[idx]),'tile',id+':'+i)).join(''):'<span class="muted">点选下方词块，再点上方词块可撤回</span>'}</div>
 <div class="tiles">${q.o.map((val,idx)=>bt('tile',kr(val),'tile',id+':'+idx,seq.includes(idx)?'disabled':'')).join('')}</div>
 <div class="row">${bt('checkOrder','核对','primary small',id,seq.length===q.o.length?'':'disabled')+bt('clearOrder','重排','ghost small',id,seq.length?'':'disabled')}</div></div>`
}
function choices(id,q){
 if(q.t==='s')return !done(id)?assemble(q,id):`<div class="myseq">你的语序　${kr(state.ans[id])}</div>`;
 return `<div class="choices ${q.o.length===3?'three':''} ${q.t==='h'?'four':''}">${q.o.map((v,i)=>{
   const answered=done(id),right=answered&&i===q.a,wrong=answered&&state.ans[id]===i&&!right;
   return bt('answer',`<small>${right?icon('ok',14):wrong?icon('close',14):i+1}</small><span>${kr(v)}${answered&&'lr'.includes(q.t)?`<em>${esc(book.z[v])}</em>`:''}</span>`,'choice'+(right?' right':wrong?' wrong':''),id+':'+i,answered?'disabled':'')
 }).join('')}</div>`
}
function feedback(id,q,d){
 if(!done(id))return '';
 const yes=correct(id),i=q.i;
 let expl='',answer='';
 if(q.t==='h'){
   const w=d.w[i];
   answer=kr(w[0])+' &nbsp;'+esc(w[1]);
   expl=`<div class="row wrap">${q.o.map(a=>`<span>${kr(a)}　${esc(d.w.find(x=>x[0]===a)[1])}</span>`).join('')}</div>${forms(w)}${sentence(d.p[i>>1])}`;
 }else if(q.t==='s'||q.t==='p'){
   const p=d.p[i];answer=q.t==='p'?kr(p.a.join(' / ')):'原句语序';
   expl=sentence(p)+`<div class="gloss">${q.w.map((ind,j)=>{const w=d.w[ind];return `<span>${kr(w[0])} ${esc(w[1])}${w[0]!==p.a[j]?' → '+kr(p.a[j]):''}</span>`}).join('')}</div>`;
 }else if(q.t==='g'){
   const g=d.g[i];answer=kr(g.o[0]);
   expl=`<div class="example">${kr(g.k)}${audioBtn(g.k)}<div class="cn">${esc(g.z)}</div></div><p>${esc(g.tip)}</p>`;
 }else{
   const m=d[q.t].q[i],v=m.o[0];answer=kr(v)+' &nbsp;'+esc(book.z[v]);
   expl=`<div class="example"><div>${esc(m.z)}</div><p>${esc(m.t)}</p></div>`
 }
 return `<div class="feedback ${yes?'':'incorrect'}" role="status"><div class="row wrap"><b>${yes?'答对了':'正确答案'}</b><span>${answer}</span></div>${expl}
 <div class="rightrow">${bt('retry',icon('redo',15)+'重做这题','plain mini',id)}</div></div>`
}
function question(i){
 const d=current(),q=d.q[i],id=keyFor(day,i),n=i-start[tab]+1;
 return `<article class="box question" id="q${i}" data-q="${id}">
 <div class="qhead"><span class="questionno">${pad(n)}</span><div class="prompt">${directionsFor(q,d)}</div></div>
 ${choices(id,q)}${feedback(id,q,d)}</article>`
}
function refreshQ(id,submitted=true){
 const i=+id.split('.')[1],el=$('#q'+i);
 if(!el)return;
 const top=el.getBoundingClientRect().top;
 el.outerHTML=question(i);
 if(!submitted)return;
 if(tab>=5&&stats(day,tab)[0]===4)reveal[tab===5?'l':'r']=true;
 const [a,b]=stats(day,tab),[m]=stats(day);
 if(a>0&&!$('[data-a="redoTab"]',$('.taskhead')))$('.taskhead .row').insertAdjacentHTML('beforeend',bt('redoTab',icon('redo',15)+'重做本组','plain mini'));
 $('#sectotal').textContent=a+' / '+nums[tab];$('#tabs').innerHTML=navTabs();
 $('#end').innerHTML=footer();$('.hero').outerHTML=ribbon();
 $('#summary').innerHTML=resultSummary();
 if(tab>=5)$('#fulltext').innerHTML=translation(tab===5?'l':'r');
 $('#toc').innerHTML=contents();head();mediaUI();
 const shift=$('#q'+i).getBoundingClientRect().top-top;
 if(Math.abs(shift)>3)window.scrollBy(0,shift)
}
function submit(id,v){
 if(done(id))return;
 const q=qa(id);if(!q)return;
 state.ans[id]=v;
 if(q.a!==v)state.miss[id]=true;else delete state.miss[id];
 delete drafts[id];save();refreshQ(id)
}
function retry(id){
 delete state.ans[id];delete drafts[id];if(tab>=5)reveal[tab===5?'l':'r']=false;
 save();refreshQ(id);$('#q'+id.split('.')[1])?.scrollIntoView({block:'center'})
}
function redo(){
 stop();const i=start[tab];for(let j=i;j<i+nums[tab];j++){const id=keyFor(day,j);delete state.ans[id];delete drafts[id]}
 reveal={};transcript={};save();render()
}
function focusQuestion(id){
 const [n,i]=id.split('.').map(Number);let t=start.findLastIndex(x=>x<=i);if(t<2)t=2;
 delete state.ans[id];move(n,t);
 $('#q'+i)?.scrollIntoView({block:'center'})
}

// Review, flashcards, pronunciation and backups
const schedule=[0,1,3,7,14,30];
function remember(id,yes){
 if(yes){const s=Math.min(5,(state.cards[id]?.s||0)+1);state.cards[id]={s,due:serialDay()+schedule[s]};state.mastered[id]=true}
 else {state.cards[id]={s:0,due:serialDay()};delete state.mastered[id]}
 save()
}
const idsFor=n=>D[n-1].w.map((_,i)=>keyFor(n,i));
function updateWordMarks(){
 head();if(tab===1){
  const el=$('.wordbar .muted');
  if(el)el.textContent=idsFor(day).filter(k=>state.mastered[k]).length+' / 20 已掌握';
  $$('[data-a="master"]',main).forEach(b=>{const yes=!!state.mastered[b.dataset.v];b.classList.toggle('filled',yes);b.setAttribute('aria-pressed',yes);b.title=yes?'取消掌握':'标为已掌握';b.setAttribute('aria-label',b.title)})
 }
}
function makeFlash(ids=idsFor(day),mode='今日闪卡'){
 if(!ids.length){toast('目前没有可复习的词');return}
 flash={ids:ids.slice(),at:0,back:false,mode,seen:new Set(),again:new Set(),reverse:false};
 drawCard()
}
function drawCard(){
 if(!flash)return;
 const f=flash,id=f.ids[f.at],w=item(id),[n,i]=id.split('.').map(Number),d=D[n-1];
 const content=`<div class="flex"><small>第 ${n} 天 &nbsp;·&nbsp; ${f.at+1} / ${f.ids.length}</small><div class="row tiny">${speedBtn()}${star(id)}</div></div>
 ${progress(f.seen.size,f.ids.length)}
 <div class="face ${f.back?'flipped':''}">${bt('flip',`<span class="wordbig">${f.reverse?esc(w[1]):kr(w[0])}</span>${f.back?`<span class="wordzh">${f.reverse?kr(w[0]):esc(w[1])}</span>`:`<small>轻点翻面，查看${f.reverse?'韩语':'词义'}${w[2].length?'与变形':'与例句'}</small>`}`,'plain flip')}
 ${f.back?forms(w)+sentence(d.p[i>>1]):''}</div>
 <div class="row center wrap">${ib('cardStep','prev','上一个',-1,'ghost')+audioBtn(w[0],'发音','ghost')+bt('flip',icon('flip')+'翻面','ghost')+ib('cardStep','next','下一个',1,'ghost')}</div>
 <div class="row center grades">${bt('grade','再练一次','soft','0')+bt('grade',icon('ok')+'记住了','primary','1')}</div>
 <div class="flex"><div class="row wrap">${bt('shuffle','打乱','plain mini')+bt('reverse',f.reverse?'韩文在前':'中文在前','plain mini')}</div><small class="muted">已标记 ${f.seen.size} / ${f.ids.length}</small></div>
 <p class="micro muted wide">空格翻面，方向键切换，R 发音。记住后按 1、3、7、14、30 天间隔复习。</p>`;
 openBox('flash',f.mode,content)
}
function cardStep(step){const f=flash;f.at=(f.at+step+f.ids.length)%f.ids.length;f.back=false;drawCard()}
function grade(yes){
 const f=flash,k=f.ids[f.at];f.seen.add(k);if(yes)f.again.delete(k);else f.again.add(k);
 remember(k,yes);updateWordMarks();
 if(f.seen.size===f.ids.length){
  const n=f.again.size;
  openBox('flashDone','这轮完成了',`<h3>记住了 ${f.ids.length-n} 个，还要练 ${n} 个</h3><p class="muted">已记录复习进度。记不牢的词会留在待复习列表里。</p><div class="row wrap">${n?bt('againList','再练这 '+n+' 个','primary'):''}${bt('x','回到课程','ghost')}</div>`);return
 }
 do{f.at=(f.at+1)%f.ids.length}while(f.seen.has(f.ids[f.at]));f.back=false;drawCard()
}
function startDict(){
 dictation={ids:sh(idsFor(day)),i:0,score:0,wrong:[],result:null};drawDict();
}
function drawDict(){
 const t=dictation,id=t.ids[t.i];
 if(!id){
   state.test[day]=Math.max(state.test[day]||0,t.score);save();updateWordMarks();
   openBox('dictDone','听写完成',`<h3>本次 ${t.score} / 20　最佳 ${state.test[day]} / 20</h3>
   <p class="muted">写错的词已经进入待复习列表。</p>${t.wrong.map(k=>`<div class="itemline"><b>${kr(item(k)[0])}</b>${esc(item(k)[1])}${audioBtn(item(k)[0])}</div>`).join('')}
   <div class="row wrap">${t.wrong.length?bt('wrongDict','复习写错的词','primary'):''}${bt('dict','再听写一遍','ghost')}</div>`);return
 }
 const w=item(id),v=t.result;
 openBox('dict','第 '+day+' 天 · 听写',`<div class="flex"><span>${t.i+1} / 20</span>${speedBtn()}</div>${progress(t.i,20)}
 <div class="center dictplay">${bt('dictPlay',icon('sound',23)+'播放单词','primary')}</div>
 <label for="typing" class="muted">用韩语写出录音里的词，注意词组的空格。</label>
 <input id="typing" type="text" lang="ko" spellcheck="false" autocapitalize="off" placeholder="한글" autocomplete="off" value="${v?esc(v.str):''}" ${v?'disabled':''}>
 ${v?`<div class="feedback ${v.ok?'':'incorrect'}"><b>${v.ok?'拼写正确':'正确写法'}　${kr(w[0])}</b>　${esc(w[1])}${sentence(D[day-1].p[+id.split('.')[1]>>1])}</div>${bottomLink(t.i===19?'查看成绩':'下一个','dictNext')}`:`<div class="row">${bt('dictCheck','核对拼写','primary')+bt('dictSkip','想不起来','ghost')}</div>`}`);
 if(v)$('#dialogbody [data-a="dictNext"]').focus({preventScroll:true});
 else {$('#typing').focus({preventScroll:true});speak(w[0],$('[data-a="dictPlay"]'))}
}
function dictCheck(skip=false){
 const t=dictation;if(!t||t.result)return;const id=t.ids[t.i],str=norm($('#typing').value);if(!str&&!skip){toast('先输入单词，或选「想不起来」');return}
 const ok=!skip&&str===norm(item(id)[0]);if(ok)t.score++;else{t.wrong.push(id);remember(id,false)}
 t.result={str,ok};drawDict()
}
function mix(n){
 const ids=sh([...idsFor(n*2-1),...idsFor(n*2)]);
 study={unit:n,ids,i:0,wrong:[],ok:0,ans:null};drawTest()
}
function drawTest(){
 const t=study,id=t.ids[t.i],u=U[t.unit-1];
 if(!id){
   state.best[t.unit]=Math.max(state.best[t.unit]||0,t.ok);save();updateWordMarks();
   openBox('mixedDone',u[0]+' · 合练完成',`<h3>本轮 ${t.ok} / 40　最佳 ${state.best[t.unit]} / 40</h3><p>${t.wrong.length?'需要再练的词已加入复习。':'这两天的词义辨认全部通过。'}</p><div class="row wrap">${(t.wrong.length?bt('wrongMix','复习这 '+t.wrong.length+' 个','primary'):'')+bt('mix','再练一轮','ghost',t.unit)+bt('x','回到课程','ghost')}</div>`);return
 }
 const w=item(id),[n,i]=id.split('.').map(Number),d=D[n-1];
 if(!t.opts){
   const picks=sh([...new Set(t.ids.map(k=>item(k)[1]))]).filter(z=>z!==w[1]).slice(0,3);
   t.opts=sh([w[1],...picks]);
 }
 const ans=t.ans;
 openBox('mixed',u[0]+' · 两天合练',`<div class="flex"><span>第 ${t.unit*2-1}、${t.unit*2} 天</span><b>${t.i+1} / 40</b></div>${progress(t.i,40)}<div class="face compact"><div class="wordbig">${kr(w[0])} ${audioBtn(w[0])}</div><p lang="ko">알맞은 뜻을 고르세요.</p></div>
 <div class="choices">${t.opts.map((z,j)=>bt('mixPick',esc(z),'choice'+(ans!==null?(z===w[1]?' right':ans===j?' wrong':''):''),j,ans!==null?'disabled':'')).join('')}</div>
 ${ans===null?'':`<div class="feedback"><b>${t.opts[ans]===w[1]?'答对了':'再看一遍'}　${esc(w[1])}</b>${sentence(d.p[i>>1])}</div>${bottomLink(t.i===39?'查看成绩':'下一个','mixNext')}`}`)
}
function mixPick(i){const t=study;if(t.ans!==null)return;const k=t.ids[t.i];t.ans=i;if(item(k)[1]===t.opts[i])t.ok++;else {t.wrong.push(k);remember(k,false)}drawTest()}
function alphaView(t=0){
 const sections=['拼读','元音 21','辅音 19','收音 7','音变'];
 let html=`<div class="flex wrap"><div class="subtabs">${sections.map((name,i)=>bt('alphabet',name,i===t?'active':'',i)).join('')}</div>${speedBtn()}</div>`;
 if(t===0){
  html+=`<p>一个韩文字块通常是一拍。先读左边或上边的辅音，接着读元音，最后收住下方的收音。点一块跟读。</p>
  <div class="twos">${book.combos.map(([a,b,c,k,z])=>bt('say',`<span lang="ko">${a} + ${b}${c?' + '+c:''} = <b>${k}</b> ${icon('sound',15)}</span><small>${z}</small>`,'alpha',k)).join('')}</div>
  <h3>听一听，有什么不同？</h3>
  <p class="muted">先听一组，再单独点最难区分的音。前三个常见的对照是松音、送气音、紧音。</p>
  <div class="twos">${book.pairs.map((r,i)=>`<div class="row wrap sounds">${bt('pairPlay',icon('play',14)+'连读','soft small',i)+r.map(k=>bt('say',kr(k),'ghost',k)).join('')}</div>`).join('')}</div>`
 }else if(t===4){
  html+=`<p>方括号中标的是听到的音。书写时保留左边的原形。</p>${book.rules.map(([n,k,a,z])=>`<div class="itemline"><div><b>${n}　${kr(k+' ['+a+']')}</b><div class="muted">${z}</div></div>${audioBtn(k)}</div>`).join('')}<p>元音开头的音节要用 ${kr('ㅇ')} 占位。遇到 ${kr('읽다、앉다')} 这样的双收音，实际读音还受下一个音影响，可以在词表对照原形与变形听。</p>`
 }else {
  const rows=book.abc.slice(...[[0,0],[0,21],[21,40],[40,47]][t]);
  html+=`<p class="muted">${['','先听单独的元音，再听例词。','辅音搭配 ㅏ 示范，听清音节开头。','按停顿时的七类代表音练习。辅音写在下方，别多读一个元音。'][t]}</p><div class="twos">${rows.map(([c,k,w,z,tip])=>`<div class="soundcard"><div class="row wrap"><strong lang="ko">${c}</strong>${audioBtn(k,k,'ghost')}${audioBtn(w,w,'soft')}<small>${z}</small></div><p>${tip}</p></div>`).join('')}</div>`;
 }
 openBox('abc','韩文发音入门',html+`<div class="rightrow">${t<4?bottomLink('下一节 · '+sections[t+1],'alphabet',t+1):bottomLink('回到课程','x')}</div>`,true)
}
const glossary=D.flatMap(d=>[...d.w,...d.e].map((w,i)=>({n:d.n,i,w,key:norm(w.flat().join(' ')).toLowerCase()})));
function findWords(query){
 searchTerm=query;
 const val=norm(query).toLowerCase(),compact=val.replaceAll(' ','');
 let list=val?glossary.filter(g=>g.key.includes(val)||g.key.replaceAll(' ','').includes(compact)):glossary.filter(g=>g.n===day);
 if(val)list.sort((a,b)=>score(b)-score(a));
 function score(g){return (g.w[0]===val?10:g.w[2].includes(val)?8:g.w[1]===val?6:0)+(g.n<=day?2:0)+(g.i<20?1:0)}
 const patterns=val?D.flatMap(d=>d.g.map(g=>({n:d.n,g}))).filter(({g})=>[g.key,g.tip].join(' ').replaceAll(' ','').toLowerCase().includes(compact)):[];
 $('#matches').innerHTML=`<p class="micro muted">${val?'找到 '+list.length+' 个词条和 '+patterns.length+' 个句型，优先显示匹配的词形。':'第 '+day+' 天 · 包含辅助词。也可输入韩语变形或中文查全书。'}</p>`+
   list.slice(0,60).map(({n,i,w})=>wordLine(n,i,w)).join('')+
   patterns.slice(0,12).map(({n,g})=>`<details class="lookup"><summary>${esc(g.key)}　<span class="micro">第 ${n} 天句型</span></summary><p>${esc(g.tip)}</p>${sentence(g)}${bt('locate','回到第 '+n+' 天','plain link',n+':0')}</details>`).join('')+
   (list.length>60||patterns.length>12?'<div class="muted">结果较多，请再输入几个字。</div>':'');
}
function wordLine(n,i,w){
 const id=keyFor(n,i);
 return `<div class="itemline wordline">${audioBtn(w[0])}<details><summary><b lang="ko">${esc(w[0])}</b>　${esc(w[1])}<small>第 ${n} 天${i>=20?' · 辅助':''}</small></summary>${forms(w)}${i<20?sentence(D[n-1].p[i>>1]):''}${bt('locate',i<20?'定位到这个词':'定位到辅助词','plain link',n+':1:'+i)}</details>${i<20?star(id):''}</div>`
}
function search(){
 openBox('search','全书查词',`<input type="search" autocomplete="off" id="find" aria-label="输入韩语、中文或句型" placeholder="试试 먹었어요、学校、이에요" value="${esc(searchTerm)}"><div id="matches"></div>`);
 findWords(searchTerm);$('#find').focus();$('#find').select()
}
function review(view='wrong'){
 localReview=view;const ids=saved('miss').sort((a,b)=>parseInt(a)-parseInt(b)),marks=saved('marks'),now=due(),ok=completed(),total=saved('ans').length;
 const all=Object.keys(state.cards).length;
 let content=`<div class="metricrow">${[[ok+' / 68','已完成天数'],[total+' / 2040','已答练习'],[saved('heard').length+' / 68','听完的微课'],[saved('spoken').length+' / 34','口头练习']].map(([v,t])=>`<div><b>${v}</b>${t}</div>`).join('')}</div>
 <div class="subtabs">${[['wrong','错题 '+ids.length],['due','待复习 '+now.length],['star','收藏 '+marks.length],['all','测验']].map(([v,l])=>bt('review',l,view===v?'active':'',v)).join('')}</div>`;
 if(view==='wrong'){
   content+=ids.length?`<p class="muted">重做后答对，题目就会从这里移除。再听时先合上原文。</p>`+ids.map(k=>{const[n,i]=k.split('.').map(Number);let t=start.findLastIndex(x=>x<=i);
    return `<div class="itemline"><div><small>第 ${n} 天　${tabs[t]} · 第 ${i-start[t]+1} 题</small><div>${esc(D[n-1].title)}</div></div>${bt('wrong','重做','soft small',k)}</div>`}).join(''):'<p class="empty">暂时没有错题。答错的题会自动收在这里。</p>'
 }else if(view==='all'){
  content+=stagePage()+`<p class="muted">每课两天共 40 个词。用词义自测查漏补缺，成绩单独记录。</p>${U.map((u,i)=>{const d=D[i*2];return `<div class="itemline"><span><small>${d.v} 第 ${d.u} 课 · 第 ${i*2+1}、${i*2+2} 天</small><br><b>${u[0]}</b> ${state.best[i+1]!=null?'　最佳 '+state.best[i+1]+'/40':''}</span>${bt('mix','自测','ghost small',i+1)}</div>`}).join('')}`
 }else{
   const rows=view==='star'?marks:now;
   content+=`<p class="muted">${view==='star'?'在词表、闪卡或词典里点星标收藏词条。':'点「记住了」后，依次间隔 1、3、7、14、30 天复习，点「再练一次」则留在当天。已有 '+all+' 个词次加入计划。'}</p>`+
   (rows.length?bt('revCards','开始复习 '+rows.length+' 个词','primary',view)+rows.slice(0,120).map(k=>{const [n,i]=k.split('.').map(Number);return wordLine(n,i,item(k))}).join('')+(rows.length>120?'<p class="muted">仅预览前 120 个词，开始复习会包含全部。</p>':''):'<p class="empty">这里暂时没有词。</p>')
 }
 openBox('review','我的复习',content,true)
}
function link(href,label){return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon('exit',15)}</a>`}
function about(){
 const fl='https://mlp.fltrp.com/wys/bookstore/SeriesDetail?LanguageId=&id=76',tp='https://www.twoponds.co.kr/uploads/twoponds/product/pdf/Korean_Language_';
 openBox('about','书末资料',`<section class="reading">
 <h3>这一册怎么用</h3>
 <p>跟着同一套课序，从 1A 学到 2B。每课两天，配有 68 节中文微课。第一册 16 课，第二册 18 课。两天里都有导学、句型、听写、双空、听力和阅读。需要打基础时，随时回到发音入门。</p>
 <p>这是独立编写的初级自学资料，参考《新版首尔大学韩国语》及韩版各册的课序和交际主题。每天 20 个主词由编写者按主题选配，包含词组、复习和一词多义。全书 1360 个学习词次，按韩文写法去重共 ${book.unique} 项。练习、例句和译文均为配套自编内容，和课本词表、官方考题有区别。</p>
 <p>${online?'网页版按需加载合成语音。下载离线包后可断网使用。':'合成语音已包含在本文件中。'}中文讲解使用晓晓，韩语示范使用 InJoon。对话分别用 InJoon 和 SunHi 朗读，词句等由 Heami 朗读。连续语流和个别词的读音、停顿可能与真人不同。词表列出礼貌体的现在式和过去式，部分常用词还会对照说到长辈时的尊敬说法。</p>
 <h3>教材出处</h3><p>${link(fl,'外研社 · 新版首尔大学韩国语')}<br>第一册 ISBN 978-7-5213-1179-2<br>第二册 ISBN 978-7-5213-1226-3</p>
 <p>TWOPONDS 出版社公开样章（PDF）</p><div class="row wrap">${['1A','1B','2A','2B'].map(v=>link(tp+v+'_SB_sample.pdf',v+' 课序')).join('')}</div>
 <h3>想额外跟一门整课？</h3>
 <p>所有日课均可在完整离线包里学完。下面两套课各自有完整课程大纲，作为独立选修，任选一套从头跟到尾即可。它们有自己的教学顺序，与本书课号没有逐一对应关系。尚未核实免费覆盖首尔大四个分册的同版视频。</p>
 <div class="resource"><b>国内平台 · 中文零基础入门</b><p>华南理工大学《韩语日常会话入门》，全 15 讲，先用 7 讲学发音，再用 8 讲学会话。按平台当前开课安排免费报名，可能需要登录。</p>${link('https://www.icourse163.org/course/detail.htm?cid=1449591162','查看中国大学 MOOC 完整大纲')}</div>
 <div class="resource"><b>系统初级 · 有中文支持</b><p>在线世宗学堂的「世宗学堂韩国语 1、2」，每级 20 课，共 40 课。在自主学习课程中选初级和中文，学完第 1 级再学第 2 级。平台可能要求免费注册。</p>${link('https://www.iksi.or.kr/lms/main/crseElrList.do','选择自主学习课程')}　${link('https://www.iksi.or.kr/lms/main/curriculum.do?locale=en','查看课程体系')}</div>
 <p class="micro muted">仅点击链接时才会打开外部网站。课程开放时间、登录要求和地区可访问性以各平台当时的页面为准。</p></section>`,true)
}
function more(){
 openBox('more','更多与备份',`<p>学习记录保存在当前浏览器，并与其他备考本分开。${online?'网页版只会请求课程和音频等静态文件，不会上传你的答题内容。':'文件本身不带你的答题情况。'}换设备、改文件位置或清理浏览器之前，请先导出记录。</p>
 <div class="row wrap">${bt('export',icon('download')+'导出学习记录','primary')+bt('import','导入记录','ghost')}</div>
 <p class="micro muted">记录文件包含学习进度和收藏，请自己保管。此版本没有账号服务或自动同步。</p>
 ${bundleLinks()}
 <div class="menuitems">${bt('map',icon('book')+'查看全部 34 课')+bt('review',icon('check')+'分册检测与两天合练','','all')+bt('about',icon('layers')+'书末资料与整套课程')+bt('print',icon('pen')+'打印当天词表和句型')+bt('saveTSV',icon('download')+'导出全书词卡 TSV')}</div>
 <div class="row wrap">${bt('resetDay','重做第 '+day+' 天的 30 题','plain danger')}</div>`)
}
function download(filename,data,type){
 const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000)
}
function exportCards(){
 let rows=[['分册','课次','天数','韩语','中文','礼貌现在','礼貌过去','尊敬现在','尊敬过去','例句','翻译']];
 for(const d of D)d.w.forEach(([k,z,f],i)=>{
  let a=f.slice();if(['드시다','계시다','주무시다'].includes(k))a=['','',...a];while(a.length<4)a.push('');
  const p=d.p[i>>1];
  rows.push([d.v,d.u,d.n,k,z,...a,(p.cue?p.cue+' ':'')+p.k,p.z])
 });
 download('首尔大初级_68天词卡.tsv','\ufeff'+rows.map(r=>r.join('\t')).join('\r\n'),'text/tab-separated-values;charset=utf-8')
}
let pending=null;
async function importData(f){
 if(!f)return;
 try{
  if(f.size>1200000)throw Error('文件太大，请使用本书导出的 JSON 备份');
  const incoming=filtered(JSON.parse((await f.text()).replace(/^\ufeff/,'')));
  if(!incoming||!incoming.book)throw Error();
  pending=incoming;
  openBox('confirm','确认导入',`<p>备份在第 ${incoming.day} 天，共有 ${Object.keys(incoming.ans).length} 条答题记录。导入会替换这里的本书进度。</p><div class="row wrap">${bt('export','先导出当前记录','ghost')+bt('accept','确认导入','primary')+bt('x','取消','ghost')}</div>`)
 }catch{pending=null;openBox('bad','无法导入','<p>请选择由本书导出的 JSON 文件。当前学习记录已保留。</p>'+bt('import','重新选择','primary'))}
}
function printLesson(){
 closeBox();const d=current(),node=document.createElement('section');node.className='printsheet';
 node.innerHTML=`<h2>${d.v} · 第 ${d.u} 课　DAY ${pad(day)}　${d.title}</h2><p>${d.tip}</p>${d.g.map(g=>`<p><b>${g.key}</b>　${g.k}　${g.z}</p>`).join('')}<table><thead><tr><th>序</th><th>主词</th><th>释义</th><th>常用变形</th><th>默写</th></tr></thead><tbody>${d.w.map(([k,z,f],i)=>`<tr><td>${pad(i+1)}</td><td lang="ko">${k}</td><td>${z}</td><td lang="ko">${f.join(' · ')}</td><td></td></tr>`).join('')}</tbody></table><p>辅助词　${d.e.map(([k,z])=>k+' '+z).join('　')}</p>`;
 document.body.append(node);document.body.classList.add('printing');window.print();document.body.classList.remove('printing');node.remove()
}

// Timed Chinese–Korean mini-lessons
const secTime=s=>Math.floor(Math.max(0,s)/60)+':'+pad(Math.floor(Math.max(0,s))%60);
const lectureKey=()=> 'day'+pad(day);
function lessonBanner(){
 const d=current(),tim=d.talk.m,secs=Math.ceil(tim[6][1]+.5),pos=state.resume[day]||0;
 return `<div class="listenbox">
 <div class="lessonname"><b>${icon('listen',16)} 中文微课 <i></i> ${secTime(secs)}</b><span>${state.heard[day]?'已听完 · 可随时重听':pos?'已听到 '+secTime(pos):'听例句，再开口回答'}</span></div>
 ${bt('lesson',icon('play',15)+(pos?'接着听':'开始听课'),'primary',pos)}</div>`
}
function openLesson(at=0){
 const d=current(),t=d.talk,clip=lecturePath();
 const speakName=['情境','例句一','讲解','例句二','开口练习','参考答案','巩固'];
 const listenBox=`<div class="lessonplayer"><div class="flex"><span>${d.v} · 第 ${d.u} 课</span><small class="muted">中文讲解 · 韩语示范</small></div>
 <h3>${esc(d.title)}</h3>
 <div class="subline" id="subline" lang="zh-CN" aria-live="polite"></div>
 <audio id="lecture" data-n="${day}" preload="metadata" playsinline controls controlslist="nodownload noremoteplayback" ${online?'':'src="'+clip+'"'}></audio>
 <div class="flex"><div class="row">${speedBtn()}${bt('jump',icon('redo',16)+'从头听','plain mini',0)}</div>${bt('mp3',icon('download',16)+'保存音频','plain mini')}</div>
 <div class="seekgrid">${t.m.map(([a,b],i)=>bt('jump',`<small>${secTime(a)}</small>${speakName[i]}`,'jump',i)).join('')}</div>
 <p class="micro">点任意一段可以从那里重听。提问后会留出几秒，请先试着自己说。无需麦克风。</p>
 <div class="rightrow">${bottomLink('去学 20 个词','tab',1)}</div></div>`;
 openBox('lesson','第 '+day+' 天 · 中文微课',listenBox);
 const el=$('#lecture'),n=day;
 let last=-1,prev=Math.floor(at);
 el.playbackRate=state.speed;el.preservesPitch=true;
 function paint(){
   const ms=el.currentTime;let cur=t.m.findLastIndex(([s])=>s<=ms+.08);if(cur<0)cur=0;
   if(cur===4&&ms>=t.m[4][1]+.1)cur=7;
   if(last===cur)return;
   last=cur;
   const x=$('#subline');if(!x)return;
   x.innerHTML=cur===7?`<b>轮到你了</b><div>试着说一句完整的韩语。</div>`:
   `<b>${speakName[cur]}</b><div>${cur%2?kr(t.k[cur]):esc(t.k[cur])}</div>${t.z[cur]?`<div class="cn">${esc(t.z[cur])}</div>`:''}`;
   $$('.jump').forEach((b,i)=>b.classList.toggle('active',i===(cur===7?4:cur)))
 }
 el.addEventListener('timeupdate',()=>{
  if(!el.isConnected||panel!=='lesson'||day!==n)return;
  paint();const x=Math.floor(el.currentTime);
  if(x!==prev&&x%3===0&&!el.ended){prev=x;state.resume[n]=x;save()}
 });
 el.addEventListener('ended',()=>{
  if(!el.isConnected||day!==n)return;
  state.heard[n]=true;delete state.resume[n];save();
  $('#subline').innerHTML='微课已听完。再听一遍例句，或去词表开始学习。';
  $$('.jump').forEach(b=>b.classList.remove('active'));last=-1;refreshBanner()
 });
 el.addEventListener('error',()=>{if(el.isConnected)toast(online?'讲解音频未能加载，请检查网络后重试。':'请用浏览器打开本书后再播放。')});
// If a static host ignores byte-range requests, native media seeking can
 // silently snap to 0. Buffer one short track to make every section seekable.
 function startTrack(){
  if(!el.isConnected||panel!=='lesson'||day!==n)return;
  if(at>0&&at<t.m[6][1])el.currentTime=at;
  el.playbackRate=state.speed;paint();
  el.play().catch(()=>{if(panel==='lesson'&&el.isConnected)toast('点播放键开始听课。')})
 }
 if(!online){startTrack();return}
 const ctrl=new AbortController();
 el.cancelLoad=()=>ctrl.abort();
 const timeout=setTimeout(()=>ctrl.abort(),25000);
 $('#subline').textContent='正在载入本节微课…';
 $$('.jump').forEach(b=>b.disabled=true);
 fetch(clip,{signal:ctrl.signal,mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer'})
 .then(r=>{if(!r.ok)throw Error('无法加载音频');return r.arrayBuffer()})
 .then(data=>{
  if(!el.isConnected||panel!=='lesson'||day!==n||ctrl.signal.aborted)return;
  if(data.byteLength<10000)throw Error('音频不完整');
  el.trackURL=URL.createObjectURL(new Blob([data],{type:'audio/mpeg'}));
  el.src=el.trackURL;
  $$('.jump').forEach(b=>b.disabled=false);
  startTrack()
 }).catch(()=>{
  if(!el.isConnected||panel!=='lesson'||day!==n||el.dismissed)return;
  $('#subline').innerHTML='微课没有载入。请检查网络后重试。'+bt('lesson','重新加载','ghost',at)
 }).finally(()=>clearTimeout(timeout))

}
function refreshBanner(){
 const x=$('.listenbox',main);if(x)x.outerHTML=lessonBanner()
}
function stopLesson(){
 const e=$('#lecture');
 if(e){
   e.pause();
   if(online){
     e.dismissed=true;e.cancelLoad?.();
     if(e.trackURL){URL.revokeObjectURL(e.trackURL);e.trackURL=''}
   }
   if(+e.dataset.n===day&&!e.ended&&e.currentTime>0&&e.currentTime<current().talk.m[6][1]){state.resume[day]=Math.floor(e.currentTime);save()}
   refreshBanner()
 }
}
function jumpLesson(i){const e=$('#lecture');if(!e)return;e.currentTime=Math.max(0,current().talk.m[i][0]-.04);e.play().catch(()=>toast('点播放键继续。'))}
function lessonMp3(){
 if(online){
   const a=document.createElement('a');a.href=lecturePath();a.download='第'+pad(day)+'天_'+current().title+'.mp3';
   document.body.append(a);a.click();a.remove();return
 }
 const bin=Uint8Array.from(atob(voices[lectureKey()]),ch=>ch.charCodeAt(0));
 download('第'+pad(day)+'天_'+current().title+'.mp3',bin,'audio/mpeg')
}

// Volume checkpoints
const checkpoint=(v)=>book.exams.find(e=>e.v===v);
function resultFor(e){
 let a=state.exams[e.v]||[],ans=[...e.l.q,...e.r.q];
 return [ans.filter((q,i)=>Number.isInteger(a[i])).length,ans.filter((q,i)=>a[i]===q.a).length]
}
function stageStart(e){
 const [n,k]=resultFor(e);
 return `<div class="stageitem"><div><small>${e.v} · 学完第 ${e.n} 天</small><b>${e.title}</b></div>${bt('stage',n===10?'查看 '+k+' / 10':n?'继续 '+n+' / 10':'分册检测','soft',e.v)}</div>`
}
function stagePage(){
 return `<section class="stages"><h3>分册检测</h3><p class="muted">每册含 5 道听力和 5 道阅读。对话和短文互相关联，考查整册学习的内容。进度单独保存。</p>${book.exams.map(stageStart).join('')}</section><h3>两天合练</h3>`
}
function stageOpen(v,section){
 const e=checkpoint(v);
 const ans=state.exams[v]??=Array(10).fill(null);
 if(!section)section=ans.slice(0,5).every(Number.isInteger)&&ans.slice(5).some(k=>k===null)?'r':'l';
 const l=section==='l',part=e[section],off=l?0:5;
 const finished=ans.slice(off,off+5).every(Number.isInteger),[n,k]=resultFor(e);
 const cap=finished?(l?'听力':'阅读')+' · 已答完':'作答后继续';
 let html=`<div class="flex"><div class="subtabs">${bt('part','听力 5',l?'active':'',v+'l')+bt('part','阅读 5',l?'':'active',v+'r')}</div><b>${n===10?'得分 '+k+' / 10':'已答 '+n+' / 10'}</b></div>
 <p class="muted micro">${l?'听一段新对话。':'接着这段对话读短文。'}答完本组 5 道题后显示本组全部中文和解析。</p>
 <div class="stagepass"><div class="row wrap">${bt('stageListen',icon('sound')+(l?'播放对话':'朗读短文'),'primary',v+section)+speedBtn()+bt('pause',icon('pause')+'暂停','ghost small')+ib('stop','stop','停止播放','','ghost small')}</div>
 ${l?'<div class="micro muted">男女声对话 · 可以重听</div>':bilingual(e,section,false)}</div>`;
 for(const [i,q] of part.q.entries()){
   const idx=off+i;
   html+=`<div class="stagequestion" data-idx="${idx}"><div class="qhead"><span class="questionno">${pad(idx+1)}</span><div class="koq">${kr(q.k)}${audioBtn(q.k)}</div></div>
   <div class="choices">${q.o.map((o,j)=>bt('stageAns',`<small>${j+1}</small><span>${kr(o)}${finished?`<em>${q.cn[j]}</em>`:''}</span>`,
    'choice'+(finished?(q.a===j?' right':ans[idx]===j?' wrong':''):ans[idx]===j?' picked':''),v+'.'+idx+'.'+j,finished?'disabled':'aria-pressed="'+(ans[idx]===j)+'"')).join('')}</div>
   ${finished?`<div class="feedback ${ans[idx]===q.a?'':'incorrect'}"><b>${ans[idx]===q.a?'答对了':'正确答案 '+(q.a+1)}</b>　${esc(q.z)}<p>${esc(q.tip)}</p></div>`:''}</div>`
 }
 if(finished)html+=`<h3>完整逐句翻译</h3>${bilingual(e,section,true)}`;
 html+=`<div class="row wrap stagefooter">${bt('review','返回测验','plain mini','all')+bt('stageRepeat','重做本组','ghost small',v+section)+bottomLink(l?'继续阅读':'核对听力','part',v+(l?'r':'l'))}</div>`;
 openBox('stage',v+' 分册检测 · '+e.title,html,true);mediaUI()
}
function stageAnswer(s,btn){
 const [v,a,b]=s.split('.'),idx=Number(a),off=idx>=5?5:0,answers=state.exams[v],e=checkpoint(v);
 if(answers.slice(off,off+5).every(Number.isInteger))return;
 answers[idx]=Number(b);save();
 const block=btn.closest('.stagequestion');
 for(const x of $$('.choice',block)){x.classList.toggle('picked',x===btn);x.setAttribute('aria-pressed',x===btn)}
 const [n,k]=resultFor(e);
 $('.dialoginner>.flex b').textContent='已答 '+n+' / 10';
 if(answers.slice(off,off+5).every(Number.isInteger)){
   stageOpen(v,off?'r':'l');
   toast('本组答完了，请向下核对中文和解析。')
 }
 const node=$('.challenge .stageitem');if(node&&e.n===day)node.outerHTML=stageStart(e);
}
function stageRepeat(vt){
 const off=vt[2]==='l'?0:5,v=vt.slice(0,2);
 openBox('stageAgain','重做'+v+(off?'阅读':'听力'),`<p>这 5 道题会清空。另一组和每日练习都保留。</p><div class="row">${bt('part','取消','ghost',vt)+bt('stageReset','确定重做','primary',vt)}</div>`)
}
function stageReset(vt){const off=vt[2]==='l'?0:5,v=vt.slice(0,2);state.exams[v].fill(null,off,off+5);save();stageOpen(v,vt[2]);const node=$('.challenge .stageitem');if(node&&checkpoint(v).n===day)node.outerHTML=stageStart(checkpoint(v))}

// Controls and keyboard shortcuts
const act={
 stage:v=>stageOpen(v),stageListen:(v,b)=>speak(clipSet(checkpoint(v.slice(0,2)),v[2]),b),part:v=>stageOpen(v.slice(0,2),v[2]),stageAns:stageAnswer,stageRepeat,stageReset,
 lesson:v=>openLesson(+v),jump:v=>jumpLesson(+v),mp3:lessonMp3,
 home:()=>move(day),toc:()=>{vol=current().v;openBox('toc','课程目录',contents())},
 vol:v=>{vol=v;if(panel==='toc')openBox('toc','课程目录',contents());else $('#toc').innerHTML=contents()},
 day:v=>move(+v),step:v=>move(day+(+v)),tab:v=>{if(tab!==+v||modal.open)move(day,+v)},
 x:closeBox,map:mapView,more,about,abc:()=>alphaView(),alphabet:v=>alphaView(+v),search,review:v=>review(v||'wrong'),
 say:(v,b)=>speak(v,b),pause,stop,speed,playText:(v,b)=>speak(clipSet(current(),v),b),pairPlay:(v,b)=>speak(book.pairs[+v],b),listPlay:(v,b)=>speak(current().w.map(w=>w[0]),b),
 script:v=>{transcript[v]=!transcript[v];$('.material').outerHTML=textPanel(v);mediaUI()},
 reveal:v=>{const shown=$('.translation .lines');reveal[v]=!shown;$('#fulltext').innerHTML=translation(v);mediaUI()},
 star:v=>{
  const active=!state.marks[v];if(active)state.marks[v]=true;else delete state.marks[v];
  save();$$('[data-a="star"]').filter(b=>b.dataset.v===v).forEach(b=>b.outerHTML=star(v));
  if(panel==='review'&&localReview==='star')review('star');
  toast(active?'已加入收藏':'已移出收藏')
 },
 master:v=>{if(state.mastered[v]){delete state.mastered[v];delete state.cards[v];save()}else remember(v,true);updateWordMarks()},
 spoken:(v,b)=>{if(state.spoken[v])delete state.spoken[v];else state.spoken[v]=true;save();b.innerHTML=state.spoken[v]?icon('ok')+'已练过':'标记口头练习完成'},
 hideCN:()=>{hideCN=!hideCN;$('#sheet').innerHTML=vocab();mediaUI()},
 showCN:(v,b)=>{b.outerHTML=`<p class="meaning">${esc(item(v)[1])}</p>`},
 locate:v=>{const [n,t,i]=v.split(':').map(Number);move(n,t);if(t===1){const w=i<20?$('#word'+i):$('.support');if(w){if($('details',w))$('details',w).open=true;w.scrollIntoView({block:'center'});w.classList.add('target')}}},
 flash:()=>makeFlash(),flip:()=>{flash.back=!flash.back;drawCard()},cardStep:v=>cardStep(+v),
 shuffle:()=>{flash.ids=sh(flash.ids);flash.at=0;flash.back=false;drawCard()},
 reverse:()=>{flash.reverse=!flash.reverse;flash.back=false;drawCard()},grade:v=>grade(v==='1'),againList:()=>makeFlash([...flash.again],'再练一次'),
 revCards:v=>makeFlash(sh(v==='star'?saved('marks'):due()),v==='star'?'收藏词复习':'间隔复习'),
 dict:startDict,dictNext:()=>{dictation.i++;dictation.result=null;drawDict()},dictPlay:(v,b)=>speak(item(dictation.ids[dictation.i])[0],b),
 dictCheck:()=>dictCheck(),dictSkip:()=>dictCheck(true),wrongDict:()=>makeFlash(dictation.wrong,'听写复习'),
 mix:v=>mix(+v),mixPick:v=>mixPick(+v),mixNext:()=>{study.i++;study.ans=null;study.opts=null;drawTest()},wrongMix:()=>makeFlash(study.wrong,'两天合练复习'),
 answer:v=>{const [id,i]=v.split(':');submit(id,+i)},
 tile:v=>{const [id,i]=v.split(':');const seq=drafts[id]??=[];if(!seq.includes(+i))seq.push(+i);refreshQ(id,false)},
 removeTile:v=>{const [id,i]=v.split(':');drafts[id].splice(+i,1);refreshQ(id,false)},
 checkOrder:id=>{const q=qa(id);if(drafts[id]?.length===q.o.length)submit(id,drafts[id].map(i=>q.o[i]).join(' '))},
 clearOrder:id=>{delete drafts[id];refreshQ(id,false)},retry,wrong:focusQuestion,
 redoTab:()=>openBox('redo','重做本组练习',`<p>清除第 ${day} 天「${tabs[tab]}」已选的答案，其他练习和收藏保留。</p><div class="row">${bt('x','取消','ghost')+bt('redoYes','重做本组','primary')}</div>`),
 redoYes:()=>{closeBox();redo()},
 resetDay:()=>openBox('reset','重做第 '+day+' 天',`<p>清除这一天的练习答案，保留收藏、错题和其他天的记录。</p><div class="row">${bt('x','取消','ghost')+bt('resetYes','确定重做','primary')}</div>`),
 resetYes:()=>{for(let i=0;i<30;i++){delete state.ans[keyFor(day,i)];delete drafts[keyFor(day,i)]}move(day)},
 export:()=>{save();download('首尔大初级_个人学习记录.json',JSON.stringify(state),'application/json')},
 import:()=>{$('#restore').value='';$('#restore').click()},
 accept:()=>{if(!pending)return;state=pending;pending=null;drafts={};move(state.day,state.tab);toast('学习记录已导入')},
 saveTSV:exportCards,print:printLesson
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');
 if(!b||b.disabled)return;
 const fn=act[b.dataset.a];
 if(fn)fn(b.dataset.v,b)
});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target===document.getElementById('typing')){if(e.key==='Enter'&&!dictation.result){e.preventDefault();dictCheck()}return}
 if(panel==='flash'&&modal.open&&flash){
    const fn={' ':()=>act.flip(),ArrowLeft:()=>cardStep(-1),ArrowRight:()=>cardStep(1),r:()=>speak(item(flash.ids[flash.at])[0]),R:()=>speak(item(flash.ids[flash.at])[0])}[e.key];
    if(fn){e.preventDefault();if(!e.repeat)fn()}
 }
});
document.addEventListener('input',e=>{if(e.target.id==='find')findWords(e.target.value)});
$('#restore').addEventListener('change',e=>importData(e.target.files[0]));
modal.addEventListener('cancel',()=>{stop();panel=''});
modal.addEventListener('close',()=>{if(modal.open)return;panel='';stop();flash=null;study=null;dictation=null;pending=null;body.replaceChildren();updateWordMarks()});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeBox()}});
window.addEventListener('pagehide',stop);
window.addEventListener('storage',e=>{if(e.key===STORE&&e.newValue)warn('另一个窗口更新了本书的记录。请刷新后再继续，避免覆盖。')});
render(false);
})().catch(()=>{
 const error=document.getElementById('notice');
 error.textContent=location.protocol==='file:'?'请打开完整离线包里的 HTML。仓库源码需要通过本地 HTTP 服务访问。':'课程没有完整加载。请检查网络后刷新，或下载完整离线包。';
 error.hidden=false;
 const t=document.getElementById('load-label');if(t)t.textContent='韩语初级备考本';
});
