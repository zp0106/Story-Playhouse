const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const css=fs.readFileSync('style.css','utf8'),source=fs.readFileSync('index.source.html','utf8');
assert.match(css,/dialog:not\(\[open\]\)\s*\{\s*display:\s*none\s*!important/,'unsupported native dialog must never be shown on boot');
assert.match(source,/<script src="dialog-compat\.js\?v=142"><\/script>[\s\S]*<script src="app\.js\?v=142"/,'compat must be initialized ahead of application events');
function element(){
 const attrs=new Map(),events={};
 return {attrs,events,children:[],classList:{add(){},remove(){},toggle(){}},setAttribute(k,v){attrs.set(k,String(v))},getAttribute(k){return attrs.has(k)?attrs.get(k):null},hasAttribute(k){return attrs.has(k)},removeAttribute(k){attrs.delete(k)},addEventListener(k,f){events[k]=f},dispatchEvent(){},focus(){this.focused=true},querySelectorAll(){return this.children},contains(node){return node===this||this.children.includes(node)}};
}
function setup(native=false){
 const ds=Array.from({length:5},element),body=element(),book=element(),root=element(),docEvents={};let origin=element();
 let doc={body,documentElement:root,activeElement:origin,querySelectorAll:s=>s==='dialog'?ds:[],getElementById:k=>k==='book'?book:null,addEventListener(k,f){docEvents[k]=f},createElement:element};
 for(const d of ds){d.ownerDocument=doc;d.children=[element()];if(native){d.showModal=function(){this.nativeOpened=true};d.close=function(){this.nativeClosed=true}}}
 const nativeFn=ds[0].showModal;
 const ctx=vm.createContext({document:doc,Event:class {constructor(type){this.type=type}},console});vm.runInContext(fs.readFileSync('dialog-compat.js','utf8'),ctx);
 return {ds,body,book,root,docEvents,origin,nativeFn};
}
let {ds,root,docEvents,origin,book}=setup();let settings=ds[0],confirm=ds[1],wardrobe=ds[2],install=ds[3];
assert(ds.every(d=>d.open===false&&!d.hasAttribute('open')),'all five dialogs closed initially');
settings.showModal();assert(settings.open&&settings.hasAttribute('data-legacy-top'));assert(book.hasAttribute('aria-hidden'));
confirm.showModal();assert(confirm.open&&settings.open);assert(confirm.hasAttribute('data-legacy-top')&&!settings.hasAttribute('data-legacy-top'));
confirm.close();assert(!confirm.open&&settings.open&&settings.hasAttribute('data-legacy-top'));
install.showModal();let prevented=false;install.events.submit({target:{getAttribute:()=> 'dialog'},preventDefault(){prevented=true}});assert(prevented&&!install.open&&settings.open);
settings.close();assert(ds.every(d=>!d.open));assert(!book.hasAttribute('aria-hidden'));assert(origin.focused);
wardrobe.showModal();let consumed=false;docEvents.keydown({key:'Escape',preventDefault(){consumed=true},stopImmediatePropagation(){}});assert(consumed&&!wardrobe.open);
let modern=setup(true);assert.equal(modern.ds[0].showModal,modern.nativeFn);modern.ds[0].showModal();assert(modern.ds[0].nativeOpened);
console.log('PASS V0.9.2 legacy dialog cold start, nested open/close, dialog form, focus, Escape, native compatibility');
