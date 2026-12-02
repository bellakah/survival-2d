import Phaser from 'phaser';
import {blocked,createWorld,key,neighbors,randomAt,TILE,
  type Ground,type ObjectTile,type Point,type Resource,type World} from '../world/world.ts';
import {paintObject,paintShore,paintTile} from '../world/art.ts';
import {load,persist,type Save} from '../systems/save.ts';
import {applyRemovals,collect,resourceOf} from '../systems/collection.ts';

const directions=['up','right','down','left'];
const lpcRows:Record<string,number>={up:0,left:1,down:2,right:3};
const terrain:Ground[]=['grass','dirt','sand','water','floor','wall'];
const variants=24;
const labels:Record<Resource,string>={wood:'Madeira',stone:'Pedra',ore:'Min�rio'};
const tileOf=(p:Point)=>({x:Math.floor(p.x/TILE),y:Math.floor(p.y/TILE)});
const center=(p:Point)=>({x:(p.x+0.5)*TILE,y:(p.y+0.5)*TILE});

export class SurvivalScene extends Phaser.Scene {
  private state!:Save;
  private world!:World;
  private player!:Phaser.GameObjects.Sprite;
  private ground!:Phaser.Tilemaps.Tilemap;
  private sprites=new Map<number,Phaser.GameObjects.Image>();
  private keys!:Record<string,Phaser.Input.Keyboard.Key>;
  private facing='down';
  private walk=0;
  private timeToSave=0;
  private message='';
  private messageUntil=0;

  preload(){
    const assets=import.meta.env.BASE_URL+'assets/';
    for(const mode of ['idle','walk']){
      this.load.spritesheet('player-'+mode,assets+'characters/survivor-'+mode+'.png',
        {frameWidth:64,frameHeight:64});
    }
    this.load.image('surface-tiles',assets+'surface/spring.png');
    for(const kind of ['tree','rock','plant']) this.load.image(kind,assets+'surface/'+kind+'.png');
  }

  create(){
    this.state=load(new URLSearchParams(location.search).get('seed'));
    const keyboard=this.input.keyboard!;
    this.keys=keyboard.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E') as typeof this.keys;
    keyboard.addCapture(['W','A','S','D','UP','LEFT','DOWN','RIGHT','E']);
    this.makeTextures();
    this.player=this.add.sprite(0,0,'player-idle',4).setOrigin(0.5,62/64);
    this.enter();
    const saveOnHide=()=>this.save();
    window.addEventListener('pagehide',saveOnHide);
    this.events.once('shutdown',()=>window.removeEventListener('pagehide',saveOnHide));
  }

  private makeTextures(){
    const atlas=this.textures.createCanvas('terrain',TILE*variants,TILE*terrain.length)!;
    const ctx=atlas.context;
    const surface=this.textures.get('surface-tiles').getSourceImage() as HTMLImageElement;
    for(const [row,ground] of terrain.entries()) {
      const count=ground==='sand'?variants:8;
      for(let variant=0;variant<count;variant++){
        ctx.save(); ctx.translate(variant*TILE,row*TILE);
        ctx.beginPath();ctx.rect(0,0,TILE,TILE);ctx.clip();
        if(row<4){
          ctx.drawImage(surface,variant%3*TILE,row*TILE,TILE,TILE,0,0,TILE,TILE);
          if(ground==='sand' && variant>=8)paintShore(ctx,variant-8);
        }else paintTile(ctx,ground,variant+row*8);
        ctx.restore();
      }
    }
    atlas.refresh();
    for(const kind of ['ore','portal'] as const){
      for(const cave of kind==='portal'?[false,true]:[false]){
        const texture=this.textures.createCanvas(cave?'cave-portal':kind,64,76)!;
        paintObject(texture.context,kind,cave);texture.refresh();
      }
    }
  }

  private enter(){
    this.ground?.destroy();
    for(const sprite of this.sprites.values()) sprite.destroy();
    this.sprites.clear();
    const world=this.world=createWorld(this.state.seed,this.state.area);
    applyRemovals(world,this.state.removed[this.state.area]);
    const data=Array.from({length:world.size},(_,y)=>Array.from({length:world.size},(_,x)=>{
      const ground=world.groundAt(x,y);
      const shore=ground==='sand'?neighbors.reduce((mask,d,i)=>
        world.groundAt(x+d.x,y+d.y)==='water'?mask|(1<<i):mask,0):0;
      const variant=shore?shore+8:Math.floor(randomAt(world.hash,x,y)*8);
      return terrain.indexOf(ground)*variants+variant;
    }));
    this.ground=this.make.tilemap({data,tileWidth:TILE,tileHeight:TILE});
    const tiles=this.ground.addTilesetImage('terrain','terrain',TILE,TILE,0,0,0)!;
    this.ground.createLayer(0,tiles,0,0)!.setDepth(-1);
    const start=this.state.position && this.canStand(this.state.position.x,this.state.position.y)
      ? this.state.position : center(world.spawn);
    this.player.setPosition(start.x,start.y).setDepth(start.y);
    const camera=this.cameras.main;
    camera.setBounds(0,0,world.size*TILE,world.size*TILE);
    camera.setZoom(2).startFollow(this.player,true);
    camera.centerOn(start.x,start.y);
    this.drawNearby();
    this.renderHud();
    this.save();
  }

