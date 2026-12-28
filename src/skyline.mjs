// Procedural city engraving. Each address is determined by the challenge number.
export function skyline(day,stage,hits=[]){
 let state=day;
 const rand=n=>(state=(Math.imul(state,1664525)+1013904223)>>>0)>>>8 & 0xffff;
 const r=n=>rand()%n;
 const ink='#392c25',rust='#ba5536',paper='#fbf1db',gold='#ffd158';
 const rect=(x,y,w,h,fill,edge='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+edge+'"/>';
 const path=(d,fill='none',edge=ink,sw=1)=>'<path d="'+d+'" stroke="'+edge+'" stroke-width="'+sw+'" fill="'+fill+'"/>';
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280" role="img" aria-label="Город Следопыта"><defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#854626" opacity=".5" stroke-width=".8"/></pattern><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#f8e6d3"/><stop offset="1" stop-color="#fffcef"/></linearGradient><linearGradient id="mist"><stop stop-color="#fff5df" stop-opacity="0"/><stop offset=".45" stop-color="#fff5df" stop-opacity=".85"/></linearGradient></defs>'+rect(0,0,640,280,'url(#sky)');
 for(let i=-48;i<48;i+=6){
  const half=Math.sqrt(49**2-i*i);
  svg+=rect(454-half,77+i,2*half,5,rust);
 }
 for(let i=0;i<20;i++)svg+=rect(r(620),15+r(102),10+r(50),1,'#e1b599');
 for(let i=0;i<8;i++){
  const x=225+r(145),y=20+r(63);
  svg+=path('M'+x+' '+y+'q5 -2 9 3q2 -5 8 -6');
 }
 for(let l=0;l<2;l++){
  let d='M-10 200';
  for(let i=0;i<=65;i++)d+='L'+i*10+' '+(85+l*26+Math.round(42*Math.sin(i/9))+r(16));
  svg+=path(d+'V280H0Z',l?'#eec7a9':'#f6dcc0','#c37d62');
 }
 for(let x=0;x<650;x+=14){
  const y=116+r(42);
  svg+=rect(x,y,15,130,'#ca8d70')+rect(x+3,y-5,6,6,'#ca8d70');
  for(let j=0;j<4;j++)svg+=rect(x+3,y+j*10+5,3,5,paper);
 }
 let roofs=[];
 for(let i=0;i<10;i++){
  const x=i*65-6,y=145+r(38)-(i===1||i===8?38:0);
  roofs.push(y);
  svg+=rect(x,y,67,280-y,paper,ink)+rect(x+49,y,17,280-y,'url(#hatch)',ink);
  svg+=rect(x+8,y-28,8,27,ink)+path('M'+(x-3)+' '+y+'l28 -26h16l28 26Z',rust)+path('M'+(x-3)+' '+y+'l28 -26 28 26Z',paper);
  for(let j=0;j<5;j++)svg+=rect(x+35+j*4,y-22+j*4,2,20-j*4,'#833c2c');
  svg+=rect(x+21,y-13,8,10,ink)+rect(x-1,y,68,4,ink);
  for(let j=0;j<3;j++){
   const Y=y+11+j*24;
   for(let k=0;k<3;k++){
    const X=x+5+k*15;
    svg+=rect(X,Y,9,15,ink);
    if(k===1&&j===0&&hits[i])svg+='<g class="lit" style="animation-delay:'+i*.19+'s">'+rect(X-3,Y-3,15,21,gold,rust)+rect(X+4,Y-3,1,21,ink)+rect(X-3,Y+6,15,1,ink)+'</g>';
    else svg+=rect(X+4,Y,1,15,paper)+rect(X,Y+6,9,1,paper);
   }
   svg+=rect(x,Y+17,49,1,ink);
  }
  svg+=rect(x+16,240,18,40,ink);
 }
 for(let i=0;i<950;i++)svg+=rect(r(640),r(280),1,1,'#592e222d');
 if(stage<3)svg+=rect(80+stage*195,0,640,280,'url(#mist)');
 const stop=[1,4,7,8][stage],x=stop*65+19,y=roofs[stop]-52;
 svg+='<g transform="translate('+x+' '+y+')"><g class="scout"><path d="M-12 14Q-39 4-47 15L-42 9L-51 8Q-32 -3-9 5" fill="#c54825"/><circle r="23" fill="#19191d"/><g fill="white" class="blink"><rect x="-7" y="-12" rx="3" width="5" height="13"/><rect x="4" y="-12" rx="3" width="5" height="13"/></g>';
 if(stage>=1)svg+=path('M-25 -14Q-16 -32 11 -23L28 -14L8 -14L-18 -9Z',rust);
 if(stage>=2)svg+=rect(18,9,3,18,ink)+rect(13,17,13,13,gold,ink);
 if(stage>=3)svg+='<circle cx="-11" cy="12" r="7" fill="#ffdf91" stroke="#65301a"/>'+path('M-15 16l3 -5 5 -3 -3 5Z',rust);
 return svg+'</g></g></svg>';
}
