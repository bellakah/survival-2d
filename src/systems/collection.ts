import {key,yields,type ObjectTile,type Resource,type World} from '../world/world.ts';
import type {Save} from './save.ts';

export function resourceOf(object:ObjectTile):Resource|undefined {
  return yields[object.kind as keyof typeof yields];
}

export function applyRemovals(world:World, removed:number[]) {
  for(const id of removed){
    const object=world.objects.get(id);
    if(object && resourceOf(object)) world.objects.delete(id);
  }
}

export function collect(world:World, save:Save, target:ObjectTile) {
  const id=key(target.x,target.y);
  if(world.objects.get(id)!==target) return;
  const item=resourceOf(target);
  if(!item) return;
  world.objects.delete(id);
  save.inventory[item]++;
  save.removed[save.area].push(id);
  return item;
}
