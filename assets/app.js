'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const {c:chapters,v:volumes}=BOOK, main=$('#main'), head=$('#head'), panel=$('#panel');
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const paths={
 lantern:'M12 2v2M8 4h8M7 7h10l2 3v5l-2 3H7l-2-3v-5zM9 20h6m-3 0v2M10 7l-1 5 1 6m4-11 1 5-1 6',
 sound:'M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4',
 arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',up:'M12 20V4m-6 6 6-6 6 6',down:'M5 9l7 7 7-7',
 search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 16l5 5',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.8 1.8m12.4 12.4L20 20M4 20l1.8-1.8M18.2 5.8 20 4',
 moon:'M20.8 15a9.4 9.4 0 0 1-11.9-12A9.44 9.44 0 1 0 20.8 15z',x:'M5 5l14 14M5 19 19 5',menu:'M3 5h18M3 12h18M3 19h18',list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1zm0 0v14',text:'M3 19 9 4l6 15M5 14h8m3-3c2-1 5-1 5 2v6m0-5c-8 0-5 8 0 4',save:'M5.5 3.5h13v17L12 16l-6.5 4.5z',play:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zm-12-4 6.5 4-6.5 4z',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4', check:'M4 12l5 5L20 6', map:'m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15'
};
function ico(k){return `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`}
function btn(act,ic,label,cls=''){return `<button class="icon ${cls}" type="button" aria-label="${label}" title="${label}" data-do="${act}">${ico(ic)}</button>`}
let persistent=true;
const storeKey='song17.v2.';
function get(k,d){try{return JSON.parse(localStorage.getItem(storeKey+k))??d}catch{persistent=false;return d}}
function put(k,x){try{localStorage.setItem(storeKey+k,JSON.stringify(x))}catch{persistent=false}}
let pos=get('place',null),saved=get('marked',[]),read=get('read',{}),size=get('size',21),skin=get('skin','paper'),face=get('face','song');
let view='',cur=null,busy=true,activeVol=0,delay,saveTimer,generation=0,clean=()=>{};
function stylePage(){
  document.documentElement.dataset.skin=skin;
  document.documentElement.style.setProperty('--size',size+'px');
  document.documentElement.dataset.face=face;
}
stylePage();
function say(t){let n=$('#notice');n.textContent=t;n.classList.add('show');clearTimeout(delay);delay=setTimeout(()=>n.classList.remove('show'),2100)}
const navs=[['toc','全书目录'],['map','白沙河图'],['lab','诸渡灯谱'],['film','短片放映'],['notes','书后记']];
const num=n=>String(n).padStart(2,'0'),link=i=>'#read/'+(i+1);
const navLinks=()=>navs.map(([k,t])=>`<a href="#${k}" ${view===k?'aria-current="page"':''}>${t}</a>`).join('');
function updateHead(){
 let inRead=cur!==null;
 head.innerHTML=`<div class="row wrap"><a href="#home" class="brand"><img src="assets/mark.svg" width="35" height="35" alt=""><span>持通原入宋</span></a>
 ${inRead?`<a class="location" href="${link(cur)}">第${chapters[cur].num}章<span>　${chapters[cur].t}</span></a>`:`<nav>${navLinks()}</nav>`}
 <div class="tools">${view==='film'?'':listenControl()}${inRead?`<button class="showlist" data-do="toc">${ico('list')}<span>目录</span></button>`:''}${btn('search','search','搜索全书',inRead?'hide-sm':'')}${inRead?btn('save','save','保存当前位置')+btn('size','text','阅读设置'):''}${btn('theme',skin==='night'?'sun':'moon',skin==='night'?'日间模式':'夜间模式')}${btn('menu','menu','打开导航','burger')}</div></div>${inRead?'<div id="progress"></div>':''}`;
 scrollHead();
}
function scrollHead(){head.classList.toggle('over',view==='home'&&window.scrollY<28)}
const motif=()=>'<i class="signal" aria-hidden="true">'+Array.from('10001110',b=>`<i class="b${b}"></i>`).join('')+'</i>';
const jump=()=>pos?`${link(pos.i)}/resume`:link(0);
function cont(){return pos?`<a class="return" href="${jump()}">${ico('book')} 续读《${chapters[pos.i].t}》${ico('arrow')}</a>`:''}
function footer(){
 return `<footer class="wrap end"><a class="brand" href="#home"><img width="31" height="31" alt="" src="assets/mark.svg">持通原入宋</a>
 <div class="endlinks"><a href="#notes">书后记</a><a download="第十七道军令.epub" href="assets/book.epub">下载 EPUB</a><a download="第十七道军令.md" href="assets/book.md">下载原稿</a><button data-do="top">回到顶部 ${ico('up')}</button></div></footer>`
}
function chaprow(c){
 let status=pos?.i===c.idx?'here':read[c.idx]>=.98?'done':'';
 return `<a class="chapter ${status}" href="${link(c.idx)}"><span>${num(c.idx+1)}</span>${c.t}${status?`<small>${status==='here'?'在读':ico('check')}</small>`:ico('arrow')}</a>`
}
function home(){
 let meta=BOOK.n.toLocaleString('zh-CN');
 let hero=`<section class="hero"><canvas aria-hidden="true" class="riverlight"></canvas><div class="wrap"><div class="intro">
 <div class="overline"><i></i>长篇小说<span>·</span>六卷二十四章</div>
 <h1>第十七道军令<span class="seal">全本</span></h1>
 <p>“照灯谱，断桥！”<br>话一出口，许砚就后悔了。<br>他忘了，陆都头手里还有一枚棋子。</p>
 <div class="actions"><a class="primary" href="${jump()}">${pos?'继续阅读':'开始阅读'} ${ico('arrow')}</a><button class="takewatch" aria-haspopup="dialog" data-do="bridge">${ico('lantern')}你来守桥</button></div>
 ${pos?`<a href="${jump()}" class="last">上回读到 · 第${chapters[pos.i].num}章　${chapters[pos.i].t}　${Math.round(pos.r*100)}%</a>`:''}
 </div><a class="trailer" href="#film">${ico('play')}《第八拍》 <small>04:40</small></a></div></section>`;
 let toc=`<section class="wrap catalogue" id="toc"><div class="heading"><h2>全书目录</h2><span class="counts">${meta} 字</span><button data-do="marks">${ico('save')}我的书签${saved.length?' · '+saved.length:''}</button></div>
 <div class="columns">${volumes.map((v,i)=>`<section class="volume">
 <a href="${link(i*4)}" class="plate"><img src="assets/vol${i+1}.webp" alt="${v.alt}" ${i>1?'loading="lazy"':''}><div><span>卷${v.seal}</span><h3>${v.t}</h3></div></a>
 <div class="chaplist">${chapters.slice(i*4,i*4+4).map(chaprow).join('')}</div>
 </section>`).join('')}</div></section>`;
 return hero+toc+footer()
}
function page(label,name,desc,body,cls=''){
 return `<article class="wrap subpage ${cls}"><div class="introline">${label}${motif()}</div><h1>${name}</h1><p class="lead">${desc}</p>${body}<div class="footnav"><a href="#toc">${ico('back')} 返回目录</a>${cont()||`<a href="#read/1">从头读起 ${ico('arrow')}</a>`}</div></article>`+footer()
}

