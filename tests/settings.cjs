const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const src=fs.readFileSync('settings.js','utf8');
let data=null;const storage={getItem:()=>data,setItem:(k,v)=>data=v};
function context(){const ctx=vm.createContext({localStorage:storage});vm.runInContext(src,ctx);return ctx;}
let ctx=context();const js=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',ctx));
assert.deepEqual(js('playSettings.get()'),{music:true,bg:100,band:100});assert.deepEqual(js('playSettings.patch({music:false,bg:41,band:73})'),{music:false,bg:41,band:73});
ctx=context();assert.deepEqual(js('playSettings.get()'),{music:false,bg:41,band:73});assert.deepEqual(js('playSettings.patch({bg:999,band:-3})'),{music:false,bg:100,band:0});
console.log('PASS: settings defaults, independent volume, toggle, persistence and range limits');
