// The quantities come directly from the exercise that draws the companion diagram.
export function readLLM() { return document.body.worldModelState; }
export function isLLMPlaying() { return Boolean(readLLM()?.playing); }

export const worldNotes = {
  pre:['다음 말 실험실','통을 누르면 예문의 답이 바뀝니다. 높이는 그 말을 뽑을 확률이에요. 실제 모델에서는 이 값이 숫자로 저장됩니다.'],
  fine:['우편 분류 창구','창구를 눌러 가르칠 답을 고르세요. 편지 더미가 높을수록 그 답이 뽑히기 쉬워요.'],
  series:['기차역 행선판','AI와 다음 말 맞히기를 해요. 윗줄에서 시작할 낱말을 누르고 아랫줄에서 그다음 낱말을 찾아봐요.'],
  'ep12-tokenizer':['활판 인쇄소','활자의 폭과 개수는 사전에 따라 달라져도 조판한 문장은 같습니다.'],
  'ep12-shift':['책갈피가 있는 독서대','위아래 책갈피는 한 어절 어긋납니다. 두 금색 표지가 한 학습 쌍입니다.'],
  'ep12-mask':['덧문 달린 상점','선택한 자리에서 참고할 수 있는 단어의 덧문만 열립니다.'],
  'ep12-temperature':['경품 추첨대','색 띠의 길이는 각 후보의 확률이고 화살표는 고정할 수 있는 추첨 눈금입니다.'],
  'ep12-split':['시험지 복사실','훈련 용지와 같은 글자가 시험 용지에 다시 등장하는지 살펴보세요.'],
  'ep12-roles':['필름 편집대','가위를 옮기면 같은 원본에서 질문으로 남길 조각과 답으로 쓸 조각이 달라집니다.'],
  'ep12-baseline':['답안 열람실','같은 질문의 두 답안과 자료에 있는 답을 함께 읽어 보세요.'],
  'ep12-loss':['채점용 저울','추의 높이는 각 자리의 손실입니다. 앞쪽 채점 접시에 올라온 자리만 평균에 들어갑니다.'],
  'ep12-retrieve':['도서관 카드 서랍','검색 순위에 따라 카드를 뽑아 질문 앞의 열람대에 놓습니다.'],
  'ep14-weights':['서류 심사대','기본 점수 위에 경험 점수만큼 추를 더합니다. 5점 높이에 닿으면 통과합니다.'],
  'ep14-bpe':['자석 글자 냉장고','자석 사이 틈을 보세요. 병합 단계가 높아지면 이웃 글자가 한 블록에 붙습니다.'],
  'ep14-positions':['측량사의 격자판','첫 번째 핀에서 자리만큼 더 이동한 위치가 최종 입력입니다. 두 축은 벡터의 두 성분입니다.'],
  'ep14-attention':['세 가지 원액의 배합대','AI가 앞말 세 개에서 단서를 얻어요. 주스 원액을 섞듯, 어떤 단서를 찾느냐에 따라 세 말에서 가져오는 양이 달라져요.'],
  'ep14-causal':['급식 배식대','열린 그릇들에 같은 몫을 나눕니다. 미래 자리는 덮개가 닫혀 몫이 없습니다.'],
  'ep14-layer-norm':['두 줄의 음향 조정기','조각마다 숫자 세 개를 나란히 놓고, 줄마다 눈금을 새로 맞춰요. B만 바꾼 뒤 두 줄의 손잡이를 보세요.'],
  'ep14-loss':['추를 감는 도르래','AI가 정답이 나올 가능성을 낮게 잡을수록 벌점이 커져요. 추의 높이가 그 벌점이에요.'],
  'ep14-sampling':['사탕 가게 진열대','사탕 통 하나가 다음에 올 말 하나예요. 앞으로 나온 통 안에서만 추첨하니 남은 말이 뽑힐 확률이 커져요.'],
  'ep14-instruction':['도서관 안내 창구','5월 3일에 도서관이 쉬어요. 요약해 달라는 부탁과 날짜만 알려 달라는 부탁에 각각 어떤 답이 나오는지 봐요.'],
};

const wood='#a76540', oak='#d5a06b', ink='#34495a', cream='#fff0c9', brass='#dfac43';
const mint='#54b9a4', red='#cf6350', blue='#6594bf', gray='#788590', plum='#976e99';
const colors=[mint,brass,blue,red,plum];
const spaced=(i,n,w=5.4)=>-w/2+(i+.5)*w/n;

