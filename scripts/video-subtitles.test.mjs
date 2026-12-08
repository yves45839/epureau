import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const exports={};
const compiled=ts.transpileModule(fs.readFileSync('src/content/video-subtitles.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
vm.runInNewContext(compiled,{exports,URL});
const {englishSubtitlesForVideo,sia2026VideoUrl,presentationVideoUrl,siteVideoSource,siteVideoRewrites}=exports;
const films=[
  {url:sia2026VideoUrl,path:'/subtitles/epureau-sia-2026.en.vtt',duration:176.768,lastSpeech:150},
  {url:presentationVideoUrl,path:'/subtitles/epureau-presentation.en.vtt',duration:152.768,lastSpeech:140},
];

test('same-origin media routes only proxy the two approved films',()=>{
  assert.equal(siteVideoRewrites.length,2);
  for(const film of films){
    const local=siteVideoSource(film.url);
    assert.match(local,/^\/videos\/epureau-[a-z0-9-]+\.mp4$/);
    assert.equal(siteVideoSource(film.url+'?download=1'),local);
    assert.equal(siteVideoRewrites.find(route=>route.source===local).destination,film.url);
    const other=film.url.replace('rfeqcidlnvpbabuuiozp.supabase.co','example.com');
    assert.equal(siteVideoSource(other),other);
  }
});

test('subtitles belong to the original film, including when the CMS uses a query string',()=>{
  for(const film of films){
    assert.equal(englishSubtitlesForVideo(film.url),film.path);
    assert.equal(englishSubtitlesForVideo(film.url+'?download=1#t=60'),film.path);
    for(const url of ['', '/another-film.mp4', film.url.replace('.mp4','-replacement.mp4'), film.url.replace('rfeqcidlnvpbabuuiozp.supabase.co','example.com')]) {
      assert.equal(englishSubtitlesForVideo(url),undefined);
    }
  }
  assert.notEqual(englishSubtitlesForVideo(sia2026VideoUrl),englishSubtitlesForVideo(presentationVideoUrl));
});

for(const film of films)test(`${film.path}: ordered, readable cues within the film duration`,()=>{
  const content=fs.readFileSync('public'+englishSubtitlesForVideo(film.url),'utf8');
  const [header,...blocks]=content.trim().split(/\r?\n\r?\n/);
  assert.equal(header,'WEBVTT');
  assert(blocks.length>25);
  const seconds=value=>value.split(':').reduce((total,part)=>total*60+Number(part),0);
  let previousEnd=0;
  for(const block of blocks){
    const [timing,...lines]=block.split(/\r?\n/);
    assert.match(timing,/^\d{2}:\d{2}:\d{2}\.\d{3} --> \d{2}:\d{2}:\d{2}\.\d{3} line:70%$/);
    const [start,end]=timing.replace(' line:70%','').split(' --> ').map(seconds);
    assert(start>=previousEnd,`Overlapping cue: ${timing}`);
    assert(end>start&&end<=film.duration,`Invalid cue: ${timing}`);
    assert(end-start>=0.7&&end-start<=7,`Reading duration: ${timing}`);
    assert(lines.length>=1&&lines.length<=2);
    assert(lines.every(line=>line.length>0&&line.length<=44),`Line too long: ${lines.join(' ')}`);
    assert(lines.join(' ').length/(end-start)<=25,`Reading speed: ${lines.join(' ')}`);
    previousEnd=end;
  }
  assert(previousEnd>film.lastSpeech,'The translation must cover the final speech.');
});
