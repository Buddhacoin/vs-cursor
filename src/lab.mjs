import {dialogue} from './dialogue.mjs';
let runtime;
import * as chat from './vschat.js?v=twittli1';
const $=s=>document.querySelector(s), view=$('#active'), logo='assets/cursor.svg';
const paths={chat:'M4 16a9 9 0 1 1 4 4l-6 2z',code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',edit:'M15 4l4 4M3 21l5-1L22 6l-4-4L4 16z',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',compass:'M12 2a10 10 0 1 0 .1 0M16 8l-3 6-5 2 3-6z',play:'M6 4v16l13-8z',menu:'M2 7h20M2 15h13',down:'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6',git:'M5 4v13q0 4 5 4h3q5 0 5-4v-3M5 4l5 4h5l4-4v8q0 4-6 4H9q-5 0-5-4z'};
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[b.dataset.icon]+'"/></svg>'));
const params=new URLSearchParams(location.search);
if(location.pathname.startsWith('/cursor/')){
 for(const link of document.querySelectorAll('a[data-icon="play"]'))link.href=params.get('lang')==='en'?'/?lang=en':'/?lang=ru';
}
const close=()=>document.body.classList.remove('drawer');
$('#menu').onclick=()=>document.body.classList.toggle('drawer');
$('.shade').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
let cleanup=()=>{},generation=0;
function history(){
 const box=$('#history');box.replaceChildren();
 for(const h of chat.readAiChats()){
  const b=document.createElement('button');b.textContent=h.title;b.onclick=()=>open('chat',h);box.append(b);
 }
 if(!box.children.length)box.textContent='Здесь появятся ваши чаты';
}
history();
async function open(mode,h){
 const ticket=++generation;cleanup();cleanup=()=>{};close();window.scrollTo(0,0);
 $('#home').hidden=mode!=='home';view.hidden=mode==='home';view.className='wrap '+mode;
 $('#title').textContent={home:'Главная',chat:'Чат'}[mode];
 $('.back').textContent=mode==='home'?'←　К чату':'←　Назад';
 $('.back').onclick=()=>open(mode==='home'?'chat':'home');
 if(mode==='home')return;
 view.textContent='Загружаем Twittli…';
 try{
 if(mode==='chat'){
   runtime??=fetch('./weights/seed/dialogue.safetensors').then(r=>{
     if(!r.ok)throw Error('Twittli unavailable');
     return r.arrayBuffer();
   }).then(dialogue);
   const reply=await runtime;
   if(ticket===generation)conversation(reply,h);
   return;
 }
 }catch(e){console.error(e);runtime=null;if(ticket===generation)view.textContent='Не удалось запустить Twittli. Обновите страницу.'}
}
for(const mode of ['home','chat'])document.querySelectorAll('[data-'+mode+']').forEach(b=>b.onclick=()=>open(mode));
$('[data-code]').onclick=()=>location.assign('playground.html');
function conversation(model,h){
 const id=h?.id||crypto.randomUUID();let list=h?.messages.slice()||[],editAt=null;
 view.innerHTML='<div class="row"><b>Twittli · эксперимент</b><button id="forget">Удалить чат</button></div><div id="log"></div><div id="entry"></div>';
 const thread=chat.messages($('#log'));
 function render(){
  thread.render(list,i=>{editAt=i;entry.edit(list[i].text)},i=>entry.edit(list[i].text+' '));
  requestAnimationFrame(()=>{const l=$('#log');if(l)l.scrollTop=l.scrollHeight});
 }
 const entry=chat.compose($('#entry'),text=>{
   if(editAt!==null){list=list.slice(0,editAt);editAt=null}
   const time=Date.now(), t=performance.now();
   const answer=model(text);
   list.push({id:crypto.randomUUID(),mine:true,time,text},{id:crypto.randomUUID(),time,text:answer||'Twittli пока не смогла уверенно ответить.',label:answer?'Twittli · '+Math.ceil(performance.now()-t)+' мс':'Статус'});
   chat.saveAiChat({id,modelId:'cursor',title:chat.makeChatTitle(list[0].text),messages:list});
   history();render();
 });
 $('#forget').onclick=()=>{if(confirm('Удалить эту переписку на устройстве?')){chat.saveAiChats(chat.readAiChats().filter(c=>c.id!==id));history();open('chat')}};
 cleanup=()=>{entry.destroy();thread.destroy()};render();
}
if(params.has('chat'))open('chat');
