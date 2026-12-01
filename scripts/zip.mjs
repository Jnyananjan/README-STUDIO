// ZIP with stored entries: portable, no external compression dependency.
const table=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
export function crc32(data) {let c=0xffffffff;for(const b of data)c=table[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0;}
export function makeZip(files) {
  const encoder=new TextEncoder(), local=[], central=[];let offset=0;
  const names=new Set();
  if(files.size>65535)throw new Error('Too many ZIP entries.');
  for(const [name,value] of files) {
    if(typeof name!=='string'||name.startsWith('/')||name.includes('\\')||name.split('/').some(p=>!p||p==='.'||p==='..')||names.has(name))throw new Error('Unsafe or duplicate ZIP filename.');
    names.add(name);const filename=encoder.encode(name),data=typeof value==='string'?encoder.encode(value):value;
    if(!(data instanceof Uint8Array)||data.length>0xffffffff||filename.length>65535)throw new Error('Unsupported ZIP entry.');
    const crc=crc32(data),header=new Uint8Array(30+filename.length),h=new DataView(header.buffer);
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,33,true);
    h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,filename.length,true);header.set(filename,30);
    local.push(header,data);
    const dir=new Uint8Array(46+filename.length),d=new DataView(dir.buffer);
    d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(14,33,true);
    d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,filename.length,true);d.setUint32(42,offset,true);dir.set(filename,46);
    central.push(dir);offset+=header.length+data.length;
  }
  const centralSize=central.reduce((n,a)=>n+a.length,0),end=new Uint8Array(22),e=new DataView(end.buffer);
  if(offset+centralSize>0xffffffff)throw new Error('ZIP is too large.');
  e.setUint32(0,0x06054b50,true);e.setUint16(8,names.size,true);e.setUint16(10,names.size,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
  const result=new Uint8Array(offset+centralSize+22);let cursor=0;
  for(const part of [...local,...central,end]){result.set(part,cursor);cursor+=part.length;}
  return result;
}
