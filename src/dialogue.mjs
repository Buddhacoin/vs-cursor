// Seed dialogue. Single-example CPU inference, with cached causal attention.
const sum=(a,b)=>a.map((v,i)=>v+b[i]);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function softmax(x){
  const max=Math.max(...x), e=x.map(v=>Math.exp(v-max)), total=e.reduce((a,b)=>a+b);
  return e.map(v=>v/total);
}
function blend(rows,weights){
  return rows.reduce((a,row,i)=>sum(a,row.map(v=>v*weights[i])),Array(rows[0].length).fill(0));
}
export function dialogue(buffer){
  const length=new DataView(buffer).getUint32(0,true), start=8+length;
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,length)));
  const w={};
  for(const [k,v] of Object.entries(meta)){
    if(k!=='__metadata__') w[k]=Array.from(new Float32Array(buffer.slice(start+v.data_offsets[0],start+v.data_offsets[1])));
  }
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
  const emb=(key,id)=>w[key+'.weight'].slice(id*64,id*64+64);

  return input=>{
    const clean=input.toLowerCase().trim().replace(/[.!?…]+$/u,'').replace(/[,]/g,'').replace(/\s+/gu,' ').trim();
    const pair=clean.match(/^(?:сколько будет |сколько |посчитай |what is )?(\d{2,3}) *\+ *(\d{2,3}) *=?$/u);
    const reverse=t=>[...t].reverse().join('');
    const n=pair?Math.max(pair[1].length,pair[2].length):0;
    const prompt=pair?reverse(pair[1].padStart(n,'0'))+'+'+reverse(pair[2].padStart(n,'0'))+'=':'?'+clean+'\n';
    const ids=[...new TextEncoder().encode(prompt)],cache=[[],[]],out=[];
    if(ids.length>68)return null;
    for(let t=0;t<96;t++){
      let h=sum(emb('token',ids[t]),emb('position',t));
      for(let i=0;i<2;i++){
        const l='blocks.layers.'+i+'.',z=norm(h,l+'ln1');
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
      const x=norm(h,'blocks.ln'),scores=linear(x,'head');

      if(t<ids.length-1)continue;
      const best=Math.max(...scores),id=scores.indexOf(best);
      if(!pair && softmax(scores)[id]<.40)return null;
      if(id===10)break;
      out.push(id);ids.push(id);
      if(pair&&out.length===n+1)break;
    }
    const value=new TextDecoder().decode(Uint8Array.from(out));
    if(pair)return /^\d+$/.test(value)?reverse(value).replace(/^0+(?=\d)/,''):null;
    return value&&!/[\u0000-\u001f�]/.test(value)?value:null;
  };
}
