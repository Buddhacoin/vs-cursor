import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dialogue} from '../src/dialogue.mjs'
test('Twittli dialogue and arithmetic use one checkpoint',()=>{
 const reply=dialogue(Uint8Array.from(readFileSync(new URL('../weights/seed/dialogue.safetensors',import.meta.url))).buffer)
 assert.match(reply('Привет!'),/Twittli/)
 assert.doesNotMatch(reply('Привет!'),/Seed/)
 assert.equal(reply('19+19'),'38')
 assert.equal(reply('567 + 873'),'1440')
 assert.equal(reply('что происходит сегодня в мире?'.repeat(5)),null)
})
