const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');
const ts=require(path.join(root,'node_modules/typescript'));
const src=fs.readFileSync(path.join(root,'src/lib/inputLease.ts'),'utf8');
const code=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
let active=null,acks=0,releases=0,listener,renewFail=false;const intervals=[];
const api=async(p,opt)=>{
 if(p.endsWith('/release')){if(active===opt.body.owner){active=null;releases++}return {}}
 if(opt){if(renewFail)throw Error('lost');active=opt.body.owner;return {owner:active}}
 return {owner:active,active:!!active,board_present:true,acknowledged:++acks>1};
};
const mod={exports:{}};
vm.runInNewContext(code,{module:mod,exports:mod.exports,require:n=>n==='@/lib/http'?{request:api}:{AppState:{currentState:'active',addEventListener:(_e,cb)=>{listener=cb;return {remove(){}}}}},Map,Symbol,Date,Math,Promise,Error,setInterval:cb=>{intervals.push(cb);return cb},clearInterval(){},setTimeout:(cb,ms)=>{if(ms<1000)setImmediate(cb);return cb},clearTimeout(){}});
const assert=(v,m)=>{if(!v)throw Error(m)};
(async()=>{
 let lost=0;
 const a=await mod.exports.holdPhoneAudio(()=>lost++);assert(acks>=2,'Must wait for board ack');
 const b=await mod.exports.holdPhoneAudio();const owner=active;
 a();await new Promise(setImmediate);assert(active===owner,'Second phase must retain the lease');
 b();await new Promise(setImmediate);assert(active===null && releases===1,'Last phase must release');
 await mod.exports.holdPhoneAudio(()=>lost++);listener('background');await new Promise(setImmediate);
 assert(lost===1 && active===null,'Background must stop and release phone');
 await mod.exports.holdPhoneAudio(()=>lost++);renewFail=true;intervals.at(-1)();await new Promise(setImmediate);await new Promise(setImmediate);
 assert(lost===2 && active===null,'Renewal failure must stop phone before TTL');
 console.log('PASS: Pi acknowledgement, capture/playback shared ownership, background release, and network loss recovery.');
})().catch(e=>{console.error(e);process.exitCode=1});
