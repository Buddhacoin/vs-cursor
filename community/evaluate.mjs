import http from 'node:http';
import {readFileSync} from 'node:fs';
import {isAbsolute} from 'node:path';

const endpoint = process.argv[2];
if (!endpoint || !(isAbsolute(endpoint) || (/^[1-9]\d{0,4}$/.test(endpoint) && +endpoint <= 65535)))
  throw Error('Pass an absolute Unix socket path or loopback port');
const target = isAbsolute(endpoint) ? {socketPath:endpoint} : {hostname:'127.0.0.1', port:+endpoint};
const exam = readFileSync(0,'utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line).messages);
const normalize = x => x.normalize('NFKC').trim().toLowerCase().replace(/[.。!]$/u,'');
let correct=0, errors=0;
for (const [i,[question,expected]] of exam.entries()) {
  const start = Date.now();
  try {
    const reply = await new Promise((resolve,reject)=>{
      const req = http.request({...target,path:'/v1/chat/completions',method:'POST',
        signal:AbortSignal.timeout(90000),headers:{'content-type':'application/json'}},res=>{
        let data='';
        res.setEncoding('utf8');
        res.on('error',reject);
        res.on('data',s=>{data+=s; if(data.length>131072) res.destroy(Error('too large'));});
        res.on('end',()=>{
          try {
            if(res.statusCode!==200) throw Error('HTTP '+res.statusCode);
            resolve(JSON.parse(data).choices[0].message.content);
          } catch(e) { reject(e); }
        });
      });
      req.on('error',reject);
      req.end(JSON.stringify({model:process.argv[3] || 'local',temperature:0,max_tokens:32,
        messages:[{role:'system',content:'Follow the requested format. Be concise.'},
          {role:'user',content:question.content}],stream:false,cache_prompt:false}));
    });
    const pass=normalize(reply)===normalize(expected.content);
    if(pass) correct++;
    console.log(i+1,pass?'pass':'miss',Date.now()-start,'ms');
  } catch { errors++; console.log(i+1,'error'); }
}
console.log({correct,errors,total:exam.length});
if(errors) process.exitCode=1;