// Keep a reader's bookmarks anchored when a scene has been expanded.
function carryBookmarks(){
 if(get('revision',0)>=3)return;
 const ranges={"0":[[22,22,4]],"5":[[71,71,4]],"6":[[56,56,6]],"7":[[41,43,11],[65,65,12]],"8":[[7,7,1],[60,60,5]],"9":[[60,60,3]],"10":[[34,34,1]],"11":[[15,18,4],[20,24,14],[27,29,3],[31,31,2]],"14":[[51,51,9]],"15":[[24,32,19],[40,42,5],[58,61,12],[64,64,1]],"18":[[73,80,15]],"19":[[44,44,5]],"20":[[15,15,1],[20,20,10]],"21":[[54,56,7]],"22":[[48,48,4]],"23":[[14,14,8],[55,54,11]]};
 function remap(x){
  if(!x||x.j<0||!ranges[x.i])return x;
  let j=x.j,shift=0;
  for(const [a,z,count] of ranges[x.i]){
   if(j<a)break;
   if(j<=z){j=a+Math.min(j-a,count-1);break}
   shift+=count-(z-a+1)
  }
  j=Math.min(chapters[x.i].p.length-1,j+shift);
  return {...x,j,...(x.k?{k:x.i+'-'+j}:{})}
 }
 pos=remap(pos);saved=saved.map(remap);
 put('place',pos);put('marked',saved);put('revision',3)
}
carryBookmarks();