// Reuse each prop across frames and keep the bounded vocabulary of printed signs.
export function buildLLM(kit,key) {
  const objects=new Map(), signs=new Map(), palette=new Map();
  let sequence=0, lastState, lastPlaying;
  let pick=null;
  function bind(object){
    const index=pick;
    object.userData.pick=index===null?null:()=>document.dispatchEvent(new CustomEvent('lab-pick',{detail:index}));
  }
  function shape(type,x,y,z,w,h,d,color,rz=0) {
    const slot=type+sequence++;
    let mesh=objects.get(slot);
    if(!mesh){
      if(type==='box') mesh=kit.box(0,0,0,1,1,1,color);
      else if(type==='ball') mesh=kit.sphere(0,0,0,1,color);
      else mesh=kit.cylinder(0,0,0,type==='cone'?0:1,1,1,color);
      // The kit can share its palette among the different instruments.
      objects.set(slot,mesh);
    }
    if(!palette.has(color))palette.set(color,kit.material(color));
    mesh.material=palette.get(color);
    mesh.rotation.set(0,0,0);
    mesh.position.set(x,y,z); mesh.scale.set(w,h,d); mesh.rotation.z=rz;
    bind(mesh);mesh.visible=true;
    return mesh;
  }
  const box=(...a)=>shape('box',...a);
  const drum=(x,y,z,r,h,c)=>shape('tube',x,y,z,r,h,r,c);
  const ball=(x,y,z,r,c)=>shape('ball',x,y,z,r,r,r,c);
  function sign(text,x,y,z,w=1) {
    const slot=sequence++ + ':' + text;
    let sprite=signs.get(slot);
    if(!sprite){sprite=kit.label(String(text),x,y,z,w); signs.set(slot,sprite);}
    bind(sprite);sprite.position.set(x,y,z); sprite.visible=true;
  }
  function board(x,y,z,w,h,caption,c=wood,face=cream){
    box(x,y,z,w,h,.13,c);
    box(x,y,z+.075,w-.08,h-.08,.035,face);
    sign(caption,x,y,z+.11,w*.88);
  }
  function shelf(x,y,z,w,d,c=oak){
    box(x,y,z,w,.14,d,c);
    for(const side of [-1,1]) box(x+side*(w/2-.14),y/2,z,.15,y,.24,wood);
  }
  function stack(x,z,h,c,base=.2,r=.4) {
    drum(x,base,z,r+.08,.12,ink);
    drum(x,base+.06+h/2,z,r,Math.max(.012,h),c);
    drum(x,base+.08+h,z,r+.025,.045,cream);
  }
  function paper(x,y,z,w,h,title,c=cream){
    box(x,y,z,w,h,.08,c);
    box(x,y+h*.42,z+.055,w*.8,.025,.02,wood);
    sign(title,x,y,z+.09,w*.91);
  }
  // The SVG clock drives guided playback. Manual changes get a short,
  // finite motion, even when playback is paused. Never animate a new value
  // through the old one when the user has asked for reduced motion.
  const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  let motionStart=0, reveal=1;
  const sweep=(a,b,v=reveal)=>{
    const t=Math.max(0,Math.min(1,(v-a)/(b-a)));
    return t*t*(3-2*t);
  };
  function arrow(x,y,z,X,Y,Z,color,t=reveal) {
    const dx=X-x,dy=Y-y,dz=Z-z;
    const distance=Math.hypot(dx,dy,dz);
    const line=box((x+X)/2,(y+Y)/2,(z+Z)/2,.035,.035,distance,color);
    line.lookAt(X,Y,Z);
    ball(x+t*dx,y+t*dy,z+t*dz,.079,brass);
  }
  const draw={
    pre(s){
      board(0,2.19,-1.08,3.48,.6,'창밖에 눈이 …',ink,blue);
      for(const x of [-1.56,1.56])box(x,.97,-1.08,.09,1.94,.1,ink);
      for(const [i,p] of s.p.entries()){
        pick=i;
        const x=spaced(i,3);
        drum(x,.10,0,.65,.18,ink);
        drum(x,.21,0,.56,.05,s.target===i?brass:gray);
        const h=Math.max(.009,p*1.63*sweep(0,.91));
        if(i===s.target) {
          shape('cone',x+.74,.25+h,0,.12,.25,.12,brass,Math.PI/2);
        }
        drum(x,.25+h/2,0,.435,h,colors[i]);
        const glass=drum(x,1.09,0,.48,1.7,'#97e6ec');
        Object.assign(glass.material,{transparent:true,opacity:.19,depthWrite:false,roughness:.16});
        for(let j=0;j<=10;j++)box(x+.18,.25+j*.163,.46,j%5?.09:.23,.014,.025,cream);
        drum(x,1.965,0,.505,.09,ink);
        drum(x,2.025,0,.32,.045,s.target===i?brass:blue);
        board(x,.32,1.03,1.38,.4,['내린다','녹는다','달린다'][i],ink,s.target===i?brass:cream);
      }
      pick=null;
    },
    fine(s){
      shelf(0,.55,-.2,5.3,1.6);
      s.p.forEach((p,i)=>{
        pick=i;const x=i?1.38:-1.38;
        box(x,1.05,-.65,1.95,.91,.52,i?blue:mint);
        box(x,1.17,-.36,1.4,.12,.04,s.target===i?brass:ink);
        const h=.01+p*1.12*sweep(0,.8);
        if(i===s.target) {
          const t=sweep(.05,.89);
          box(x,1.19+t*(h-.51)+.48*Math.sin(Math.PI*t),-.27+.67*t,1.15,.046,.65,brass).rotation.x=1-t;
        }
        box(x,.65+h/2,.4,1.32,h,.78,cream);
        for(let j=1;j<5;j++)box(x,.65+h*j/5,.805,1.28,.014,.015,oak);
        sign(i?'질문 반복':'직접 답하기',x,1.72,-.45,1.38);
      });
    },
    series(s){
      const n=s.tokens.length;
      for(const x of [-2.5,2.5]) box(x,.84,-.35,.18,1.68,.18,ink);
      [1.47,.7].forEach((y,row)=>{
        box(0,y,-.32,6,.58,.25,ink);
        s.tokens.forEach((v,i)=>{
          const active=i>=s.step+row&&i<s.step+row+s.span;
          pick=i-row>=0&&i-row<=n-s.span-1?i-row:null;
          board(spaced(i,n,5.8),y,-.14,.69,.48,v,ink,active?(row?brass:mint):gray);
        });
      });
      pick=null;
      for(let j=0;j<s.span;j++){
        const x=spaced(j+s.step,n,5.8),X=spaced(j+s.step+1,n,5.8);
        const t=sweep(.07*j,.07*j+.69);
        arrow(x,1.25,.08,X,.91,.08,brass,t);
        box(X,.34,.08,.58,.075,.17,t===1?brass:gray);
      }
      sign('읽은 말   /   다음 말',0,2.11,-.25,3);
    },
    'ep12-tokenizer'(s){
      shelf(0,.47,-.08,5.65,1.6);
      box(0,.65,-.25,5.45,.18,.94,ink);
      const size=5.05/s.chunks.length;
      s.chunks.forEach((v,i)=>{
        const x=spaced(i,s.chunks.length,5.05);
        const stamp=sweep(i*.06,.62+i*.06);
        board(x,1.38-.38*stamp,-.05,size-.055,.66,v.replace(' ','␣'),wood,oak);
        box(x,.68,.48,size-.09,.05,.47,stamp===1?brass:ink);
        sign(String(s.ids[i]),x,.54,.8,Math.min(size*.6,.6));
      });
      board(0,1.91,-1,2.9,.56,s.chunks.join(''),ink);
    },
    'ep12-shift'(s){
      const start=s.start-1;
      const selected=spaced(s.position-1,4,5.25);
      arrow(selected,1.18,-.7,selected,1.18,.62,brass);
      sign(s.tokens[start+s.position-1]+' → '+s.tokens[start+s.position],0,1.79,-.7,2.52);
      [0,1].forEach(row=>{
        const z=row?.62:-.7;
        box(0,.21,z,5.5,.24,1,wood);
        for(let j=0;j<4;j++) {
          const x=spaced(j,4,5.25);
          board(x,.61,z,1.25,.61,s.tokens[start+j+row],wood,s.position===j+1?brass:cream);
        }
      });
    },
    'ep12-mask'(s){
      box(0,.9,-.55,5.8,1.8,.32,cream);
      for(let i=0;i<12;i++) box(spaced(i,12,5.94),1.92,-.29,.49,.19,.89,i%2?cream:red);
      s.words.forEach((w,i)=>{
        const x=spaced(i,4), open=s.open||i<s.pos;
        board(x,1,-.32,1.18,.94,open?w:'닫힘',wood,mint);
        const lift=open?sweep(0,.75):0;
        const shutter=box(x,1+.65*lift,-.10,1.18,.96-.78*lift,.15,blue);
        shutter.rotation.x=.35*lift;
        for(let j=0;j<3;j++)box(x,1+.65*lift+(j-1)*.23*(1-lift),.005,1.05,.033,.023,ink);
        if(i===s.pos-1)drum(x,.17,.45,.25,.24,brass);
      });
    },
    'ep12-temperature'(s){
      shelf(0,.59,-.2,5.65,1.45);
      let left=-2.6;
      s.probs.forEach((p,i)=>{
        const w=5.2*p;
        box(left+w/2,.84,-.12,w,.35,.77,colors[i]);left+=w;
        sign(s.candidates[i],spaced(i,4),1.67,-.62,1.07);
        drum(spaced(i,4),1.32,-.61,.22,.16,colors[i]);
        if(i===s.selected) {
          const t=sweep(.04,.9);
          ball(spaced(i,4)*(1-t),1.47+.51*Math.sin(Math.PI*t)-.94*t*t,-.43+1.3*t,.17,colors[i]);
        }
      });
      const x=-2.6+5.2*s.draw/100;
      shape('cone',x,1.22,.17,.16,.33,.16,ink,Math.PI);
      board(0,.38,.86,2.4,.48,s.candidates[s.selected],wood,colors[s.selected]);
    },
    'ep12-split'(s){
      [s.train,s.test].forEach((set,row)=>{
        const z=row?.72:-.64;
        shelf(0,.24,z,5.5,.98,row?wood:ink);
        set.forEach((v,i)=>{
          const matched=row&&s.train.includes(v);
          const t=row?sweep(.05*i,.73+.05*i):1;
          paper(spaced(i,4),.65+(matched?.67*Math.sin(t*Math.PI):.38*(1-t)),matched?-.64+t*1.36:z,1.05,.73,v,matched?brass:cream);
          if(matched)ball(spaced(i,4),1.17,.64,.09,brass);
        });
      });
      sign('훈련 원본',0,1.42,-.78,1.45);
      sign('시험 사본',0,.25,1.33,1.45);
    },
    'ep12-roles'(s){
      for(const x of [-2.63,2.63])drum(x,.35,-.67,.46,.46,ink);
      shelf(0,.33,.12,5.7,1.16);
      s.words.forEach((w,i)=>board(spaced(i,4),.76,.15,1.3,.57,w,ink,i<s.boundary?blue:mint));
      const x=-2.7+s.boundary*1.35;
      for(const side of [-1,1]){
        const snap=.08+.52*(1-sweep(0,.64));
        box(x+side*.1,1.18,.34,.07,.57,.08,cream,side*snap);
        box(x+side*.054,.72,.45,.036,.51*reveal+.01,.068,red);
        ball(x+side*.17,1.65,.34,.12,red);
      }
    },
    'ep12-baseline'(s){
      board(0,1.95,-.88,3.6,.61,s.prompt,wood);
      shelf(0,.43,0,5.5,1.54);
      paper(-1.35,1.53-.53*sweep(0,.51),0,2.2,.9,s.before);
      if(s.after){
        const t=sweep(0,.8);
        paper(1.35,.69+.31*t,.51-.51*t,2.2,.9,s.trained,mint);
        ball(2.33,.54+.9*t,.07,.108,s.trained===s.expected?mint:red);
      }
      else box(1.35,.55,.02,2.18,.14,.88,ink);
      sign('자료 · '+s.expected,0,.43,.88,2.75);
    },
    'ep12-loss'(s){
      s.losses.forEach((v,i)=>{
        const x=spaced(i,4), included=s.all||i>=2, z=included?.48:-.64;
        drum(x,.16,.48,.52,.15,brass);
        stack(x,z,v*.79*sweep(.05*i,.78+.05*i),included?colors[i]:gray,.27,.29);
        if(included)drum(x,.275,.48,.41,.05,mint);
        sign(s.words[i],x,1.98,-.68,1);
      });
      board(0,1.44,-1.02,1.93,.59,'평균 '+s.mean.toFixed(2),ink);
      sign('채점 접시',0,.24,1.27,1.65);
    },
    'ep12-retrieve'(s){
      box(0,.76,-.8,5.69,1.5,.75,wood);
      s.ranked.forEach(({doc,index},rank)=>{
        const x=spaced(index,3),out=rank<s.k;
        box(x,.83,-.37,1.64,1.04,.21,oak);
        box(x,.84,-.22,.48,.11,.12,brass);
        const target=out?spaced(rank,s.k):x;
        const t=out?sweep(.11*rank,.78+.11*rank):0;
        paper(x+(target-x)*t,1.54-.83*t*t,-.51+1.31*t,1.57,.6,doc.title,out?cream:gray);
      });
      shelf(0,.27,.81,5.5,.88);
    },
    'ep14-weights'(s){
      shelf(0,.28,0,5.6,1.5);
      box(0,1.48,-.4,5.3,.05,.08,red);
      s.people.forEach(([name,base,exp],i)=>{
        const x=spaced(i,3), h=base*.22*sweep(0,.32), extra=exp*s.w*.22*sweep(.32,.72);
        drum(x,.38+h/2,0,.45,Math.max(.006,h),blue);
        if(extra>0)drum(x,.38+h+extra/2,0,.42,extra,mint);
        // A turnstile lifts only once the added experience reaches the line.
        const qualified=base+exp*s.w>=5;
        const lift=qualified?sweep(.72,.99):0;
        box(x-.52,.73,.81,.07,.52,.07,ink);
        const hinge=1.28*lift;
        box(x-.52+.48*Math.cos(hinge),.91+.48*Math.sin(hinge),.81,1.03,.082,.11,qualified?mint:red,hinge);
        ball(x-.52,.91,.81,.106,qualified?mint:red);
        board(x,.35,.79,1.2,.44,name+' · '+(base+exp*s.w),ink);
      });
      sign('통과선 5점',0,2.46,-.76,1.8);
    },
    'ep14-bpe'(s){
      box(0,1.27,-.75,5.45,2.42,.57,blue);
      box(-2.44,1.3,-.38,.12,.72,.16,ink);
      s.corpus.forEach(([word,count],row)=>{
        const y=1.98-row*.68;
        const pieces=[...word];
        const rounds=s.index-(s.progress<.8&&s.index>0?1:0);
        for(const [a,b] of s.merges.slice(0,rounds)){
          const at=pieces.findIndex((v,j)=>v===a&&pieces[j+1]===b);
          if(at>=0)pieces.splice(at,2,a+b);
        }
        sign('×'+count,-1.97,y,-.39,.56);
        const merge=s.merges[s.index-1];
        const target=merge?pieces.findIndex((p,j)=>p===merge[0]&&pieces[j+1]===merge[1]):-1;
        let left=-1.48;
        pieces.forEach((piece,j)=>{
          const w=.18+.32*piece.length;
          const active=target>=0&&(j===target||j===target+1);
          const t=active?sweep(0,.8):0;
          const x=left+w/2-(j===target+1?.08*t:0);
          board(x,y,-.36+.29*Math.sin(t*Math.PI)+(s.index===0?.55*(1-sweep(.07*j,.65+.07*j)):0),w,.43,piece,wood,active?brass:colors[j%5]);
          // Joined magnets retain one rivet per original letter.
          for(let n=0;n<piece.length;n++)ball(x+(n-(piece.length-1)/2)*.24,y+.185,-.24,.036,cream);
          left+=w+.08;
        });
      });
    },
    'ep14-positions'(s){
      box(0,.17,0,5.7,.22,2.69,oak);
      const px=v=>-1.95+v*1.12,pz=v=>.91-v*.54;
      for(let i=0;i<=3;i++) {
        box(px(i),.3,-.04,.024,.04,2.31,ink);
        box(-.23,.3,pz(i),4.56,.04,.024,ink);
      }
      const [a,b]=s.tok, [u,v]=s.at, t=s.progress;
      drum(px(a),.47+.71*(1-sweep(0,.33)),pz(b),.22,.31,blue);
      box((px(a)+px(a+u*t))/2,.39,pz(b),Math.abs(u*t*1.12)+.04,.08,.075,brass);
      box(px(a+u*t),.39,(pz(b)+pz(b+v*t))/2,.075,.08,Math.abs(v*t*.54)+.04,brass);
      const x=px(a+u*t),z=pz(b+v*t);
      ball(x,.74,z,.18,mint);
      drum(x,.52,z,.047,.4,brass);
      sign('['+s.out+']',x,1.09,z,.99);
      // The brass pin marks where the first 비 was read.
      if(s.index===2)ball(px(2),.76,pz(1),.113,brass);
      board(0,1.83,-1.03,3.6,.54,s.words[s.index]+' · ['+s.tok+'] + ['+s.at+']',ink);
    },
    'ep14-attention'(s){
      shelf(0,.48,-.29,5.45,1.17);
      s.probs.forEach((p,i)=>{
        const x=spaced(i,3);
        drum(x,1.39,-.39,.47,1.14,colors[i]);
        drum(x,2,-.39,.3,.13,ink);
        box(x,1.6,.28,.14,.14,.79,brass);
        drum(x,1.54,.66,.117,.26,ink);
        // The feed closes as the graduated measure fills.
        const t=s.progress,level=.24+p*t*1.19;
        if(t<1&&level<1.41) {
          const r=.019+.088*Math.sqrt(p);
          drum(x,(1.41+level)/2,.66,r,1.41-level,colors[i]);
          ball(x,1.41-(1.41-level)*((t*4)%1),.66,r*1.6,colors[i]);
        }
        stack(x,.66,p*s.progress*1.19,colors[i],.13,.29);
        sign('값 '+s.values[i],x,2.28,-.39,.81);
        sign((p*100).toFixed(1)+'%',x,.98,-.07,.89);
      });
      sign('배합값 '+s.result.toFixed(2),0,.23,1.39,1.65);
    },
    'ep14-causal'(s){
      shelf(0,.48,0,5.65,1.52,oak);
      s.words.forEach((w,i)=>{
        const x=spaced(i,4),open=i<=s.index,share=open?1/(s.index+1):0;
        drum(x,.62,0,.52,.13,cream);
        if(open){
          const depth=share*1.06*sweep(.4,.97);
          drum(x,.71+depth/2,0,.34,Math.max(.016,depth),brass);
        }
        const lift=open?sweep(0,.42):0;
        const z=-.74*lift, y=1+.63*lift;
        if(open)sign('1 / '+(s.index+1),x,2.27,-.57,.74);
        shape('ball',x,y,z,.52,.35,.52,gray);
        ball(x,y+.34,z,.095,ink);
        sign(w,x,.47,.86,.89);
      });
    },
    'ep14-layer-norm'(s){
      box(0,.4,0,5.55,.74,2.76,ink);
      [s.a,s.b].forEach((row,j)=>{
        const z=j?.62:-.62, avg=row.reduce((a,b)=>a+b)/3;
        const sd=Math.sqrt(row.reduce((a,b)=>a+(b-avg)**2,0)/3);
        row.forEach((v,i)=>{
          const x=spaced(i,3,5), value=(v-avg)/sd;
          box(x,.8,z,1.26,.07,.11,gray);
          box(x,.85,z,.03,.08,.4,cream);
          box(x+value*.37*s.progress,.96,z,.27,.23,.35,colors[i]);
          const distance=value*.37*s.progress;
          box(x+distance/2,.87,z,.015+Math.abs(distance),.066,.13,colors[i]);
          for(const dir of [-1,1])box(x+.37*dir,.846,z,.027,.045,.24,cream);
          // The narrow input fader below each handle uses the same 0–18 scale.
          box(x,.8,z+.25,1.26,.05,.045,gray);
          box(x-.63+1.26*v/18,.86,z+.25,.12,.11,.15,brass);
          sign(String(v),x,1.23,z-.12,.48);
        });
      });
      sign('내 줄 A   /   옆줄 B',0,1.94,-.91,2.68);
    },
    'ep14-loss'(s){
      box(-1.26,1.21,-.26,.22,2.37,.26,wood);
      box(-.22,2.33,-.26,2.23,.22,.26,wood);
      const wheel=drum(.71,2.24,-.17,.31,.22,brass);wheel.rotation.x=Math.PI/2;
      const y=.36+s.value/4.61*1.37*s.progress;
      box(.95,(2.24+y)/2,-.15,.039,2.24-y,.04,ink);
      drum(.95,y,-.15,.36,.32,s.prob<.2?red:gray);
      // Match the wheel rotation to the distance travelled by the rope.
      for(let i=0;i<5;i++){
        const theta=i*Math.PI*2/5+(y-.36)/.31;
        ball(.71+.19*Math.cos(theta),2.24+.19*Math.sin(theta),-.042,.05,ink);
        box(1.53,.36+i*.297,-.26,.19,.037,.1,cream);
      }
      box(1.39,y,-.17,.6,.066,.073,brass);
      box(.95,.1,-.15,1.25,.16,1.02,oak);
      board(-1.48,1.26,.05,1.43,.61,Math.round(s.prob*100)+'%',wood);
      board(1.93,.44,.72,1.66,.51,s.value.toFixed(2)+' nat',ink);
    },
    'ep14-sampling'(s){
      shelf(0,.34,.15,5.75,1.92);
      s.probs.forEach((p,i)=>{
        const x=spaced(i,5), chosen=i<s.keep;
        const z=chosen?-.56+1.12*sweep(0,.52):-.56;
        box(x,.43,.03,.16,.046,1.43,ink);
        drum(x,.56,z,.41,.26,chosen?colors[i]:gray);
        const h=chosen?p/s.sum*sweep(.48,1)*1.16:0;
        if(h)drum(x,.69+h/2,z,.3,h,colors[i]);
        drum(x,.73+h,z,.36,.09,cream);
        sign(s.words[i],x,2.24,-.62,.91);
        if(chosen)sign((100*p/s.sum).toFixed(1)+'%',x,.34,1.17,.81);
      });
    },
    'ep14-instruction'(s){
      shelf(0,.57,.06,5.5,1.53);
      board(-1.44,1.62,-.43,2.26,1.19,s.rows[0][0],wood,oak);
      const modes=['이어 쓰기','요약','날짜 추출','말투 바꾸기'];
      sign(modes[s.index],-1.44,1.23,-.28,1.48);
      box(1.21,.91,-.4,2.35,.55,.99,ink);
      box(1.21,.99,.13,1.82,.09,.04,gray);
      const z=.14+s.progress*.6;
      const inkColor=[blue,mint,brass,red][s.index];
      // An incoming slip, rollers and the answer coming out of the printer.
      const t=sweep(0,.46);
      box(-1.02+2.25*t,.77+.22*Math.sin(t*Math.PI),-.08,.92,.065,.59,inkColor);
      for(const side of [-1,1]){
        const roll=drum(1.21+side*.96,1.19,.05,.14,.18,oak);
        roll.rotation.z=Math.PI/2;
        ball(1.21+side*.96,1.19+.13*Math.sin(reveal*9),.05+.13*Math.cos(reveal*9),.044,cream);
      }
      const widths=[1.72,2.22,1.18,2.55];
      const heights=[.53,.67,.82,.68];
      paper(1.21,1.31,z,widths[s.index],heights[s.index],s.rows[2][1],s.index===2?brass:cream);
      if(s.index===2){
        for(const dx of [-.36,.36])box(1.21+dx,1.74,z,.1,.15,.12,red);
      }
      sign('도서관 안내',0,2.39,-.91,2.24);
    }
  };
  return state=>{
    if(!state || !draw[key])return;
    const now=performance.now();
    const guided=state.playing && Number.isFinite(state.progress);
    if(lastState!==state && !guided)motionStart=now;
    const phase=reduce?.matches?1:guided?state.progress:Math.min(1,(now-motionStart)/760);
    if(lastState===state && lastPlaying===state.playing && phase===reveal)return false;
    reveal=phase;
    lastState=state;lastPlaying=state.playing;
    for(const item of objects.values())item.visible=false;
    for(const item of signs.values())item.visible=false;
    pick=null;sequence=0;
    draw[key](Number.isFinite(state.progress)?{...state,progress:reveal}:state);
    return reveal<1 && !guided;
  };
}
