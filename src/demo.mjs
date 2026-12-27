import {labels,predict} from './model.mjs';
import {renderApp} from './apps.mjs';
const $=s=>document.querySelector(s);
let model, url;
const words=['Todo list','Counter','Calculator','Timer','Notes'];
function clear(){
  if(url)URL.revokeObjectURL(url);
  $('#save').hidden=true;
  $('iframe').srcdoc='';
  $('#preview').textContent='Preview';
  $('#status').textContent='';
}
function run(){
  clear();
  const {kind}=predict(model,$('textarea').value);
  if(!kind){
    $('#status').textContent='Uncertain. Try another prompt.';
    return;
  }
  const html=renderApp(kind);
  $('iframe').srcdoc=html;
  url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  $('#save').href=url;
  $('#save').download=kind+'.html';
  $('#save').hidden=false;
  $('#preview').textContent=words[labels.indexOf(kind)];
  $('#status').textContent='Template selected locally. Preview data is temporary.';
}
$('#examples').replaceChildren(...words.map(text=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=text;
    button.onclick=()=>{$('textarea').value=text;if(model)run()};
    return button;
  }));
$('form').onsubmit=e=>{e.preventDefault();if(model)run()};
$('textarea').oninput=clear;

try{
  const response=await fetch('./weights/model.json');
  if(!response.ok)throw Error();
  model=await response.json();
  run();
  $('#run').disabled=false;
}catch{
  $('#status').textContent='Could not load the model.';
}
