const names='Анна Иван Мария Олег Елена Павел Ирина Роман Ольга Оксана'.split(' ');
const places='парке саду театре офисе музее городе доме лесу кафе зале'.split(' ');
export function city(day){
  let x=day;
  const pick=a=>a.splice((x=(Math.imul(x,1664525)+1013904223)>>>0)%a.length,1)[0];
  return Array.from({length:13},(_,i)=>{
    const n=names.slice(),p=places.slice(),c=n.splice(day%10,1)[0],a=pick(n),b=pick(n),u=pick(p),v=pick(p),z=pick(p);
    const kind=[3,1,2,1,0,3,2,1,2,3,0,1,3][i];
    const lines=[a+' в '+u+'.',a+[' теперь в '+v,' не в '+v,' не в '+u,' теперь в '+v][kind]+'.'];
    lines.splice(pick([0,1,2]),0,b+' в '+z+'.');
    const q=lines.join(' ')+' Где '+(kind===3?c:a)+'?';
    const options=[u,v,z].map(s=>'в '+s+'.').concat('нет данных.');
    return {q,options:[pick(options),pick(options),pick(options),pick(options)],answer:['в '+v+'.','в '+u+'.','нет данных.','нет данных.'][kind]};
  });
}

// Only tightly scoped stories can become lessons. Never use the model's guess as a label.
export function verified(text){
 const parts=text.trim().toLowerCase().split('.').map(t=>t.trim());
 const target=parts.pop().match(/^где (?:сейчас )?([а-яё]+)\?$/u)?.[1];
 const valid=name=>names.some(n=>n.toLowerCase()===name);
 if(!valid(target)||!parts.length||parts.length>4)return null;
 const state=new Map();
 for(const part of parts){
  const m=part.match(/^([а-яё]+) (?:(не|теперь|сейчас) )?в ([а-яё]+)$/u);
  if(!m||!valid(m[1])||!places.includes(m[3]))return null;
  const [,who,op,where]=m;
  if(op==='не'){
    if(state.get(who)===where)state.delete(who);
  }else state.set(who,where);
 }
 return state.has(target)?'в '+state.get(target)+'.':'нет данных.';
}
