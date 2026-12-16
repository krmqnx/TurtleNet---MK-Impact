const fs=require('fs'),path=require('path');
const C=require(path.join(__dirname,'../../dashboard/js/classifier.js'));
function readWav(b){let p=12,fmt,data;while(p<b.length-8){const id=b.toString('ascii',p,p+4),sz=b.readUInt32LE(p+4);if(id==='fmt ')fmt={af:b.readUInt16LE(p+8),ch:b.readUInt16LE(p+10),sr:b.readUInt32LE(p+12),bits:b.readUInt16LE(p+22)};if(id==='data'){data=b.subarray(p+8,Math.min(b.length,p+8+sz));break}p+=8+sz+(sz&1)}
const bps=fmt.bits/8,n=Math.floor(data.length/bps/fmt.ch),x=new Float32Array(n);
for(let i=0;i<n;i++){let s=0;for(let c=0;c<fmt.ch;c++){const o=(i*fmt.ch+c)*bps;let v;if(fmt.af===3)v=data.readFloatLE(o);else if(bps===2)v=data.readInt16LE(o)/32768;else if(bps===3)v=data.readIntLE(o,3)/8388608;else v=data.readInt32LE(o)/2147483648;s+=v}x[i]=s/fmt.ch}return{x,sr:fmt.sr}}
const sel=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>l.split('\t'));
const rows=[];for(const [truth,n] of sel){const f=path.join(process.argv[3],path.basename(n));if(!fs.existsSync(f))continue;const {x,sr}=readWav(fs.readFileSync(f));const r=C.classify(x,sr);
rows.push({file:path.basename(n),truth,pred:r.label,ok:r.label===truth,sr,sec:+(x.length/sr).toFixed(1),conf:+r.confidence.toFixed(2),whistleRate:+r.features.whistleRate.toFixed(2),engineRate:+r.features.engineRate.toFixed(2),lowShare:+r.features.lowShare.toFixed(2),rms:+r.features.rms.toFixed(4)})}
console.log(JSON.stringify(rows));
