import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {builder} from '../src/dialogue.mjs'
const bytes=readFileSync(new URL('../weights/seed/dialogue.safetensors',import.meta.url))
const model=builder(Uint8Array.from(bytes).buffer)
test('learn alternating wood and stone without changing the source checkpoint',()=>{
 const original=model(0)
 let w=original.weights
 for(let i=0;i<60;i++)w=model(i%2,1-i%2,w).weights
 const restored=JSON.parse(JSON.stringify(w))
 for(const m of [0,1]){
  const pred=model(m,undefined,restored)
  console.log(m,model(m).p[1-m],pred.p[1-m])
  assert.equal(pred.next,1-m)
  assert.ok(pred.p[1-m]>model(m).p[1-m])
 }
 assert.notDeepEqual(w,original.weights)
 assert.deepEqual(model(0),original)
 assert.throws(()=>model(0,6))
})