const crossings={
 3:{at:'那只粗糙的左手就搁在纸上',place:'雁回桥 · 守桥棚',title:'斧已举起，你怎么下令？',
    clue:'白子记亮，黑子记暗。第六拍被烟遮了，第八颗子扣在陆都头手里。除去看不见的地方，至多容许再错一拍。',
    ask:['断桥','留桥','请他摊手'],
    reply:['你把第四拍翻成了白。可在他摊手前，留桥那一行也只差一颗。','你押中了。可在他摊手前，断桥那一行也只差一颗。','你等来了最后一份凭据。'],
    end:'第八拍是黑子。先空着第六拍，留桥只差第七拍。若要断桥，第四、第八两拍就得同时看错。照约定，留桥。'},
 11:{at:'“像不像？”身边有人问。',place:'白沙河 · 东汊',title:'只听清一声锣，放不放船？',
    clue:'一船人要搬家。对面雾里好像响了止船号，守鼓人已经为这一个“像”白跑了六回。',
    ask:['放船','先扣缆绳','先回止船号'],
    reply:['你让这家人赶上了时辰。可船一过石岸的水痕，等听清第二遍，撑篙也未必停得住。','你给自己争得了一次复听的工夫。先把眼前的船扣住，等听准了，再把消息送回对岸。','你让对岸以为这头已听准了。眼前的船缆还没扣住，你的回鼓也可能盖过第二趟来声。'],
    end:'扣船和回鼓，可以用两道不同的门槛。'},
 17:{at:'“旧埠两字，落在哪儿？”',place:'澄州 · 八本灯簿',title:'船去错了地方，先查哪里？',
    clue:'总楼、青石、鹭汀、芦湾，四处收发都记着同样的八拍。船先去了旧埠，等船的人却在新洲。',
    ask:['重验八拍','查过汛文书','寻芦湾当值人'],
    reply:['再算一遍，灯号还是“芦湾留”。八拍里找得到渡名，找不到船要靠的石阶。','蓝布包角的文书里写着“先取旧埠”。这是汛前踏勘所得，昨夜的水已经改了路。','你想找最早看见人往哪里去的人。还得问一句，他看见了，能不能把话送回去？'],
    end:'要查清这趟船，还得把发令时用的旧图和当夜的河岸摆在一起。'},
 22:{at:'一根扁担，横在了正当中。',place:'州城总楼 · 再问雁回',title:'这回，谁先开口？',
    clue:'北岸车马等着过桥。上游缺了堤，北汊也漫了水。雁回桥上看得见的事，城里隔着一座山。',
    ask:['先发留令','先发断令','先问桥头'],
    reply:['桥板能多通一阵。可若北汊来了失舵的船，等城里听见消息，桥口还来得及让开吗？','你给水上的船留了路。可若北汊没有船，谁替被截在北岸的人找路？','你肯把这一轮灯让出去。渡口要先等到问灯，城里也得等完回报，车马都会为这一问多等一阵。'],
    end:'这回，先得决定谁能开口，才轮得到那八拍。'}
};
const judgments=get('judgments',{});
for(const [id,s] of Object.entries(crossings)){
 const pp=chapters[id].p;
 s.at=pp.findIndex(t=>t.includes(s.at));
 s.next=s.at+1;
 while(pp[s.next]==='***')s.next++;
 s.portion=pp.slice(0,s.next).join('').length/pp.join('').length
}
function tokens(seq,seen=''){
 const desc={'0':'黑','1':'白','?':'未看清','·':'未揭晓'};
 return `<span class="stones" role="img" aria-label="${Array.from(seq,b=>desc[b]).join('、')}">${Array.from(seq,(b,n)=>`<i class="${b==='1'?'ivory':b==='0'?'ebony':b==='?'?'missing':'closed'}${seen[n]&&seen[n]!=='?'&&seen[n]!==b?' mismatch':''}" aria-hidden="true">${b==='?'?'?':b==='·'?'封':''}</i>`).join('')}</span>`
}
function evidence(i,open){
 if(i===3)return `<div class="witness pieces"><div>实收 ${tokens(open?'10001?00':'10001?0·')}</div><div>留桥 ${tokens('10001110',open?'10001?00':'')}</div><div>断桥 ${tokens('10011001',open?'10001?00':'')}</div>${open?'<small>朱圈标出与实收不合的棋子</small>':''}</div>`;
 if(i===11)return '<div class="witness drums"><span>咚</span><span>咚咚</span><span>锵</span><small>数到五，再敲一遍</small></div>';
 if(i===17)return `<div class="witness bookline"><div>四楼同记</div>${tokens('10100101')}<b>芦湾留</b></div>`;
 return `<div class="witness bookline"><div>朱簿待发</div>${tokens('10001110')}<b>雁回留</b></div>`
}
function moment(i,pick,preview=false){
 const s=crossings[i],answered=Number.isInteger(pick)&&pick>=0&&pick<3;
 const echo=i===22&&Number.isInteger(judgments[3])?`<div class="echo">当初在守桥棚，你选了“${crossings[3].ask[judgments[3]]}”。</div>`:'';
 const inner=answered?`<div class="ruling" tabindex="-1"><strong>你选了「${s.ask[pick]}」</strong>${s.reply[pick]}${s.end}</div>`:
   `<div class="verdict">${s.ask.map((t,j)=>`<button data-rule="${j}">${t}</button>`).join('')}</div>`;
 if(pick==='skip')return `<button class="revisit" data-rule="retry">${ico('lantern')}回到${s.place.split(' · ')[0]}做一次选择</button>`;
 return `<div class="momenthead"><span>${ico('lantern')}${s.place}</span><small>${preview?(view==='film'?'课堂推演':'试读'):'你来定夺'}</small></div>
   <h2>${s.title}</h2>${!answered?echo+'<div class="clue">'+s.clue+'</div>':''}
   ${evidence(i,answered)}${inner}
   <div class="follow">${answered?'<button data-rule="retry">重新选</button>':'<span>选择不改变原作结局</span>'}
   ${preview?(answered?`<button data-rule="enter">读这一幕 ${ico('arrow')}</button>`:(view==='film'?'<button data-do="close">回到短片</button>':'<button data-do="close">回到封面</button>')):
    `<button data-rule="${answered?'more':'skip'}">${answered?'看他们怎么做':'直接读下去'} ${ico('arrow')}</button>`}</div>`
}
function bridgeTrial(){
 if(view==='film')$('video')?.pause();
 showDialog('第八拍',`<aside class="crossing" data-id="3" data-preview="yes">${moment(3,null,true)}</aside>`)
}
function storyText(c,atEnd){
 const items=c.p.map((p,j)=>p==='***'?'<div class="break">'+motif()+'</div>':`<p id="p${j}" data-p="${j}"${atEnd&&j===c.p.length-1?' class="letter"':''}>${atEnd&&j===c.p.length-1?esc(p).replace('这一封，','<br>这一封，'):esc(p)}</p>`);
 const i=c.idx,s=crossings[i];
 if(s&&s.at>=0)items.splice(s.at+1,0,`<aside class="crossing" id="choice" data-id="${i}">${moment(i,judgments[i])}</aside>`);
 return items.join('')
}
function holdStory(anchor,resuming){
 const s=crossings[cur];
 if(!s||s.at<0||judgments[cur]!=null)return;
 const target=resuming?pos.j:anchor?.startsWith('p')?Number(anchor.slice(1)):-1;
 if(target>s.at){$('#choice').innerHTML=moment(cur,'skip');return}
 $('.reader').classList.add('waiting')
}
function choose(el){
 const box=el.closest('.crossing'),i=Number(box.dataset.id),s=crossings[i],preview=!!box.dataset.preview;
 const rule=el.dataset.rule;
 if(rule==='enter'){
  judgments[i]=Number(box.dataset.chosen);put('judgments',judgments);
  panel.close();location.hash=link(i)+'/p'+s.at;return
 }
 const toText=rule==='skip'||rule==='more';
 if(rule!=='more'){
  const pick=rule==='retry'?null:rule==='skip'?'skip':Number(rule);
  if(Number.isInteger(pick))knock();
  if(preview)box.dataset.chosen=pick;
  else{
   judgments[i]=pick;put('judgments',judgments);
   $('.reader').classList.toggle('waiting',pick===null)
  }
  box.innerHTML=moment(i,pick,preview)
 }
 let mark=toText?$('#p'+s.next):box.querySelector('.ruling')||box.querySelector('.verdict button');
 if(toText)mark.tabIndex=-1;
 mark?.focus({preventScroll:true});
 if(preview){$('#inner').scrollTop=0;return}
 if(toText)mark.scrollIntoView({block:'start'});
 else box.scrollIntoView({block:box.offsetHeight+head.offsetHeight+40<innerHeight?'center':'start'});
 onScroll();remember()
}
function readingFraction(){
 const start=$('.prose').offsetTop-head.offsetHeight-18;
 const limit=$('.reader.waiting')?crossings[cur].portion:1;
 return limit*Math.max(0,Math.min(1,(scrollY-start)/Math.max(1,$('.fin').offsetTop-innerHeight+80-start)))
}

