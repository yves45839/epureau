import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
function load(file,overrides={}){
 const compiled=ts.transpileModule(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 const exports={};vm.runInNewContext(compiled,{exports,require:name=>overrides[name]??require(name),Request,Response,URL,console});return exports;
}
const search=load('src/content/search.ts');
test('suggestions : accents, casse, mots multiples, classement et réponses limitées',()=>{
 const entries=[{key:'a',label:'Autre produit',detail:'Hygiène',text:'NALCO cuisine'},{key:'b',label:'NALCO',text:'Industrie',href:'/negoce/nalco'}];
 assert.equal(search.searchEntries(entries,'nalco')[0].key,'b');assert.equal(search.searchEntries(entries,'hygiene CUiSINE')[0].key,'a');assert.equal(search.searchEntries(entries,'nalco',1).length,1);assert.equal(search.searchEntries(entries,'   ').length,0);assert.equal('text' in search.searchEntries(entries,'nalco')[0],false);
});
test('recherche admin : nom, marque, référence et accents, sans indexer les secrets',()=>{
 const text=search.adminSearchText('id',{title:'Équipement',draft:{marque:'NALCO',reference:'123-A',password:'SECRET',fiche:'PRIVATE_DOCUMENT'}});
 assert.ok(search.matchesSearch(text,'equipement nalco 123'));assert.ok(!text.includes('SECRET'));assert.ok(!text.includes('PRIVATE_DOCUMENT'));
});
const pageBuilder=load('src/content/page-builder.ts',{'./page-sections.json':{service:[{id:'visible',fields:['f1']},{id:'removed',fields:['f2']}]} });
const publicSearch=load('src/content/public-search.ts',{'./page-builder':pageBuilder,'./public-english':{publicEnglish:data=>({...data,nom:data.nom==='Hygiène'?'Hygiene':data.nom})},'./ui-english':{uiText:(text,lang)=>lang==='en'?({'Produit':'Product','Réalisation':'Project'}[text]||text):text}});
test('index public : liens localisés, aucun PDF protégé, bloc retiré et blog désactivé exclus',()=>{
 const definitions=[{key:'service',path:'/service',title:'Service',fields:[{key:'f1',type:'text'},{key:'f2',type:'long'},{key:'image',type:'image'}]}];
 const groups={pages:[{key:'service',data:{f1:'visible text',f2:'REMOVED',image:'/secret.jpg',__layout:JSON.stringify({version:1,sections:[{id:'visible',type:'builtin',source:'visible'}]})}}],products:[{key:'p',data:{nom:'Hygiène',marque:'ECOLAB',fiche:'PRIVATE_PDF',__en:'SECRET_TRANSLATION'}}],blog:[{key:'private',data:{title:'SECRET_BLOG'}}],settings:[{key:'site',data:{blogEnabled:'non',notificationEmails:'SECRET_EMAIL'}}]};
 const index=publicSearch.publicSearchEntries(groups,definitions,'en');assert.equal(index.length,2);assert.equal(index[1].href,'/en/negoce/p');assert.equal(index[1].label,'Hygiene');assert.equal(index[1].detail,'Product · ECOLAB');
 for(const text of ['PRIVATE_PDF','SECRET_TRANSLATION','SECRET_BLOG','SECRET_EMAIL','REMOVED','secret.jpg'])assert.ok(!JSON.stringify(index).includes(text));
});
test('API publique : ignore les brouillons, impose la langue source, limite la requête et ne renvoie que les suggestions',async()=>{
 const calls=[];
 const api=load('src/app/api/search/route.ts',{'@/lib/cms':{pageDefinitions:[],publishedDocuments:async(...args)=>{calls.push(args);return [];}},'@/content/public-search':{publicSearchEntries:()=>[{key:'p',label:'NALCO',href:'/fr/negoce/p',text:'secret internal index'}]},'@/content/search':search});
 assert.equal((await (await api.GET(new Request('https://site.test/api/search?q=x'))).json()).results.length,0);assert.equal(calls.length,0);
 const response=await api.GET(new Request('https://site.test/api/search?q=nalco'));assert.equal(response.headers.get('Cache-Control'),'no-store');
 assert.equal(calls.length,5);assert.ok(calls.every(call=>call[1]===false&&call[2]==='fr'));const result=await response.json();assert.equal(result.results[0].key,'p');assert.equal('text' in result.results[0],false);
});
test('navigation : tous les onglets ont un déroulé, les marques filtrent et chaque projet a sa propre adresse',()=>{
 const {siteNavigation}=load('src/content/navigation.ts');const items=siteNavigation([{slug:'pisam',nom:'PISAM'},{slug:'garden',nom:'Garden'}]);
 assert.ok(items.every(item=>item.sous.length));assert.equal(items[1].sous.find(item=>item.label==='Produits NALCO').href,'/negoce?marque=NALCO#catalogue');assert.equal(items[2].sous.find(item=>item.label==='PISAM').href,'/ingenierie/nos-realisations/pisam');
});
