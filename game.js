'use strict';


const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const stage=$('#stage'), overlay=$('#overlay'), controls=$('#controls'), scene=$('#scene'), notice=$('#notice'), taps=$('#taps'), breeze=$('#breeze')
const icons={
 sound:'<path fill="#f6a52b" d="M4 12h6l9-7v22l-9-7H4Z"/><path d="M23 11q5 5 0 10M26 6q9 10 0 20"/>',
 muted:'<path fill="#f6a52b" d="M3 12h6l9-7v22l-9-7H3Z"/><path d="m23 12 7 8m0-8-7 8"/>',
 pause:'<rect x="7" y="5" width="6" height="22" rx="2" fill="#de7836"/><rect x="20" y="5" width="6" height="22" rx="2" fill="#de7836"/>',
 play:'<path d="M8 5Q8 2 12 4L28 14Q31 16 28 18L12 28Q8 30 8 26Z" fill="#fffce2" stroke="#643114" stroke-width="3"/>',
 heart:'<path fill="#ff5952" stroke="#fff9df" d="M16 29Q-4 14 6 6Q11 2 16 8Q22 2 27 6Q37 15 16 29Z"/>',
 spark:'<path fill="#ffcf42" stroke="#fff9db" d="M14 3Q16 14 25 17Q16 19 14 30Q12 20 3 17Q12 14 14 3Z"/><path d="M26 3v7m-3-3h6" stroke="#ffde49"/>',
 alert:'<path fill="#ffb335" stroke="#fff7cb" d="M5 2h9l-2 18H8Zm4 24a2 2 0 1 0 3 0a2 2 0 1 0-3 0ZM22 6l7 3-7 13-4-1Zm-5 20a2 2 0 1 0 3 2a2 2 0 1 0-3-2Z"/>',
 book:'<rect x="5" y="3" width="22" height="26" rx="4" fill="#fff7ce"/><path d="M9 25h18V6q0-3-4-3H9a4 4 0 0 0-4 4v21q0-3 4-3" fill="#f59860"/><path d="M10 4v20"/><g fill="#fff7da" stroke="none"><circle cx="15" cy="12" r="1.45"/><circle cx="19" cy="10" r="1.6"/><circle cx="23" cy="12" r="1.45"/><path d="M15 18q4-9 8 0q0 3-4 1q-4 2-4-1"/></g>',
 help:'<circle cx="16" cy="16" r="13" fill="#fff1b6"/><path d="M11 12a5 5 0 1 1 7 4.5Q16 17 16 19M16 24v.1" stroke-width="3.5"/>',
 timer:'<circle cx="16" cy="18" r="11" fill="#ffdd78"/><path d="M16 11v7l5 3M12 3h8m-4 0v3m9 4 2-2"/>',
 star:'<path d="M16 2l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#ffc540"/>',
 coffee:'<path fill="#fffdf0" d="M6 8h20l-3 21H9Z"/><path fill="#ba7541" d="M4 9l2-6h20l2 6Z"/><path fill="#ef6047" stroke-width="1.2" d="M16 24Q5 15 12 14q3-1 4 2q2-3 5-2q5 3-5 10Z"/>',
 sushi:'<rect x="3" y="13" width="26" height="12" rx="5" fill="#fff9ec"/><path d="M2 16Q3 6 16 6T30 16Z" fill="#ff7b58"/><path d="M9 14l4-5m6 5 4-4" stroke="#ffdec0"/><path d="M16 8v15"/>',
 flowers:'<path fill="#96bd55" d="M16 23Q13 13 3 14Q4 24 16 25Q27 26 30 15Q20 14 16 23V8v21"/><path fill="#fd8c86" d="M10 12Q1 6 12 6Q15-2 20 6Q31 5 23 13Q26 22 16 16Q6 21 10 12Z"/><circle cx="16" cy="11" r="3.6" fill="#ffdd72"/>',
 ticket:'<path fill="#ffd479" d="M2 6h28v7a3 3 0 0 0 0 6v7H2v-7a3 3 0 0 0 0-6Z"/><path d="M22 7v2m0 5v4m0 4v3M8 12h8M8 19h5"/>'
}
const ico=k=>`<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${icons[k]}</svg>`
const spr=(name,cl='',alt='')=>`<img class="${cl}" draggable="false" src="${name}.png" alt="${alt}">`
const btn=(id,label,cl='btn')=>`<button class="${cl}" id="${id}">${label}</button>`
const ribbon=txt=>`<div class="ribbon">${txt}</div>`
function node(tag,cl,inner,parent){let n=document.createElement(tag);n.className=cl;n.innerHTML=inner;parent.append(n);return n}
const rand=a=>a[Math.floor(Math.random()*a.length)]
function shuffled(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(1+i));[a[i],a[j]]=[a[j],a[i]]}return a}
function keep(k,val){try{localStorage.setItem('catch.harper.'+k,JSON.stringify(val))}catch{}}
function read(k,d){try{return JSON.parse(localStorage.getItem('catch.harper.'+k))??d}catch{return d}}
let sound=read('audio',true),audio,master,musicAt=0,note=0
const melody=[72,76,79,0,76,74,72,0,69,72,76,0,79,81,79,0,77,76,74,0,72,69,67,0,65,69,72,74,71,0,67,0]
function unlock(){
 if(!sound)return
 try{
 if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.connect(audio.destination)}
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function tone(n,sec=.16,volume=.055,delay=0,end=0,type='sine'){
 if(!audio||!master||!sound)return
 const t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain(),hz=n=>440*Math.pow(2,(n-69)/12)
 osc.type=type;osc.frequency.value=hz(n)
 if(end)osc.frequency.exponentialRampToValueAtTime(hz(end),t+sec*.83)
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+sec)
 osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+sec+.04)
}
function ding(){tone(76,.12,.07,0,83);tone(86,.19,.05,.07)}
function meow(){tone(73,.16,.065,0,80,'triangle');tone(80,.35,.07,.12,69,'triangle')}
function win(){[72,76,79,84,88].forEach((n,i)=>tone(n,.45,.08,i*.085))}
function music(){
 if(!sound||!audio||audio.state!=='running'||audio.currentTime<musicAt||!level||frozen)return
 const i=note++%32,bass=[48,45,41,43][i>>3],n=melody[i]
 if(n)tone(n,.44,.028,0,0,'sine')
 if(i%4===0)tone(bass,.67,.035,0,0,'triangle')
 else if(i%2===0)tone(bass+19,.34,.017)
 musicAt=audio.currentTime+(level===5?.285:.218)
}
let level=0,clock=0,last=0,queue=[],tick=null,frozen=false,active=false,onBlank=null,round=0,score=0,area,stats,seed=0,catchStart,waiting=false
let collection=new Set(read('album',['harry','harper','cat'])),resume=read('resume',0),ticket=read('ticket',0),lastStats=read('stats',null)
const gallery={harry:'Harry',harper:'Harper',cat:'Tangyuan',peek:'Spotted!',ride:'Cat express',work:'At work',nap:'Sleepy',hungry:'Hungry',mad:'Grumpy',fake:'Definitely her',dash:'Speedy',hug:'Caught!'}
function collect(...ids){ids.forEach(n=>collection.add(n));keep('album',[...collection])}
function later(ms,fn){queue.push({at:clock+ms,fn})}
function animation(now){
 let dt=last?Math.min(80,now-last):0;last=now
 if(!frozen){
 clock+=dt
 while(true){let i=queue.findIndex(t=>t.at<=clock);if(i<0||frozen)break;queue.splice(i,1)[0].fn()}
 if(tick&&!frozen)tick(dt/1000)
 }
 music();requestAnimationFrame(animation)
}
function clear(){queue=[];tick=null;onBlank=null;active=false;waiting=false;stage.replaceChildren();taps.replaceChildren();closeCard();notice.className='';seed++}
function closeCard(){overlay.hidden=true;overlay.replaceChildren();frozen=false;stage.inert=false;controls.inert=false;last=performance.now()}
function modal(body,actions={},cl=''){
 frozen=true;stage.inert=true;controls.inert=true;overlay.hidden=false;overlay.innerHTML=`<section class="card ${cl}" role="dialog" aria-modal="true" aria-label="${level?'Catch Harper! Level '+level:'Catch Harper!'}">${body}</section>`
 for(let [id,fn] of Object.entries(actions))$('#'+id).onclick=()=>{unlock();tone(76,.09,.039);fn()}
 overlay.firstElementChild.scrollTop=0
}
function msg(s,d=1350){
 const k=++seed;notice.textContent=s;notice.className="show"
 later(d,()=>{if(k===seed)notice.className=''})
}
function fx(x,y,txt='',count=9){
 if(txt){const label=node('span','fx',txt,taps);Object.assign(label.style,{left:x+'px',top:y+'px'});setTimeout(()=>label.remove(),1100)}
 for(let i=0;i<count;i++){
 const n=node('i','piece','',taps),r=20+Math.random()*(count>18?170:51),a=Math.random()*6.28
 Object.assign(n.style,{left:x+'px',top:y+'px',background:rand(['#ff7757','#ffdf45','#fff9da','#64cbac','#ffa5c3'])})
 n.style.setProperty('--x',Math.sin(a)*r+'px');n.style.setProperty('--y',Math.cos(a)*r+'px');setTimeout(()=>n.remove(),850)
 }
}
function celebrate(){win();for(let i=0;i<4;i++)setTimeout(()=>fx(innerWidth*(.12+.25*i),innerHeight*(.28+Math.random()*.5),'',34),i*105)}
function point(b){let r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
function press(b,fn){
 b.onpointerdown=e=>{if(e.button!==0||frozen)return;e.preventDefault();e.stopPropagation();unlock();fn(e)}
 b.onclick=e=>{if(e.detail===0&&!frozen){e.stopPropagation();fn(e)}}
}
function ui(){
 controls.innerHTML=`<button class="round" id="left" aria-label="${level?'Pause':'Sticker book'}">${ico(level?'pause':'book')}</button><button class="round" id="sound" aria-label="Sound" aria-pressed="${sound}">${ico(sound?'sound':'muted')}</button>`
 $('#left').onclick=()=>{unlock();level?pause():album()}
 $('#sound').onclick=()=>{
 sound=!sound;keep('audio',sound);unlock();if(master)master.gain.value=sound?1:0
 $('#sound').innerHTML=ico(sound?'sound':'muted');$('#sound').setAttribute('aria-pressed',String(sound));ding()
 }
}
function swarm(many=false){
 meow();let n=node('div','swarm',spr('cat').repeat(many?3:1),taps);setTimeout(()=>n.remove(),1300)
}
function fresh(){
 stats={caught:0,misses:0,harry:0,cat:0,coffee:0};keep('run',stats);start(1)
}
function home(){
 clear();level=0;scene.className='';breeze.hidden=false;ui()
 const replay=resume>0&&resume<=5,txt=replay?'Continue':'Play'
 stage.innerHTML=`<h1 class="title"><img src="logo.svg" alt="Catch Harper!"></h1>
 <div class="lineup">${['harry','harper','cat'].map((n,i)=>`<button class="hero" aria-label="${gallery[n]}">${spr(n)}<span class="flair">${ico(['alert','heart','spark'][i])}</span></button>`).join('')}</div>
 <nav class="actions">${btn('go',ico('play')+txt)}${btn('help',ticket?ico('ticket')+'My coffee date':ico('help')+'How to play','smallbtn')}</nav>`
 if(replay)$('#go').style.fontSize='clamp(1.25rem,3.6dvh,2rem)'
 $('#go').onclick=()=>{unlock();ding();if(!replay)fresh();else start(resume)}
 $('#help').onclick=()=>{unlock();ticket?voucher():how()}
 let hits=[0,0,0]
 $$('.hero').forEach((b,i)=>b.onclick=()=>{
 unlock();hits[i]++;const tag=i===1?'♥':i===0?'!':'Meow!'
 fx(...point(b),tag);b.animate([{translate:'0 0'},{translate:'0 -12%'},{translate:'0 0'}],{duration:300})
 if(i===2){hits[i]%3===0?swarm(true):meow()}else{ding();if(i===0&&hits[0]%5===0)msg('Stop touching me, Harper!')}
 })
 if(ticket)msg('You already caught me, remember?',2300)
}
function how(){
 modal(`${ribbon('Field guide')}<h2>How to play</h2><div class="help"><p>${spr('harper')}Tap Harper whenever she pops up. Look for the big black glasses!</p><p>${spr('cat')}Harry costs you a point. Tangyuan just wants attention.</p><p>${spr('peek')}Beat five little challenges to find out what you’ve won.</p></div>${btn('ok','Got it!')}`,{ok:closeCard})
}
function album(){
 modal(`${ribbon(`${collection.size} / 12 collected`)}<h2>Sticker book</h2><div class="unbox">${Object.entries(gallery).map(([n,l])=>`<button ${collection.has(n)?`data-sticker="${n}"`:'class="locked" disabled'}>${spr(n)}${collection.has(n)?l:'???'}</button>`).join('')}</div>${btn('back','Back','smallbtn')} ${btn('guide','How to play','smallbtn')}${resume?btn('restart','Start from level 1','textbtn'):''}`,{back:closeCard,guide:how,...(resume?{restart:fresh}:{})})
 $$('[data-sticker]').forEach(b=>b.onclick=()=>{b.dataset.sticker==='cat'?meow():ding();b.animate([{scale:1},{scale:1.15,rotate:'-5deg'},{scale:1}],{duration:380})})
}
function pause(){
 if(!level||frozen||!active)return
 const paused=Date.now()
 modal(`${ribbon('Time out')}<h2>Paused</h2>${spr('nap','art')}<p id="pauseLine">Just a little catnap.</p><div class="group">${btn('cont','Resume')}${btn('retry','Retry level','smallbtn')}${btn('menu','Back to title','textbtn')}</div>`,{cont:closeCard,retry:()=>start(level),menu:home})
 const n=$('#pauseLine');setTimeout(()=>{if(n.isConnected&&Date.now()-paused>=11500)n.textContent='Are you getting another coffee?'},12000)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();audio?.suspend().catch(()=>{})}else{last=performance.now();if(!frozen)unlock()}})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#cont'))closeCard();else if(level&&!frozen)pause();else if(!level&&frozen)closeCard()}})


