export const TILE = 32;
export const SIZE = 256;
export type Area = 'surface' | 'cave';
export type Ground = 'grass' | 'dirt' | 'sand' | 'water' | 'floor' | 'wall';
export type Kind = 'tree' | 'rock' | 'ore' | 'plant' | 'portal';
export type Resource = 'wood' | 'stone' | 'ore';
export type Point = { x: number; y: number };
export type ObjectTile = Point & { kind: Kind };
export const yields = { tree: 'wood', rock: 'stone', ore: 'ore' } as const;
export const key = (x: number, y: number) => y * SIZE + x;
export const neighbors = [{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}];
export function seedNumber(seed: string) {
  let value = 2166136261;
  for (const letter of seed) value = Math.imul(value ^ letter.codePointAt(0)!, 16777619);
  return value;
}
export function randomAt(seed: number, x: number, y: number) {
  let n = seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function noise(seed: number, x: number, y: number, scale: number) {
  const gx = Math.floor(x / scale), gy = Math.floor(y / scale);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const a = smooth(x / scale - gx), b = smooth(y / scale - gy);
  const mix = (u: number, v: number, t: number) => u + (v - u) * t;
  return mix(mix(randomAt(seed,gx,gy),randomAt(seed,gx+1,gy),a),
    mix(randomAt(seed,gx,gy+1),randomAt(seed,gx+1,gy+1),a),b);
}
export function createWorld(seed: string, area: Area) {
  const hash = seedNumber(seed + area);
  const size = area === 'surface' ? SIZE : 64;
  const spawn = { x: size / 2, y: size / 2 };
  const portal = { x: spawn.x + 4, y: spawn.y };
  const terrain: Ground[][] = Array.from({length:size}, () => []);
  const objects = new Map<number, ObjectTile>();
  const put = (x:number,y:number,kind:Kind) => objects.set(key(x,y),{x,y,kind});
  const groundAt = (x:number,y:number) => terrain[y]?.[x];
  const traversable = (x:number,y:number) => {
    const ground = groundAt(x,y);
    return !!ground && ground !== 'water' && ground !== 'wall';
  };
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const distance = Math.max(Math.abs(x-spawn.x),Math.abs(y-spawn.y));
    const edge = Math.min(x,y,size-1-x,size-1-y);
    const height = noise(hash,x,y,32)*0.76 + noise(hash+1,x,y,9)*0.24;
    if (area === 'surface') {
      const level = height - Math.max(0,10-edge)*0.04 + Math.max(0,1-distance/15)*0.5;
      terrain[y][x] = distance<=5 ? 'grass' : level<0.37 ? 'water' : level<0.44 ? 'sand'
        : noise(hash+2,x,y,15)<0.32 ? 'dirt' : 'grass';
    } else {
      terrain[y][x] = edge<2 || (distance>6 && height<0.49) ? 'wall' : 'floor';
    }
  }
  const reachable = new Set([key(spawn.x,spawn.y)]);
  const queue = [spawn];
  for (let i=0;i<queue.length;i++) {
    const p = queue[i];
    for (const offset of neighbors) {
      const x=p.x+offset.x, y=p.y+offset.y;
      if (!traversable(x,y) || reachable.has(key(x,y))) continue;
      reachable.add(key(x,y));
      queue.push({x,y});
    }
  }
  if (area==='cave') {
    for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
      if (!reachable.has(key(x,y))) terrain[y][x]='wall';
    }
  }
  for (const {x,y} of queue) {
    if (Math.max(Math.abs(x-spawn.x),Math.abs(y-spawn.y))<=6) continue;
    const r = randomAt(hash+3,x,y);
    // Blocking resources stay off the even axes, leaving routes through open ground.
    // Require a fully walkable ring so obstacles never seal a narrow corridor.
    const room = x%2===1 && y%2===1 && [-1,0,1].every(dy =>
      [-1,0,1].every(dx => traversable(x+dx,y+dy)));
    if (area==='cave') {
      if (room && r<0.3) put(x,y,'ore');
    } else if (groundAt(x,y)==='grass') {
      if (room && r<0.23) put(x,y,'tree');
      else if (room && r<0.37) put(x,y,'rock');
      else if (r>0.9) put(x,y,'plant');
    } else if (groundAt(x,y)==='dirt' && room && r<0.25) put(x,y,'rock');
  }
  if (area==='surface') {
    put(spawn.x-3,spawn.y-2,'tree');
    put(spawn.x+1,spawn.y+3,'rock');
  } else put(spawn.x-3,spawn.y-2,'ore');
  put(portal.x,portal.y,'portal');
  return {size,spawn,portal,objects,groundAt,traversable,hash};
}
export type World = ReturnType<typeof createWorld>;
export function blocked(world: World, x: number, y: number) {
  const kind = world.objects.get(key(x,y))?.kind;
  return !world.traversable(x,y) || kind==='tree' || kind==='rock' || kind==='ore';
}
