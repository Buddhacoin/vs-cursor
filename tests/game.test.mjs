import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {choices,review} from '../community/game.mjs';
const cards=JSON.parse(readFileSync(new URL('../community/rounds.json',import.meta.url)));
test('every card is playable and only verified mistakes can be suggested',()=>{
  let errors=0;
  cards.forEach((card,id)=>{
    assert.ok(choices(card).includes(card.expected));
    if(card.expected!==card.prediction)errors++;
    choices(card).forEach((a,i)=>{
      const code='seed05b:'+id+'-'+i;
      if(a===card.expected && a!==card.prediction){
        assert.equal(review(cards,code)[0].suggested,a);
        assert.throws(()=>review(cards,code+','+id+'-'+i));
      }else assert.throws(()=>review(cards,code));
    });
  });
  assert.ok(errors>=2 && cards.length-errors>=3);
  for(const s of ['seed05b:999-1','free text','seed05b:0-2,99-999','seed05b:1-0\ntext'])
    assert.throws(()=>review(cards,s));
});
