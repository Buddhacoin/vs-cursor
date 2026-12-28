import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';

const data=name=>readFileSync(new URL('../community/'+name+'.jsonl',import.meta.url),'utf8').trim();
test('single-turn Instruct pairs and disjoint questions',()=>{
  const questions=new Set();
  for(const file of ['train','exam']){
    for(const line of data(file).split(/\r?\n/)){
      const row=JSON.parse(line);
      assert.deepEqual(Object.keys(row),['messages']);
      assert.deepEqual(row.messages.map(x=>x.role),['user','assistant']);
      row.messages.forEach((m,i)=>{
        assert.deepEqual(Object.keys(m).sort(),['content','role']);
        assert.equal(m.content,m.content.trim());
        assert.ok(m.content.length && m.content.length <= [600,1200][i]);
        assert.doesNotMatch(m.content,/<\||\[\/?INST\]|\x00|\S+@\S+\.\S+/i);
      });
      const key=row.messages[0].content.normalize('NFKC').toLowerCase();
      assert.ok(!questions.has(key));
      questions.add(key);
    }
  }
});
test('local runner keeps the reference answer out of the request', async t=>{
  let body='';
  const server=createServer(async(req,res)=>{
    for await(const part of req) body+=part;
    res.end(JSON.stringify({choices:[{message:{content:'Example.'}}]}));
  });
  t.after(()=>server.close());
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const child=spawn(process.execPath,['community/evaluate.mjs',String(server.address().port)]);
  let out='';
  child.stdout.on('data',s=>out+=s);
  child.stdin.end(JSON.stringify({messages:[{role:'user',content:'test?'},{role:'assistant',content:'example'}]}));
  assert.equal((await once(child,'close'))[0],0);
  assert.match(out,/correct: 1/);
  assert.doesNotMatch(body,/example/i);
  assert.equal(JSON.parse(body).messages.at(-1).content,'test?');
});
