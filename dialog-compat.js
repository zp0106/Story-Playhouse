'use strict';
// Safari before 15.4 has no native dialog API. Keep the native path on new browsers.
// This adapter supplies only the methods used by our five existing dialogs.
function installLegacyDialogs(doc){
 const dialogs=Array.from(doc.querySelectorAll('dialog'));
 if(!dialogs.length||dialogs.every(d=>typeof d.showModal==='function'&&typeof d.close==='function'))return false;
 const root=doc.documentElement,book=doc.getElementById('book'),stack=[];
 const focusable='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
 let previousBookAria=null;
 const top=()=>stack.length?stack[stack.length-1].dialog:null;
 function focus(d){const choices=Array.from(d.querySelectorAll(focusable));(choices[0]||d).focus?.()}
 function sync(){
  const active=top();root.classList.toggle('legacy-modal-active',!!active);
  for(const d of dialogs){
   const selected=d===active;
   if(selected){d.setAttribute('data-legacy-top','');d.removeAttribute('aria-hidden');d.setAttribute('aria-modal','true')}
   else{d.removeAttribute('data-legacy-top');d.setAttribute('aria-hidden','true');d.removeAttribute('aria-modal')}
  }
  if(book){
   if(active)book.setAttribute('aria-hidden','true');
   else if(previousBookAria===null)book.removeAttribute('aria-hidden');
   else book.setAttribute('aria-hidden',previousBookAria);
  }
 }
 for(const d of dialogs){
  d.setAttribute('data-legacy-dialog','');d.setAttribute('role','dialog');d.setAttribute('tabindex','-1');d.removeAttribute('open');d.setAttribute('aria-hidden','true');
  Object.defineProperty(d,'open',{configurable:true,get(){return d.hasAttribute('open')}});
  d.showModal=function(){
   if(d.open)return;
   if(!stack.length)previousBookAria=book?book.getAttribute('aria-hidden'):null;
   stack.push({dialog:d,origin:doc.activeElement});d.setAttribute('open','');sync();focus(d);
  };
  d.close=function(){
   const i=stack.findIndex(item=>item.dialog===d);
   if(i<0)return;
   const wasTop=i===stack.length-1,entry=stack[i];stack.splice(i,1);d.removeAttribute('open');sync();
   if(wasTop){
    const active=top();
    if(active){if(entry.origin&&active.contains(entry.origin))entry.origin.focus?.();else focus(active)}
    else entry.origin?.focus?.();
   }
   d.dispatchEvent(new Event('close'));
  };
  d.addEventListener('submit',ev=>{if(ev.target.getAttribute('method')==='dialog'){ev.preventDefault();d.close()}});
 }
 doc.addEventListener('keydown',ev=>{
  const active=top();if(!active)return;
  if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();active.close();return}
  if(ev.key==='Tab'){
   const controls=Array.from(active.querySelectorAll(focusable));const first=controls[0],last=controls[controls.length-1];
   if(!first){ev.preventDefault();active.focus?.();return}
   if(!active.contains(doc.activeElement)||ev.shiftKey&&doc.activeElement===first||!ev.shiftKey&&doc.activeElement===last){ev.preventDefault();(ev.shiftKey?last:first).focus?.()}
  }
 },true);
 return true;
}
if(typeof document!=='undefined')installLegacyDialogs(document);