const goalsByLevel=[null,{hits:12,seconds:26},{hits:17,seconds:34}]
const info=[null,
 ["Where’s Harper?","Catch Harper 12 times in 26 seconds. Coffee adds 2 seconds. Watch out for Harry in disguise!","peek","UBC campus","Okay, you got lucky."],
 ["Run, Harper, run!","Catch her 17 times in 34 seconds. She gets quicker and changes direction as you go!","ride","Vancouver waterfront","I blame the traffic."],
 ["Which one is Harper?","Remember the right Harper, follow her box and tap it after the shuffle. Five rounds!","fake","Harper’s studio","That moustache nearly fooled you."],
 ["The impossible level","One little tap. How hard can it be?","harper","Back on campus","What if we tried a little bribery?"],
 ["What’s her weakness?","Solve two clues, then find out who makes Harper stay. Tap a gift or drag it onto the grass.","cat","The final chase",""]
]
const stamp=()=>`<div class="eyebrow">Level ${level} of 5</div>`
let remaining,slowUntil=0,harryTaps=0,catTaps=0
function start(l,easy=false){
 clear();level=resume=l;keep('resume',l);stats=read('run',null)||{caught:0,misses:0,harry:0,cat:0,coffee:0}
 ui();score=0;round=0;slowUntil=0;harryTaps=catTaps=0;scene.className=['','playing','city playing','room playing','playing','evening playing'][l];breeze.hidden=l===2||l===3
 const [title,desc,art,place]=info[l]
 const intro=()=>{closeCard();play(l,easy)}
 const directions=easy?(l===1?'Catch Harper 12 times at your own pace. Coffee slows things down.':'Catch her 17 times at your own pace. No clock this time!'):desc
 modal(`${ribbon('Level '+l+' / 5')}<h2>${title}</h2>${spr(art,'art')}<div class="eyebrow">${place}</div><p>${directions}</p>${btn('begin',l===1?'Start mission':l===3?'Let’s look!':l===5?'Try a gift':'Let’s go!')}<br>${btn('back','Back to title','textbtn')}`,{begin:intro,back:home})
}
function play(l,easy){
 active=true;remaining=easy?0:(goalsByLevel[l]?.seconds||0)
 const goals=['','Find Harper in the bushes!','Tap Harper as she runs!','Follow her box','Catch Harper once','What will make her stay?']
 stage.innerHTML=`<div class="hud"><div class="pill" id="points"></div>${l<3&&!easy?`<div class="pill">${ico('timer')}<span id="timer"></span></div>`:''}</div><div class="task" id="target">${goals[l]}</div><div id="area" class="${l===2?'wide':l===5?'lure':''}"></div>`
 area=$('#area');hud()
 area.onpointerdown=e=>{if(!active||frozen||e.button!==0)return;if(onBlank)onBlank(e)}
 ;[null,hide,run,memory,impossible,finale][l](easy)
}
function hud(){
 const desc=['',score+' / '+goalsByLevel[1].hits,score+' / '+goalsByLevel[2].hits,'Round '+(round+1)+' / 5',score<12?'Tries '+score:'Hearts '+(score-12)+' / 3','Level 5 / 5']
 $('#points').innerHTML=ico(level===5?'heart':'star')+desc[level]
 if($('#timer'))$('#timer').textContent=Math.ceil(Math.max(0,remaining))+'s'
}
function count(dt){
 if(!$('#timer'))return true
 let prev=Math.ceil(remaining);remaining-=dt
 if(Math.ceil(remaining)!==prev){hud();if(remaining<=5)tone(61,.1,.035)}
 if(remaining<=0){
 active=false;tick=null;queue=[];notice.className=''
 modal(`${stamp()}<h2>She got away!</h2>${spr('harper','art')}<p>You caught Harper ${score} ${score===1?'time':'times'}. Want a rematch?</p><div class="group">${btn('again','Try again')}${btn('easy','Play without timer','smallbtn')}${btn('menu','Back to title','textbtn')}</div>`,{again:()=>start(level),easy:()=>start(level,true),menu:home})
 return false
 }
 return true
}
function done(){
 if(!active)return
 active=false;queue=[];tick=null;onBlank=null;notice.className='';keep('run',stats);const next=level+1
 if(next<=5){resume=next;keep('resume',resume)}
 celebrate()
 later(650,()=>{
 if(level===5)return report()
 modal(`${ribbon('Level '+level+' cleared!')}${spr(['','peek','ride','fake','mad'][level],'art')}<h2>${info[level][4]}</h2>${btn('next',level===4?'Open the gifts':'Next level')}`,{next:()=>start(next)})
 })
}
function miss(e){stats.misses++;tone(52,.14,.026,0,44);fx(e.clientX,e.clientY,'',2)}
const bush=`<svg class="bush" viewBox="0 0 160 67" aria-hidden="true"><ellipse cx="80" cy="53" rx="73" ry="11" fill="#604724" opacity=".34"/><path d="M8 44Q1 24 22 25Q18 7 45 13Q53 -3 73 9Q91 -5 110 12Q129 4 133 24Q156 18 153 44Q142 63 81 59T8 44Z" fill="#92ca53" stroke="#466f37" stroke-width="3.4"/><path d="M9 40q4 15 70 17t72-17q-13 8-21 0q-14 10-28 0q-24 10-32 2q-15 9-29 0q-14 6-32-2" fill="#68a741"/><path d="M30 23q0-6 11-4m14-5q7-6 14-1m18-1q9-6 18 3m8 3q9-4 12 4" stroke-linecap="round" stroke-width="5" stroke="#c8ea70" fill="none"/><path d="M51 32q-4-8-10-4q1 6 10 4q9 0 10-6q-7-3-10 6M98 35q1-5 10-5q-1 6-10 5q-7 2-10-4q6-3 10 4" fill="#58973d"/><g fill="#fff9df"><circle cx="24" cy="37" r="5"/><circle cx="130" cy="32" r="5"/><circle cx="120" cy="43" r="3"/></g><g fill="#ffbb21"><circle cx="24" cy="37" r="2"/><circle cx="130" cy="32" r="2"/></g></svg>`
function hide(easy){
 collect('peek')
 const grid=node('div','grid','',node('div','nest','',area)),holes=[]
 let lastSpot=-1,cycle=0
 for(let i=0;i<9;i++){
 const b=node('button','hole','<span class="popper"></span>'+bush,grid);holes.push(b);b.tabIndex=-1;b.setAttribute('aria-label','Bush')
 press(b,e=>{
 if(!active)return
 const n=b.dataset.who
 if(!n)return miss(e)
 empty(b)
 const at=point(b)
 if(n==='peek'){
 stats.caught++;score++;ding();fx(...at,'+1');hud()
 if(score>=goalsByLevel[1].hits)return done()
 if(!holes.some(x=>x.dataset.who==='peek'))later(easy?280:410,()=>put('peek'))
 }else if(n==='cat'){
 stats.cat++;catTaps++;swarm(catTaps%3===0);msg('Tangyuan says hi!')
 }else if(n==='harry'||n==='fake'){
 if(n==='fake')collect('fake')
 stats.harry++;harryTaps++;score=Math.max(0,score-1);hud();tone(55,.29,.09,0,43);fx(...at,'Oops!');msg(harryTaps%5===0?'Stop touching me, Harper!':'Hey, that’s Harry!')
 }else{
 stats.coffee++;remaining+=2;slowUntil=clock+2800;ding();fx(...at,easy?'Slow!':'+2s');hud()
 }
 })
 }
 function empty(b){b.dataset.who='';b.classList.remove('live');b.firstElementChild.innerHTML='';b.setAttribute('aria-label','Bush');b.tabIndex=-1}
 function put(n){
 const list=holes.filter((b,i)=>!b.dataset.who&&i!==lastSpot)
 if(!list.length)return
 if(n==='peek'&&holes.filter(b=>b.dataset.who==='peek').length>=2)return
 const b=rand(list);lastSpot=holes.indexOf(b);b.dataset.who=n;b.classList.add('live');b.tabIndex=0
 b.firstElementChild.innerHTML=n==='coffee'?ico('coffee'):spr(n)
 b.setAttribute('aria-label',n==='peek'?'Harper':gallery[n]||'Coffee')
 let id=b.key=++cycle
 later((easy?2300:1370-score*37)+(clock<slowUntil?670:0),()=>{if(b.key===id)empty(b)})
 }
 function batch(){
 put('peek')
 put(rand(['cat','harry','coffee','harry','cat']))
 if(!easy&&score>=5&&Math.random()<.56)put('fake')
 later(easy?1250:900,batch)
 }
 batch();tick=dt=>count(dt)
}
function runner(pic){
 let b=node('button','runner',spr(pic),area);b.setAttribute('aria-label','Catch Harper')
 return b
}
function change(b,n){if(b.dataset.pic!==n){b.innerHTML=spr(n);b.dataset.pic=n}}
function pos(b,x,y){b.style.left=x*100+'%';b.style.top=y*100+'%'}
const clamp=(a,min,max)=>Math.max(min,Math.min(a,max))
function bounds(b){return [Math.min(.48,b.offsetWidth*.53/area.clientWidth),Math.min(.48,b.offsetHeight*.55/area.clientHeight)]}
function run(easy){
 const b=runner('harper');collect('dash')
 let x=.38,y=.58,dx=.34,dy=.24,hold=0,hits=0,mode='',expire=0,startTime=clock,turnAt=clock+1650
 const boost=(name,txt)=>{mode=name;msg(txt,1400);expire=clock+2700}
 function draw(){pos(b,x,y);b.classList.toggle('left',dx<0);b.classList.toggle('tiny',mode==='tiny');change(b,mode==='cat'?'ride':mode==='nap'?'nap':Math.floor((clock-startTime)/245)%2?'dash':'harper')}
 draw()
 press(b,()=>{
 if(!active||clock<hold)return
 stats.caught++;score++;fx(...point(b),'+1');ding();hud()
 if(score>=goalsByLevel[2].hits)return done()
 hold=clock+(easy?360:235);dx*=-1;if(Math.random()<.5)dy*=-1
 if(score===3){stats.coffee++;boost('coffee','Caffeine boost!')}
 if(score===6){boost('cat','Tangyuan, go!');collect('ride');meow()}
 if(score===9)boost('tiny','Pocket-sized Harper!')
 if(score===12){boost('nap','Time for a fake nap…');expire=clock+960}
 const [w,h]=bounds(b);let next
 for(let j=0;j<20;j++){next=[w+Math.random()*(1-2*w),h+Math.random()*(1-2*h)];if(Math.hypot(next[0]-x,next[1]-y)>.38)break}
 ;[x,y]=next;draw()
 })
 onBlank=e=>{miss(e);if(++hits%4===0)msg(rand(['Missed me!','Too slow!','Even Tangyuan is faster!','Need a coffee?']))}
 tick=dt=>{
 if(!count(dt))return
 if(clock>=expire)mode=''
 b.classList.toggle('tiny',mode==='tiny')
 if(clock>hold){
 if(!easy&&score>=5&&clock>turnAt&&mode!=='nap'){
 if(Math.random()<.5)dx=-dx;else dy=-dy
 turnAt=clock+1050+Math.random()*690
 }
 const [w,h]=bounds(b),speed=easy?.57*(.76+score*.059):(.85+score*.062)
 const factor=speed*(mode==='coffee'?1.56:mode==='cat'?1.19:mode==='nap'?0:1)
 x+=dx*factor*dt;y+=dy*factor*dt
 if(x<w||x>1-w)dx=x<w?Math.abs(dx):-Math.abs(dx)
 if(y<h||y>1-h)dy=y<h?Math.abs(dy):-Math.abs(dy)
 x=clamp(x,w,1-w);y=clamp(y,h,1-h)
 }
 draw()
 }
}


