const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const {parseHTML}=require('linkedom');
const root=path.join(__dirname,'../..');
class Storage{constructor(data={}){this.data={...data};this.failWrites=false}get length(){return Object.keys(this.data).length}key(i){return Object.keys(this.data)[i]??null}getItem(k){return this.data[k]??null}setItem(k,v){if(this.failWrites)throw Error('Storage unavailable');this.data[k]=String(v)}removeItem(k){delete this.data[k]}}
function page(file,search='',storage=new Storage()){
 const html=fs.readFileSync(path.join(root,file),'utf8'),{document,window:dom}=parseHTML(html);const errors=[],downloads=[],blobs=[];
 Object.defineProperty(dom.HTMLSelectElement.prototype,'value',{configurable:true,get(){return [...this.querySelectorAll('option')].find(x=>x.selected)?.getAttribute('value')??this.querySelector('option')?.getAttribute('value')??''},set(v){for(const x of this.querySelectorAll('option'))x.removeAttribute('selected');const chosen=[...this.querySelectorAll('option')].find(x=>x.getAttribute('value')===String(v));chosen?.setAttribute('selected','')}});
 for(const prop of ['min','max','step'])if(!Object.getOwnPropertyDescriptor(dom.HTMLInputElement.prototype,prop))Object.defineProperty(dom.HTMLInputElement.prototype,prop,{get(){return this.getAttribute(prop)||''},set(v){this.setAttribute(prop,v)},configurable:true});
 dom.HTMLElement.prototype.focus=function(){document._testActive=this};dom.HTMLElement.prototype.blur=function(){document._testActive=null};dom.HTMLElement.prototype.scrollIntoView=function(){};
 const listeners={};const location=new URL('https://inventopia.test/'+file+search);const context={document,localStorage:storage,location,URL,URLSearchParams,Blob,Event:dom.Event,HTMLElement:dom.HTMLElement,innerWidth:390,console:{...console,error:e=>errors.push(String(e))},setTimeout:(fn,delay)=>setTimeout(fn,Math.min(delay,1)),clearTimeout,setInterval,clearInterval,queueMicrotask,requestAnimationFrame:fn=>setTimeout(fn,0),cancelAnimationFrame:clearTimeout,alert:()=>{},confirm:()=>true,addEventListener:(name,fn)=>{(listeners[name]??=[]).push(fn)},print:()=>{}};
 context.URL=class extends URL{};context.URL.createObjectURL=b=>{blobs.push(b);return 'blob:test/'+blobs.length};context.URL.revokeObjectURL=()=>{};
 context.window=context;context.globalThis=context;
 for(const n of document.querySelectorAll('[id]'))if(/^[a-zA-Z_$][\w$]*$/.test(n.id)&&!Object.hasOwn(context,n.id))context[n.id]=n;
 document.addEventListener('click',e=>{if(e.target.tagName==='A'&&e.target.download)downloads.push(e.target.download)});
 vm.createContext(context);
 function run(code,name){return vm.runInContext(code,context,{filename:name})}
 function load(src){let f=src.replace(/^\/resources\//,'').replace(/^\/js\//,'').replace(/^\/css\//,'').replace(/^\//,'');if(src.startsWith('http'))return;if(fs.existsSync(path.join(root,f)))run(fs.readFileSync(path.join(root,f),'utf8'),f);else throw Error('Missing local script '+src)}
 const deferred=[];for(const script of document.querySelectorAll('script')){if(script.type==='application/json')continue;const src=script.getAttribute('src');if(src&&script.hasAttribute('defer'))deferred.push(src);else if(src)load(src);else if(script.textContent.trim())run(script.textContent,file)}for(const src of deferred)load(src);
 document.dispatchEvent(new dom.Event('DOMContentLoaded'));
 return {context,document,storage,errors,downloads,blobs,click(id){const n=document.getElementById(id);if(!n)throw Error('Missing #'+id);n.click()},input(id,value){const n=document.getElementById(id);if(!n)throw Error('Missing #'+id);n.value=String(value);if(n.oninput)n.oninput(new dom.Event('input'));n.dispatchEvent(new dom.Event('input',{bubbles:true}))},change(id,value){const n=document.getElementById(id);n.value=String(value);n.dispatchEvent(new dom.Event('change',{bubbles:true}))},byText(text){return [...document.querySelectorAll('button')].find(x=>x.textContent===text)},load,run};
}
module.exports={page,Storage,root};