let listening=false,breeze,wood;
function listenControl(){
 const t=listening?'关闭桥头夜声':'开启桥头夜声';
 return `<button class="icon hear" data-do="sound" title="${t}" aria-label="${t}" aria-pressed="${listening}">${ico('sound')}</button>`
}
function audioState(){
 const ctrl=$('.hear');
 if(ctrl&&ctrl.getAttribute('aria-pressed')!==String(listening))ctrl.outerHTML=listenControl();
 if(!breeze)return;
 if(!listening||document.hidden||view==='film'){breeze.pause();wood.pause();return}
 if(breeze.paused)breeze.play().catch(e=>{
  if(e.name==='AbortError'||document.hidden||view==='film')return;
  listening=false;audioState();say('暂时无法播放。仍可照常阅读。')
 })
}
function toggleNight(){
 if(!breeze){
  breeze=new Audio('assets/night.mp3');breeze.loop=true;breeze.volume=.34;
  wood=new Audio('assets/wood.mp3');wood.volume=.62;
 }
 listening=!listening;audioState();$('.hear')?.focus({preventScroll:true});
 say(listening?'桥头夜声已开启 · 夜风与木拍':'桥头夜声已关闭')
}
function knock(){
 if(listening&&wood&&!document.hidden&&view!=='film'){wood.currentTime=0;wood.play().catch(()=>{})}
}
function quietPage(){breeze?.pause();wood?.pause()}
document.addEventListener('visibilitychange',audioState);
window.addEventListener('pagehide',quietPage);
window.addEventListener('pageshow',e=>{if(e.persisted)audioState()});

