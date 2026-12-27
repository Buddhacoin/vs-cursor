import {labels,predict} from './model.mjs';
import {renderApp} from './apps.mjs';
const $=s=>document.querySelector(s);
let english=!navigator.language.startsWith('ru'), model, url;
const words=()=>english ? ['Todo list','Counter','Calculator','Timer','Notes'] :
  ['Список задач','Счётчик','Калькулятор','Таймер','Заметки'];
function clear(){
  if(url)URL.revokeObjectURL(url);
  $('#save').hidden=true;
  $('iframe').srcdoc='';
  $('#preview').textContent=english?'Preview':'Предпросмотр';
  $('#status').textContent='';
}
function run(){
  clear();
  const {kind}=predict(model,$('textarea').value);
  if(!kind){
    $('#status').textContent=english?'Uncertain. Try another prompt.':'Не удалось выбрать шаблон. Уточните запрос.';
    return;
  }
  const html=renderApp(kind);
  $('iframe').srcdoc=html;
  url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  $('#save').href=url;
  $('#save').download=kind+'.html';
  $('#save').hidden=false;
  $('#preview').textContent=words()[labels.indexOf(kind)];
  $('#status').textContent=english?'Template selected locally. Preview data is temporary.':'Шаблон выбран на устройстве. Данные в предпросмотре временные.';
}
function language(){
  document.documentElement.lang=english?'en':'ru';
  $('#lang').textContent=english?'RU':'EN';
  $('#title').textContent=english?'What shall we build?':'Какое приложение соберём?';
  $('#info').textContent=english?'A small neural network selects one of five fixed Russian-language apps. Your prompt stays in the browser.':'Небольшая нейросеть выбирает один из пяти готовых шаблонов. Запрос остаётся в браузере.';
  $('#run').textContent=english?'Build →':'Собрать →';
  $('#save').textContent=english?'Download HTML ↓':'Скачать HTML ↓';
  $('#feedback').textContent=english?'Suggest a change ↗':'Предложить улучшение ↗';
  $('#examples').replaceChildren(...words().map(text=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=text;
    button.onclick=()=>{$('textarea').value=text;if(model)run()};
    return button;
  }));
  if(model)run();
}
$('#lang').onclick=()=>{english=!english;language()};
$('form').onsubmit=e=>{e.preventDefault();if(model)run()};
$('textarea').oninput=clear;
if(english)$('textarea').value='Make a todo list';
language();
try{
  const response=await fetch('./weights/model.json');
  if(!response.ok)throw Error();
  model=await response.json();
  run();
  $('#run').disabled=false;
}catch{
  $('#status').textContent=english?'Could not load the model.':'Не удалось загрузить модель.';
}