const carton=`<svg viewBox="0 0 130 117" aria-hidden="true"><g stroke="#754226" stroke-width="3.5" stroke-linejoin="round"><path d="M9 36L27 12H103L121 36V102Q121 108 115 108H15Q9 108 9 102Z" fill="#e6a355"/><path fill="#ffda92" d="M9 36H121L103 12H27Z"/><path fill="#f9c67c" d="M9 36H121V96H9Z" stroke="none"/><path d="M9 36H121" fill="none"/><path d="M56 12H74L78 36V54L72 51L66 54L60 51L52 54V36Z" fill="#fff0b2" stroke-width="1.9"/></g><g fill="#9c5d31"><ellipse cx="46" cy="73" rx="5" ry="7" transform="rotate(-20 46 73)"/><ellipse cx="58" cy="66" rx="5" ry="7"/><ellipse cx="72" cy="66" rx="5" ry="7"/><ellipse cx="84" cy="73" rx="5" ry="7" transform="rotate(20 84 73)"/><path d="M51 88Q65 63 79 88Q82 98 65 93Q48 98 51 88"/></g></svg>`
function memory(retries=0){
 const tasks=['Find Coffee Harper','Find Working Harper','Find Sleepy Harper','Find Hungry Harper','Find the prettiest Harper']
 const mark=['harper','work','nap','hungry','all'][round],len=[3,4,5,6,6][round]
 let pack=shuffled([...shuffled(['work','nap','mad','hungry','harper'].filter(k=>k!==mark)).slice(0,len-2),mark==='all'?'harper':mark,'fake'])
 if(mark==='all')pack=shuffled(['harper','mad','nap','work','hungry','fake'])
 collect(...pack)
 const grid=node('div','deck','',node('div','nest','',area)),target=$('#target')
 hud();target.textContent=tasks[round]
 const points=len===3?[[17,50],[50,50],[83,50]]:len===4?[[31,24],[69,24],[31,76],[69,76]]:len===5?[[17,24],[50,24],[83,24],[33,76],[67,76]]:[[17,24],[50,24],[83,24],[17,76],[50,76],[83,76]]
 const move=b=>{const [x,y]=points[b.slot];pos(b,x/100,y/100)}
 let ready=false
 const boxes=pack.map((n,i)=>{
 let b=node('button','box',spr(n),grid);b.slot=i;b.disabled=true;b.setAttribute('aria-label','Box '+(i+1));move(b)
 press(b,()=>{
 if(!ready)return
 ready=false
 const good=k=>k===mark||mark==='all'&&k!=='fake'
 boxes.forEach((q,j)=>{q.disabled=true;q.innerHTML=spr(pack[j]);if(good(pack[j]))q.classList.add('good')})
 if(good(n)){
 stats.caught++;ding();fx(...point(b),'♥');round++
 target.textContent=round===5?'Every Harper is beautiful!':'You found her!'
 later(round===5?2050:1200,()=>{if(round===5)return done();area.replaceChildren();memory()})
 }else{
 stats.misses++;if(n==='fake')stats.harry++
 b.classList.add('bad');tone(58,.3,.08,0,42);target.textContent=n==='fake'?'Seriously? That’s Harry!':'Almost! Watch her again.'
 later(1800,()=>{area.replaceChildren();memory(retries+1)})
 }
 })
 return b
 })
 const assist=Math.min(retries,2)
 later(2350+assist*250,()=>{
 boxes.forEach(b=>b.innerHTML=carton)
 const total=round+3-(assist===2?1:0)
 const tracked=pack.indexOf(mark==='all'?'fake':mark)
 let swaps=total,lastPair=''
 const exchange=()=>{
 if(!swaps--){ready=true;target.textContent=tasks[round];boxes.forEach(b=>{b.disabled=false;b.setAttribute('aria-label','Box '+(b.slot+1))});return}
 // Move the target at least twice. Avoid immediate reversals.
 const forceTarget=swaps===total-1||swaps===Math.floor((total-2)/2)
 let i=forceTarget?tracked:Math.floor(Math.random()*len)
 const choices=boxes.map((_,j)=>j).filter(j=>j!==i&&[i,j].sort().join()!==lastPair)
 let j=rand(choices)
 lastPair=[i,j].sort().join()
 let a=boxes[i],b=boxes[j],t0=clock,duration=605-round*53+assist*75,p1=points[a.slot],p2=points[b.slot]
 a.style.zIndex=3;b.style.zIndex=2
 tick=()=>{
 const f=clamp((clock-t0)/duration,0,1),u=.5-.5*Math.cos(Math.PI*f),h=Math.sin(Math.PI*f)*11
 const x=(p2[0]-p1[0])*u,y=(p2[1]-p1[1])*u
 pos(a,(p1[0]+x)/100,(p1[1]+y-h)/100);pos(b,(p2[0]-x)/100,(p2[1]-y+h)/100)
 if(f===1){[a.slot,b.slot]=[b.slot,a.slot];a.style.zIndex=b.style.zIndex=1;tick=null;tone(65,.1,.035);later(130,exchange)}
 }
 }
 later(450,exchange)
 })
}
function impossible(){
 let b=runner('harper'),x=.5,y=.57;pos(b,x,y)
 collect('mad','nap')
 const lines={1:'Missed me!',3:'Too slow!',5:'Coffee break!',7:'I can do this all day.',9:'Are you still there?',10:'Wake me when you catch me.',11:'Okay, want some help?'}
 let signal=false,due=0,mistakes=0
 function jump(){
 const [w,h]=bounds(b);let u,v
 for(let i=0;i<15;i++){
 u=w+(1-2*w)*Math.random()
 const floor=score>=12?Math.min(.48,h+.08):h
 v=floor+(1-floor-h)*Math.random()
 if(Math.hypot(u-x,v-y)>.37)break
 }
 x=u;y=v;pos(b,x,y)
 }
 let icon
 function cue(lit){
 signal=lit
 b.classList.toggle('ready',lit)
 b.setAttribute('aria-label',lit?'Heart! Tap Harper now':'Wait for a heart')
 $('#target').textContent=lit?'Tap Harper now!':'Wait for the heart…'
 icon.hidden=!lit
 if(lit){
 tone(82,.2,.055)
 due=clock+1020-(score-12)*115+Math.min(mistakes,4)*150
 }else due=clock+570+Math.random()*620
 }
 function hearts(){
 closeCard();waiting=false;notice.className=''
 change(b,'harper')
 icon=node('span','beat',ico('heart'),b)
 jump();cue(false)
 tick=()=>{
 if(clock<due)return
 if(signal){jump();mistakes++;cue(false)}
 else cue(true)
 }
 }
 function dodge(){
 if(!active||waiting)return
 if(score>=12){
 if(!signal){
 tone(48,.14,.038);stats.misses++;mistakes++
 $('#target').textContent='Not yet! Wait for ♥'
 return
 }
 score++;hud();ding();fx(...point(b),'♥')
 if(score===15){$('#target').textContent='Time for plan B!';return done()}
 jump();cue(false);return
 }
 waiting=true;later(170,()=>waiting=false)
 score++;stats.misses++;hud();tone(69,.15,.08,0,86);fx(...point(b),'',6)
 jump()
 change(b,score===11?'mad':score>=10?'nap':score>=7?'work':score>=5?'dash':'peek')
 if(score===5)stats.coffee++
 if(score===11)node('span','sign','LOL',b)
 if(lines[score])msg(lines[score],1050)
 if(score===12)modal(`${ribbon('A little help?')}<h2>Lower the difficulty?</h2><p>Catch three hearts. Tap Harper only while a heart is showing.</p>${spr('peek','art')}<div class="group">${btn('lower','Yes, please!')}${btn('nope','I’ve got this','smallbtn')}</div>`,{
 lower:()=>modal(`${spr('harper','art')}<p>Difficulty changed successfully!</p><h2>Still impossible</h2><p>Tap Harper when you see a heart. Three hearts unlock the gifts!</p>${btn('fine','Very funny.')}`,{fine:hearts}),nope:hearts})
 }
 press(b,dodge)
 onBlank=e=>{miss(e);if(score<12)msg('Tap Harper to make her dodge!')}
}
function finale(){
 let b=runner('harper'),x=.24,y=.55,t=0,locked=false,drag=null,fast=0
 pos(b,x,y);b.tabIndex=-1;b.style.pointerEvents='none'
 const items=['flowers','sushi','cat','coffee','harry'],labels=['Flowers','Sushi','Kitty','Coffee','Harry']
 const art=i=>i===2||i===4?spr(items[i]):ico(items[i])
 const tray=node('div','tray','',stage)
 const order=[...shuffled([0,1,2,3]).slice(0,2),4]
 const clues=['I have petals, not paws.','Rice below, salmon on top.','Four paws, one tiny pink nose.','My fuel for an 8 a.m. start.','Who makes me want to stay?']
 const hints=['A bouquet, please!','Miku, anyone?','I hear a little meow…','One latte, please!','A green hoodie and a big smile.']
 let step=0,wrong=0
 function clue(){
 $('#points').innerHTML=ico('heart')+(step<2?'Clue '+(step+1)+' / 2':'Final gift')
 $('#target').textContent=(wrong>=2?hints:clues)[order[step]]
 }
 clue()
 const actions=items.map((n,i)=>{
 const z=node('button','item',art(i)+`<span>${labels[i]}</span>`,tray)
 z.onpointerdown=e=>{
 if(locked||frozen||drag||e.button!==0)return
 e.preventDefault();z.setPointerCapture(e.pointerId)
 let g=node('div','moving',art(i),stage);g.hidden=true
 drag={g,ref:e.pointerId,x:e.clientX,y:e.clientY}
 }
 z.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.ref)return
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.g.hidden=false
 Object.assign(drag.g.style,{left:e.clientX+'px',top:e.clientY+'px'})
 }
 z.onpointercancel=()=>{drag?.g.remove();drag=null}
 z.onpointerup=e=>{
 if(!drag||drag.ref!==e.pointerId)return
 let r=area.getBoundingClientRect(),tap=drag.g.hidden;z.onpointercancel()
 if(frozen||locked||!tap&&e.clientY>r.bottom+10)return
 use(i,tap?.5:clamp((e.clientX-r.left)/r.width,.22,.78),tap?.65:clamp((e.clientY-r.top)/r.height,.3,.73))
 }
 z.onclick=e=>{if(!e.detail&&!locked&&!frozen)use(i,.5,.65)}
 return z
 })
 function walk(){tick=dt=>{
 t+=dt*(clock<fast?3.6:1);x=.5-.33*Math.cos(t*1.7);y=.54+.14*Math.sin(t*2.6)
 pos(b,x,y);b.classList.toggle('left',Math.sin(t*1.7)<0)
 }}
 walk()
 function use(i,u,v){
 const correct=i===order[step]
 if(actions[i].disabled||!active)return
 locked=true
 if(correct)ding()
 else {tone(52,.18,.05,0,43);wrong++;stats.misses++}
 if(i===4&&!correct){
 msg('Not yet, Harry! Solve the clue first.',1050);clue()
 later(440,()=>locked=false)
 return
 }
 let g=node('div','moving',art(i),area);pos(g,u,v)
 const xx=x,yy=y,t0=clock
 change(b,'dash');b.classList.toggle('left',u<xx)
 tick=()=>{
 const f=clamp((clock-t0)/820,0,1),a=Math.sin(f*Math.PI*.5)
 pos(b,xx+(u-xx)*a,yy+(v-yy)*a-.05*Math.abs(Math.sin(f*Math.PI*3)))
 if(f===1){
 tick=null;g.remove();b.classList.remove('left')
 if(correct){
 actions[i].classList.add('done')
 actions[i].disabled=true
 if(i!==4){step++;wrong=0}
 }
 if(i===4){
 change(b,'hug');b.classList.add('big');collect('hug');stats.caught++;$('#target').textContent='She came running to you!'
 fx(...point(b),'♥',16);return done()
 }
 const replies=['Thanks for the flowers!','Miku! That was delicious.','Double trouble!','Caffeine boost × 2!']
 msg(correct?replies[i]:'Nice try! Check the clue.',1120);change(b,['peek','hungry','ride','harper'][i])
 if(i===2){stats.cat++;meow()}if(i===3){stats.coffee++;fast=clock+4400}
 fx(...point(b),correct?'♥':'?')
 clue()
 later(1150,()=>{
 locked=false;walk()
 later(750,()=>{if(!locked)change(b,'harper')})
 })
 }
 }
 }
}
function report(){
 resume=0;keep('resume',0);lastStats=stats;keep('stats',stats);ticket=Math.max(1,ticket);keep('ticket',ticket)
 modal(`${ribbon('Mission complete!')}<h2>Mission report</h2><div class="rows">${[['Harper catches',stats.caught],['Missed attempts',stats.misses],['Accidental Harry taps',stats.harry],['Tangyuan cameos',stats.cat],['Coffees consumed',stats.coffee],['Patience left','0%']].map(v=>`<div>${v[0]}<b>${v[1]}</b></div>`).join('')}</div><h2>Final rating &nbsp; S+</h2>${btn('check','See my reward')}`,{check:twist})
}
function twist(){
 modal(`${ribbon('Wait a second…')}<h2>Actually, Harper caught Harry.</h2><div class="story">${spr('harry')}<span>${ico('heart')}Harper liked your story.</span></div><p>And she did it a long time ago. All it took was one little like on an Instagram story.</p>${btn('ticket',ico('ticket')+'Open reward')}`,{ticket:voucher})
}
function voucher(){
 const used=ticket===2
 modal(`${ribbon(used?'Date claimed ♥':'Coffee date voucher')}${spr('hug','art')}<h2>One Free Coffee Date With Harry</h2><div class="rows"><div>Issued to<b>Harper</b></div><div>Paid for by<b>Harry</b></div><div>Valid until<b>Forever</b></div></div><p>A hug is highly appreciated.</p><div class="group">${btn('redeem',used?'View our date':'Redeem now')}${btn('menu','Back to title','textbtn')}</div>`,{redeem:date,menu:home},'ticket')
}
function date(){
 const first=ticket!==2;ticket=2;keep('ticket',2)
 modal(`<div class="eyebrow">Harry &amp; Harper</div><h2>It’s a date!</h2><img class="datepic" src="date.jpg" alt="Harry and Harper clinking coffee cups with Tangyuan at the café"><p>Show this to Harry. He owes you a coffee and a seat by the window.</p><div class="group">${btn('home','Back to title')}${btn('again','See the story again','textbtn')}</div>`,{home,again:twist})
 if(first)celebrate()
}
for(let i=0;i<15;i++){let p=node('i','petal','',breeze);p.style.left=Math.random()*100+'%';p.style.animationDuration=(8+Math.random()*10)+'s';p.style.animationDelay=-Math.random()*18+'s'}
home();requestAnimationFrame(animation)
window.addEventListener('load',()=>{for(const f of [...Object.keys(gallery).map(k=>k+'.png'),'room.jpg','city.jpg','date.jpg']){let img=new Image();img.src=f}})
