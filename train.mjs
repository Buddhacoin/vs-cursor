import {readFileSync,writeFileSync} from 'node:fs';
import {features,forward,labels,width} from './src/model.mjs';
const data=JSON.parse(readFileSync(new URL('./data/train.json',import.meta.url)));
let seed=71;
function random() {
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
}
const init=()=>Array.from({length:width},()=>0.2*(random()-0.5));
const model={format:1,input:Object.create(null),output:labels.map(init)};
const samples=labels.flatMap((label,y)=>data[label].map(text=>({text,y})));
for(const {text} of samples)
  for(const key of features(text)) model.input[key]??=init();
// Retain distinctive substrings as a conservative domain check.
const owners=new Map();
for(const {text,y} of samples) {
  for(const key of features(text)) {
    if(key.length<5)continue;
    if(!owners.has(key))owners.set(key,new Set());
    owners.get(key).add(y);
  }
}
model.cues=labels.map((_,y)=>[...owners].filter(([,set])=>set.size===1 && set.has(y)).map(([key])=>key));
for(let epoch=0;epoch<40;epoch++) {
  for(let i=samples.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [samples[i],samples[j]]=[samples[j],samples[i]];
  }
  for(const {text,y} of samples) {
    const {ids,scale,hidden,probs}=forward(model,text);
    const errors=probs.map((p,i)=>p-Number(i===y));
    const rate=0.15;
    for(let j=0;j<width;j++) {
      const grad=errors.reduce((s,e,i)=>s+e*model.output[i][j],0)*(1-hidden[j]**2);
      for(const key of ids) model.input[key][j]-=rate*grad*scale;
      errors.forEach((e,i)=>model.output[i][j]-=rate*e*hidden[j]);
    }
  }
}
const json=JSON.stringify(model,(_,v)=>typeof v==='number'?Number(v.toFixed(6)):v);
writeFileSync(process.argv[2]||'weights/model.json',json+'\n');
console.log(samples.length,'examples,',width*(Object.keys(model.input).length+labels.length),'weights');
