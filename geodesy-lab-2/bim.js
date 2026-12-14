// Teaching example in metres. The displacement observations are synthetic.
(() => {
  'use strict';
  const T=window.THREE;
  const {World,group,part,vec,buttons,block,range,info}=window.Lab3D;
  const tiers=6, height=3.25, roof=tiers*height;
  const observations=[0,1,2,2,5,7,6,9,10,13,14,16,18];
  const modes=['Իրական շենք','Կետերի ամպ','Եռաչափ երկրաչափական մոդել','BIM մոդել','Թվային երկվորյակ'];
  const descriptions=[
    'Ընտրեք շենքի որևէ տարր և դիտեք դրա տեղը կառուցվածքում։',
    'Շենքի մակերևույթներից վերցված կետերը նմանակում են լազերային չափումների արդյունքը։',
    'Կետերի խմբերին համապատասխանեցնում ենք հարթություններ և եզրեր։ Այստեղ օգտագործված է շենքի հայտնի երկրաչափությունը։',
    'BIM մոդելում տարրի երկրաչափությունը կապված է դրա հատկությունների և նշանակության հետ։',
    'Համեմատեք տանիքի հսկիչ կետի չափված և նախագծային դիրքերը տարբեր ամիսներին։'
  ];
  const categories=[
    ['Հիմք',0xc08065,[0,-2,0],'Սալային հիմքը շենքի բեռը փոխանցում է գրունտին։ Հիմքի նստվածքը ստուգում են կրկնակի նիվելիրացմամբ։'],
    ['Սյուներ',0xedb562,[0,0,0],'Երկաթբետոնե սյուները ծածկերի բեռը փոխանցում են հիմքին։ Չափումներով ստուգում են սյուների դիրքն ու ուղղաձգությունը։'],
    ['Ծածկեր',0x78b5cc,[0,0,0],'Միջհարկային սալերը բեռը փոխանցում են սյուներին և կրող պատերին։ Նիվելիրով ստուգում են սալերի բարձրության նիշերը։'],
    ['Պատեր',0xa2c4b0,[-10,0,8],'Արտաքին պատերն ու ապակեպատ հատվածները սահմանազատում են ներքին տարածքը։ Սկանավորմամբ ստուգում են ճակատի հարթությունը։'],
    ['Տանիք',0xb2a1dc,[0,4,0],'Տանիքը շենքը պաշտպանում է տեղումներից։ Բարձրությունների տարբերությամբ որոշում են ջրահեռացման թեքությունը։'],
    ['Ինժեներական ցանցեր',0xe48152,[12,0,-6],'Խողովակաշարերն անցնում են հորաններով և ծածկերի տակով։ Դրանց դիրքը համեմատում են կրող տարրերի հետ՝ հատումները հայտնաբերելու համար։']
  ];

  // Combine repeated components into a few material batches. Their spatial
  // coordinates are also the source for the cloud and the design outlines.
  function building(world){
    const batches=new Map(), base=world.layer(), assembly=world.layer();
    const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,10);
    const tree=new T.IcosahedronGeometry(1,1);
    const matrix=new T.Matrix4(),normalMatrix=new T.Matrix3(),p=vec(),normal=vec();
    function add(id,color,x,y,z,sx,sy,sz,geometry=cube,rx=0,rz=0){
      const key=id+'-'+color;
      if(!batches.has(key))batches.set(key,{id,color,coords:[],normals:[],indices:[]});
      const {coords,normals,indices}=batches.get(key);
      const start=coords.length/3;
      matrix.makeRotationFromEuler(new T.Euler(rx,0,rz)).scale(vec(sx,sy,sz)).setPosition(x,y,z);
      normalMatrix.getNormalMatrix(matrix);
      const {position,normal:sourceNormal}=geometry.attributes;
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).applyMatrix4(matrix);
        normal.fromBufferAttribute(sourceNormal,i).applyNormalMatrix(normalMatrix);
        coords.push(p.x,p.y,p.z);normals.push(normal.x,normal.y,normal.z);
      }
      if(geometry.index)for(const i of geometry.index.array)indices.push(start+i);
      else for(let i=0;i<position.count;i++)indices.push(start+i);
    }
    const steel=0x415663, stone=0xceb292, limestone=0xe4dcca, tuff=0xb37356;
    const aqua=0x76a6a8,bronze=0xa67848, concrete=0xb8b7ad, zinc=0x89969a;
    const glass=[0x305064,0x436375,0x3e606a,0x305064,0x567985,0x365466];
    const shrub=(id,x,y,z,r,h)=>{
      add(id,0x446455,x,y+h*.4,z,r,h*.54,r,tree);
      add(id,0x618367,x+.04,y+h*.76,z,.75*r,.41*h,.76*r,tree);
    };
    add(-1,0x33474d,0,-1.28,0,34,.57,23);
    add(-1,0x6c7773,0,-.91,0,33.8,.18,22.8);
    for(let i=-16;i<=16;i+=2)add(-1,0x566360,i,-.815,0,.024,.015,22.8);
    for(let i=-10;i<=10;i+=2)add(-1,0x566360,0,-.815,i,33.8,.015,.024);
    for(const x of [-14.35,14.35]){
      for(const z of [-7,-1,5]){
        add(-1,concrete,x,-.57,z,1.8,.55,4.7);
        add(-1,0x2b4b40,x,-.25,z,1.6,.13,4.5);
        shrub(-1,x,-.2,z-1,.61,3.9+Math.sin(z));
        shrub(-1,x,-.2,z+.7,.57,2.8+Math.cos(z));
      }
    }
    for(let i=0;i<5;i++)add(-1,concrete,1,-.745+i*.157,9.85-i*.46,6.8,.16,.54);
    add(0,0x7e807e,0,-.43,0,25,.79,16.4);
    for(const x of [-10,-5,0,5,10])for(const z of [-6,0,6])add(0,concrete,x,-1.3,z,1.85,1.15,1.85);
    const cols=[-10.8,-5.4,0,5.4,10.8];
    for(let f=0;f<tiers;f++){
      const bottom=f*height,mid=bottom+height/2;
      const maxX=f>=4?6:12, left=-12, width=maxX-left, cx=(maxX+left)/2;
      add(2,concrete,cx,bottom,0,width,.28,15.5);
      for(const x of cols)if(x<maxX)for(const z of [-6.6,0,6.6])add(1,limestone,x,mid,z,.58,height-.28,.58);
      add(3,stone,-3,mid,-2,3.9,height-.28,4);
      // Continuous east and west curtain walls with individual reflective bays.
      for(const side of [-1,1]){
        const x=side<0?-11.35:maxX-.67;
        const z=side*7.18;
        for(let i=0;i<9;i++){
          const center=-6.4+1.6*i;
          add(3,glass[(f*3+i)%6],x,mid,center,.09,height-.33,1.57);
          add(3,steel,x+side*.08,mid,center-.8,.15,height-.28,.08);
        }
        add(3,steel,x+side*.09,mid+.67,0,.1,.082,14.4);
        for(let i=0;i<width/1.5;i++){
          const center=left+.75+i*1.5;
          const balcony=i<5&&side===1&&f>0;
          const front=balcony?5.7:z;
          add(3,glass[(i+2*f+3*side+6)%6],center,mid,front,1.47,height-.31,.09);
          add(3,steel,center-.75,mid,front+side*.08,.074,height-.28,.15);
          add(3,steel,center,mid+.72,front+side*.08,1.5,.065,.14);
          if(balcony){
            add(3,aqua,center,bottom+.66,7.37,1.47,.88,.045);
            add(3,steel,center,bottom+1.14,7.37,1.51,.067,.085);
          }
        }
        add(2,limestone,cx,bottom,side*7.8,width+.12,.34,.18);
        add(2,limestone,side<0?-12.04:maxX+.04,bottom,0,.16,.34,15.5);
        add(3,steel,cx,bottom+.24,z,width,.16,.19);
      }
      for(const x of [-11.75,-8.98,-5.98,-4.43,-3.12,5.77]){
        add(3,stone,x,mid,7.52,.37,height-.28,.59);
      }
      for(let i=0;i<4;i++)add(3,tuff,-4.18+i*.32,mid,7.74,.303,height-.29,.43);
      for(let i=0;i<8;i++)add(3,bronze,maxX-.35,mid,-6.8+i*.38,.56,height-.32,.14);
      if(f>0){
        add(3,limestone,-9.85,bottom+.42,7.14,3.65,.52,.52);
        for(let i=0;i<6;i++)shrub(3,-11.2+.55*i,bottom+.65,7.15,.34,.39);
      }
      // Twin service risers and floor supply/return pipework.
      for(const [j,color] of [0xc16a42,0x367b9e].entries()){
        const x=-.5+j*.47, pipeY=bottom+2.64-j*.27;
        add(5,color,x,mid,-3.6,.135,height,.135,tube);
        add(5,color,x,pipeY,.24,.11,7.68,.11,tube,Math.PI/2);
        add(5,color,cx,pipeY,4.08,.118,width-2,.118,tube,0,Math.PI/2);
        add(5,zinc,x,pipeY,4.08,.162,.38,.162,tube);
      }
    }
    // Entrance canopy, terraced setback, louvers, roof plant and skylights.
    add(3,steel,1,2.67,8.15,6.5,.17,1.99);
    for(const x of [-1.88,3.88])add(1,bronze,x,1.34,8.86,.15,2.68,.15);
    for(const x of [.51,1.49])add(3,0xb4a278,x,1.18,7.32,.052,.93,.082);
    add(4,limestone,9,4*height,0,6,.3,15.58);
    for(const z of [-6.9,6.9])add(4,aqua,9,4*height+.72,z,6,1.08,.09);
    add(4,aqua,11.86,4*height+.72,0,.09,1.08,13.85);
    for(const z of [-5.2,-2,1.2,4.4]){
      add(4,stone,10.12,4*height+.48,z,1.66,.65,1.78);
      shrub(4,10.12,4*height+.86,z,.69,1.65);
    }
    add(4,limestone,-3,roof,0,18.4,.36,15.98);
    add(4,0x797e79,-3,roof+.21,0,17.93,.079,15.45);
    for(const z of [-7.82,7.82])add(4,limestone,-3,roof+.36,z,18.4,.42,.2);
    for(const x of [-12.1,6.1])add(4,limestone,x,roof+.36,0,.2,.42,15.48);
    add(4,stone,-7.3,roof+1.15,-3.8,6.8,1.85,4.4);
    add(4,limestone,-7.3,roof+2.11,-3.8,7.13,.21,4.74);
    for(let i=0;i<7;i++)add(4,steel,-7.32,roof+.65+.19*i,-1.55,5.85,.088,.2);
    for(const x of [-1,1.2,3.4]){
      add(5,zinc,x,roof+.84,-4.9,1.95,1.23,2.35);
      add(5,steel,x,roof+1.49,-4.9,.81,.1,.81,tube);
      add(5,zinc,x,roof+1.57,-4.9,.21,.1,.21,tube);
      for(let i=0;i<5;i++)add(5,steel,x,roof+.44+i*.18,-3.72,1.75,.074,.05);
    }
    for(const [j,color] of [0xc16a42,0x367b9e].entries()){
      const y=roof+.55+j*.37;
      add(5,color,-.5+j*.47,roof+(y-roof)/2,-3.6,.135,y-roof,.135,tube);
      add(5,color,1.2,y,-3.6,.11,4.6,.11,tube,0,Math.PI/2);
      for(const x of [-1,1.2,3.4])add(5,color,x,y,-3.78,.105,.4,.105,tube,Math.PI/2);
    }
    for(let i=0;i<6;i++)for(let k=0;k<2;k++){
      const x=-9.8+i*2.45,z=1.12+2.96*k;
      add(4,zinc,x,roof+.57,z,2.37,.11,2.74,cube,-.2);
      add(4,0x385566,x,roof+.64,z,2.25,.065,2.63,cube,-.2);
      add(4,zinc,x,roof+.684,z,.034,.029,2.64,cube,-.2);
    }
    cube.dispose();tube.dispose();tree.dispose();
    const parts=[],segments=[],cloud=[],cloudColors=[];
    let seed=141;
    const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
    const density=!world.renderer?1:({low:4,medium:9,high:18,auto:12}[world.ctx.quality]||10);
    const pointColor=new T.Color();
    function sample(coords,indices,color){
      const a=vec(),b=vec(),c=vec(),cross=vec();
      for(let i=0;i<indices.length;i+=3){
        a.fromArray(coords,3*indices[i]);b.fromArray(coords,3*indices[i+1]).sub(a);c.fromArray(coords,3*indices[i+2]).sub(a);
        const area=.5*cross.crossVectors(b,c).length();
        const count=Math.floor(area*density+random());
        for(let k=0;k<count;k++){
          const s=Math.sqrt(random()),t=random();
          p.copy(a).addScaledVector(b,s*(1-t)).addScaledVector(c,s*t);
          cloud.push(p.x,p.y,p.z);
          const tone=glass.includes(color)?.18:.36;
          pointColor.setHSL(.55-.12*Math.min(1,Math.max(0,p.y/roof)),.56,tone+.23*random());
          cloudColors.push(pointColor.r,pointColor.g,pointColor.b);
        }
      }
    }
    for(const {id,color,coords,normals,indices} of batches.values()){
      const geom=new T.BufferGeometry();
      geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));
      geom.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      geom.setIndex(indices);
      const reflective=glass.includes(color)||color===steel||color===zinc;
      const material=new T.MeshStandardMaterial({color,roughness:reflective?.24:.81,metalness:reflective?.37:.06});
      const mesh=part(id===-1?base:assembly,geom,material);
      if(id===-1)continue;
      mesh.userData.id=id;
      // Keep a fixed foundation and carry roof equipment with the roof.
      // Displacement and colour both use this same weight at every vertex.
      const count=geom.attributes.position.count;
      const designX=new Float32Array(count),influence=new Float32Array(count);
      for(let i=0;i<count;i++){
        designX[i]=geom.attributes.position.getX(i);
        influence[i]=T.MathUtils.clamp(geom.attributes.position.getY(i)/roof,0,1);
      }
      const data={mesh,id,designX,influence,original:new T.Color(color),classification:new T.Color(categories[id][1])};
      if(glass.includes(color)){
        // A cool sky tint above the transom fades to a dark sill on each bay.
        const tint=[];
        for(let i=0;i<coords.length;i+=3){
          const t=(coords[i+1]%height)/height;
          const glint=.11*Math.cos(.35*coords[i]+.21*coords[i+2]);
          const daylight=.48+1.37*t+glint;
          tint.push(daylight*.94,daylight*1.03,daylight*1.11);
        }
        data.tint=new T.Float32BufferAttribute(tint,3);
      }
      parts.push(data);
      sample(coords,indices,color);
      if([0,1,2,4].includes(id)&&[concrete,limestone,0x7e807e].includes(color)){
        const edges=new T.EdgesGeometry(geom,30);
        segments.push(...edges.attributes.position.array);edges.dispose();
      }
    }
    const designGeometry=new T.BufferGeometry();
    designGeometry.setAttribute('position',new T.Float32BufferAttribute(segments,3));
    const design=new T.LineSegments(designGeometry,new T.LineBasicMaterial({color:0xdaf5f4,transparent:true,depthWrite:false}));
    world.scene.add(design);
    const dots=new T.BufferGeometry();
    dots.setAttribute('position',new T.Float32BufferAttribute(cloud,3));
    dots.setAttribute('color',new T.Float32BufferAttribute(cloudColors,3));
    const points=new T.Points(dots,new T.PointsMaterial({vertexColors:true,transparent:true,size:world.renderer?1.65:1,depthWrite:false,sizeAttenuation:false}));
    points.renderOrder=2;
    world.scene.add(points);
    const reference=[];
    for(let i=0;i<=tiers;i++){
      const y=height*i,right=i>4?6:12;
      const corners=[[-12,-7.75],[right,-7.75],[right,7.75],[-12,7.75]];
      corners.forEach(([x,z],j)=>{
        const [nx,nz]=corners[(j+1)%4];
        reference.push(x,y,z,nx,y,nz);
        if(i<tiers)reference.push(i===4&&x>0?6:x,y,z,i===4&&x>0?6:x,y+height,z);
      });
    }
    const frameGeometry=new T.BufferGeometry();
    frameGeometry.setAttribute('position',new T.Float32BufferAttribute(reference,3));
    const frame=new T.LineSegments(frameGeometry,new T.LineBasicMaterial({color:0xeafcf7,transparent:true,depthTest:false,depthWrite:false}));
    frame.renderOrder=3;world.scene.add(frame);
    return {parts,points,design,base,assembly,frame};
  }

  window.GeoSlides[13]=ctx=>{
    const w=new World(ctx);
    const {parts,points,design,base,assembly,frame}=building(w);
    const panel=w.panel;
    panel.classList.add('bim-panel');
    w.outer.classList.add('bim-view');
    w.preset(0,8.9,0,38,.63,.39);
    if(w.renderer&&ctx.quality!=='low'){
      const sun=w.scene.children.find(obj=>obj.isDirectionalLight);
      sun.position.set(-14,32,24);sun.castShadow=true;
      Object.assign(sun.shadow.camera,{left:-25,right:25,top:32,bottom:-21,near:1,far:82});
      const shadowSize=ctx.quality==='high'?2048:1024;
      sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.bias=-.00035;sun.shadow.normalBias=.038;
      w.renderer.shadowMap.enabled=true;w.renderer.shadowMap.type=T.PCFSoftShadowMap;
      w.renderer.shadowMap.autoUpdate=false;w.renderer.shadowMap.needsUpdate=true;
      for(const {mesh} of parts){mesh.receiveShadow=true;mesh.castShadow=true;}
      base.traverse(m=>{if(m.isMesh)m.receiveShadow=true;});
    }
    let mode=0,selected=-1,month=12,comparison=true,explosion=0;
    let running=false,paused=false,time=0;
    const step=2.8,duration=step*4+6;
    const weights=[1,0,0,0,0];
    let spread=0,shift=0;
    const direction=new T.Color(),cool=new T.Color(0x4385a1),warm=new T.Color(0xf2c278),hot=new T.Color(0xd06043);
    const sensorAnchor=group(w.scene);
    const sensor=w.tag(sensorAnchor,vec(),'');
    sensor.classList.add('bim-sensor');
    const stageNotice=block(w.outer,'bim-notice','Ուսումնական մոդել');
    function button(parent,label,action){
      const el=document.createElement('button');el.type='button';el.textContent=label;
      el.onclick=action;parent.append(el);return el;
    }
    const setMode=buttons(panel,modes,i=>{stop();changeMode(i);});
    const intro=block(panel,'map-intro');
    const controls=block(panel,'bim-explode');
    const split=range(controls,'Տարանջատում',0,100,0,value=>{
      stop();explosion=value/100;changeMode(3);
    },' %');
    const categoriesBox=block(controls,'bim-groups');
    const keys=categories.map(([name,color],id)=>{
      const key=button(categoriesBox,name,()=>choose(id));
      key.style.setProperty('--bim-part','#'+color.toString(16).padStart(6,'0'));
      return key;
    });
    const detail=block(controls,'map-stat');
    const monitoring=block(panel,'bim-monitor');
    const comparisonBtn=button(monitoring,'',()=>{comparison=!comparison;sync();});
    const monthInput=range(monitoring,'Դիտարկման ամիս',0,12,month,value=>{
      stop();month=value;comparison=true;sync();
    });
    const result=block(monitoring,'map-stat');
    const chart=document.createElement('canvas');
    chart.width=640;chart.height=104;
    chart.setAttribute('role','img');chart.className='bim-chart';monitoring.append(chart);
    const legend=block(monitoring,'bim-legend');
    for(const label of ['0 մմ','+9 մմ','+18 մմ'])block(legend,'',label);
    block(monitoring,'map-small','Պայմանական շեղումներ դեպի արևելք։ Տեղաշարժը պատկերված է 100 անգամ խոշորացված։ Սպիտակ եզրերը ցույց են տալիս նախագիծը։');
    const playbar=block(panel,'map-group');
    const play=button(playbar,'Ցուցադրել ընթացքը',()=>{
      if(running)paused=!paused;
      else{
        time=0;running=true;paused=false;selected=-1;month=0;comparison=true;
        changeMode(0);
      }
      sync();
    });
    play.classList.add('map-start');
    const skip=button(playbar,'Ավարտել',()=>{
      stop();month=12;comparison=true;changeMode(4);
    });
    const progress=document.createElement('progress');progress.max=duration;
    progress.setAttribute('aria-label','Շենքի մոդելավորման ցուցադրման ընթացքը');
    panel.insertBefore(playbar,controls);panel.insertBefore(progress,controls);
    info(panel,'Չափումներից մինչև թվային երկվորյակ',
      'Լազերային սկանավորման կետերը բերում են նախագծի կոորդինատային համակարգ։ Համեմատելով չափված և նախագծային մակերևույթները՝ գտնում են շեղումները։ BIM-ը շենքի մասին տեղեկությունները կապում է դրա տարրերի հետ։ Թվային երկվորյակում այդ տեղեկությունները թարմացվում են դիտարկումներով։ Այստեղ ամիսների շարքը հորինված է, իսկ շեղումը հիմքից մինչև տանիք աճում է գծային օրենքով։ Հիմքը մնում է անշարժ, իսկ տանիքի սարքավորումները տեղաշարժվում են տանիքի հետ։');
    function drawChart(){
      const g=chart.getContext('2d');
      const point=i=>[12+i*51,91-observations[i]*4.25];
      g.clearRect(0,0,640,104);g.lineWidth=2;
      for(const h of [0,9,18]){
        g.strokeStyle='#46626a';g.beginPath();g.moveTo(12,91-4.25*h);g.lineTo(624,91-4.25*h);g.stroke();
      }
      g.strokeStyle='#88d1cc';g.lineWidth=3;g.beginPath();
      for(let i=0;i<=month;i++)g.lineTo(...point(i));
      g.stroke();
      for(let i=0;i<=month;i++){
        g.fillStyle=i===month?'#ffd388':'#b0e7d9';g.beginPath();g.arc(...point(i),i===month?7:4,0,Math.PI*2);g.fill();
      }
      chart.setAttribute('aria-label','Տեղաշարժերն ըստ ամիսների՝ '+observations.slice(0,month+1).join(', ')+' մմ');
    }
    function stop(){running=false;paused=false;}
    function choose(id){
      stop();selected=selected===id?-1:id;
      changeMode(3);
    }
    function changeMode(next){
      if(next!==3)selected=-1;
      mode=next;sync();
    }
    function sync(){
      setMode(mode);intro.textContent=descriptions[mode];
      controls.hidden=mode===1||mode===2||mode===4;monitoring.hidden=mode!==4;
      split.value=String(Math.round(100*explosion));split.nextElementSibling.textContent=split.value+' %';
      keys.forEach((key,id)=>key.setAttribute('aria-pressed',String(selected===id)));
      detail.hidden=selected<0;
      detail.textContent=selected<0?'':categories[selected][3];
      comparisonBtn.setAttribute('aria-pressed',String(comparison));
      comparisonBtn.textContent=comparison?'Ցույց տալ միայն նախագիծը':'Համեմատել չափումների հետ';
      monthInput.value=String(month);monthInput.nextElementSibling.textContent=month;
      const value=observations[month];
      result.textContent='Տանիքի հսկիչ կետ · ΔE = '+(value>0?'+':'')+value+' մմ';
      sensor.textContent='ΔE  '+(value>0?'+':'')+value+' մմ';
      sensorAnchor.visible=mode===4&&comparison;
      chart.hidden=!comparison;result.hidden=!comparison;
      monitoring.querySelector('.bim-legend').hidden=!comparison;
      monitoring.querySelector('.map-small').hidden=!comparison;
      if(mode===4)drawChart();
      stageNotice.textContent=mode===4?'Ուսումնական տվյալներ · '+(comparison?'Համեմատություն':'Նախագիծ'):'Ուսումնական մոդել';
      play.textContent=running?(paused?'Շարունակել':'Դադար'):'Ցուցադրել ընթացքը';
      skip.hidden=progress.hidden=!running;progress.value=time;
      w.dirty=true;
    }
    // A millimetre of measured eastward motion is drawn as 0.1 m (×100).
    const point=vec(),gray=new T.Color(0x93b8b5);
    const modelMeshes=parts.map(item=>item.mesh);
    function paint(){
      const [real,cloud,geometry,bim,twin]=weights;
      const alpha=1-cloud;
      const effects=twin*(comparison?1:0);
      points.visible=cloud>.001;points.material.opacity=Math.min(1,cloud*1.38);
      design.material.opacity=geometry*.72;
      design.visible=design.material.opacity>.001;
      frame.material.opacity=effects*.85;frame.visible=effects>.001;
      const depthMask=!!w.renderer&&alpha<.001;
      base.visible=real>.05;assembly.visible=alpha>.001||depthMask;
      for(const m of base.children){
        if(m.material.transparent!==(real<.999))m.material.needsUpdate=true;
        m.material.transparent=real<.999;m.material.opacity=real;
      }
      const mag=shift*.1;
      sensorAnchor.position.set(6+mag,roof+.38,7.7);
      for(const data of parts){
        const {mesh,id,original,classification,tint}=data;
        const mat=mesh.material;
        const offset=categories[id][2];
        mesh.matrixAutoUpdate=false;
        mesh.matrix.makeTranslation(offset[0]*spread,offset[1]*spread,offset[2]*spread);
        mesh.matrixWorldNeedsUpdate=true;
        const geom=mesh.geometry;
        const vertices=geom.attributes.position;
        if(data.appliedShift!==shift){
          for(let i=0;i<vertices.count;i++){
            vertices.setX(i,data.designX[i]+mag*data.influence[i]);
          }
          vertices.needsUpdate=true;
          geom.boundingSphere=null;
          geom.boundingBox=null;
          data.appliedShift=shift;
        }
        const faded=selected!==-1&&selected!==id;
        mat.opacity=alpha*(faded?.065:1);
        mat.colorWrite=!depthMask;
        const transparent=!depthMask&&mat.opacity<.999;
        if(mat.transparent!==transparent){mat.transparent=transparent;mat.needsUpdate=true;}
        mat.depthWrite=depthMask||(!faded&&mat.opacity>.3);
        mat.polygonOffset=depthMask;mat.polygonOffsetFactor=2;mat.polygonOffsetUnits=5;
        mat.color.copy(original).multiplyScalar(real)
          .add(direction.copy(gray).multiplyScalar(geometry+twin-effects))
          .add(direction.copy(classification).multiplyScalar(bim))
          .addScalar(effects);
        mat.emissive.setHex(id===selected?0x463b1e:0);
        // Vertex hues carry the measured value, while the white cage stays fixed.
        const colored=effects>.001,sky=!!tint&&real>.01&&!colored;
        if(mat.vertexColors!==(colored||sky)){mat.vertexColors=colored||sky;mat.needsUpdate=true;}
        if(sky&&mesh.geometry.attributes.color!==tint)mesh.geometry.setAttribute('color',tint);
        if(colored){
          if(!data.thermal)data.thermal=new T.BufferAttribute(new Float32Array(mesh.geometry.attributes.position.count*3),3);
          if(mesh.geometry.attributes.color!==data.thermal)mesh.geometry.setAttribute('color',data.thermal);
        }
        if(colored&&data.colorShift!==shift){
          const colors=geom.attributes.color;
          for(let i=0;i<vertices.count;i++){
            const value=data.influence[i]*shift/18;
            if(value<=.5)direction.copy(cool).lerp(warm,2*value);
            else direction.copy(warm).lerp(hot,2*value-1);
            colors.setXYZ(i,direction.r,direction.g,direction.b);
          }
          data.colorShift=shift;colors.needsUpdate=true;
        }
        mesh.castShadow=mesh.receiveShadow=real>.99&&!faded;
      }
      if(w.renderer?.shadowMap.enabled&&real>.99&&!worldShadowReady){
        w.renderer.shadowMap.needsUpdate=true;worldShadowReady=true;
      }
      w.home[3]=38+spread*9;
      w.ext=w.home[3]*zoomRatio;
    }
    let zoomRatio=1,worldShadowReady=false;
    let pointerDown;
    const ray=new T.Raycaster();
    w.canvas.addEventListener('pointerdown',e=>{
      pointerDown=w.pointer.size===1?[e.clientX,e.clientY]:null;
    });
    w.canvas.addEventListener('pointerup',e=>{
      if(!pointerDown||mode===1||mode===4||Math.hypot(e.clientX-pointerDown[0],e.clientY-pointerDown[1])>5)return;
      const rect=w.canvas.getBoundingClientRect();
      point.set((e.clientX-rect.left)*2/rect.width-1,1-2*(e.clientY-rect.top)/rect.height,0);
      ray.setFromCamera(point,w.cam);
      const hits=ray.intersectObjects(modelMeshes,false);
      if(hits.length)choose(hits[0].object.userData.id);
      else if(selected!==-1)choose(selected);
    });
    w.onTick=dt=>{
      const playing=running&&!paused;
      if(playing){
        time=Math.min(duration,time+dt*(ctx.speed||1));progress.value=time;
        const next=Math.min(4,Math.floor(time/step));
        if(next===3)explosion=Math.min(1,Math.max(0,(time-3*step)*1.1));
        if(next===4)month=Math.min(12,Math.floor((time-4*step)*2+.0001));
        if(time>=duration)stop();
        if(next!==mode||next===3||String(month)!==monthInput.value||!running)changeMode(next);
      }
      zoomRatio=w.ext/w.home[3];
      const blend=ctx.reduced||!w.renderer?1:1-Math.exp(-dt*9);
      let changing=false;
      function ease(current,end){
        if(current===end)return end;
        changing=true;
        return Math.abs(end-current)<.0005?end:current+(end-current)*blend;
      }
      weights.forEach((v,i)=>weights[i]=ease(v,i===mode?1:0));
      spread=ease(spread,mode===3?explosion:0);
      shift=ease(shift,mode===4&&comparison?observations[month]:0);
      if(changing||w.dirty)paint();
      return changing||playing;
    };
    sync();
    return ()=>{
      for(const obj of w.scene.children)if(obj.isDirectionalLight)obj.shadow?.dispose();
      w.dispose();
    };
  };
})();
