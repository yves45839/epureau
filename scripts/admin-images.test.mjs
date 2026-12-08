import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {createRequire} from 'node:module';
import {webcrypto} from 'node:crypto';
const require=createRequire(import.meta.url);
function load(file,overrides={}){
 const compiled=ts.transpileModule(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 const exports={};vm.runInNewContext(compiled,{exports,require:name=>overrides[name]??require(name),Request,Response,File,Buffer,URL,crypto:webcrypto,process,console});return exports;
}
const images=load('src/content/admin-images.ts');
const doc=(draft,more={})=>({key:'test',value:{title:'Projet',draft,published:null,...more}});
test('bibliothèque : dédoublonnage, brouillons, images publiées et blocs personnalisés',()=>{
 const result=images.collectAdminImages([{source:'Pages',documents:[doc({image:'/photo.jpg',__layout:JSON.stringify({sections:[{image:'/bloc.png',items:[{image:'/item.webp',title:'Équipe'}]}]})},{published:{image:'/ancienne.jpg'}})]}],[{url:'/photo.jpg',type:'image/jpeg',name:'Import.jpg'}]);
 assert.deepEqual(JSON.parse(JSON.stringify(result.map(i=>i.url))),['/photo.jpg','/bloc.png','/item.webp','/ancienne.jpg']);
 assert.equal(result[0].source,'Images importées');assert.equal(result[2].title,'Équipe');
});
test('bibliothèque : exclut documents supprimés, PDF et adresses dangereuses',()=>{
 const draft=Object.fromEntries(['javascript:photo.jpg','//evil.test/x.jpg','http://evil.test/x.jpg','https://user:pass@evil.test/x.jpg','/photo.jpg bad','/file.pdf'].map((url,i)=>['f'+i,url]));
 const result=images.collectAdminImages([{source:'Pages',documents:[doc(draft),doc({image:'/deleted.jpg'},{deleted:true}),doc({image:'https://site.test/safe.jpg'})]}],[]);
 assert.equal(result.length,1);assert.equal(result[0].url,'https://site.test/safe.jpg');
});
test('bibliothèque : accès réservé aux administrateurs et éditeurs, réponse minimale sans cache',async()=>{
 for(const role of [null,'commercial','editeur','admin']){
  let calls=0;
  const route=load('src/app/api/admin/images/route.ts',{'@/lib/auth':{currentUser:async()=>role?{role}:null},'@/lib/admin-security':load('src/content/admin-access.ts'),'@/lib/admin-store':{entries:async()=>[]},'@/lib/cms':{sectionNames:{pages:'Pages'},editableDocuments:async()=>{calls++;return [doc({image:'/safe.jpg',private:'not exposed'})];}},'@/content/admin-images':images});
  const response=await route.GET();assert.equal(response.status,role===null?401:role==='commercial'?403:200);assert.equal(response.headers.get('Cache-Control'),'no-store');
  if(response.ok){const data=await response.json();assert.ok(data.images.length);assert.ok(data.images.every(image=>Object.keys(image).every(key=>['source','title','url'].includes(key))));}else assert.equal(calls,0);
 }
});
test('upload : limites et signature restent vérifiées côté serveur avant tout stockage',async()=>{
 let writes=0;
 const route=load('src/app/api/admin/upload/route.ts',{'@/lib/auth':{sameOrigin:()=>true,currentUser:async()=>({role:'admin'})},'@/lib/admin-security':{may:()=>true},'@/lib/admin-store':{localStore:()=>true,save:async()=>{writes++;}}});
 for(const file of [new File(['not an image'],'fake.jpg',{type:'image/jpeg'}),new File([new Uint8Array(4*1024*1024+1)],'large.jpg',{type:'image/jpeg'}),new File(['<svg/>'],'x.svg',{type:'image/svg+xml'})]){
  const form=new FormData();form.set('file',file);assert.equal((await route.POST(new Request('http://localhost/api/admin/upload',{method:'POST',body:form}))).status,422);
 }
 assert.equal(writes,0);
});
