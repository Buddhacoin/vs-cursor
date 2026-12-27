export const labels = ['todo','counter','calculator','timer','notes'];
export const width = 16;
export function features(text) {
  const keys = new Set();
  for (const word of text.toLowerCase().replaceAll('ё','е').match(/[a-zа-я0-9]+/g) || []) {
    const padded = '^' + word + '$';
    for (let size=3; size<=5; size++)
      for (let i=0; i+size<=padded.length; i++) keys.add(padded.slice(i,i+size));
  }
  return [...keys];
}

export function forward(model, text) {
  const ids = features(text).filter(k=>Object.hasOwn(model.input,k));
  const scale = 1 / Math.sqrt(Math.max(1,ids.length));
  const hidden = Array.from({length:width},(_,j)=>
    Math.tanh(scale * ids.reduce((s,k)=>s+model.input[k][j],0)));
  const logits = model.output.map(row=>row.reduce((s,w,j)=>s+w*hidden[j],0));
  const exp = logits.map(v=>Math.exp(v-Math.max(...logits)));
  const probs = exp.map(v=>v/exp.reduce((a,b)=>a+b,0));
  return {ids,scale,hidden,probs};
}

export function predict(model,text) {
  if (typeof text!=='string' || text.length>500 || model.format!==1) throw Error('Invalid input');
  const {ids,probs}=forward(model,text);
  const score=Math.max(...probs);
  const best=probs.indexOf(score);
  const cues=ids.filter(k=>model.cues[best].includes(k));
  return {kind:cues.length>=2 && score>=0.55 ? labels[best] : null,score};
}
