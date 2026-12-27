import {readFileSync} from 'node:fs';
import {labels,predict} from './src/model.mjs';
const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const model=read('./weights/model.json');
const seen=new Set(Object.values(read('./data/train.json')).flat().map(x=>x.toLowerCase().trim()));
const test=read('./data/test.json');
let total=0,passed=0,unknown=0;
for(const kind of labels) {
  let correct=0;
  for(const text of test[kind]) {
    const key=text.toLowerCase().trim();
    if(seen.has(key))throw Error('Overlapping or repeated example: '+text);
    seen.add(key);
    const result=predict(model,text);
    total++;
    if(result.kind===kind){passed++;correct++;}
    if(!result.kind)unknown++;
  }
  console.log(kind,correct+'/'+test[kind].length);
}
console.log({total,passed,unknown,wrong:total-passed-unknown});
const unsupported=read('./data/unsupported.json');
const refused=unsupported.filter(x=>!predict(model,x).kind).length;
console.log('Out-of-scope refusals',refused+'/'+unsupported.length);