// The coordinates below follow the painted lamps and the two stretches of moonlight.
function lamplight(){
 const cv=$('.riverlight'),ctx=cv?.getContext('2d');
 if(!ctx||!window.IntersectionObserver||!window.ResizeObserver)return;
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 let w,h,ratio,xoff,yoff,frame=0,last=0,visible=false;
 function sizeCanvas(){
  w=cv.clientWidth;h=cv.clientHeight;
  if(!w||!h)return;
  const small=matchMedia('(max-width:720px)').matches;
  const d=Math.min(1.45,devicePixelRatio||1);
  cv.width=Math.ceil(w*d);cv.height=Math.ceil(h*d);
  ratio=small ? .67*h/846:Math.max(w/1860,h/846);
  xoff=(w-1860*ratio)*(small ? .84:matchMedia('(max-width:1100px)').matches ? .58:.5);
  yoff=small?0:(h-846*ratio)/2;
  ctx.setTransform(ratio*d,0,0,ratio*d,xoff*d,yoff*d);
  paint(0)
 }
 function glow(x,y,r,alpha){
  const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,`rgba(255,227,133,${alpha})`);
  gradient.addColorStop(.35,`rgba(255,157,52,${alpha*.58})`);
  gradient.addColorStop(1,'rgba(239,117,28,0)');
  ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 const lights=[[1701,149,124],[1718,332,100],[1052,321,44],[661,148,23],[880,214,21],[1381,201,23],[1435,255,21],[694,549,25],[788,521,18],[857,501,15],[909,490,14],[991,469,10],[1019,389,14]];
 const reflections=[ [827,396,111,44,69], [823,568,69,49,42], [785,588,48,16,20], [904,531,46,15,22],[981,492,49,11,15],[1011,480,41,12,16] ];
 function paint(t){
  if(!w||!h)return;
  ctx.clearRect(-xoff/ratio,-yoff/ratio,w/ratio+2,h/ratio+2);
  ctx.globalCompositeOperation='lighter';
  lights.forEach(([x,y,r],i)=>{
   const f=.62+.23*Math.sin(t*(2.12+i*.09)+i*7)+.09*Math.cos(t*6.33+i)+.06*Math.sin(t*12+i);
   glow(x,y,r*(.90+.16*f),f*(i<2 ? .44:.56))
  });
  reflections.forEach(([x,y,depth,spread,count],j)=>{
   const cool=j<2;
   for(let k=0;k<count;k++){
    const a=k*4.459+j*.77,phase=t*(.82+.44*Math.cos(k*9))+a;
    const v=(k+.5)/count;
    const cx=x+Math.cos(17.204*k+j*3)*spread*.93+Math.sin(phase)*6;
    const cy=y+v*depth+Math.cos(phase*1.5)*1.8;
    const width=(cool?10:4)*(1.1+Math.sin(phase*.87))*(.55+v*.45);
    const alpha=(.14+.13*Math.sin(phase*2.83))*(.68+.32*Math.cos(a));
    ctx.fillStyle=cool?`rgba(211,234,246,${alpha})`:`rgba(252,175,80,${alpha*1.21})`;
    ctx.fillRect(cx-width*.5,cy,width,.65+.68*v)
   }
  })
 }
 function tick(now){
  if(now-last>58){paint(now*.001);last=now}
  frame=requestAnimationFrame(tick)
 }
 function check(){
  cancelAnimationFrame(frame);
  if(!visible||document.hidden)return;
  if(calm.matches)paint(0);
  else frame=requestAnimationFrame(tick)
 }
 const obs=new IntersectionObserver(e=>{visible=e[0].isIntersecting;check()});
 const ro=new ResizeObserver(sizeCanvas);
 ro.observe(cv);obs.observe(cv);
 document.addEventListener('visibilitychange',check);calm.addEventListener('change',check);
 return ()=>{cancelAnimationFrame(frame);ro.disconnect();obs.disconnect();calm.removeEventListener('change',check);document.removeEventListener('visibilitychange',check)}
}


