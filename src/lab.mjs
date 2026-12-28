import {skyline} from './skyline.mjs';
import {seed} from './seed.mjs';
import {city,verified} from './city.mjs';
import * as chat from './vschat.js';
const $=s=>document.querySelector(s), view=$('#active'), logo='assets/cursor.svg';
const paths={chat:'M4 16a9 9 0 1 1 4 4l-6 2z',code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',edit:'M15 4l4 4M3 21l5-1L22 6l-4-4L4 16z',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',compass:'M12 2a10 10 0 1 0 .1 0M16 8l-3 6-5 2 3-6z',play:'M6 4v16l13-8z',menu:'M2 7h20M2 15h13',down:'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6',git:'M5 4v13q0 4 5 4h3q5 0 5-4v-3M5 4l5 4h5l4-4v8q0 4-6 4H9q-5 0-5-4z'};
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[b.dataset.icon]+'"/></svg>'));
const params=new URLSearchParams(location.search), day=Number(params.get('day'))>>>0||Math.floor(Date.now()/86400000);
if(params.has('day'))$('#invite').textContent='Вызов №'+day+' · Результат друга '+Math.min(10,Number(params.get('score'))>>>0)+'/10. Пройдите те же три урока и сравните результат.';
const close=()=>document.body.classList.remove('drawer');
$('#menu').onclick=()=>document.body.classList.toggle('drawer');
$('.shade').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
let cleanup=()=>{},generation=0,files;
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
 $('#title').textContent={home:'Лаборатория',chat:'Чат',game:'Следопыт'}[mode];
 $('.back').textContent=mode==='home'?'←　К чату':'←　Назад';
 $('.back').onclick=()=>open(mode==='home'?'chat':'home');
 if(mode==='home')return;
 view.textContent='Загружаем Seed…';
 try{
 files??=Promise.all(['reading.safetensors','vocab.json'].map(async f=>{
   const r=await fetch('./weights/seed/'+f);if(!r.ok)throw Error('weights');
   return f.endsWith('json')?r.json():r.arrayBuffer();
 }));
 const data=await files;if(ticket!==generation)return;
 const model=seed(...data);
 if(mode==='chat')conversation(model,h);else game(model);
 }catch(e){console.error(e);files=null;if(ticket===generation)view.textContent='Не удалось запустить Seed. Обновите страницу.'}
}
for(const mode of ['home','chat','game'])document.querySelectorAll('[data-'+mode+']').forEach(b=>b.onclick=()=>open(mode));
$('[data-code]').onclick=()=>location.assign('playground.html');
function conversation(model,h){
 const id=h?.id||crypto.randomUUID();let list=h?.messages.slice()||[],editAt=null;
 try{model.restore(JSON.parse(localStorage.getItem('seed05:head')))}catch{}
 view.innerHTML='<div class="row"><b>Seed 0.5b</b><button id="reset">Сбросить уроки</button><button id="forget">Удалить чат</button></div><div id="log"></div><div id="teach"></div><div id="helper">Я ищу людей по коротким сообщениям. До четырёх фактов и вопрос. <button id="example">Вставить пример</button></div><div id="entry"></div>';
 const thread=chat.messages($('#log'));
 function render(){
  const q=list.at(-2)?.context, label=q&&verified(q), box=$('#teach');
  box.replaceChildren();
  if(label){
   const b=document.createElement('button');
   b.textContent='Дать урок · '+label;
   b.onclick=()=>{
    model.teach(q,label);
    try{
     localStorage.setItem('seed05:head',JSON.stringify(model.weights()));
     box.textContent='Урок сохранён на устройстве. Новый ответ — '+model.reply(q);
     $('#reset').textContent='Сбросить уроки';
    }catch{box.textContent='Урок действует до закрытия чата.'}
   };
   box.append(b);
  }
  thread.render(list,i=>{editAt=i;entry.edit(list[i].text)},i=>entry.edit((list[i-1]?.text||'').split('?')[0].replace(/Где [^.?]+$/i,'')+' '));
  requestAnimationFrame(()=>{const l=$('#log');if(l)l.scrollTop=l.scrollHeight});
 }
 const entry=chat.compose($('#entry'),text=>{
   if(editAt!==null){list=list.slice(0,editAt);editAt=null}
   const time=Date.now(), t=performance.now();
   let q=text;
   if(!q.includes('.')&&list.length){
     const prev=list.at(-2)?.context||'';
     if(prev.includes('.'))q=prev.slice(0,prev.lastIndexOf('.')+1)+' '+text;
   }
   const answer=/^(где |where )/i.test(q.split('.').at(-1).trim())&&q.endsWith('?')?model.reply(q):null;
   list.push({id:crypto.randomUUID(),mine:true,time,text,context:q},{id:crypto.randomUUID(),time,text:answer||'Попробуйте «Анна в парке. Иван в саду. Где Иван?». Пока доступны короткие задачи на местоположение.',label:answer?'Seed · '+Math.ceil(performance.now()-t)+' мс':'Подсказка'});
   chat.saveAiChat({id,modelId:'cursor',title:chat.makeChatTitle(list[0].text),messages:list});
   history();render();
 });
 $('#example').onclick=()=>entry.edit('Анна в парке. Иван в саду. Где Иван?');
 $('#reset').onclick=()=>{model.reset();localStorage.removeItem('seed05:head');render();$('#reset').textContent='Исходные веса'};
 $('#forget').onclick=()=>{if(confirm('Удалить эту переписку на устройстве?')){chat.saveAiChats(chat.readAiChats().filter(c=>c.id!==id));history();open('chat')}};
 cleanup=()=>{entry.destroy();thread.destroy()};render();
}
function game(model){
 const cases=city(day), exam=cases.slice(3), predict=()=>exam.map(c=>model.reply(c.q));
 const baseline=predict(), score=answers=>answers.filter((a,i)=>a===exam[i].answer).length;
 const alternate=city((day+3571)>>>0).slice(0,3);
 const selected=[false,false,false];
 const before=score(baseline);let turn=0,correct=0;
 function lesson(){
  const item=selected[turn]?alternate[turn]:cases[turn],prediction=model.reply(item.q);
  view.innerHTML='<div class="map"><small>ДЕЛО №'+day+'　 /　 УРОК '+(turn+1)+' ИЗ 3</small><h1>Следопыт</h1><progress value="'+turn+'" max="3"></progress></div><article class="card"><div class="trail"><span>◉　Разведка</span><span>◆　Следы</span><span>⚑　Поиск</span></div><b>'+item.q+'</b><p class="row"><img src="'+logo+'" alt=""> Seed считает, что ответ — '+prediction+'</p><div class="choose"><strong>Где человек сейчас?</strong><button id="swap">Сменить задание ⇄</button></div><div id="options"></div><div id="result" role="status"></div></article>';
  $('.map h1').insertAdjacentHTML('afterend',skyline(day,turn));
  document.querySelectorAll('.trail span').forEach((el,i)=>el.classList.toggle('filled',i<=turn));
  $('#swap').onclick=()=>{selected[turn]=!selected[turn];lesson()};
  item.options.forEach(answer=>{
   const b=document.createElement('button');b.textContent=answer;$('#options').append(b);
   b.onclick=()=>{
    $('#swap').disabled=true;
    if(answer!==item.answer){b.disabled=true;$('#result').textContent='Проверьте последнюю сводку. Ошибка не записана.';return}
    if(verified(item.q)!==answer)throw Error('Invalid teaching target');
    if(!$('#options button:disabled'))correct++;
    $('#options').querySelectorAll('button').forEach(o=>o.disabled=true);b.className='primary';
    model.teach(item.q,answer);
    $('progress').value=++turn;
    $('.map svg').outerHTML=skyline(day,turn);
    $('#result').textContent='Веса обновлены. Ответ после урока — '+model.reply(item.q);
    const next=document.createElement('button');next.className='primary';next.textContent=turn===3?'Проверить на 10 историях':'Следующий урок →';
    next.onclick=()=>turn===3?finish():lesson();$('#result').append(next);
   };
  });
 }
 function finish(){
  const predictions=predict(),after=score(predictions);
  view.innerHTML='<div class="map"><small>ДЕЛО №'+day+'　 /　 ИТОГИ</small><h1>'+before+' → '+after+' из 10</h1></div><article class="card"><div class="trail"><span>◉　Разведка</span><span>◆　Следы</span><span>⚑　Поиск</span></div><b>'+(after>before?'Получен компас Следопыта':after<before?'Результат снизился':'Результат не изменился')+'</b><p>С первого раза вы решили '+correct+' из 3. Seed проверена на десяти других историях до и после уроков. Каждый раунд начинается с исходных весов.</p><div class="row"><button class="primary" id="share">Бросить вызов</button><button id="postcard">Открытка ↓</button><button id="save">Применить в чате</button><button id="retry">Сначала</button></div><p id="status"></p><details><summary>Разобрать 10 историй</summary><div id="report"></div></details></article>';
  view.querySelector('.trail').remove();
  const hits=predictions.map((p,i)=>p===exam[i].answer);
  $('.map').insertAdjacentHTML('beforeend','<div class="stamp">'+skyline(day,3,hits)+'<b><span>VS Cursor · Следопыт</span><span>№ '+day+' · '+after+'/10</span></b></div>');
  exam.forEach((c,i)=>{
    const row=document.createElement('p');
    row.textContent=(predictions[i]===c.answer?'✓ ':'✕ ')+c.q+'　До — '+baseline[i]+' После — '+predictions[i]+' Верно — '+c.answer;
    $('#report').append(row);
  });
  $('#retry').onclick=()=>open('game');
  $('#save').onclick=()=>{try{localStorage.setItem('seed05:head',JSON.stringify(model.weights()));open('chat')}catch{$('#status').textContent='Нет места для сохранения.'}};
  $('#postcard').onclick=async()=>{
    const svg=$('.stamp svg').cloneNode(true);
    svg.setAttribute('width',1280);svg.setAttribute('height',560);
    const img=new Image();
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await img.decode();
    const canvas=document.createElement('canvas');canvas.width=1360;canvas.height=780;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fffbef';ctx.fillRect(0,0,1360,780);
    ctx.drawImage(img,40,40,1280,560);ctx.fillStyle='#252422';ctx.font='bold 54px Georgia';
    ctx.fillText('Следопыт №'+day+'   ·   '+before+' → '+after+' из 10',40,675);
    ctx.font='30px sans-serif';ctx.fillText('Сможешь лучше?   buddhacoin.github.io/vs-cursor/?day='+day+'&score='+after,40,735);
    const link=document.createElement('a');link.download='Seed-'+day+'.png';link.href=canvas.toDataURL();link.click();
  };
  $('#share').onclick=async()=>{
   const url=location.origin+location.pathname+'?day='+day+'&score='+after;
   try{if(navigator.share)await navigator.share({text:'Мой Следопыт набрал '+after+'/10. А твой?',url});
   else{await navigator.clipboard.writeText(url);$('#status').textContent='Ссылка скопирована'}}catch(e){if(e.name!=='AbortError')$('#status').textContent=url}
  };
 }
 lesson();
}
if(params.has('chat'))open('chat');else if(params.has('game'))open('game');
