import type {Area, Point, Resource} from '../world/world.ts';
const storageKey='survival-2d.save.v1';
export type Save = {version:1; seed:string; area:Area; position:Point|null;
  inventory:Record<Resource,number>; removed:Record<Area,number[]>};
export function newSave(seed:string):Save {
  return {version:1,seed,area:'surface',position:null,inventory:{wood:0,stone:0,ore:0},
    removed:{surface:[],cave:[]}};
}
export function decodeSave(raw:string|null):Save|null {
  try {
    const s=JSON.parse(raw ?? 'null');
    const count=(value:unknown)=>Number.isSafeInteger(value) && Number(value)>=0;
    if (s?.version!==1 || typeof s.seed!=='string' || !s.seed ||
      (s.area!=='surface' && s.area!=='cave') ||
      (s.position!==null && (!Number.isFinite(s.position?.x) || !Number.isFinite(s.position?.y))) ||
      !['wood','stone','ore'].every(k=>count(s.inventory?.[k])) ||
      !['surface','cave'].every(k=>Array.isArray(s.removed?.[k]) &&
        s.removed[k].every((value:unknown)=>count(value) && Number(value)<65536))) return null;
    return s;
  } catch { return null; }
}
export function load(seed:string|null):Save {
  try {
    const saved=decodeSave(localStorage.getItem(storageKey));
    if (saved && (!seed || saved.seed===seed)) return saved;
  } catch { /* Storage may be unavailable in private or restricted contexts. */ }
  return newSave(seed || Math.random().toString(36).slice(2,10));
}
export function persist(save:Save) {
  try {localStorage.setItem(storageKey,JSON.stringify(save)); return true;}
  catch {return false;}
}
