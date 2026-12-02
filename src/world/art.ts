import {randomAt, type Ground} from './world.ts';

const palettes = {
  floor:['#45434a','#4d4a51','#3c3b44','#5c5557'],
  wall:['#302d37','#514953','#262631','#6a5c62']
};

export function paintTile(ctx:CanvasRenderingContext2D, ground:Ground, variant:number) {
  if(ground!=='floor' && ground!=='wall')return;
  const colors=palettes[ground];
  ctx.fillStyle=colors[0];
  ctx.fillRect(0,0,32,32);
  for(let i=0;i<34;i++){
    const x=Math.floor(randomAt(variant,i,3)*32),y=Math.floor(randomAt(variant,i,4)*32);
    ctx.fillStyle=colors[1+i%3];
    ctx.fillRect(x,y,1+i%3,1+i%2);
  }
  if(ground==='wall'){
    ctx.fillStyle=colors[3]; ctx.fillRect(0,0,32,4);
    ctx.fillStyle=colors[1]; ctx.fillRect(0,4,32,8);
    ctx.fillStyle=colors[2]; ctx.fillRect(0,28,32,4);
  }
}

export function paintShore(ctx:CanvasRenderingContext2D, mask:number) {
  for(let edge=0;edge<4;edge++){
    if(!(mask & (1<<edge)))continue;
    ctx.save();
    ctx.translate(16,16);ctx.rotate(edge*Math.PI/2);ctx.translate(-16,-16);
    for(let x=0;x<32;x+=2){
      const ripple=Math.round(Math.sin(x*Math.PI/8));
      ctx.fillStyle='#9ec6a8';ctx.fillRect(x,0,2,2+ripple);
      ctx.fillStyle='#ead8a7';ctx.fillRect(x,2+ripple,2,1);
    }
    ctx.restore();
  }
}

export function paintObject(ctx:CanvasRenderingContext2D,kind:'ore'|'portal',underground:boolean) {
  const rect=(color:string,x:number,y:number,w:number,h:number)=>{
    ctx.fillStyle=color; ctx.fillRect(x,y,w,h);
  };
  const shape=(color:string,points:number[][])=>{
    ctx.fillStyle=color; ctx.beginPath();
    points.forEach(([x,y],i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));
    ctx.closePath(); ctx.fill();
  };
  rect('#171e2860',11,65,42,6);
  rect('#171e2860',17,71,30,3);
  if(kind==='portal'){
    shape('#4a4144',[[7,68],[9,46],[15,33],[25,27],[43,28],[54,39],[59,68]]);
    shape('#786a61',[[10,60],[12,45],[19,34],[29,30],[43,32],[53,42],[55,58],
      [47,51],[41,40],[27,39],[19,52]]);
    shape('#212029',[[17,67],[20,48],[27,42],[40,42],[47,49],[51,67]]);
    for(let i=0;i<4;i++) rect(underground?'#ba966c':'#6d625e',22-i,55+3*i,21+2*i,2);
  }else{
    shape('#494752',[[12,65],[15,52],[24,46],[44,47],[52,55],[54,66],[43,71],[22,70]]);
    shape('#797782',[[15,55],[24,47],[42,48],[49,54],[42,60],[24,61]]);
    shape('#a19ca0',[[21,53],[26,49],[41,50],[39,54],[29,56]]);
    rect('#e6a361',25,55,5,5); rect('#f6cb83',26,54,3,2);
    rect('#c88254',39,60,5,4); rect('#f6cb83',40,59,4,2);
  }
}
