// A synthetic neighbourhood in a local metric grid (1 scene unit = 10 m).
(() => {
  const T=THREE;
  const {World,group,part,box,cyl,ball,bar,line,vec,block,buttons,info}=Lab3D;
  const layers=['Շենքեր','Ճանապարհներ','Ռելիեֆ','Հորիզոնականներ','Հողամասեր','Ստորգետնյա հաղորդակցուղիներ','Գեոդեզիական կետեր'];
  const ground=(x,z)=>.035*x-.059*z+.27*Math.sin(x*.64+.2)*Math.cos(.52*z)-.12*Math.cos(x*.39-z*.62);
  const height=(x,z)=>1010+10*ground(x,z);
  const coords=p=>'X '+(1100-10*p.z).toFixed(1)+'   Y '+(600+10*p.x).toFixed(1)+'   H '+height(p.x,p.z).toFixed(2)+' մ';
  const loopPath=(x,z,a,b)=>[[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b],[x-a,z-b]];
  function intersects(a,b,c,d){
    const side=(p,q,r)=>(q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x);
    const overlap=k=>Math.max(Math.min(a[k],b[k]),Math.min(c[k],d[k]))<=
      Math.min(Math.max(a[k],b[k]),Math.max(c[k],d[k]))+1e-9;
    return overlap('x')&&overlap('z')&&side(a,b,c)*side(a,b,d)<=1e-12&&side(c,d,a)*side(c,d,b)<=1e-12;
  }
  function simple(points){
    const n=points.length;
    for(let i=0;i<n;i++){
      const a=points[i],b=points[(i+1)%n];
      for(let j=i+2;j<n;j++){
        if(i===0&&j===n-1)continue;
        if(intersects(a,b,points[j],points[(j+1)%n]))return false;
      }
    }
    return area(points)>=.005;
  }
  function area(points){
    let sum=0;
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[(i+1)%points.length];
      sum+=p.x*q.z-p.z*q.x;
    }
    return Math.abs(sum)*50;
  }
  window.GeoSlides[12]=ctx=>{
    const w=new World(ctx);
    const [houses,roads,land,contours,lots,utilities,stations]=layers.map(()=>w.layer());
    const layers3D=[houses,roads,land,contours,lots,utilities,stations];
    utilities.visible=false;
    const overlay=w.layer(),TERRA=0x547966;
    const home=[0,.5,0,13.5,.46,.71],plan=[0,.2,0,12.55,0,Math.PI/2-.0001];
    w.preset(...home);
    const coord=block(w.outer,'gis-scale');
    coord.append('20 մ');const scale=document.createElement('b');coord.append(scale);
    w.onTick=()=>{const width=2*w.outer.clientHeight/(w.cameraPose.zoom||w.ext)/Math.max(1,1.35*w.outer.clientHeight/w.outer.clientWidth);scale.style.width=width+'px'};
    const geo=new T.PlaneGeometry(16,10,96,60);geo.rotateX(-Math.PI/2);
    const pos=geo.attributes.position,colors=[],low=new T.Color(0x355c54),high=new T.Color(0x91a680);
    for(let i=0;i<pos.count;i++){
      const h=ground(pos.getX(i),pos.getZ(i));pos.setY(i,h);colors.push(...low.clone().lerp(high,.5+h*.6).toArray());
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    const groundMesh=part(land,geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1}));
    const faces=[],rings=[];
    for(let i=0;i<geo.index.count;i+=3){
      const tri=[0,1,2].map(j=>vec().fromBufferAttribute(pos,geo.index.getX(i+j)));
      const y=tri.map(p=>p.y);
      for(let k=Math.ceil(Math.min(...y)*10);k<=Math.max(...y)*10;k++){
        const h=k/10;
        for(let j=0;j<3;j++){
          const a=tri[j],b=tri[(j+1)%3];
          if((a.y<h)!==(b.y<h)){const v=a.clone().lerp(b,(h-a.y)/(b.y-a.y));rings.push(v.x,h+.009,v.z)}
        }
      }
    }
    const ringGeo=new T.BufferGeometry();ringGeo.setAttribute('position',new T.Float32BufferAttribute(rings,3));
    contours.add(new T.LineSegments(ringGeo,new T.LineBasicMaterial({color:0xe2ead3,transparent:true,opacity:.38})));
    const boundary=loopPath(0,0,8,5);
    function along(nodes,step=.14){
      const path=[];
      for(let i=1;i<nodes.length;i++){
        const [x,z]=nodes[i-1],[u,v]=nodes[i],count=Math.ceil(Math.hypot(x-u,z-v)/step);
        for(let j=0;j<count;j++)path.push([x+(u-x)*j/count,z+(v-z)*j/count]);
      }
      return path.concat([nodes[nodes.length-1]]);
    }
    const border=along(boundary,1/6);
    for(let i=1;i<border.length;i++){
      const [x,z]=border[i-1],[u,v]=border[i],a=ground(x,z),b=ground(u,v);
      faces.push(x,a,z,u,b,v,x,-.94,z,x,-.94,z,u,b,v,u,-.94,v);
    }
    const skirt=new T.BufferGeometry();skirt.setAttribute('position',new T.Float32BufferAttribute(faces,3));skirt.computeVertexNormals();
    part(land,skirt,w.m(0x3e5148));box(land,w.m(0x273e3d),0,-1.01,0,16,.14,10);
    const surfacePath=(nodes,y)=>along(nodes).map(([x,z])=>vec(x,ground(x,z)+y,z));
    function tag(o,title,use,p,footprint,extra=''){o.userData.gis={title,use,p,footprint,extra};return o}
    function street(cross,offset){
      const distance=cross?8:5;
      const coordinates=(t,s)=>cross?[t,offset+s]:[offset+s,t];
      const path=(l,r)=>[coordinates(l,0),coordinates(r,0)];
      const verts=[],idx=[];
      for(let j=0;j<=distance*12;j++){
        const t=-distance+j/6;
        for(let s=-3;s<=3;s++){
          const [x,z]=coordinates(t,s*.16);verts.push(x,ground(x,z)+(cross?.039:.026),z);
          const i=verts.length/3-1;if(j&&s>-3)idx.push(i-8,i-1,i,i,i-7,i-8);
        }
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();
      const streetMesh=part(roads,g,w.m(0x37494b));
      tag(streetMesh,cross?'Գլխավոր փողոց':'Միջթաղային փողոց','Տրանսպորտային կապ',vec(...(cross?[0,0,offset]:[offset,0,0])),path(-distance,distance),'Լայնություն՝ 9.6 մ');
      for(let s of [-.42,.42])line(roads,surfacePath([coordinates(-distance,s),coordinates(distance,s)],cross?.047:.032),0xd8d5b8,.87);
      for(let j=-distance+.2;j<distance-.35;j+=.65){
        if(!cross&&Math.abs(j+.15)<.65)continue;
        line(roads,surfacePath(path(j,j+.29),.055),0xf8deb0,.95);
      }
    }
    street(true,0);street(false,-2.6);street(false,2.6);
    const facade=[0xc79576,0xe1ceb0,0xc8866f,0xbba18a].map(c=>w.m(c,0,.85));
    const stone=w.m(0x837669),roof=w.m(0xc2b99f),glass=w.m(0x385a67,.32,.23),green=w.m(TERRA);
    const records=[];
    function building(x,z,width,depth,levels,kind){
      const i=records.length,base=ground(x,z),h=levels*.33;
      const g=group(houses,x,base,z);
      box(g,stone,0,-.11,0,width+.07,.57,depth+.07);
      box(g,facade[i%4],0,h/2+.14,0,width,h,depth);
      box(g,roof,0,h+.17,0,width+.09,.09,depth+.09);
      box(g,stone,.18,h+.27,-.13,width*.36,.13,depth*.44);
      for(let floor=0;floor<levels;floor++){
        const y=.32+floor*.33;
        for(const sign of [-1,1]){
          box(g,glass,0,y,sign*(depth/2+.008),width*.84,.148,.022);
          box(g,glass,sign*(width/2+.008),y,0,.022,.148,depth*.77);
        }
      }
      for(let k=-1;k<=1;k++)box(g,facade[i%4],width*k*.236,.14+h/2,0,.052,h,depth+.05);
      const outline=loopPath(x,z,width/2,depth/2);
      tag(g,'Շենք '+(i+1),kind,vec(x,base,z),outline,levels+' հարկ · '+((h+.21)*10).toFixed(1)+' մ բարձրություն');
      records.push(g);
    }
    const centers=[-5.55,0,5.55];
    for(const [i,x] of centers.entries())for(const sign of [-1,1]){
      const z=sign*2.72,a=i===1?1.98:2.12,b=2.02;
      const border=loopPath(x,z,a,b);
      const lot=line(lots,surfacePath(border,.036),0xffd385,.95);
      const areaPlane=new T.PlaneGeometry(a*2,b*2,16,16);areaPlane.rotateX(-Math.PI/2);
      const vertices=areaPlane.attributes.position;
      for(let j=0;j<vertices.count;j++)vertices.setY(j,ground(x+vertices.getX(j),z+vertices.getZ(j))+.014);
      const parcel=part(lots,areaPlane,new T.MeshBasicMaterial({transparent:true,opacity:.045,color:0xffd896,depthWrite:false,side:T.DoubleSide}),x,0,z);
      tag(parcel,'Հողամաս '+(2*i+(sign===1?2:1)),'Քաղաքային կառուցապատում',vec(x,0,z),border,'Մակերես՝ '+(4*a*b*100).toFixed(1)+' մ²');
      lot.userData.gis=parcel.userData.gis;
      if(!(i===1&&sign===1)){
        building(x-.85,z-sign*.75,1.55,1.37,3+i+(sign>0?1:0),i===1?'Գրադարան':'Բնակելի շենք');
        building(x+.97,z+sign*.15,1.28,2.46,i+2,i===0?'Դպրոց':'Գրասենյակ');
      }else{
        cyl(land,w.m(0xc2ab8b),x,ground(x,z)+.008,z,1.15,1.19,.23,40);
        cyl(land,w.m(0x3c919a),x,ground(x,z)+.13,z,.82,.82,.032,40);
      }
      for(let j=0;j<8;j++){
        const u=x-1.84+j*.50,v=z+sign*(j<5?1.64:-1.66),y=ground(u,v);
        cyl(land,w.m(0x74584a),u,y+.12,v,.026,.035,.27,6);
        const crown=part(land,new T.IcosahedronGeometry(.18,1),j%2?green:w.m(0x345952),u,y+.36,v);
        crown.scale.y=1+.5*Math.sin(j*4.2)**2;
      }
    }
    for(const [k,x] of [-2.6,2.6].entries()){
      const nodes=[[x,-5],[x,5]],blue=w.m(0x5be8ff);
      const tube=bar(utilities,blue,vec(x,-.79,-5),vec(x,-.79,5),.061);
      tag(tube,'Ջրատար '+(k+1),'Ջրամատակարարում',vec(x,0,0),nodes,'Խողովակի առանցք՝ H 1002.10 մ');
      for(const z of [-4,0,4]){
        const riser=cyl(utilities,blue,x,(-.79+ground(x,z))/2,z,.09,.09,ground(x,z)+.94,12);
        riser.userData.gis=tube.userData.gis;
      }
    }
    for(const [i,[x,z]] of [[-7,-.75],[3.34,-.74],[1.9,4.48],[-3.38,3.89]].entries()){
      const p=vec(x,ground(x,z),z),g=group(stations,...p.toArray());
      cyl(g,w.m(0xfcda73),0,.13,0,.074,.11,.26,16);ball(g,w.m(0xf2d290),0,.33,0,.10,.10,.10);
      tag(g,'G'+(i+1),'Գեոդեզիական հենակետ',p,null);w.tag(g,vec(0,.48,0),'G'+(i+1),()=>pickRecord(g.userData.gis));
    }
    const setView=buttons(w.panel,['3D','2D'],i=>{
      w.lockTop=i===1;w.preset(...(i?plan:home));setView(i);
    });setView(0);
    const list=block(w.panel,'gis-layers');
    const objects=[],owner=new Map();
    for(const layer of layers3D){
      layer.traverse(o=>{
        const record=o.userData.gis;
        if(record&&!objects.includes(record)){
          owner.set(record,layer);
          objects.push(record);
        }
      });
    }
    let selected=null;
    layers.forEach((name,i)=>{
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';input.checked=layers3D[i].visible;
      input.onchange=()=>{
        layers3D[i].visible=input.checked;
        if(layers3D[i]===utilities)for(const layer of [land,roads])layer.traverse(o=>{
          if(!o.isMesh)return;
          const m=o.material;
          m.transparent=utilities.visible;
          m.opacity=utilities.visible?(layer===roads?.38:.26):1;
          m.depthWrite=!utilities.visible;
          m.needsUpdate=true;
        });
        if(selected&&!owner.get(selected).visible)clear();
        populate();w.dirty=true;
      };
      label.append(input,name);list.append(label);
    });
    let mode=0,points=[],down=null;
    const controls=buttons(w.panel,['Ընտրել','Հեռավորություն','Մակերես'],i=>{mode=i;controls(i);picker.hidden=mode!==0;clear()});controls(0);
    const picker=document.createElement('select');
    picker.className='gis-picker';
    picker.setAttribute('aria-label','Քարտեզի օբյեկտ');
    picker.onchange=()=>picker.value===''?clear():pickRecord(objects[+picker.value]);
    w.panel.append(picker);
    function populate(){
      picker.replaceChildren(new Option('Ընտրեք օբյեկտը',''));
      objects.forEach((record,index)=>{
        if(!owner.get(record).visible)return;
        const name=record.title==='Միջթաղային փողոց'?record.title+' · Y '+(600+record.p.x*10):record.title;
        picker.add(new Option(name,String(index)));
      });
      picker.value=selected?String(objects.indexOf(selected)):'';
    }
    populate();
    const read=block(w.panel,'map-stat gis-read');
    read.setAttribute('role','status');
    const actions=block(w.panel,'gis-tools');
    const reset=document.createElement('button');reset.textContent='Մաքրել';reset.onclick=clear;actions.append(reset);
    block(actions,'map-small','Պայմանական թաղամաս · հորիզոնականների քայլը՝ 1 մ');
    info(w.panel,'Ինչպե՞ս են միավորվում տվյալները','Երկրատեղեկատվական համակարգը (ԵՏՀ) կապում է դիրքը և օբյեկտի հատկանիշները։ Հանույթի կետերը, օդային պատկերները և հատակագծերը բերվում են միասնական համակարգի։ Այստեղ X-ը հյուսիսն է, Y-ը՝ արևելքը։ H-ը գետնի տեղային նիշն է։ Տվյալները հորինված են։ Հեռավորությունը և պարզ բազմանկյան մակերեսը հաշվվում են հորիզոնական հարթությունում։');
    function erase(){
      overlay.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});overlay.clear();w.dirty=true;
    }
    function clear(){
      points=[];selected=null;picker.value='';erase();reset.disabled=true;
      read.textContent=['Ընտրեք շենք, հողամաս կամ հենակետ։','Նշեք երկու կետ։','Հերթով նշեք առնվազն երեք գագաթ։'][mode];
    }
    function pin(p){
      const m=new T.MeshBasicMaterial({color:0xffcb69,depthTest:false});
      const dot=ball(overlay,m,p.x,ground(p.x,p.z)+.09,p.z,.079,.079,.079);dot.renderOrder=8;
    }
    function outline(pts){
      const stroke=line(overlay,pts,0xffda71);stroke.material.depthTest=false;stroke.material.transparent=true;stroke.renderOrder=9;
    }
    function pickRecord(rec){
      if(mode){measure(rec.p);return}
      selected=rec;picker.value=String(objects.indexOf(rec));erase();pin(rec.p);
      if(rec.footprint)outline(surfacePath(rec.footprint,.05));
      read.textContent=rec.title+' · '+rec.use+'\n'+coords(rec.p)+(rec.extra?'\n'+rec.extra:'');
      reset.disabled=false;
    }
    function measure(p){
      if(mode===1&&points.length===2)points=[];
      if(points.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<.003))return;
      points.push(p.clone());erase();points.forEach(pin);reset.disabled=false;
      if(points.length>=2){
        const nodes=points.map(q=>[q.x,q.z]);if(mode===2)nodes.push(nodes[0]);outline(surfacePath(nodes,.07));
      }
      let value='Նշեք հաջորդ կետը';
      if(mode===1&&points.length===2)value='D = '+(10*Math.hypot(p.x-points[0].x,p.z-points[0].z)).toFixed(2)+' մ';
      if(mode===2&&points.length>=3){
        value=simple(points)?'S = '+area(points).toFixed(2)+' մ²':
          'Եզրագիծը հատում է ինքն իրեն կամ մակերեսը չափազանց փոքր է։ Մաքրեք և նշեք գագաթները հերթականությամբ։';
      }
      read.textContent=value+'\n'+coords(p);
    }
    const ray=new T.Raycaster(),cursor=new T.Vector2();
    w.canvas.addEventListener('pointerdown',e=>{down=w.pointer.size===1?[e.clientX,e.clientY]:null});
    w.canvas.addEventListener('pointerup',e=>{
      if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;down=null;
      const rect=w.canvas.getBoundingClientRect();cursor.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height);
      ray.setFromCamera(cursor,w.cam);ray.params.Line.threshold=.045;
      if(!mode){
        const targets=[houses,stations,roads,lots].filter(g=>g.visible);
        if(utilities.visible){
          const pipe=ray.intersectObject(utilities,true).find(hit=>hit.object.userData.gis);
          if(pipe){pickRecord(pipe.object.userData.gis);return}
        }
        for(const hit of ray.intersectObjects(targets,true)){
          let o=hit.object;while(o&&!o.userData.gis)o=o.parent;
          if(o){pickRecord(o.userData.gis);return}
        }
      }
      const hit=ray.intersectObject(groundMesh,false)[0];if(!hit)return;
      if(mode)measure(hit.point);else{clear();pin(hit.point);read.textContent=coords(hit.point);reset.disabled=false;}
    });
    pickRecord(records[0].userData.gis);
    return ()=>w.dispose();
  };
})();
