// A small invented campus. The bridge and the path under it share a plan
// position. The lift at the end of the bridge is the only connection.
import assert from 'node:assert/strict';
import {buildGraph,findPath} from '../src/routing.js';

const {nodes}=buildGraph({
  campus({at,link}){
    at('upper',0,0,8,'Bridge');
    at('top',12,0,8,'Lift, upper level');
    at('bottom',12,0,0,'Lift, ground level');
    at('lower',0,0,0,'Café under bridge');
    at('island',1,0,0,'Unconnected entrance');
    link('upper','top','walk','Cross the bridge','Return over the bridge',['',2]);
    link('top','bottom','lift','Take the lift down','Take the lift up',['transfer',2]);
    link('bottom','lower','walk','Walk to the café','Walk back to the lift',['',2]);
  }
});
const rules={teachingStops:new Map(),upperPodium:()=>false};
const route=(a,b)=>findPath(rules,nodes.get(a),nodes.get(b));
const trip=route('upper','lower');
assert.deepEqual(trip.map(e=>e.to.id),['top','bottom','lower']);
assert.deepEqual(trip.map(e=>e.metres),[12,8,12]);
assert.equal(route('lower','upper')[1].guide,'Take the lift up');
assert.deepEqual(route('upper','upper'),[]);
assert.equal(route('upper','island'),null);
for(const leg of trip)console.log(leg.guide+' ('+leg.metres+' m)');