function reader(i){
 const c=chapters[i],v=volumes[c.v],atEnd=i===23;
 return `<article class="reader">
 <div class="bookhead">
 <a class="vlabel" href="#toc">卷${v.seal}　${v.t}</a>
 <h1><span>第${c.num}章</span>${c.t}</h1>
 <div class="meta">${c.n.toLocaleString('zh-CN')} 字　·　约 ${Math.ceil(c.n/420)} 分钟</div></div>
 ${i%4===0?`<img class="scene" src="assets/vol${c.v+1}.webp" alt="${v.alt}">`:''}
 <div class="prose">${storyText(c,atEnd)}</div>
 <div class="fin">${motif()}${atEnd?'<strong>（全书完）</strong>':''}</div>
 <nav class="turn"><a href="${i?link(i-1):'#toc'}">${ico('back')} ${i?`上一章<span>　${chapters[i-1].t}</span>`:'全书目录'}</a>
 <a href="${atEnd?'#notes':link(i+1)}">${atEnd?'读书后记':`下一章<span>　${chapters[i+1].t}</span>`} ${ico('arrow')}</a></nav>
 <a class="postlab" href="#lab/${c.v+1}">${ico('book')} 卷${v.seal} · ${labs[c.v].title} ${ico('arrow')}</a>
 </article>`+footer()
}
function film(){
 return page('卷壹 · 雁回桥','短片放映','《第八拍》　4 分 40 秒　·　第一卷的另一种讲法，含本卷结局。',
 `<video controls playsinline preload="metadata" poster="assets/poster.webp" src="assets/film.mp4" aria-label="短片第八拍">请直接打开下方视频文件。</video>
 <div class="filmrow"><a href="assets/signal.html">${ico('play')}上台演示灯号</a><a href="assets/film.mp4" download="持通原入宋·第八拍.mp4">${ico('download')}保存短片</a></div>
 <div class="aside"><h2>请全班守一次桥</h2><p>放到 <button class="seek" data-do="pauseat">02:24</button> 暂停，让同学各自写下收到的七拍。点开 <button class="seek" data-do="bridge">守桥棋盘</button>，请全班在断桥、留桥和请他摊手之间投一次票。关掉棋盘，接着看陆都头怎么做。</p><p>短片保留课堂收尾。小说从这里分岔，继续写灯路铺向其余七渡的事。</p><a href="#read/5">从第二卷接着读 ${ico('arrow')}</a></div>`,'cinema')
}
function notes(){return page('卷外 · 创作手记','书后记','关于一枚没看清的棋子，一张画漏了的图。',`
<div class="essay">
<p>如果回宋朝只能带一样东西，通信工程的学生该带什么？我想了很久，替许砚挑了一道做错的题。</p>
<p>错在第六拍。隔着河，灯光让烟一遮，记数的人顺手放了枚黑子。桌子上忽然多出了一件他没见过、却敢拿给别人看的东西。我很想知道，假如这一步有人拦住了，假如他们当真能把每一拍都传得分毫不差，河对岸的人就能放心了吗？</p>
<p>于是有了后面的五卷。方六得找饭吃，阿禾开门就欠着铺租，陈推官得算账，冬生站在白沙河最后一道弯上。他们每人都能往黑板上添一笔。那根从左画到右的线，到了纸边，还有人等着开口。</p>
<h2>史料所及</h2>
<p>澄州、白沙河八渡、书中人物、灯路制度和《诸渡灯谱》均为虚构。以下几处史料给了故事落脚的地方。书中的八拍码、盲听数据和通话规约，都是为这次课堂创作设计的。</p>
<ol><li><a href="https://zh.wikisource.org/zh-hans/夢粱錄/卷10" target="_blank" rel="noopener noreferrer">吴自牧《梦粱录》卷十 · 防虞巡警 ↗</a><p>临安望楼发现火情，可以昼举旗、夜悬灯指示方位。小说借了这个点子，延伸出有节拍的双灯。</p></li>
<li><a href="https://www.shidianguji.com/book/SK1847/chapter/1l9npe2r26rrj" target="_blank" rel="noopener noreferrer">沈括《梦溪笔谈》卷十一 ↗</a><p>步递、马递和急脚递各有用途。书里方六的差事、路程、脚钱和澄州试跑的结果，均按情节另拟。</p></li>
<li><a href="https://journal-s.scnu.edu.cn/article/id/72a4983c-63a2-4606-aebb-b01c5a7f7a05?viewType=HTML" target="_blank" rel="noopener noreferrer">《南宋刻书家陈起事迹考辨》 ↗</a><p>南宋临安书坊的刊刻活动为第四卷提供了背景。顾二娘与禾记的书稿出自虚构。</p></li></ol>
<h2>版本与制作</h2>
<p>《通信系统原理》课程创作。故事在原创短片《第八拍》的基础上展开。小说、插画、短片与互动网页均使用了生成式 AI 辅助创作。正文按汉字统计，阅读时间以每分钟约 420 字估算。</p>
<p>标题与内文字体分别取自 <a href="assets/mashanzheng-OFL.txt">Ma Shan Zheng</a> 和 <a href="assets/notoserifsc-OFL.txt">Noto Serif SC</a>，按 SIL Open Font License 1.1 制作字形子集。第四、十二、十八、二十三章各有一处可以停下来做选择。书签、进度和选择只保存在当前浏览器。桥头夜声取自短片的夜风和木拍音轨，默认关闭。</p></div>`,'narrow')}
function showDialog(t,html,small=false){
 $('#ptitle').textContent=t;$('#close').innerHTML=ico('x');$('#inner').innerHTML=html;
 panel.classList.toggle('small',small);
 if(!panel.open)panel.showModal();
 $('#inner').scrollTop=0;
}
function openToc(){
 showDialog('全书目录',`<div class="dialognav"><button data-do="search">${ico('search')} 搜索</button><button data-do="marks">${ico('save')} 书签</button><a href="#home">回封面</a></div>`+volumes.map((v,k)=>`<h3>卷${v.seal}　${v.t}</h3>${chapters.slice(k*4,k*4+4).map(chaprow).join('')}`).join(''));
 $('#inner .here')?.scrollIntoView({block:'center'})
}
function find(){
 showDialog('搜索全书',`<input id="query" type="search" maxlength="60" autocomplete="off" placeholder="输入人名、地名或句子" aria-label="搜索内容">
 <div id="hits"></div>`);
 const q=$('#query'),out=$('#hits');
 function update(){
  let s=q.value.trim(),results=[];
  if(!s){out.innerHTML=`<div class="queries">${['阿禾','方六','雁回桥','灯谱','回灯'].map(x=>`<button data-query="${x}">${x}</button>`).join('')}</div><p class="muted">结果按章节排序，可能含后文情节。</p>`;return}
  for(let c of chapters) [c.t,...c.p].forEach((p,i)=>{
    let n=p.indexOf(s);if(n<0)return;
    let t=(n>20?'…':'')+esc(p.slice(Math.max(0,n-20),n))+'<mark>'+esc(s)+'</mark>'+esc(p.slice(n+s.length,n+s.length+32))+(p.length>n+s.length+32?'…':'');
    results.push(`<a class="result" href="${link(c.idx)}${i?'/p'+(i-1):''}"><small>第${c.num}章　${c.t}</small>${t}</a>`)
  });
  out.innerHTML=`<p class="muted">${results.length?'找到 '+results.length+' 处匹配':'没有找到，换个词试试。'}</p>`+results.join('');
 }
 q.oninput=update; q.focus();update()
}
function locate(){
 if(cur===null)return null;
 let h=head.offsetHeight+18,ps=$$('.prose p').filter(n=>n.getClientRects().length),p=ps.find(p=>p.getBoundingClientRect().bottom>=h)||ps.at(-1);
 let rect=p?.getBoundingClientRect(),r=readingFraction();
 return {i:cur,j:scrollY<10?-1:Number(p?.dataset.p??0),off:rect?(h-rect.top)/rect.height:0,y:scrollY,r:r}
}
function remember(){
 if(cur===null||busy)return;
 pos=locate();put('place',pos);read[cur]=Math.max(pos.r,read[cur]||0);put('read',read)
}
function restore(x){
 const p=$('#p'+x.j);
 if(!p||x.j===-1||x.off< -1){window.scrollTo(0,x.y||0);return}
 const rect=p.getBoundingClientRect();
 scrollBy(0,rect.top+rect.height*x.off-head.offsetHeight-18)
}
function save(){
 let x=locate();if(!x)return;
 let j=Math.max(0,x.j),k=cur+'-'+j;
 if(saved.some(y=>y.k===k)){openMarks();return}
 saved.unshift({i:cur,j,k});put('marked',saved);
 say(persistent?'已存入书签 · 第'+chapters[cur].num+'章':'浏览器限制了存储，仅本次有效')
}
function openMarks(){
 showDialog('我的书签',`<div class="dialognav"><button data-do="toc">${ico('list')}目录</button><button data-do="search">${ico('search')}搜索</button></div>`+(saved.length?saved.map(x=>`<div class="saved"><a class="result" href="${link(x.i)}/p${x.j}"><small>第${chapters[x.i].num}章　${chapters[x.i].t}</small>${esc(chapters[x.i].p[x.j].slice(0,72))}</a><button data-del="${x.k}" aria-label="删除这枚书签">${ico('x')}</button></div>`).join(''):'<p class="muted">暂无书签。在读到喜欢的段落时，点阅读栏的书签图标，就能存下当前位置。</p>'))
}
function settings(){
 showDialog('阅读设置',`<div class="setting">字号<button data-font="-1" aria-label="缩小字号" ${size<=16?'disabled':''}>小</button><output>${size}</output><button data-font="1" aria-label="放大字号" ${size>=30?'disabled':''}>大</button></div><div class="setting">字体
 <button data-face="song" aria-pressed="${face==='song'}">宋体</button><button data-face="sans" aria-pressed="${face==='sans'}">黑体</button></div><div class="setting">纸色${[['paper','书纸'],['white','雪白'],['night','夜读']].map(([v,t])=>`<button data-skin="${v}" aria-pressed="${skin===v}">${t}</button>`).join('')}</div>
 <p class="muted">方向键 ← → 翻章，按 / 搜索。${persistent?'':'此浏览器没有开放本地存储。'}</p>`,true)
}
function adjust(fn){
 const here=locate();fn();stylePage();updateHead();
 if(here)restore(here);
 if(panel.open)settings();
 onScroll()
}
const acts={
 bridge:bridgeTrial,sound:toggleNight,
 theme(){adjust(()=>{skin=skin==='night'?'paper':'night';put('skin',skin)})},
 close:()=>panel.close(),size:settings,search:find,marks:openMarks,save,toc:openToc,
 top(){scrollTo(0,0)},
 menu(){showDialog('持通原入宋',`<nav class="menu"><a href="#home">回封面</a>${navLinks()}<button data-do="search">搜索全书</button><button data-do="marks">我的书签</button></nav>`)},
 pauseat(){let v=$('video');v.pause();const to=()=>{v.currentTime=144;v.scrollIntoView({block:'center'});say('已停在 02:24，等你下令')};if(v.readyState)to();else{v.addEventListener('loadedmetadata',to,{once:true});v.load()}}
};
function onScroll(){
 scrollHead();
 if(cur===null)return;
 const f=$('.fin');
 if(f){
 let fraction=readingFraction();
 $('#progress').style.transform='scaleX('+fraction+')'
 }
 if(!busy){clearTimeout(saveTimer);saveTimer=setTimeout(remember,150)}
}
async function route(){
 const stamp=++generation;
 remember();clean();clean=()=>{};busy=true;clearTimeout(saveTimer);panel.close();
 let [,name='home',a,b]=/^#([a-z]+)(?:\/(\d+))?(?:\/(resume|p\d+))?$/.exec(location.hash)||[];
 cur=name==='read'&&a>0&&a<=24?Number(a)-1:null;
 view=cur!==null?'read':navs.some(([k])=>k===name)?name:'home';
 document.body.dataset.view=view;updateHead();audioState();
 let toBind=()=>{};
 const resuming=cur!==null&&pos?.i===cur&&(b==='resume'||(stamp===1&&!b&&performance.getEntriesByType('navigation')[0]?.type==='reload'));
 if(view==='read'){main.innerHTML=reader(cur);holdStory(b,resuming)}
 else if(view==='film')main.innerHTML=film();
 else if(view==='notes')main.innerHTML=notes();
 else if(view==='lab'){
  activeVol=a>=1&&a<=6?Number(a)-1:0;
  main.innerHTML=labPage(activeVol);toBind=()=>mountLab(activeVol)
 }else if(view==='map'){main.innerHTML=mapPage();toBind=mountMap}
 else {main.innerHTML=home();toBind=lamplight}
 clean=toBind()||(()=>{});
 document.title=(cur!==null?chapters[cur].t+' ｜ ':view==='home'?'':navs.find(([k])=>k===view)[1]+' ｜ ')+BOOK.title;
 main.focus({preventScroll:true});scrollTo(0,0);
 void main.offsetWidth;
 await document.fonts.ready;
 if(stamp!==generation)return;
 if(cur!==null){
  if(resuming)restore(pos);
  else if(b?.startsWith('p')){const p=$('#'+b);p?.scrollIntoView({block:'start'});p?.classList.add('target')}
 }else if(view==='toc'){$('#toc').scrollIntoView()}
 busy=false; onScroll();remember()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a&&a.getAttribute('href')?.startsWith('#')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  if(a.hash==='#main'){e.preventDefault();main.focus();return}
  panel.close();if(a.hash===location.hash){e.preventDefault();route()}return
 }
 const el=e.target.closest('button');
 if(!el)return;
 let d=el.dataset;
 if(d.do)acts[d.do]?.();
 if(d.rule!==undefined)choose(el);
 if(d.query){$('#query').value=d.query;$('#query').oninput()}
 if(d.del){saved=saved.filter(x=>x.k!==d.del);put('marked',saved);openMarks();let b=$('.heading button');if(b)b.innerHTML=ico('save')+'我的书签'+(saved.length?' · '+saved.length:'')}
 if(d.font)adjust(()=>{size=Math.min(30,Math.max(16,size+Number(d.font)));put('size',size)});
 if(d.face)adjust(()=>{face=d.face;put('face',face)});
 if(d.skin)adjust(()=>{skin=d.skin;put('skin',skin)})
});
panel.addEventListener('click',e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
document.addEventListener('keydown',e=>{
 if(panel.open||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||/INPUT|TEXTAREA|SELECT|VIDEO/.test(e.target.tagName))return;
 if(e.key==='/'){e.preventDefault();find();return}
 if(cur===null)return;
 if(e.key==='ArrowLeft'&&cur>0)location.hash=link(cur-1);
 if(e.key==='ArrowRight'&&cur<23)location.hash=link(cur+1);
});
history.scrollRestoration='manual';
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);
window.addEventListener('pagehide',remember);
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
window.addEventListener('hashchange',route);
route();


