import test from 'node:test';
import assert from 'node:assert/strict';
import {blocked,createWorld,key,neighbors} from '../src/world/world.ts';
import {decodeSave,newSave} from '../src/systems/save.ts';
import {applyRemovals,collect} from '../src/systems/collection.ts';

test('seed reproduz o relevo e os recursos',()=>{
  const a=createWorld('cedro','surface'),b=createWorld('cedro','surface');
  assert.equal(a.size,256);
  assert.deepEqual(a.objects,b.objects);
  assert.notDeepEqual(a.objects,createWorld('outra','surface').objects);
  const grounds=new Set();
  for(let y=0;y<a.size;y++) for(let x=0;x<a.size;x++){
    assert.equal(a.groundAt(x,y),b.groundAt(x,y));
    grounds.add(a.groundAt(x,y));
    if(a.groundAt(x,y)==='water') assert.equal(blocked(a,x,y),true);
  }
  assert.deepEqual(grounds,new Set(['water','sand','grass','dirt']));
  assert.equal(blocked(a,-1,0),true);
});
test('spawn, portal e recursos acessíveis em 12 seeds',()=>{
  for(let i=0;i<12;i++) for(const area of ['surface','cave'] as const){
    const w=createWorld('seed-'+i,area), queue=[w.spawn];
    const seen=new Set([key(w.spawn.x,w.spawn.y)]);
    assert.equal(blocked(w,w.spawn.x,w.spawn.y),false);
    for(let j=0;j<queue.length;j++){
      const p=queue[j];
      for(const offset of neighbors){
        const x=p.x+offset.x,y=p.y+offset.y,id=key(x,y);
        if(blocked(w,x,y)||seen.has(id)) continue;
        queue.push({x,y});seen.add(id);
      }
    }
    assert.ok(seen.has(key(w.portal.x,w.portal.y)));
    for(const obj of w.objects.values()){
      if(obj.kind==='portal'||obj.kind==='plant')continue;
      assert.ok(blocked(w,obj.x,obj.y));
      assert.ok(neighbors.some(d=>seen.has(key(obj.x+d.x,obj.y+d.y))));
    }
    assert.ok([...w.objects.values()].some(o=>o.kind===(area==='cave'?'ore':'tree')));
  }
});
test('save preserva seed, região, posição, inventário e remoções',()=>{
  const save=newSave('cedro');
  save.area='cave';
  save.position={x:1000,y:1001};
  save.inventory.ore=2;
  save.removed.cave.push(2000);
  assert.deepEqual(decodeSave(JSON.stringify(save)),save);
  assert.equal(decodeSave('{'),null);
  assert.equal(decodeSave(JSON.stringify({...save,inventory:{ore:-1}})),null);
});
test('coleta rende cada recurso uma vez e a remoção sobrevive ao reload',()=>{
  const save=newSave('cedro');
  for(const area of ['surface','cave'] as const){
    save.area=area;
    const world=createWorld(save.seed,area);
    const kinds=area==='surface'?['tree','rock']:['ore'];
    for(const kind of kinds){
      const obj=[...world.objects.values()].find(o=>o.kind===kind)!;
      assert.ok(collect(world,save,obj));
      assert.equal(collect(world,save,obj),undefined);
      assert.equal(blocked(world,obj.x,obj.y),false);
    }
    const restored=decodeSave(JSON.stringify(save))!;
    const reloaded=createWorld(restored.seed,area);
    applyRemovals(reloaded,restored.removed[area]);
    for(const id of restored.removed[area])assert.equal(reloaded.objects.has(id),false);
    assert.ok(reloaded.objects.has(key(reloaded.portal.x,reloaded.portal.y)));
  }
  assert.deepEqual(save.inventory,{wood:1,stone:1,ore:1});
});
