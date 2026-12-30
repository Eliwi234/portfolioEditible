import{p as s,t as u,v as o,w as y,x as m,y as n,c as f}from"./index-O88LH7gx.js";const k=(a,l,e)=>new Promise((r,d)=>{const i=s(n,a),c=u(i,l);c.on("state_changed",t=>{const p=t.bytesTransferred/t.totalBytes*100;e==null||e(p)},t=>d(t),async()=>{const t=await o(c.snapshot.ref);r(t)})}),v=async a=>{await m(s(n,a))},F=async a=>(await y(s(n,a))).items.map(e=>({name:e.name,ref:e})),U=async a=>o(a);/**
 * @license lucide-react v0.513.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=[["path",{d:"M12 3v12",key:"1x0j5s"}],["path",{d:"m17 8-5-5-5 5",key:"7q97r8"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}]],b=f("upload",h);export{b as U,v as d,U as g,F as l,k as u};
