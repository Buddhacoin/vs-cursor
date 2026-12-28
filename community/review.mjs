import {readFileSync} from 'node:fs';
import {review} from './game.mjs';
const cards=JSON.parse(readFileSync(new URL('./rounds.json',import.meta.url)));
console.log(JSON.stringify(review(cards,process.argv[2]),null,2));
