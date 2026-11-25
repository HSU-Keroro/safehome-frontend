const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');
const ts=require(path.join(root,'node_modules/typescript'));
const audio={played:0, sources:[]};
function createStore(initial){let state=initial;return {get:()=>state,set:fn=>{state=fn(state)},useSelector:fn=>fn(state)};}
const settingsStore=createStore({voiceGuide:true,voiceSpeed:'normal'});
let details={};
const stubs={
 '@/lib/inputLease':{holdPhoneAudio:async()=>()=>{}},
 '@/lib/createStore':{createStore},
 '@/stores/settings':{settingsStore},
 '@/lib/voice':{speechSource:async(id)=>{audio.sources.push(id);return {uri:id}}},
 '@/utils/request':{isInProgress:s=>['accepted','interpreting','checking','executing'].includes(s),isFinished:s=>['succeeded','cancelled','expired','failed'].includes(s)},
 '@/lib/http':{ApiError:class ApiError extends Error{}},
 '@/lib/api':{getRequest:async id=>details[id],getPendingRequests:async()=>({requests:[]}),confirmRequest:async id=>({request_id:id,status:'checking'})},
 'expo-audio':{setAudioModeAsync:async()=>{},setIsAudioActiveAsync:async()=>{},createAudioPlayer:()=>({pause(){},replace(){},play(){audio.played++},remove(){},addListener:()=>({remove(){}})})}
};
function load(file){const result=ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}});const mod={exports:{}};vm.runInNewContext(result.outputText,{exports:mod.exports,module:mod,require:name=>{if(!stubs[name])throw Error('Missing stub '+name);return stubs[name]},console,Date,Set,Promise,setTimeout,clearTimeout});return mod.exports;}
const requests=load('src/stores/requests.ts');stubs['@/stores/requests']=requests;
const speech=load('src/lib/resultSpeech.ts');
function record(id,related=null){return {request_id:id,status:'awaiting_confirmation',message:'진행할까요?',confirmation_expires_at:new Date(Date.now()+60000).toISOString(),related_request_id:related,results:[],error:null};}
function expect(ok,msg){if(!ok)throw Error(msg);}
async function settle(){await new Promise(r=>setImmediate(r));}
(async()=>{
 details.board=record('board');requests.handleRequestUpdated(details.board);await settle();
 await speech.playResultSpeech(requests.requestsStore.get().board,true);
 expect(audio.played===0,'Visible board confirmation must not auto-play on phone');
 requests.trackRequest('phone','accepted',Date.now());details.phone=record('phone');requests.handleRequestUpdated(details.phone);await settle();
 await speech.playResultSpeech(requests.requestsStore.get().phone,true);
 await speech.playResultSpeech(requests.requestsStore.get().phone,true);
 expect(audio.played===1,'Phone request should play once despite multiple UI subscribers');
 details.child=record('child','phone');requests.handleRequestUpdated(details.child);await settle();
 await speech.playResultSpeech(requests.requestsStore.get().child,true);
 expect(audio.played===2,'Phone ownership must survive a replacement confirmation');
 details.boardChild=record('boardChild','board');requests.handleRequestUpdated(details.boardChild);await settle();
 await speech.playResultSpeech(requests.requestsStore.get().boardChild,true);
 expect(audio.played===2,'Board ownership must survive replacement confirmation');
 await speech.playResultSpeech(requests.requestsStore.get().boardChild,false);
 expect(audio.played===3,'Explicit phone replay stays available');
 settingsStore.set(s=>({...s,voiceGuide:false}));
 requests.trackRequest('muted','accepted',Date.now());details.muted=record('muted');requests.handleRequestUpdated(details.muted);await settle();
 await speech.playResultSpeech(requests.requestsStore.get().muted,true);
 expect(audio.played===3,'Common guide switch must still silence automatic phone speech');
 speech.disposeResultSpeech();
 console.log('PASS: board request silent on phone; app plays once; both replacement routes preserved; manual replay and mute preserved.');
})().catch(e=>{console.error(e);process.exitCode=1});
