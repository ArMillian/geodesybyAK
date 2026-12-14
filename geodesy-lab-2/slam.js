/* The indoor route is known. Ray / box intersections illustrate first returns;
   the poses are not estimated by a SLAM solver. Coordinates are in metres. */
(() => {
  'use strict';
  const T=window.THREE;
  const {World,group,box,cyl,bar,vec,line,block,buttons,info,range,shape,instrumentView,demoButtons}=window.Lab3D;
  const TAU=2*Math.PI;
  const route=new T.CatmullRomCurve3([[-4,2.1],[-1,2.1],[2,2.1],[4,1.6],[4,0],[4,-2.1],[2,-2.2],[-1,-2.2],[-4,-2],[-4,0],[-4,2.1]].map(([x,z])=>vec(x,1.48,z)),false,'catmullrom',.34);
  function handheld(w,root){
    const dark=w.m(0x1d292e,.35,.46),shell=w.m(0xbfc9bf,.35,.32),graphite=w.m(0x384a4e,.62,.36);
    const bronze=w.m(0xd89852,.61,.32),glass=w.m(0x153d4d,.65,.12),green=w.m(0x55dbc1,.22,.18);
    const handle=group(root,0,-.125,0);handle.rotation.x=-.13;
    cyl(handle,dark,0,-.051,0,.041,.05,.231);
    for(let i=0;i<11;i++)cyl(handle,graphite,0,-.141+i*.016,0,.047-i*.0005,.048-i*.0005,.005);
    cyl(handle,bronze,0,-.169,0,.05,.05,.008);
    cyl(handle,graphite,0,-.19,0,.052,.046,.035);
    const body=group(root,0,-.055,0);
    shape(body,shell,[[-.082,-.016],[-.06,-.07],[.058,-.07],[.082,-.016],[.077,.032],[.052,.049],[-.052,.049],[-.082,.03]],.153,0,0,-.075,.006);
    box(body,dark,0,-.007,.086,.133,.087,.023);
    box(body,glass,0,0,.099,.113,.05,.005);
    for(let j=0;j<5;j++)box(body,green,-.043+.016*j,-.008,.102,.009,.006+.004*j,.003);
    for(const side of [-1,1]){
      for(let j=0;j<6;j++)box(body,dark,side*.084,-.01,-.048+j*.016,.006,.026,.007);
      const round=cyl(body,bronze,side*.046,-.035,.1,.009,.009,.007);round.rotation.x=Math.PI/2;
      bar(body,graphite,vec(side*.089,-.028,-.03),vec(side*.105,.112,-.03),.009);
      bar(body,graphite,vec(side*.105,.112,-.03),vec(side*.079,.156,-.03),.009);
    }
    const rotor=group(root);
    for(const [y,r,h,mat] of [[0,.071,.023,dark],[.014,.074,.01,bronze],[.034,.072,.031,glass],[.058,.071,.015,shell],[.072,.067,.012,graphite],[.081,.05,.008,bronze]])cyl(rotor,mat,0,y,0,r,r,h,48);
    for(let j=0;j<16;j++){const a=j*TAU/16;box(rotor,dark,.073*Math.sin(a),.033,.073*Math.cos(a),.003,.028,.003)}
    const lens=cyl(body,glass,0,-.012,-.087,.029,.031,.022);lens.rotation.x=Math.PI/2;
    bar(root,graphite,vec(-.079,.101,-.03),vec(.079,.101,-.03),.009);
    return rotor;
  }
  function architecture(w,root){
    const rooms=group(root),detail=group(root),skeleton=group(root),frames=[],solids=[];
    const stone=w.m(0xcaa890,.03,.81),plaster=w.m(0xdad8c4,.04,.7),walnut=w.m(0xa46b4f,.07,.65);
    const floor=w.m(0x57716c,.15,.59),steel=w.m(0x28434a,.42,.42),edge=w.m(0xc7ae78,.54,.33);
    const digital=w.m(0x286264,.16,.48),wireMat=new T.LineBasicMaterial({color:0xb7f4e0,transparent:true,opacity:.57});
    const glass=w.m(0x32616b,.42,.19);
    function solid(mat,x,y,z,width,h,d,wall=false){
      const obj=box(rooms,mat,x,y,z,width,h,d);
      const wire=new T.LineSegments(new T.EdgesGeometry(obj.geometry),wireMat);
      wire.position.copy(obj.position);skeleton.add(wire);
      solids.push({obj,mat,wire,wall,first:Infinity,x0:x-width/2,x1:x+width/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2});
      return obj;
    }
    box(detail,steel,0,-.28,0,14.4,.32,10.4);
    box(detail,edge,0,-.138,0,14.27,.034,10.27);
    solid(floor,0,-.062,0,14.24,.124,10.24);
    for(let x=-6;x<=6;x++)frames.push(x,.004,-5,x,.004,5);
    for(let z=-4;z<=4;z++)frames.push(-7,.004,z,7,.004,z);
    const seams=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(frames,3));
    detail.add(new T.LineSegments(seams,new T.LineBasicMaterial({color:0xc4d9c5,transparent:true,opacity:.24})));
    function wall(x,z,width,d,height,material){
      solid(material,x,height/2,z,width,height,d,true);
      box(detail,steel,x,.08,z,width+.018,.16,d+.018);
      box(detail,plaster,x,height+.023,z,width+.036,.046,d+.036);
    }
    wall(-7,0,.19,10,3.04,stone);wall(0,-5,14,.18,3.04,stone);
    wall(0,5,14,.18,.4,stone);wall(7,0,.19,10,.4,stone);
    for(let i=0;i<18;i++){
      box(detail,edge,-6.8+i*.8,.245,5.099,.045,.16,.035);
    }
    for(const [x,length] of [[-5.95,2.1],[0,6],[5.95,2.1]])wall(x,0,length,.19,2.6,plaster);
    for(const [z,length] of [[-4.05,1.7],[0,2.5],[4.05,1.7]])wall(0,z,.19,length,2.6,plaster);
    // Full-height doorways on the scanner route, with lintels above head height.
    for(const x of [-3.95,3.95]){
      solid(walnut,x,2.44,0,1.9,.32,.2);
      for(const side of [-1,1])box(detail,walnut,x+side*.925,1.14,0,.061,2.28,.23);
    }
    for(const z of [-2.225,2.225]){
      solid(walnut,0,2.44,z,.21,.32,1.95);
      for(const side of [-1,1])box(detail,walnut,0,1.14,z+side*.95,.23,2.28,.061);
    }
    for(let i=0;i<7;i++){
      const x=-5.9+i*1.965;
      box(detail,steel,x,1.63,-4.88,1.47,1.85,.12);
      for(const side of [-1,1])box(detail,glass,x+side*.34,1.63,-4.805,.646,1.65,.036);
      box(detail,edge,x,.68,-4.78,1.62,.083,.26);
      box(detail,edge,x,2.55,-4.78,1.58,.065,.15);
    }
    for(const x of [-2.4,2.4])for(const z of [-3.53,3.53]){
      solid(stone,x,1.48,z,.38,2.96,.38);
      box(detail,steel,x,.14,z,.55,.28,.55);box(detail,edge,x,2.91,z,.55,.14,.55);
    }
    for(let i=0;i<10;i++){
      const z=-.65-i*.343,height=(i+1)*.173;
      solid(walnut,-5.99,height/2,z,1.41,height,.34);
      box(detail,plaster,-5.99,height+.017,z,1.45,.035,.345);
      if(i%3===0)cyl(detail,steel,-5.33,height+.39,z,.025,.025,.78,8);
    }
    bar(detail,edge,vec(-5.33,.96,-.65),vec(-5.33,2.52,-3.74),.044);
    for(const [x,z] of [[-5.9,3.23],[5.86,2.92],[5.86,-2.6],[1.15,-3.91]]){
      solid(steel,x,.39,z,1.04,.78,1.05);
      solid(plaster,x,.82,z,1.12,.08,1.13);
      const art=cyl(detail,edge,x,1.3,z,.21,.38,.85,6);art.rotation.y=.32;
      cyl(detail,walnut,x,1.783,z,.3,.3,.123,6);
      for(let k=0;k<5;k++)box(detail,edge,x-.36+k*.18,.4,z+.53,.035,.54,.022);
    }
    for(let i=0;i<8;i++)box(detail,walnut,-6.85,1.54,.6+i*.49,.145,2.8,.088);
    return {rooms,detail,skeleton,solids,digital};
  }
  function sampleIndoor(solids,density){
    const xyz=[],rgb=[],ends=[],stations=85;
    const nH=density,nV=Math.floor(density*.19),direction=vec(),ray=new T.Ray(),hit=vec();
    const bounds=solids.map(b=>new T.Box3(vec(b.x0,b.y0,b.z0),vec(b.x1,b.y1,b.z1)));
    const hue=new T.Color(),low=new T.Color(0x3ec9c7),high=new T.Color(0xffc17a);
    for(let i=0;i<stations;i++){
      const u=i/(stations-1),origin=route.getPointAt(u);
      for(let j=0;j<nH;j++)for(let k=0;k<nV;k++){
        const a=TAU*((j+.618*i)/nH),e=-1.38+2.61*(k+.15+.65*((i*.394+j*.173)%1))/nV;
        direction.set(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));
        ray.set(origin,direction);let index=-1,dist=64;
        for(let b=0;b<bounds.length;b++){
          if(!ray.intersectBox(bounds[b],hit))continue;
          const candidate=hit.distanceToSquared(origin);
          if(candidate<dist){dist=candidate;index=b}
        }
        if(index<0)continue;
        const s=solids[index];s.first=Math.min(s.first,i);
        ray.at(Math.sqrt(dist),hit);
        xyz.push(hit.x,hit.y,hit.z);
        hue.copy(low).lerp(high,Math.min(1,hit.y/3)).multiplyScalar(.66+.34*Math.sin(i+j)**2);
        rgb.push(hue.r,hue.g,hue.b);
      }
      ends.push(xyz.length/3);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    return {geometry,ends,bounds};
  }
  window.GeoSlides[11]=ctx=>{
    const w=new World(ctx),env=w.layer(),model=w.layer(),site=architecture(w,env);
    const {solids,rooms,detail,skeleton,digital}=site;
    const key=w.scene.children.find(o=>o.isDirectionalLight);
    if(w.renderer&&ctx.quality!=='low'){
      const size=ctx.quality==='high'?2048:1024;
      w.renderer.shadowMap.enabled=true;w.renderer.shadowMap.autoUpdate=false;
      w.renderer.shadowMap.type=T.PCFSoftShadowMap;
      key.position.set(6,13,5);key.castShadow=true;key.shadow.mapSize.set(size,size);
      Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.4,far:32});
      key.shadow.normalBias=.018;key.shadow.bias=-.00018;
      for(const layer of [rooms,detail])layer.traverse(o=>{
        if(o.isMesh){o.castShadow=true;o.receiveShadow=true}
      });
    }
    if(w.renderer)w.renderer.toneMappingExposure=.97;
    w.scene.children.filter(o=>o.isHemisphereLight).forEach(o=>o.intensity=1.08);
    const scanFloor=w.m(0x102627,.1,.85),digitalFloor=w.m(0x183638,.12,.68);
    const rig=group(env),rotor=handheld(w,rig);rig.scale.setScalar(2.25);handheld(w,model);
    const map=document.createElement('canvas');map.className='slam-plan';map.width=364;map.height=264;
    map.setAttribute('aria-label','Սենյակների հատակագիծը և անցած ուղին');w.outer.append(map);
    const pen=map.getContext('2d');
    const overhead=w.cam,firstPerson=new T.PerspectiveCamera(76,1,.045,75);
    const scan=sampleIndoor(solids,!w.renderer||ctx.quality==='low'?37:ctx.quality==='high'?86:65);
    const cloud=new T.Points(scan.geometry,new T.PointsMaterial({vertexColors:true,size:.045,transparent:true,opacity:.96,depthWrite:false}));
    env.add(cloud);
    const track=line(env,route.getSpacedPoints(240).map(p=>vec(p.x,.042,p.z)),0xfbd395,.95);
    const cursor=cyl(env,w.m(0xfac571),0,.035,0,.137,.137,.065,28);
    const ring=new T.Mesh(new T.RingGeometry(.29,.322,42),new T.MeshBasicMaterial({color:0xffca68,side:T.DoubleSide}));
    cursor.add(ring);ring.rotation.x=-Math.PI/2;
    line(cursor,[vec(),vec(0,1.42,0)],0xffcd7d,.64);
    const beamPositions=new T.Float32BufferAttribute(new Float32Array(18*6),3);
    const rays=new T.LineSegments(new T.BufferGeometry().setAttribute('position',beamPositions),new T.LineBasicMaterial({color:0xacffee,transparent:true,opacity:.31,depthWrite:false}));
    rays.frustumCulled=false;env.add(rays);
    // The camera moves continuously between the discrete cloud samples.
    // Intersect the sight lines again at its exact position before drawing.
    const beam=new T.Ray(),intersection=vec(),endpoint=vec();
    function drawBeams(origin,station,count){
      const positions=scan.geometry.attributes.position;
      const first=station?scan.ends[station-1]:0;
      const samples=count-first;
      let used=0;
      beam.origin.copy(origin);
      for(let j=0;j<18&&samples>0;j++){
        const index=first+Math.floor(j*samples/18);
        beam.direction.fromBufferAttribute(positions,index).sub(origin).normalize();
        let distanceSq=Infinity;
        for(const box of scan.bounds){
          if(!beam.intersectBox(box,intersection))continue;
          const candidate=origin.distanceToSquared(intersection);
          if(candidate<distanceSq){
            endpoint.copy(intersection);
            distanceSq=candidate;
          }
        }
        if(distanceSq>64)continue;
        beamPositions.setXYZ(used++,origin.x,origin.y,origin.z);
        beamPositions.setXYZ(used++,endpoint.x,endpoint.y,endpoint.z);
      }
      rays.geometry.setDrawRange(0,used);
      beamPositions.needsUpdate=true;
    }
    let mode=0,camera=0,travel=0,playing=false,paused=false,inspect=false;
    let shadowState='';
    const iso=[0,.93,0,15.65,.49,.76],views=[iso,[0,0,0,11.5,0,Math.PI/2-.0001],[0,1.1,0,11.25,.035,.21],[0,0,0,10,0,0]];
    const modes=['Իրական միջավայր','Սկանավորման ընթացք','Կետերի ամպ','Եռաչափ մոդել'];
    const selectMode=buttons(w.panel,modes,i=>{
      if(inspect)show(false);
      mode=i;playing=false;paused=false;
      if(i===1){
        travel=travel<1?travel:0;
      }else{
        travel=i===0?0:1;
      }
      update();
    });
    const selectCamera=buttons(w.panel,['Ընդհանուր','Վերևից','Կողքից','Առաջին դեմքից'],i=>{
      if(inspect)show(false);
      camera=i;applyCamera();
    });
    function applyCamera(){
      w.cam=!inspect&&camera===3?firstPerson:overhead;
      w.lockTop=!inspect&&camera===1;
      if(!inspect)w.preset(...views[camera]);
      w.keys.textContent=camera===3&&!inspect?'Քաշեք՝ շուրջը նայելու համար':'Քաշեք՝ պտտելու համար · Անիվ՝ խոշորացում';
      selectCamera(camera);update();
    }
    function start(){
      if(inspect)show(false);mode=1;travel=0;playing=true;paused=false;update();
    }
    function finish(){
      mode=3;travel=1;playing=paused=false;
      if(inspect)show(false);
      update();
    }
    const control=demoButtons(w.panel,'Սկսել շրջայցը',start,()=>{paused=!paused;update()},finish);
    const slider=range(w.panel,'Անցած ուղի',0,100,0,value=>{
      if(inspect)show(false);
      if(value===100){finish();return}
      travel=value/100;mode=1;playing=true;paused=true;update();
    },' %');
    const status=block(w.panel,'map-stat');
    const show=instrumentView(w,model,env,iso,[0,-.105,0,.58,.67,.26],[
      ['Լազերային գլխիկ',vec(.028,.077,.04),'Չափում է հեռավորությունները բազմաթիվ ուղղություններով։'],
      ['Կառավարման վահանակ',vec(.04,-.055,.096),'Ցույց է տալիս գրանցման ընթացքը։'],
      ['Բռնակ',vec(0,-.232,.05),'Սարքը տեղափոխելիս պահում ենք կայուն՝ առանց կտրուկ շարժումների։']
    ],'',open=>{inspect=open;map.hidden=open;applyCamera()});
    block(w.panel,'map-small','SLAM-ի ուսումնական պատկերում․ ուղին տրված է նախապես։ Իրական սարքն իր դիրքը գնահատում է չափումներից։');
    info(w.panel,'Ինչպե՞ս է կազմվում քարտեզը','Շարժական սկաները համադրում է հաջորդական չափումներում հայտնված ընդհանուր մակերևույթները։ Ճարտարապետական չափագրման ժամանակ նույն սենյակ վերադառնալն օգնում է ուղղել կուտակված շեղումը։ Երկար դատարկ միջանցքներում և շարժվող մարդկանց մոտ համադրումը դժվարանում է։ Այստեղ ճառագայթները հատում են հատակը, պատերն ու հիմնական տարրերը։ Վերջնական մոդելի համար օգտագործվում է սենյակների հայտնի երկրաչափությունը։');
    function drawPlan(point,station){
      pen.setTransform(1,0,0,1,182,132);pen.clearRect(-182,-132,364,264);
      pen.scale(23,23);
      for(const s of solids)if(s.wall){
        pen.fillStyle=mode===1&&s.first>station?'#52696b':'#b7ded1';
        pen.fillRect(s.x0,s.z0,s.x1-s.x0,s.z1-s.z0);
      }
      pen.beginPath();
      for(let j=0;j<=100;j++){const q=route.getPointAt(j/100);pen.lineTo(q.x,q.z)}
      pen.strokeStyle='#547776';pen.lineWidth=.06;pen.setLineDash([.2,.18]);pen.stroke();pen.setLineDash([]);
      pen.beginPath();
      for(let j=0;j<=travel*100;j++){const q=route.getPointAt(j/100);pen.lineTo(q.x,q.z)}
      pen.lineTo(point.x,point.z);pen.strokeStyle='#f0bd70';pen.lineWidth=.11;pen.stroke();
      pen.beginPath();pen.arc(point.x,point.z,.245,0,TAU);pen.fillStyle='#ffdd93';pen.fill();
    }
    function update(){
      if(w.renderer&&shadowState!==mode+'-'+inspect){
        shadowState=mode+'-'+inspect;w.renderer.shadowMap.needsUpdate=true;
      }
      const i=Math.round(travel*(scan.ends.length-1)),count=scan.ends[i];
      const pos=route.getPointAt(travel);
      rig.position.copy(pos);cursor.position.x=pos.x;cursor.position.z=pos.z;
      rig.visible=camera!==3&&mode<2;cursor.visible=mode<2&&camera!==3;
      track.visible=mode>0;track.geometry.setDrawRange(0,1+Math.floor(travel*240));
      cloud.visible=mode===1||mode===2;scan.geometry.setDrawRange(0,count);
      rooms.visible=mode!==2;detail.visible=mode===0;skeleton.visible=mode===1||mode===3;
      for(const s of solids){
        s.obj.material=mode===3?(s.y1===0?digitalFloor:digital):mode===1?scanFloor:s.mat;
        s.obj.visible=mode!==1||s.y1===0;
        s.wire.visible=mode===3||s.first<=i;
      }
      rays.visible=mode===1&&count>1;
      if(rays.visible)drawBeams(pos,i,count);
      control(travel,playing,paused);selectMode(mode);selectCamera(camera);
      const percent=Math.floor(travel*100+1e-9);
      slider.value=percent;slider.nextElementSibling.textContent=percent+' %';
      const reading=count.toLocaleString('hy-AM')+' կետ · '+(route.getLength()*travel).toFixed(1)+' մ';
      if(mode===0)status.textContent='Չորս սենյակ · փակ երթուղի՝ '+route.getLength().toFixed(1)+' մ';
      else if(mode===3)status.textContent=reading+' · Երթուղին փակվեց։ Համեմատեք պատերի և դռների դիրքերը։';
      else if(travel===0)status.textContent='Սկզբնական դիրքից չափվել է '+reading;
      else status.textContent=reading;
      drawPlan(pos,i);w.dirty=true;
    }
    w.customCamera=()=>{
      if(w.cam!==firstPerson)return;
      const eye=route.getPointAt(travel),direction=route.getTangentAt(travel);
      const yaw=Math.atan2(direction.x,direction.z)+w.cameraPose.yaw;
      const pitch=w.cameraPose.tilt-.13;
      firstPerson.fov=Math.max(34,Math.min(104,76*w.cameraPose.zoom/10));
      firstPerson.aspect=w.w/w.h;firstPerson.updateProjectionMatrix();firstPerson.position.copy(eye);
      firstPerson.lookAt(eye.clone().add(vec(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))));
    };
    w.onTick=dt=>{
      if(!playing||paused||inspect)return false;
      travel=Math.min(1,travel+dt*(ctx.speed||1)/(ctx.reduced?6:18));
      if(travel===1){finish();return true}
      rotor.rotation.y=travel*TAU*24;update();return true;
    };
    update();return ()=>{key.shadow.map?.dispose();w.dispose()};
  };
})();
