'use strict';
const fs=require('node:fs'),path=require('node:path');
const load=name=>fs.readFileSync(path.join(__dirname,'art',name),'base64');
const still=load('moon.png'),desktop=load('moon-spin.jpg'),mobile=load('moon-phone.jpg');
// 640 views of a rotating surface under a stationary sun. Step by exactly
// one cell at a time so the edges of neighboring views never slide past.
const columns=32,rows=20,frames=columns*rows,rotation=80;
function position(index,size){
  return [-size*(index%columns),-size*Math.floor(index/columns)].join(' ');
}
function moon(radius,live,phone=false){
  const atlas=phone?mobile:desktop;
  const size=2*radius;
  const base=`<circle r="${radius-.6}" fill="#04070c"/>`;
  if(!live)return base+`
    <image x="-${radius}" y="-${radius}" width="${size}" height="${size}" xlink:href="data:image/png;base64,${still}"/>`;
  const sequence=Array.from({length:frames},(_,i)=>position(i,size)).join(';');
  return base+`
    <defs><clipPath id="moonEdge"><circle r="${radius}"/></clipPath></defs>
    <g clip-path="url(#moonEdge)">
      <image x="-${radius}" y="-${radius}" width="${columns*size}" height="${rows*size}" xlink:href="data:image/jpeg;base64,${atlas}">
        <animateTransform attributeName="transform" type="translate" values="${sequence}" calcMode="discrete" dur="${rotation}s" repeatCount="indefinite"/>
      </image>
    </g>`;
}
module.exports={moon,rotation,columns,rows,frames,position};
