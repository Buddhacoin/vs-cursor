import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {labels,predict,width} from '../src/model.mjs';
import {renderApp} from '../src/apps.mjs';
const weights=JSON.parse(readFileSync(new URL('../weights/model.json',import.meta.url)));
test('weights are finite and match architecture',()=>{
  assert.equal(weights.output.length,labels.length);
  for(const vector of [...Object.values(weights.input),...weights.output]){
    assert.equal(vector.length,width);
    assert.ok(vector.every(Number.isFinite));
  }
});
test('unknown or oversized input',()=>{
  assert.equal(predict(weights,'🌲').kind,null);
  assert.throws(()=>predict(weights,'a'.repeat(501)));
  assert.throws(()=>renderApp('__proto__'));
});
test('short prompts select the intended examples',()=>{
  for(const [i,kind] of labels.entries()){
    for(const text of [['Список задач','Счётчик','Калькулятор','Таймер','Заметки'],['Todo list','Counter','Calculator','Timer','Notes']]){
      assert.equal(predict(weights,text[i]).kind,kind,text[i]);
    }
    assert.match(renderApp(kind),/^<!doctype html>/);
  }
});

test('all exported app interfaces are in English',()=>{
  for (const kind of labels) {
    const html = renderApp(kind);
    assert.match(html, /<html lang="en">/);
    assert.doesNotMatch(html, /[\u0400-\u04ff]/);
  }
});
