import{c as f,r as o,j as t}from"./index-O88LH7gx.js";import{C as h}from"./chevron-down-DkTLJHSv.js";/**
 * @license lucide-react v0.513.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],g=f("x",p),y=({value:r,onChange:c,options:l,placeholder:d="Select...",id:x,disabled:u})=>{var i;const[n,a]=o.useState(!1),s=o.useRef(null),m=((i=l.find(e=>e.value===r))==null?void 0:i.label)??d;return o.useEffect(()=>{const e=b=>{s.current&&!s.current.contains(b.target)&&a(!1)};return document.addEventListener("mousedown",e),()=>document.removeEventListener("mousedown",e)},[]),t.jsxs("div",{ref:s,className:"relative w-full",id:x,children:[t.jsxs("button",{type:"button",disabled:u,onClick:()=>a(e=>!e),className:`
          w-full flex items-center justify-between
          px-4 py-2.5 text-sm rounded-xl
          bg-white/5 border transition-all
          ${n?"border-accent-indigo bg-white/10 text-text-primary":"border-[rgba(99,102,241,0.2)] text-text-primary hover:border-accent-indigo/50 hover:bg-white/8"}
          disabled:opacity-50 disabled:cursor-not-allowed
        `,children:[t.jsx("span",{className:r?"text-text-primary":"text-[#64748b]",children:m}),t.jsx(h,{size:16,className:`text-accent-indigo flex-shrink-0 transition-transform duration-200 ${n?"rotate-180":""}`})]}),n&&t.jsx("div",{className:"absolute z-50 w-full mt-1.5 rounded-xl overflow-hidden shadow-2xl",style:{background:"#1a1a2e",border:"1px solid rgba(99,102,241,0.25)"},children:l.map(e=>t.jsx("button",{type:"button",onClick:()=>{c(e.value),a(!1)},className:`
                w-full text-left px-4 py-2.5 text-sm transition-all
                ${e.value===r?"bg-accent-indigo/20 text-accent-indigo font-medium":"text-text-secondary hover:bg-white/5 hover:text-text-primary"}
              `,children:e.label},e.value))})]})};export{y as S,g as X};