  private drawNearby(){
    const p=tileOf(this.player), camera=this.cameras.main;
    const rx=Math.ceil(camera.width/(camera.zoom*TILE*2))+4;
    const ry=Math.ceil(camera.height/(camera.zoom*TILE*2))+4;
    for(const [id,sprite] of this.sprites){
      const obj=this.world.objects.get(id);
      if(!obj || Math.abs(obj.x-p.x)>rx || Math.abs(obj.y-p.y)>ry){
        sprite.destroy();this.sprites.delete(id);
      }
    }
    for(let y=Math.max(0,p.y-ry);y<=Math.min(this.world.size-1,p.y+ry);y++)
      for(let x=Math.max(0,p.x-rx);x<=Math.min(this.world.size-1,p.x+rx);x++){
        const id=key(x,y),obj=this.world.objects.get(id);
        if(!obj || this.sprites.has(id)) continue;
        const pos=center(obj);
        const texture=obj.kind==='portal' && this.state.area==='cave'?'cave-portal':obj.kind;
        const sprite=this.add.image(pos.x,pos.y,texture).setDepth(pos.y);
        const origin={tree:0.97,rock:0.9,ore:0.89,plant:0.8,portal:0.89};
        sprite.setOrigin(0.5,origin[obj.kind]).setScale(obj.kind==='tree'?0.8:1);
        this.sprites.set(id,sprite);
      }
  }

  private canStand(x:number,y:number){
    return [-7,7].every(dx=>[-5,5].every(dy=>{
      const p=tileOf({x:x+dx,y:y+dy});
      return !blocked(this.world,p.x,p.y);
    }));
  }

  private target(){
    const p=tileOf(this.player);
    const facing=neighbors[directions.indexOf(this.facing)];
    for(const offset of [{x:0,y:0},facing,...neighbors]){
      const x=p.x+offset.x,y=p.y+offset.y;
      if(!this.world.groundAt(x,y)) continue;
      const object=this.world.objects.get(key(x,y));
      if(object && object.kind!=='plant') return object;
    }
  }

  private interact(obj:ObjectTile){
    if(obj.kind==='portal'){
      this.state.area=this.state.area==='surface'?'cave':'surface';
      this.state.position=null;
      this.message='';
      this.enter();
      return;
    }
    const item=collect(this.world,this.state,obj);
    if(!item) return;
    this.message='+1 '+labels[item].toLowerCase();
    this.messageUntil=this.time.now+1500;
    this.save();
  }

  private save(){
    this.state.position={x:this.player.x,y:this.player.y};
    if(!persist(this.state)){
      this.message='Armazenamento local indispon�vel';
      this.messageUntil=this.time.now+3500;
    }
  }

  private renderHud(obj?:ObjectTile){
    const area=this.state.area==='cave'?'Caverna':'Superf�cie';
    const inventory=Object.entries(this.state.inventory).map(([id,n])=>labels[id as Resource]+' '+n).join(' � ');
    const prompt=obj?.kind==='portal'?(area==='Caverna'?'E � Voltar � superf�cie':'E � Entrar na caverna')
      : obj?'E � Coletar '+labels[resourceOf(obj)!].toLowerCase():'';
    const display=(id:string,value:string)=>{
      const element=document.getElementById(id)!;
      if(element.textContent!==value)element.textContent=value;
    };
    display('location',area+' � Seed '+this.state.seed);
    display('inventory',inventory);
    display('hint',this.time.now<this.messageUntil && this.message?this.message:prompt);
  }

  update(_time:number,delta:number){
    const {keys:k,player:p}=this;
    const x=Number(k.D.isDown||k.RIGHT.isDown)-Number(k.A.isDown||k.LEFT.isDown);
    const y=Number(k.S.isDown||k.DOWN.isDown)-Number(k.W.isDown||k.UP.isDown);
    const previousX=p.x,previousY=p.y;
    if(x||y){
      this.facing=x?(x>0?'right':'left'):(y>0?'down':'up');
      const speed=Math.min(delta,50)*0.132/Math.hypot(x,y);
      if(this.canStand(p.x+x*speed,p.y))p.x+=x*speed;
      if(this.canStand(p.x,p.y+y*speed))p.y+=y*speed;
    }
    this.walk=p.x!==previousX||p.y!==previousY?this.walk+delta:0;
    const row=lpcRows[this.facing];
    const moving=this.walk>0;
    const frame=moving?row*9+1+Math.floor(this.walk/95)%8
      :row*2+Math.floor(this.time.now/450)%2;
    p.setDepth(p.y).setTexture(moving?'player-walk':'player-idle',frame);
    const target=this.target();
    if(Phaser.Input.Keyboard.JustDown(k.E) && target)this.interact(target);
    this.drawNearby();
    this.renderHud(this.target());
    this.timeToSave+=delta;
    if(this.timeToSave>=1500){this.timeToSave=0;this.save();}
  }
}
