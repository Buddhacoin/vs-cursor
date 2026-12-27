import {readFileSync,writeFileSync} from 'node:fs';
import {predict} from './src/model.mjs';
import {renderApp} from './src/apps.mjs';
const model=JSON.parse(readFileSync(new URL('./weights/model.json',import.meta.url)));
const {kind}=predict(model,process.argv[2]||'');
if(!kind) {
  console.error('Уточните запрос / Try todo, counter, calculator, timer or notes');
  process.exitCode=2;
} else {
  const file=process.argv[3]||'app.html';
  writeFileSync(file,renderApp(kind),{flag:'wx'});
  console.log(kind,file);
}
