import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = p => fs.readFileSync(path.join(root,p));
const json = p => JSON.parse(read(p));
const encode = obj => Buffer.from(JSON.stringify(obj));
const walk = dir => fs.existsSync(path.join(root,dir)) ? fs.readdirSync(path.join(root,dir),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(e => e.isDirectory()?walk(`${dir}/${e.name}`):[`${dir}/${e.name}`]) : [];
// ZIP32, UTF-8 names, fixed DOS date, no external package dependencies.
const table = Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?(0xedb88320^(n>>>1)):(n>>>1);return n>>>0;});
function crc32(data){let c=0xffffffff;for(const x of data)c=table[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function zip(entries){const local=[],central=[];let offset=0;const names=new Set();
 for(const [name,data] of entries){assert(!names.has(name),`Duplicate ZIP entry ${name}`);names.add(name);const n=Buffer.from(name), b=Buffer.from(data), dir=name.endsWith('/'), z=dir?b:deflateRawSync(b,{level:9}), method=dir?0:8, crc=crc32(b);
 const l=Buffer.alloc(30);l.writeUInt32LE(0x04034b50,0);l.writeUInt16LE(20,4);l.writeUInt16LE(0x800,6);l.writeUInt16LE(method,8);l.writeUInt16LE(33,12);l.writeUInt32LE(crc,14);l.writeUInt32LE(z.length,18);l.writeUInt32LE(b.length,22);l.writeUInt16LE(n.length,26);
 const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt16LE(method,10);c.writeUInt16LE(33,14);c.writeUInt32LE(crc,16);c.writeUInt32LE(z.length,20);c.writeUInt32LE(b.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(dir?16:0,38);c.writeUInt32LE(offset,42);local.push(l,n,z);central.push(c,n);offset+=l.length+n.length+z.length;
 }const cd=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...local,cd,end]);}
const release=json('src/release.json'), profile=json('src/profile.json'), pages=json('src/pages.json'), fixture=json('docs/baseline/observed-bindings.json');
assert(/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(release.version),'Invalid release version');
assert.equal(json('package.json').version,release.version,'Keep package.json and src/release.json versions in sync');
profile.Name=profile.Name.replace(/ v\d+\.\d+\.\d+(?:-[\w.-]+)?$/,` v${release.version}`);
const meta=json('src/pilotsdeck-package.json');meta.title=profile.Name;meta.versionpackage=release.version;
const prefix=`Profiles/${release.profileDirectory}/`, dir=n=>[n,Buffer.alloc(0)];
const entries=[['package.json',encode(json('src/streamdeck-package.json'))],dir('Profiles/'),dir(prefix),dir(prefix+'Images/'),[prefix+'manifest.json',encode(profile)],dir(prefix+'Profiles/')];
const pageIds=new Set(pages.map(p=>p.id.toUpperCase())), actionIds=new Set(), bindingRows=[], stats={};
assert.equal(pageIds.size,pages.length,'Duplicate page IDs');
for(const id of [profile.Pages.Default,...profile.Pages.Pages])assert(pageIds.has(id.toUpperCase()),`Missing root page ${id}`);
const cmds=new Set(fixture.commands), refs=new Set(fixture.datarefs), warnings=new Set();
const checkRef=(a,location)=>{if(a&&!refs.has(a.replace(/\[\d+\]$/,'')))warnings.add(`${location}: unverified DataRef ${a}`);};
for(const p of pages){const m=json(`src/pages/${p.file}`), slug=p.file.replace(/\.json$/,''), base=prefix+'Profiles/'+p.id.toUpperCase()+'/';
 assert.equal(m.Name,p.name,`Page name mismatch ${p.file}`);
 const assets=walk(`src/page-images/${slug}`), localNames=new Set(assets.map(n=>'Images/'+n.split(`src/page-images/${slug}/`)[1]));
 entries.push(dir(base),dir(base+'Images/'),[base+'manifest.json',encode(m)]);
 for(const file of assets)entries.push([base+'Images/'+file.split(`src/page-images/${slug}/`)[1],read(file)]);
 for(const controller of m.Controllers??[]){for(const [xy,a] of Object.entries(controller.Actions??{})){
  const location=`${p.name||'DEFAULT'} ${xy}`;assert(/^[0-4],[0-2]$/.test(xy),`Invalid 15-key coordinate ${location}`);assert(a.ActionID&&!actionIds.has(a.ActionID),`Duplicate/missing action ID ${location}`);actionIds.add(a.ActionID);stats[a.Name]=(stats[a.Name]??0)+1;
  for(const st of a.States??[])if(st.Image)assert(localNames.has(st.Image),`Missing local image ${location}: ${st.Image}`);
  const target=a.Settings?.ProfileUUID;if(target)assert(pageIds.has(target.toUpperCase()),`Missing folder ${target}`);
  const idx=a.Settings?.PageIndex;if(idx!==undefined)assert(Number.isInteger(idx)&&idx>=1&&idx<=profile.Pages.Pages.length,`Invalid PageIndex ${location}`);
  const s=a.Settings?.settingsModel;if(!s)continue;
  assert.equal(s.BUILD_VERSION,11,`Unexpected PilotsDeck schema at ${location}`);
  for(const v of Object.values(s))if(typeof v==='string'&&v.startsWith('Images/WarriorII/'))assert(fs.existsSync(path.join(root,'src/pilotsdeck-assets',v)),`Missing custom asset ${v}`);
  for(const k of ['Address','Address2','AddressMonitor'])checkRef(s[k],location);
  if(s.AddressAction){if(s.ActionType===10&&!cmds.has(s.AddressAction))warnings.add(`${location}: unverified command ${s.AddressAction}`);if(s.ActionType===11)checkRef(s.AddressAction,location);}
  bindingRows.push([p.name,xy,a.States?.[0]?.Title??'',a.Name,s.Address,s.AddressAction,s.AddressMonitor,s.ActionType,s.OnState,s.OffState,s.SwitchOnState,s.SwitchOffState,s.HoldSwitch,s.Format,s.Scalar]);
 }}
}
const assets=walk('src/pilotsdeck-assets');
const profileName=`${release.baseName}-v${release.version}.streamDeckProfile`, packageName=`${release.packageBaseName}_v${release.version}.ppp`;
const sd=zip(entries), csv=[['page','coordinate','label','action','dataref','command_or_write','monitor','type','on','off','write_on','write_off','hold','format','scalar'],...bindingRows].map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
const ppEntries=[['package.json',encode(meta)],['Profiles/'+profileName,sd],...assets.map(n=>[n.slice('src/pilotsdeck-assets/'.length),read(n)]),...walk('docs/baseline').filter(n=>!n.endsWith('observed-bindings.json')).map(n=>['Extras/'+path.basename(n),read(n)])];
// Retain original archive content at baseline; newer builds also ship a current mapping.
if(release.version!=='0.2.1')ppEntries.push(['Extras/bindings-current.csv',Buffer.from(csv)]);
const pp=zip(ppEntries);
console.log(`${pages.length} manifests (including empty default), ${actionIds.size} actions, ${assets.length} PilotsDeck assets`);console.log(stats);
for(const w of warnings)console.warn('WARNING:',w);
if(process.argv.includes('--check')){if(warnings.size)process.exitCode=1;else console.log('Validation passed.');}else{if(warnings.size)throw Error('Unverified bindings; check runtime names and update fixture before building.');const out=path.join(root,'dist');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,profileName),sd);fs.writeFileSync(path.join(out,packageName),pp);fs.writeFileSync(path.join(out,'bindings-current.csv'),csv);console.log('Built:',profileName,packageName);}
