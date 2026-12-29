'use strict';
const ferries=['蚌埠口','石滩','南仓','老柳','雁回桥','芦湾','樊家渡','州城总渡'];
function code(k){
 const s=k.toString(2).padStart(4,'0'),[a,b,c,d]=[...s].map(Number);
 const x=s+(a^b^c)+(a^b^d)+(a^c^d);
 return x+([...x].reduce((v,n)=>v^n,0))
}
const words=Array.from({length:16},(_,i)=>code(i));
const dec=i=>ferries[i>>1]+' · '+(i%2?'断':'留');
const labs=[
 {title:'第六拍，算黑还是留空？',sub:'同步、误码与擦除',ch:4,ask:'陆都头摊开左手，最后一枚是黑子。第六拍两盏灯都被烟吞掉，第七拍上灯亮过，下灯看起来是暗的。试着改变每一拍的记录。',why:'上灯给出节拍，下灯亮为 1、暗为 0。这是光的开关键控（OOK）。每八拍携带四位信息，码率为 1/2，起号、回灯与上灯另计。先用前后节拍或本地木拍确认这一格确实存在，才可以记成“？”。连空在哪里都不知道，就要重新起号。',after:'三拍认八渡，第四拍定留断。让第 1、2、3、5 拍，第 1、2、4、6 拍和第 1、3、4、7 拍这三组各有偶数盏亮灯，再用第八拍让整排也为偶数，便得到扩展汉明码 (8,4)。任意两条合法码至少相差四拍。因此，错 e 拍、已知位置空 s 拍时，只要 2e + s < 4，就能保证唯一恢复。界外也可能猜中，却不能保证。',html:lightLab},
 {title:'谁收到了军令？',sub:'逐跳中继与回灯',ch:6,ask:'总楼发出一封去芦湾的信。你可以让雾停在某一段，再逐站送出，看看总楼亲眼见到了什么。',why:'每一站收齐、校验、向上家复诵。上家举稳双灯放行，这一站才继续往下传。假定能看清的一段均一次通过。',after:'回灯只跨一段。总楼亲见的复诵来自青石。想知道芦湾是否收到，得另给芦湾一条把结果送回总楼的路。雾封中途，灯路就停在最后一处收妥的楼，余程仍须交给人。',html:relayLab},
 {title:'雾里，该不该拦船？',sub:'判决门限与两类错误',ch:11,ask:'四十轮蒙听，十六轮真有止船号，另二十四轮没有。守渡人只许说“听准”“像”或“没听出”。你愿意在哪一步扣船？',why:'这里每轮都只看胡娘子的首次判听。图中每一格是一轮，按真相及把握程度归在一起，方便核对。',after:'放宽门限能减少漏报，也会增加误警。若一次漏报的代价大于一次误警的 2.5 倍，在这批试次上，把“像”也算进去的总代价更小。这个数来自故事情境，换了天气、听者或船流密度就得重测。复听还得另外付出等待时间。',html:earLab},
 {title:'一个“接人”值几文？',sub:'前缀码与平均码长',ch:14,ask:'书坊给四种常用的短话排了长短码。把试单换成你自己的生意，看看是省拍还是费拍。',why:'四句定长码分别是 00、01、10、11。换成长短码后，一句的编码都不会成为另一句的开头，连写也能从头逐句分开。',after:'常用短话用短码，冷门短话就会变贵。这套码在试单上的平均码长是 1.75 拍，省的是净荷。上灯、起止号、校验和回灯都要另算。等大家都急着接人，码表就未必划算了。',html:priceLab},
 {title:'八本灯簿，错在哪里？',sub:'传输正确与消息时效',ch:19,ask:'此页涉及第五卷情节。四处灯楼各有一收一发两本簿。先沿着军令从左往右查账，再找找有谁的话没写进正栏。',why:'各站记录按情节提炼。对照灯簿能查出收到的字和发出的字是否一致，无法从中推出消息所指的地点仍然有效。',after:'许砚的灯路只认正式下令与逐站复诵。民用时段停了，芦湾的变化只能写到页边。多加校验位也不能替冬生申请一次发言。',html:logLab},
 {title:'同样八拍，何意？',sub:'回报轮与通信规约',ch:23,ask:'此页涉及终卷。先看灯号，再替收信人核对眼下是哪一轮。灯没换、灯谱没换，同一个码字能说出几种意思？',why:'前三拍认渡口。命令轮第四拍定留断。总楼用两短一长开启回报轮，逐站确认。轮到的渡口用 0 求报，用 1 报如常。两短两长为准报，一长两短收尾。回到命令轮前仍须逐站确认。',after:'用轮次和发信资格区分消息类型，代价是专用时间和等待。详报须获准后再送行、格两组各八拍，十六行乘十六格，至多收纳 256 条约定短语。遇到没刻进谱里的事情，还得请方六走一趟。',html:returnLab}
];
function labPage(k){
 const l=labs[k];
 return page('卷外 · 灯号推演','诸渡灯谱','跟着故事走一遍白沙河。每卷留下一道选择，先动手，再看灯匠的解法。',`
 <nav class="tabs">${labs.map((l,i)=>`<a href="#lab/${i+1}" ${k===i?'aria-current="page"':''}><small>卷${volumes[i].seal}</small>${['收灯','中继','听鼓','短码','查簿','回报'][i]}</a>`).join('')}</nav>
 <div class="labintro"><h2>${l.title}</h2><p>${l.ask}</p></div>
 <div class="box" id="lab"></div>
 <div class="explain"><h3>${l.sub}</h3><p>${l.why}</p><p>${l.after}</p></div>
 <div class="more"><a href="${link(l.ch-1)}">${ico('book')} 对读《${chapters[l.ch-1].t}》</a>${k<5?`<a href="#lab/${k+2}">下一题 ${ico('arrow')}</a>`:'<a href="#notes">书后记 →</a>'}</div>`,'labwrap')
}
function mountLab(i){return labs[i].html($('#lab'))}
function group(list,sel,attr='pick'){return `<div class="choose">${list.map((v,i)=>`<button data-${attr}="${i}" aria-pressed="${i===sel}">${v}</button>`).join('')}</div>`}
function tally(items){return '<div class="tally">'+items.map(([n,t])=>`<span><b>${n}</b>${t}</span>`).join('')+'</div>'}
function bits(s){return `<strong class="binary">${s}</strong>`}
function lightLab(el){
 let row='10001?00';
 el.innerHTML=`<div class="labtop">收灯簿　<small>点击棋子，依次换成白、黑或空</small></div>
 <div class="stones">${Array.from(row,(_,i)=>`<button data-idx="${i}"><small>${i+1}</small><i></i><b></b></button>`).join('')}</div><div class="litresult" aria-live="polite"></div>
 <div class="switches"><button data-s="10001000">第六拍补黑</button><button data-s="10001?00">还原现场</button><a href="assets/signal.html">全屏推演 ${ico('arrow')}</a></div><details class="codes"><summary>查十六道军令，逐拍比对</summary><p>橙色标出和你记录不同的拍，空位不计。右侧数字是相差的拍数。</p><div id="codetab"></div></details>`;
 function upd(){
  el.querySelectorAll('[data-idx]').forEach((b,i)=>{b.dataset.bit=row[i];b.querySelector('b').textContent=row[i];b.setAttribute('aria-label','第'+(i+1)+'拍 '+({'?':'留空',0:'黑',1:'白'})[row[i]]+'，点击切换')});
  let gaps=row.split('?').length-1,dist=words.map(w=>Array.from(row,(b,i)=>b!=='?'&&b!==w[i]?1:0).reduce((a,b)=>a+b,0)),min=Math.min(...dist),ids=dist.map((d,i)=>d===min?i:-1).filter(i=>i>=0);
  let exact=min*2+gaps<4;
  let txt=exact?`<b>${dec(ids[0])}</b>　${bits(words[ids[0]])}<p>若空位外至多错 ${Math.floor((3-gaps)/2)} 拍，只剩这一条合规命令。${row==='10001?00'?'补回第六拍的白子，把第七拍也改成白子。':''}</p>`:`<b>暂缓，重新起号</b><p>${ids.length>1?'有 '+ids.length+' 条同样接近的灯号。':'超出了保证唯一纠正的范围。'}${ids.slice(0,4).map(i=>dec(i)).join('　')}${ids.length>4?'…':''}</p>`;
  el.querySelector('#codetab').innerHTML=words.map((w,i)=>`<div class="word ${dist[i]===min?'nearest':''}"><span>${dec(i)}</span><span>${Array.from(w,(v,j)=>row[j]==='?'?`<i>${v}</i>`:row[j]===v?v:`<em>${v}</em>`).join('')}</span><span>差 ${dist[i]} 拍</span></div>`).join('');
  el.querySelector('.litresult').innerHTML=`<small>留空 ${gaps} 拍　·　距最近的合法灯号差 ${min} 拍（不计空位）</small><div>${txt}</div>`
 }
 el.onclick=e=>{let b=e.target.closest('button');if(!b)return;let i=+b.dataset.idx;row=b.dataset.s||row.slice(0,i)+({'0':'?','?':'1','1':'0'})[row[i]]+row.slice(i+1);upd()};upd()
}
function relayLab(el){
 let fog=2,stage=0,stations=['总楼','青石','鹭汀','芦湾'];
 el.innerHTML=`<div class="labtop">哪一段起雾？</div>${group(['总楼至青石','青石至鹭汀','鹭汀至芦湾','全程晴好'],fog)}<div class="pathline">${stations.map(s=>`<span><i></i>${s}</span>`).join('')}</div><div class="answer" aria-live="polite"></div>
 <div class="switches"><button data-act="reset">重来</button><button data-act="step">送出一程 →</button></div>`;
 function draw(){
  el.querySelectorAll('[data-pick]').forEach((b,i)=>b.setAttribute('aria-pressed',fog===i));
  el.querySelectorAll('.pathline span').forEach((s,i)=>{s.className=(i<=stage?'on':'')+(i===fog&&i<3?' fog':'')});
  el.querySelector('[data-act=step]').disabled=stage>=fog;
  el.querySelector('.answer').innerHTML=`<b>${stage===3?'芦湾收妥。':stage===fog?stations[stage]+'面前起了雾，停止转灯。':'信在'+stations[stage]+'。'}</b><p>${stage?stations[stage-1]+'刚核对过'+stations[stage]+'的回灯。':'此时总楼还没有收到回灯。'}${stage===1?'总楼只能确认青石收妥。':stage>1?'从总楼看，最后一次收到的仍是青石的复诵。':''}</p>`
 }
 el.onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.pick!==undefined){fog=+b.dataset.pick;stage=0}else stage=b.dataset.act==='reset'?0:Math.min(fog,stage+1);draw()};draw()
}
function earLab(el){
 el.innerHTML=`<div class="labtop">扣船条件</div>${group(['只报“听准”','“像”也报'],0)}
 <div class="ears"></div><label class="range">漏报一次的损失相当于误警 <output></output> 次<input aria-label="漏报损失倍数" type="range" min="1" max="10" value="4" step=".5"></label><div class="answer" aria-live="polite"></div>`;
 let k=0,r=el.querySelector('input');
 function draw(){
  let miss=k?1:3,falseA=k?7:2,w=+r.value;
  el.querySelectorAll('[data-pick]').forEach((b,i)=>b.setAttribute('aria-pressed',k===i));
  el.querySelector('.ears').innerHTML=[[16,16-miss,'真号'],[24,falseA,'空轮']].map(([n,m,title],i)=>`<div><small>${title} ${n} 轮</small><span>${Array.from({length:n},(_,j)=>`<i class="${j<m?(i?'error':'hit'):(i?'quiet':'miss')}"></i>`).join('')}</span></div>`).join('')+tally([[16-miss,'命中'],[miss,'漏报'],[falseA,'误警'],[24-falseA,'正确放行']]);
  el.querySelector('output').textContent=w;
  let cost=miss*w+falseA,other=(k?3:1)*w+(k?2:7);
  el.querySelector('.answer').innerHTML=`本次合计损失 <b>${cost}</b>，另一种判法为 ${other}。${cost===other?'两种恰好一样。':cost<other?'按当前估价，你的办法损失更小。':'试试换个条件拦船。'}<p>真号里听准 13、像 2、没听出 1。空轮里听准 2、像 5、没听出 17。每次误警损失记作 1。</p>`
 }
 r.oninput=draw;el.onclick=e=>{const b=e.target.closest('[data-pick]');if(b){k=+b.dataset.pick;draw()}};draw()
}
function priceLab(el){
 let names=['到货','平安','缓发','接人'],codes=['0','10','110','111'],q=[8,4,2,2];
 el.innerHTML=`<div class="labtop">今日试单 <small>每项可调 0 至 24 条</small></div><div class="prices">${q.map((n,i)=>`<div>${names[i]} ${bits(codes[i])}<button data-inc="-1" data-i="${i}" aria-label="减少${names[i]}">−</button><output></output><button data-inc="1" data-i="${i}" aria-label="增加${names[i]}">＋</button></div>`).join('')}</div><div class="bill" aria-live="polite"></div><div class="switches"><button data-case="0">恢复试单</button><button data-case="1">都来接人</button></div>`;
 function draw(){
  let n=q.reduce((a,b)=>a+b),cost=q.reduce((a,b,i)=>a+b*codes[i].length,0),save=n*2-cost;
  el.querySelectorAll('output').forEach((o,i)=>o.textContent=q[i]);el.querySelectorAll('[data-inc]').forEach(b=>b.disabled=q[b.dataset.i]===(+b.dataset.inc===1?24:0));
  el.querySelector('.bill').innerHTML=tally([[n,'条短话'],[2*n,'定长拍数'],[cost,'长短码拍数'],[n?(cost/n).toFixed(2):'—','平均拍数']])+`<p>${save>0?'长短码省下 '+save+' 拍。':save<0?'长短码反而多花 '+(-save)+' 拍。':'两种办法一样长。'} 同样一句“接人”，定长发 11，长短码要发 111。</p>`
 }
 el.onclick=e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;if(d.case!==undefined)q=d.case==='0'?[8,4,2,2]:[0,0,0,16];else q[d.i]+=+d.inc;draw()};draw()
}
function logLab(el){
 const obs=['总楼收青石的复诵，核对后放行。','总楼对青石发“芦湾留”。','青石收总楼的令，也收鹭汀的复诵。','青石向总楼回灯，获准后发给鹭汀。','鹭汀收青石的令，也收芦湾复诵。这页背面透出几道淡墨。','鹭汀对青石回灯，再向芦湾转达原令。','芦湾收鹭汀的令。前三拍认芦湾，第四拍是留。','冬生朝鹭汀回灯。到这里，官灯正栏再没有别的话。'];
 el.innerHTML=`<div class="labtop">四楼八簿　<small>逐本点验，找出能翻面的一本</small></div><div class="ledgers">${['总楼','青石','鹭汀','芦湾'].map((s,i)=>`<div>${s}${['收','发'].map((a,j)=>`<button data-log="${i*2+j}" aria-label="${s}${a}簿">${a}簿</button>`).join('')}</div>`).join('')}</div><div class="answer" aria-live="polite">令是“芦湾留”。先查总楼的发簿，看看哪一拍写错了。</div><div class="switches"><button id="plan">查过汛文书</button><button id="flip" disabled>翻到背面</button></div>`;
 const out=el.querySelector('.answer'),flip=el.querySelector('#flip');
 el.onclick=e=>{let b=e.target.closest('button');if(!b)return;
  if(b===flip){out.innerHTML='<b>杂灯，未转。　╱ ╱ ╱</b><p>每道斜线都是一次求助。冬生在官灯上连打三次民号“接人”，他跳过了四拍牌号，灯位、时分也不合规。三次求助都在鹭汀止住了。</p>';return}
  if(b.id==='plan'){out.innerHTML='<b>留渡接应，先取旧埠。</b><p>“旧埠”两字写在过汛文书里，灯号里没有。那时人已转到新洲。想想谁会最先看见冬生的灯？</p>';return}
  const i=+b.dataset.log;b.classList.add('seen');
  el.querySelectorAll('[data-log]').forEach((v,k)=>v.setAttribute('aria-pressed',i===k));
  out.innerHTML=bits(code(10))+'　'+obs[i]+'<p>已验 '+el.querySelectorAll('.seen').length+' / 8 本。正栏所记八拍与原令相符。</p>';flip.disabled=i!==4;
 }
}
function returnLab(el){
 let type=0,cmd=8;
 const choices=[8,9,10,11];
 el.innerHTML=`<div class="labtop">换一个灯号</div>${group(choices.map(i=>code(i)),0,'msg')}<div class="labtop second">此刻轮到谁？</div>${group(['总楼下令','下家复诵','渡口回报'],type)}<div class="answer" aria-live="polite"></div>`;
 function draw(){
  let name=ferries[cmd>>1],bit=cmd%2,sel=cmd<10;
  el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.msg===undefined?type===+b.dataset.pick:cmd===choices[+b.dataset.msg]));
  let line=type===0?name+' · '+(bit?'断':'留'):type===1?'复诵原令 · 请上家核对':name+' · '+(bit?'如常':'有变，求报');
  let more=type===0?'总楼发起，逐站验收。前三拍选中渡口，第四拍定去留。':type===1?'只确认这一段收到了这八拍，不能凭此知道现场有没有变化。':bit?'这处渡口报如常，交还灯路，继续点名。':`获准后，${sel?'三行五格':'二行六格'}可送 “${sel?'上水有船，求开桥口':'人已移往新洲'}”。<br>行 ${bits(code(sel?3:2))}　格 ${bits(code(sel?5:6))}`;
  el.querySelector('.answer').innerHTML=`<b>${line}</b><p>${more}</p>`
 }
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.msg!==undefined)cmd=choices[+b.dataset.msg];else type=+b.dataset.pick;draw()};draw()
}
const places=[
 [0,5,63,5,'河水从西面进了画。把这里和最东的芦湾一并算上，八个渡口恰好用三拍逐一叫到。'],
 [1,14,58,3,'试灯时把渡口的名字改写成黑白子。第二格仍是黑，第三格才亮，河边人未必要会认字。'],
 [4,22,53,1,'河汊上的浮桥。隔着水雾，守桥棚能看见西岭的灯，却未必能看见桥上的人。'],
 [3,31,65,1,'方六走熟的一条路。许砚刚到澄州，最先惦记的，还是沿河找路回去。'],
 [7,51,61,9,'从州城南门到码头，船、贩子和递卒挤在一起。近旁一道窄汊，冬日最怕听错了鼓。'],
 [2,62,58,3,'又一处要点名的渡口。把它同雁回桥的灯号并排看，第一、二拍换了位置，后头的校验也得重算。'],
 [6,73,54,15,'东行的一处渡口。一批细布进了城，一声“到货”传来，存了半冬的粗布，天一亮就有了买主。'],
 [5,94,50,17,'灯路东头，河汊分开。旧埠和新洲都在芦湾名下。人在岸上，一眼就能看出船拐向哪边。'],
 ['西岭高台',11.3,19,2,'站在高处能看清两岸，军令从这里送去雁回桥。油灯的价钱、遮光的铁片、换芯的人，样样都得有着落。'],
 ['州城总楼',53.2,32,6,'官灯从总楼起号，往西走西岭、雁回桥，往东沿青石、鹭汀送到芦湾。'],
 ['青石',74.9,27.5,6,'东行第一座中继楼。上家下令，它照样回灯，等双灯举稳放行，才给下家转发。'],
 ['鹭汀',86.7,32,6,'隔着一道弯，一面望青石，一面望芦湾。若上家和下家同时有话，该听谁的？']
];
const placeName=v=>typeof v==='number'?ferries[v]:v;
function mapPage(){
 return page('澄州 · 八渡行记','白沙河图','白沙河自西向东流。点一处渡口或灯楼，读一段沿河往事。窄屏可左右滑动。',`
 <div class="pan"><div class="panorama"><img src="assets/river.webp" alt="虚构澄州的白沙河，西岭与雁回桥在左，州城居中，右侧山上是青石和鹭汀两座灯楼。">
 <svg viewBox="0 0 1000 385" class="route" aria-hidden="true"><path d="M220 204 113 73 532 123 749 106 867 123 940 193"/></svg>
 ${places.map(([v,x,y],i)=>`<button class="pin ${i>7?'high':''}" data-loc="${i}" aria-pressed="${i===2}" aria-label="${placeName(v)}" style="left:${x}%;top:${y}%"><i></i><span>${placeName(v)}</span></button>`).join('')}</div></div>
 <div class="caption"><span>虚构地理示意 · 虚线为灯路</span><button data-do-map>隐藏灯路</button></div>
 <div class="loci" aria-live="polite"></div>
 <div class="placelist">${places.map(([v],i)=>`<button data-loc="${i}" aria-pressed="${i===2}">${placeName(v)}</button>`).join('')}</div>`,'geography')
}
function mountMap(){
 const pane=$('.pan');
 function loc(i){
  const [v,x,,chap,p]=places[i],f=typeof v==='number';
  $('.loci').innerHTML=`<div><h2>${placeName(v)}<small>${f?'渡号 '+v.toString(2).padStart(3,'0'):'灯楼'}</small></h2><p>${p}</p></div><a href="${link(chap-1)}">读《${chapters[chap-1].t}》 ${ico('arrow')}</a>`;
  $$('[data-loc]').forEach(b=>b.setAttribute('aria-pressed',i===+b.dataset.loc));
  pane.scrollLeft=pane.scrollWidth*x/100-pane.clientWidth/2
 }
 $('.geography').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.loc!==undefined)loc(+b.dataset.loc);
 else if(b.hasAttribute('data-do-map'))b.textContent=$('.route').toggleAttribute('hidden')?'显示灯路':'隐藏灯路'};
 loc(2)
}
