export function choices(card) {
  const places = [...card.q.matchAll(/ в ([а-яё]+)\./gu)].map(m=>'в '+m[1]+'.');
  return [...new Set([...places, 'нет данных.'])];
}

// Only trusted local cards supply text. All submissions remain review requests.
export function review(cards, raw) {
  if(typeof raw !== 'string' || raw.length>140 || !/^seed05b:(?:\d{1,3}-[0-3],){0,4}\d{1,3}-[0-3]$/.test(raw))
    throw Error('Invalid round');
  const seen = new Set();
  return raw.slice(8).split(',').map(pair=>{
    const [id,index]=pair.split('-').map(Number);
    const card=cards[id];
    if(!card || seen.has(id) || choices(card)[index]!==card.expected || card.expected===card.prediction)
      throw Error('Invalid correction');
    seen.add(id);
    return {id,question:card.q, rejected:card.prediction, suggested:card.expected};
  });
}
