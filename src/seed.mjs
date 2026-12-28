// Seed 0.5b. Single-example CPU inference, with cached causal attention.
const sum=(a,b)=>a.map((v,i)=>v+b[i]);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function softmax(x){
  const max=Math.max(...x), e=x.map(v=>Math.exp(v-max)), total=e.reduce((a,b)=>a+b);
  return e.map(v=>v/total);
}
function blend(rows,weights){
  return rows.reduce((a,row,i)=>sum(a,row.map(v=>v*weights[i])),Array(rows[0].length).fill(0));
}
export function seed(buffer,vocab){
  const length=new DataView(buffer).getUint32(0,true), start=8+length;
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,length)));
  const w={};
  for(const [k,v] of Object.entries(meta)){
    if(k!=='__metadata__') w[k]=Array.from(new Float32Array(buffer.slice(start+v.data_offsets[0],start+v.data_offsets[1])));
  }
  const head=w['decoder.head.weight'], initial=head.slice();
  const baseKey=w['key.weight'].slice(),size=head.length;
  function linear(x,k){
    const W=w[k+'.weight'],b=w[k+'.bias'], n=x.length;
    return Array.from({length:W.length/n},(_,i)=>{
      let s=b?.[i]??0;
      for(let j=0;j<n;j++)s+=x[j]*W[i*n+j];
      return s;
    });
  }
  function norm(x,k){
    const mu=x.reduce((s,v)=>s+v,0)/64;
    const r=Math.sqrt(x.reduce((s,v)=>s+(v-mu)**2,0)/64+1e-5);
    return x.map((v,i)=>(v-mu)/r*w[k+'.weight'][i]+w[k+'.bias'][i]);
  }
  function ids(text){
    return (text.toLowerCase().match(/[\p{L}\p{N}_]+|[^\s]/gu)||[]).map(t=>vocab.indexOf(t));
  }
  const emb=(key,id)=>w[key+'.weight'].slice(id*64,id*64+64);
  function forward(text,target){
    const parts=text.trim().split('.').map(ids);
    if(parts.length<2||parts.length>5||parts.some(a=>!a.length||a.length>12||a.includes(-1)))return null;
    const vectors=parts.map(row=>row.map(i=>emb('words',i)).reduce(sum));
    const q=linear(vectors.pop(),'query');
    vectors.push(w.empty);
    const scores=vectors.map((v,i)=>dot(q,linear(v,'key'))/8+(i===vectors.length-1?0:i*w.recency[0]));
    const att=softmax(scores);
    const context=blend(vectors.map(v=>linear(v,'value')),att);
    const cache=[[],[]], out=[], trace=[];
    let id=2;
    for(let t=0;t<5;t++){
      let h=sum(sum(emb('decoder.token',id),emb('decoder.position',t)),context);
      for(let i=0;i<2;i++){
        const l='decoder.blocks.layers.'+i+'.',z=norm(h,l+'ln1');
        const proj=name=>linear(z,l+'attention.'+name+'_proj');
        const query=proj('query'),hist=cache[i];
        hist.push([proj('key'),proj('value')]);
        const values=[];
        for(let j=0;j<64;j+=16){
          const part=a=>a.slice(j,j+16);
          values.push(...blend(hist.map(a=>part(a[1])),softmax(hist.map(a=>dot(part(query),part(a[0]))/4))));
        }
        h=sum(h,linear(values,l+'attention.out_proj'));
        h=sum(h,linear(linear(norm(h,l+'ln2'),l+'linear1').map(v=>Math.max(0,v)),l+'linear2'));
      }
      const x=norm(h,'decoder.blocks.ln'),scores=linear(x,'decoder.head');
      id=target?target[t]:scores.indexOf(Math.max(...scores));
      trace.push({x,p:softmax(scores),id});
      if(id===3)break;
      out.push(vocab[id]);
    }
    return {answer:out.join(' ').replace(' .','.'),trace,att,q,vectors};
  }
  return {
    reply:q=>forward(q)?.answer??null,
    teach(q,a){
      const target=[...ids(a),3];
      if(target.length>5||target.includes(-1))throw Error('Unsupported answer');
      // Supervise which fact to attend to, including the learned empty slot.
      const segments=q.split('.').map(ids), question=segments.pop();
      const index=segments.findLastIndex(row=>question.includes(row[0]));
      for(let step=0;step<4;step++){
        const info=forward(q,target);
        const focus=index<0?info.att.length-1:index;
        for(let i=0;i<info.att.length;i++){
          const rate=0.009*((i===focus?1:0)-info.att[i])/8;
          for(let j=0;j<64;j++)for(let k=0;k<64;k++)
            w['key.weight'][64*j+k]+=rate*info.q[j]*info.vectors[i][k];
        }
      }
      for(let step=0;step<3;step++){
        const {trace}=forward(q,target);
        for(const {x,p,id} of trace)for(let k=0;k<p.length;k++){
          const rate=0.001*((id===k?1:0)-p[k])/trace.length;
          for(let j=0;j<64;j++)head[k*64+j]+=rate*x[j];
        }
      }
    },
    reset(){head.splice(0,size,...initial);w['key.weight']=baseKey.slice()},
    weights(){return head.concat(w['key.weight'])},
    restore(data){
      const base=initial.concat(baseKey);
      if(Array.isArray(data)&&data.length===base.length&&data.every((v,i)=>Number.isFinite(v)&&Math.abs(v-base[i])<2)){
        head.splice(0,size,...data.slice(0,size));w['key.weight']=data.slice(size);
      }
    }
  };
}
