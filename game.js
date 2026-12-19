import * as THREE from './three.module.js';
const $=id=>document.getElementById(id);
const W=70,L=110,H=34,GW=20,GH=13,GD=16,BR=2,G=30;
const cfg={diff:1,dur:180,color:0x1e6bff,model:0,boost:0};
const COLOR_PALETTE=[
  {name:'Azul',hex:0x1e6bff},{name:'Verde',hex:0x22cc55},{name:'Rojo',hex:0xdd2255},{name:'Violeta',hex:0xaa44ff},{name:'Amarillo',hex:0xffd024},{name:'Blanco',hex:0xeeeeee},
  {name:'Naranja',hex:0xff7214},{name:'Celeste',hex:0x27d5ef},{name:'Rosa',hex:0xff55a8},{name:'Negro',hex:0x252a36},{name:'Turquesa',hex:0x13b8a6},{name:'Lima',hex:0x9bdc28},
  {name:'Dorado',hex:0xe8a91b},{name:'Plateado',hex:0xaeb9c9},{name:'Cobre',hex:0xc66b3d},{name:'Coral',hex:0xf46f62},{name:'Índigo',hex:0x5262d9},{name:'Lavanda',hex:0xb798f5},
  {name:'Menta',hex:0x70d4a0},{name:'Fucsia',hex:0xd62cbb},{name:'Hielo',hex:0x9deaff},{name:'Bronce',hex:0x92703e},{name:'Lava',hex:0xe7432f},{name:'Amatista',hex:0x7b41bb},{name:'Cian',hex:0x17a5aa},{name:'Nieve',hex:0xf4f8ff},{name:'Granate',hex:0x7f1435},{name:'Verde bosque',hex:0x155c3b},{name:'Cielo',hex:0x4c93e8},{name:'Champán',hex:0xe7d19d},{name:'Petróleo',hex:0x18515b},{name:'Mandarina',hex:0xf08c32},{name:'Orquídea',hex:0xc16bb8},{name:'Grafito',hex:0x555b66},{name:'Arcoíris',hex:0x70d5ff},{name:'Verde neón',hex:0xb4ff27},{name:'Carmesí',hex:0xe11f51},{name:'Zafiro',hex:0x203fbb},{name:'Arena',hex:0xc49a65},{name:'Perla',hex:0xd9e6e8},{name:'Uva',hex:0x56334f},{name:'Lima neón',hex:0x56ed42},{name:'Cobre rosado',hex:0xd47b77}
];
const MODEL_ICONS=['▰','◈','▰','◆','▱','◢','◉','➤','▱','◆','◒','◉','➤','◇','▰','◆'];
const MODEL_NAMES=['Rayo','Bólido','Tanque','Cometa','Furgo','Gladiador','Chispa','Rally X','Interceptor','Fénix GT','Buggy','Coupé','Roadster','Cyber','Furgón','Aero GT'];
const BOOST_STYLES=[{name:'Fuego',color:0xff962e,secondary:0xffe27a},{name:'Ion',color:0x33aaff,secondary:0x9dedff},{name:'Plasma',color:0xb14dff,secondary:0xff80ed},{name:'Tóxico',color:0x42ed66,secondary:0xc6ff56},{name:'Hielo',color:0x68efff,secondary:0xffffff},{name:'Solar',color:0xffca32,secondary:0xfff6a6},{name:'Rosa',color:0xff4fa1,secondary:0xffafd7},{name:'Sombra',color:0x5c51b6,secondary:0xc4bcff},{name:'Arcoíris',color:0x39dcff,secondary:0xff53b7},{name:'Volcán',color:0xe44728,secondary:0xffb22e},{name:'Neón',color:0xc9ff32,secondary:0x65ff7f},{name:'Galaxia',color:0x4268ff,secondary:0xd977ff}];
const PROFILE_KEY='ta-profile-v1';
let progress={level:0,xp:0,unlockedModels:[0],unlockedColors:[0],unlockedBoosts:[0]};
function xpNeeded(level){return 100+Math.max(0,Math.floor(Number(level)||0))*10;}
function normalizeProgress(raw){
  const p={level:Math.max(0,Math.min(300,Math.floor(Number(raw?.level)||0))),xp:Math.max(0,Math.floor(Number(raw?.xp)||0)),unlockedModels:Array.isArray(raw?.unlockedModels)?raw.unlockedModels.filter(n=>Number.isInteger(n)&&n>=0&&n<MODEL_NAMES.length):[0],unlockedColors:Array.isArray(raw?.unlockedColors)?raw.unlockedColors.filter(n=>Number.isInteger(n)&&n>=0&&n<COLOR_PALETTE.length):[0],unlockedBoosts:Array.isArray(raw?.unlockedBoosts)?raw.unlockedBoosts.filter(n=>Number.isInteger(n)&&n>=0&&n<BOOST_STYLES.length):[0]};
  if(!p.unlockedModels.includes(0))p.unlockedModels.unshift(0);if(!p.unlockedColors.includes(0))p.unlockedColors.unshift(0);if(!p.unlockedBoosts.includes(0))p.unlockedBoosts.unshift(0);
  p.level=Math.min(300,p.level);p.xp=p.level>=300?0:p.xp%xpNeeded(p.level);return p;
}
try{progress=normalizeProgress(JSON.parse(localStorage.getItem(PROFILE_KEY)||'{}'));localStorage.setItem(PROFILE_KEY,JSON.stringify(progress));}catch(e){progress=normalizeProgress({});}
function colorUnlockLevel(id){if(id<=0)return 0;return id<BOOST_STYLES.length?MODEL_NAMES.length+2*(id-1):MODEL_NAMES.length+2*(BOOST_STYLES.length-1)+(id-BOOST_STYLES.length);}
function rewardForLevel(level){if(level>=1&&level<MODEL_NAMES.length)return {type:'auto',id:level,name:MODEL_NAMES[level]};if(level>=MODEL_NAMES.length){const slot=level-MODEL_NAMES.length;if(slot<2*(BOOST_STYLES.length-1)){const id=Math.floor(slot/2)+1;return slot%2===0?{type:'color',id,name:COLOR_PALETTE[id].name}:{type:'boost',id,name:BOOST_STYLES[id].name};}const id=BOOST_STYLES.length+slot-2*(BOOST_STYLES.length-1);if(id<COLOR_PALETTE.length)return {type:'color',id,name:COLOR_PALETTE[id].name};}return null;}
function saveProgress(){try{localStorage.setItem(PROFILE_KEY,JSON.stringify(progress));}catch(e){}updateProfileUI();syncGarageButtons();}
function progressName(){return (typeof playerName==='string'&&playerName.trim()?playerName.trim():'Tobi').slice(0,18);}
function updateProfileUI(){
  const name=progressName(),level=progress.level,needed=xpNeeded(level),ratio=level>=300?100:progress.xp/needed*100;
  for(const id of ['profileMenu','profileHud']){const root=$(id);if(!root)continue;const title=root.querySelector('.profile-title'),fill=root.querySelector('.xp-fill'),count=root.querySelector('.xp-count');if(title)title.textContent='NIVEL '+level+' · '+name;if(fill)fill.style.width=ratio+'%';if(count)count.textContent=level>=300?'NIVEL MÁXIMO · 300':progress.xp+' / '+needed+' XP';}
}
function chooseDifficulty(match){
  let lo,hi;if(progress.level<10){lo=0;hi=1;}else if(progress.level<20){lo=1;hi=2;}else if(progress.level<40){lo=3;hi=4;}else if(progress.level<80){lo=4;hi=5;}else if(progress.level<120){lo=5;hi=6;}else if(progress.level<180){lo=6;hi=7;}else{lo=7;hi=8;}
  if(match.comp&&progress.level>=10)lo=Math.max(lo,Math.min(hi,2));
  return lo+Math.floor(Math.random()*(hi-lo+1));
}
function awardXP(amount){
  amount=Math.max(0,Math.floor(Number(amount)||0));if(!amount||progress.level>=300)return null;
  progress.xp+=amount;let reward=null,leveled=[];
  while(progress.level<300&&progress.xp>=xpNeeded(progress.level)){progress.xp-=xpNeeded(progress.level);progress.level++;const got=rewardForLevel(progress.level);if(got){if(got.type==='auto'&&!progress.unlockedModels.includes(got.id))progress.unlockedModels.push(got.id);if(got.type==='color'&&!progress.unlockedColors.includes(got.id))progress.unlockedColors.push(got.id);if(got.type==='boost'&&!progress.unlockedBoosts.includes(got.id))progress.unlockedBoosts.push(got.id);leveled.push(got);reward=got;}}
  if(progress.level>=300)progress.xp=0;saveProgress();
  return {xp:amount,level:progress.level,reward,leveled};
}
function awardMatchXP(won){if(!won||xpAwarded)return null;xpAwarded=true;return awardXP(50);}
function toastGoalXP(){const e=$('goalXpToast');if(!e)return;e.textContent='XP +10';e.classList.remove('show');void e.offsetWidth;e.classList.add('show');}
function describeRewards(r){if(!r)return '';const names=r.leveled.map(x=>x.type==='auto'?'Auto '+x.name:x.type==='color'?'Color '+x.name:x.type==='boost'?'Turbo '+x.name:x.name);return ' · '+(names.length?'RECOMPENSA: '+names.join(', ')+' · ':'')+'Nivel '+r.level;}

const MAPS=[{"id":"map-01","name":"ESTADIO SOLAR","base":"stadium","sky":7711190,"fog":12900325,"field":"#2c8c43","field2":"#42a854","accent":4706303,"light":1.25,"family":0,"variant":0},{"id":"map-02","name":"ESTADIO NOCTURNO","base":"stadium","sky":1055554,"fog":3491433,"field":"#145434","field2":"#207044","accent":5552383,"light":1.0,"family":0,"variant":1},{"id":"map-03","name":"ESTADIO AURORA","base":"stadium","sky":5389211,"fog":12756970,"field":"#287a58","field2":"#388c6a","accent":11962879,"light":1.24,"family":0,"variant":2},{"id":"map-04","name":"ESTADIO TORMENTA","base":"stadium","sky":6584460,"fog":9017252,"field":"#39714b","field2":"#4b8055","accent":14084344,"light":1.12,"family":0,"variant":3},{"id":"map-05","name":"ESTADIO DORADO","base":"stadium","sky":14919768,"fog":15779732,"field":"#7b8a38","field2":"#929640","accent":16765803,"light":1.4,"family":0,"variant":4},{"id":"map-06","name":"COSTA TURQUESA","base":"beach","sky":5879769,"fog":11592168,"field":"#ddc18a","field2":"#ead39f","accent":4381178,"light":1.28,"family":1,"variant":0},{"id":"map-07","name":"PLAYA CORAL","base":"beach","sky":1339547,"fog":7389137,"field":"#c5aa76","field2":"#d8bd8a","accent":16742751,"light":1.2,"family":1,"variant":1},{"id":"map-08","name":"PLAYA ATARDECER","base":"beach","sky":15702901,"fog":15975853,"field":"#dbc59c","field2":"#eed9b0","accent":16749419,"light":1.28,"family":1,"variant":2},{"id":"map-09","name":"PLAYA TROPICAL","base":"beach","sky":2730138,"fog":10213574,"field":"#d4bd84","field2":"#e3cf99","accent":5238980,"light":1.34,"family":1,"variant":3},{"id":"map-10","name":"PLAYA LUNA","base":"beach","sky":1387349,"fog":4744068,"field":"#9a9ba5","field2":"#b3b4bd","accent":9819391,"light":1.05,"family":1,"variant":4},{"id":"map-11","name":"SALÓN MODERNO","base":"house","sky":8886188,"fog":12700110,"field":"#8c704f","field2":"#9d805d","accent":16763002,"light":1.04,"family":2,"variant":0},{"id":"map-12","name":"SALA RETRO","base":"house","sky":5717559,"fog":10122848,"field":"#765a44","field2":"#8b6d53","accent":16758120,"light":0.98,"family":2,"variant":1},{"id":"map-13","name":"CASA DE MADERA","base":"house","sky":9221832,"fog":13229023,"field":"#657e55","field2":"#789264","accent":10282239,"light":1.18,"family":2,"variant":2},{"id":"map-14","name":"ÁTICO FUTBOLERO","base":"house","sky":11766370,"fog":14271908,"field":"#956942","field2":"#aa8056","accent":16765834,"light":1.1,"family":2,"variant":3},{"id":"map-15","name":"LIVING LUMINOSO","base":"house","sky":7048605,"fog":12044487,"field":"#60724d","field2":"#77865c","accent":12905932,"light":1.14,"family":2,"variant":4},{"id":"map-16","name":"MESA DE ROBLE","base":"table","sky":8022100,"fog":12101002,"field":"#98643b","field2":"#ad7b4f","accent":16761719,"light":1.12,"family":3,"variant":0},{"id":"map-17","name":"MESA DE PING-PONG","base":"table","sky":5003120,"fog":10134194,"field":"#28605c","field2":"#34736c","accent":7461840,"light":1.06,"family":3,"variant":1},{"id":"map-18","name":"MESA DE CRISTAL","base":"table","sky":9218231,"fog":13030616,"field":"#827c70","field2":"#969084","accent":15004404,"light":1.15,"family":3,"variant":2},{"id":"map-19","name":"MESA GAMER","base":"table","sky":4147287,"fog":9015706,"field":"#254e83","field2":"#37649b","accent":7060735,"light":1.06,"family":3,"variant":3},{"id":"map-20","name":"MESA DE CUMPLEAÑOS","base":"table","sky":13802344,"fog":15190433,"field":"#ad7545","field2":"#bd8d57","accent":16769170,"light":1.2,"family":3,"variant":4},{"id":"map-21","name":"GLACIAR AZUL","base":"stadium","sky":8243179,"fog":14349562,"field":"#dbeef3","field2":"#edf9fa","accent":8579327,"light":1.42,"family":4,"variant":0},{"id":"map-22","name":"NIEVE POLAR","base":"stadium","sky":4284309,"fog":10271705,"field":"#c9e6f4","field2":"#e0f4fa","accent":9625599,"light":1.3,"family":4,"variant":1},{"id":"map-23","name":"PISTA BOREAL","base":"stadium","sky":2373988,"fog":7440305,"field":"#a3c9e1","field2":"#bad9ed","accent":9293823,"light":1.15,"family":4,"variant":2},{"id":"map-24","name":"CUMBRE NEVADA","base":"stadium","sky":8690087,"fog":13490912,"field":"#d1dadd","field2":"#e5edf0","accent":12906751,"light":1.32,"family":4,"variant":3},{"id":"map-25","name":"HIELO CRISTALINO","base":"stadium","sky":12707057,"fog":15399164,"field":"#b8d7e8","field2":"#d2e8f2","accent":15728639,"light":1.48,"family":4,"variant":4},{"id":"map-26","name":"VOLCÁN ROJO","base":"stadium","sky":5712690,"fog":11752517,"field":"#713b30","field2":"#8d4a38","accent":16740159,"light":1.22,"family":5,"variant":0},{"id":"map-27","name":"CRÁTER DE LAVA","base":"stadium","sky":2434356,"fog":6438987,"field":"#4e292c","field2":"#703b32","accent":16729902,"light":1.2,"family":5,"variant":1},{"id":"map-28","name":"ISLA DE CENIZA","base":"stadium","sky":9254173,"fog":14776374,"field":"#a84422","field2":"#c45d27","accent":16756788,"light":1.46,"family":5,"variant":2},{"id":"map-29","name":"MAGMA NOCTURNO","base":"stadium","sky":5713976,"fog":10703433,"field":"#633532","field2":"#83463a","accent":16744018,"light":1.26,"family":5,"variant":3},{"id":"map-30","name":"MONTAÑA ÍGNEA","base":"stadium","sky":7027015,"fog":13931366,"field":"#8c382c","field2":"#a64d31","accent":16763497,"light":1.32,"family":5,"variant":4},{"id":"map-31","name":"NEÓN CYBER","base":"stadium","sky":2104392,"fog":5587056,"field":"#18334e","field2":"#204866","accent":16729055,"light":1.13,"family":6,"variant":0},{"id":"map-32","name":"DISTRITO VIOLETA","base":"stadium","sky":3482459,"fog":7885211,"field":"#233c68","field2":"#315183","accent":7400191,"light":1.17,"family":6,"variant":1},{"id":"map-33","name":"CIRCUITO PIXEL","base":"stadium","sky":1055021,"fog":3360605,"field":"#183f45","field2":"#24605a","accent":6487967,"light":1.12,"family":6,"variant":2},{"id":"map-34","name":"CIUDAD ELÉCTRICA","base":"stadium","sky":2434134,"fog":6048665,"field":"#39255d","field2":"#573477","accent":16761949,"light":1.14,"family":6,"variant":3},{"id":"map-35","name":"ARCADE FUTURISTA","base":"stadium","sky":1257035,"fog":4746897,"field":"#1c4563","field2":"#2d6480","accent":4507647,"light":1.2,"family":6,"variant":4},{"id":"map-36","name":"BOSQUE ESMERALDA","base":"stadium","sky":3629903,"fog":10073226,"field":"#25693c","field2":"#36814b","accent":11724679,"light":1.27,"family":7,"variant":0},{"id":"map-37","name":"CLARO DE LUNA","base":"stadium","sky":1387827,"fog":5400156,"field":"#205438","field2":"#2d7045","accent":12770423,"light":1.03,"family":7,"variant":1},{"id":"map-38","name":"SELVA BRILLANTE","base":"stadium","sky":5143397,"fog":11913893,"field":"#4d7940","field2":"#60934b","accent":15783542,"light":1.3,"family":7,"variant":2},{"id":"map-39","name":"BOSQUE OTOÑAL","base":"stadium","sky":7689020,"fog":12095587,"field":"#795431","field2":"#936b3c","accent":16296531,"light":1.25,"family":7,"variant":3},{"id":"map-40","name":"VALLE SECRETO","base":"stadium","sky":4945261,"fog":10930098,"field":"#366f54","field2":"#4a8b69","accent":8905661,"light":1.28,"family":7,"variant":4},{"id":"map-41","name":"DUNAS DORADAS","base":"stadium","sky":14195282,"fog":15779985,"field":"#b38b4c","field2":"#cba354","accent":16764773,"light":1.43,"family":8,"variant":0},{"id":"map-42","name":"CAÑÓN ROJO","base":"stadium","sky":11032381,"fog":14261353,"field":"#a76d38","field2":"#c18745","accent":16749153,"light":1.3,"family":8,"variant":1},{"id":"map-43","name":"DESIERTO LUNAR","base":"stadium","sky":2432841,"fog":5325414,"field":"#685236","field2":"#816647","accent":11772671,"light":1.08,"family":8,"variant":2},{"id":"map-44","name":"OASIS VERDE","base":"stadium","sky":12094276,"fog":14927485,"field":"#b5a044","field2":"#cabb4e","accent":16769901,"light":1.38,"family":8,"variant":3},{"id":"map-45","name":"ARENA DEL OESTE","base":"stadium","sky":12678213,"fog":14723702,"field":"#8e713b","field2":"#a28b45","accent":16758643,"light":1.35,"family":8,"variant":4},{"id":"map-46","name":"ÓRBITA AZUL","base":"stadium","sky":1190488,"fog":5860251,"field":"#1b4165","field2":"#275781","accent":6153727,"light":1.13,"family":9,"variant":0},{"id":"map-47","name":"ESTACIÓN ESPACIAL","base":"stadium","sky":1120299,"fog":3950439,"field":"#253c60","field2":"#354d78","accent":9551871,"light":1.04,"family":9,"variant":1},{"id":"map-48","name":"LUNA ROJA","base":"stadium","sky":4988486,"fog":9915255,"field":"#3c2456","field2":"#563875","accent":16740559,"light":1.18,"family":9,"variant":2},{"id":"map-49","name":"NEBULOSA VIOLETA","base":"stadium","sky":3156585,"fog":7695280,"field":"#264d6d","field2":"#34708a","accent":8453103,"light":1.2,"family":9,"variant":3},{"id":"map-50","name":"PLANETA ANILLO","base":"stadium","sky":1514066,"fog":5719938,"field":"#41306c","field2":"#5c4488","accent":13667071,"light":1.16,"family":9,"variant":4}];
let selectedMap='map-01';try{const sm=localStorage.getItem('ta-map');if(MAPS.some(m=>m.id===sm))selectedMap=sm;else if(['stadium','beach','house','table'].includes(sm))selectedMap=MAPS.find(m=>m.base===sm)?.id||selectedMap;}catch(e){}
let pendingMatch=null,voteCandidates=[],botBallots=[],botVotesShown=0,botVoteQueue=[],voteLocalBallot=null,voteRemoteBallot=null,voteHostBallot=null,voteIsClient=false,voteElapsed=0,voteDuration=10,voteActive=false;let matchSearchActive=false,matchSearchElapsed=0,matchPreviewTime=0,matchSearchData=null,matchIsLanClient=false,matchClientReady=false,searchStartedAt=0,previewStartedAt=0;
let beginnerMode=false,beginnerAsked=false,beginnerQueuedMatch=null,beginnerAssistClock=0;
let gameVolume=0.7,effectsVolume=0.8,airSteerSensitivity=1,airRollSensitivity=1,flipResetEnabled=true;
let cameraDistance=7,cameraHeight=0,cameraAngle=26,cameraFov=95,cameraFollowSpeed=10,cameraSwitchSpeed=8,cameraSensitivity=1,cameraShakeEnabled=true,cameraShakePower=0;
try{const v=localStorage.getItem('ta-volume-game'),e=localStorage.getItem('ta-volume-effects'),as=Number(localStorage.getItem('ta-air-steer')),ar=Number(localStorage.getItem('ta-air-roll')),fr=localStorage.getItem('ta-flip-reset'),readCam=(key,fallback,lo,hi)=>{const n=Number(localStorage.getItem('ta-cam-'+key));return Number.isFinite(n)&&n>=lo&&n<=hi?n:fallback;};if(v!==null)gameVolume=Math.max(0,Math.min(1,Number(v)||0));if(e!==null)effectsVolume=Math.max(0,Math.min(1,Number(e)||0));if(as)airSteerSensitivity=Math.max(.5,Math.min(1.5,as));if(ar)airRollSensitivity=Math.max(.5,Math.min(1.5,ar));if(fr!==null)flipResetEnabled=fr!=='0';cameraDistance=readCam('distance',7,7,22);cameraHeight=readCam('height',0,-3,9);cameraAngle=readCam('angle',26,10,55);cameraFov=readCam('fov',95,55,95);cameraFollowSpeed=readCam('follow',10,2,20);cameraSwitchSpeed=readCam('switch',8,2,20);cameraSensitivity=readCam('sensitivity',1,.5,2);const shake=localStorage.getItem('ta-cam-shake');if(shake!==null)cameraShakeEnabled=shake!=='0';}catch(e){}
try{const m=Number(localStorage.getItem('ta-car-model')),c=Number(localStorage.getItem('ta-car-color'));cfg.model=progress.unlockedModels.includes(m)?m:0;cfg.color=progress.unlockedColors.some(id=>COLOR_PALETTE[id].hex===c)?c:COLOR_PALETTE[0].hex;const b=Number(localStorage.getItem('ta-boost-style'));cfg.boost=progress.unlockedBoosts.includes(b)?b:0;}catch(e){cfg.model=0;cfg.color=COLOR_PALETTE[0].hex;cfg.boost=0;}
let graphicsMode='lite',shadowMode='simple',effectsOn=true,showPerf=false,fpsFrames=0,fpsLast=performance.now(),fpsDisplay=0,fieldMesh=null,fieldCanvas=null,fieldTexture=null,stadiumGroup=null,mapDressings={},playerName='Tobi',manualResolution=1,adaptiveEnabled=true,nativeResolution=false,exactNative=false,reflectionsEnabled=true,brightness=1.2;
let lanRole=null,lanRemote=null,lanGameStarted=false,lanNetTimer=0,lanSnapshotTimer=0,lanInputAge=1,lanRemoteInput={x:0,y:0,jump:false,boost:false,drift:false,roll:0},lanClientTargets=null;
let cur={mode:3,diff:1,dur:180};
let tourney=null;const TR={rounds:4,diffs:[3,3,3,3],dur:120,names:['Los Rojos','Cometas FC','Titanes','Campeones']};
function opt(id,f){$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;[...$(id).children].forEach(c=>c.classList.remove('on'));b.classList.add('on');f(Number(b.dataset.v));});}
opt('gt',v=>cfg.dur=v);
try{playerName=(localStorage.getItem('ta-player-name')||'Tobi').trim().slice(0,18)||'Tobi';}catch(e){}
const nameInput=$('playerName');nameInput.value=playerName;
nameInput.addEventListener('input',()=>{playerName=nameInput.value.trim().slice(0,18)||'Tobi';try{localStorage.setItem('ta-player-name',playerName);}catch(e){}updateProfileUI();});
nameInput.addEventListener('focus',()=>{if(nameInput.value==='Tobi')nameInput.select();});
nameInput.addEventListener('blur',()=>{nameInput.value=playerName;updateProfileUI();});
$('po').addEventListener('click',e=>{
  const preset=e.target.closest('[data-gfx]'),sh=e.target.closest('[data-shadow]'),ef=e.target.closest('[data-fx]'),ad=e.target.closest('[data-adaptive]'),rf=e.target.closest('[data-reflections]');
  if(preset){exactNative=false;try{localStorage.setItem('ta-exact-native','0');}catch(err){}graphicsMode=preset.dataset.gfx;shadowMode=['ultra','real'].includes(graphicsMode)?'dynamic':['good','lite','performance'].includes(graphicsMode)?'simple':'none';effectsOn=!['off','perf'].includes(graphicsMode);reflectionsEnabled=['ultra','real','good'].includes(graphicsMode);nativeResolution=false;adaptiveEnabled=true;try{localStorage.setItem('ta-native-resolution','0');localStorage.setItem('ta-adaptive','1');}catch(err){}applyGraphics();}
  if(ad){adaptiveEnabled=ad.dataset.adaptive==='on';if(adaptiveEnabled){nativeResolution=true;exactNative=false;try{localStorage.setItem('ta-exact-native','0');}catch(err){}}adaptiveScale=1;adaptiveLowSamples=adaptiveHighSamples=0;try{localStorage.setItem('ta-native-resolution',nativeResolution?'1':'0');localStorage.setItem('ta-adaptive',adaptiveEnabled?'1':'0');}catch(err){}setAdaptiveResolution();}
  if(rf){reflectionsEnabled=rf.dataset.reflections==='on';try{localStorage.setItem('ta-reflections',reflectionsEnabled?'1':'0');}catch(err){}applyGraphics();}
  if(sh){shadowMode=sh.dataset.shadow;applyGraphics();}
  if(ef){effectsOn=ef.dataset.fx==='on';applyGraphics();}
  const fr=e.target.closest('[data-flip-reset]');if(fr){flipResetEnabled=fr.dataset.flipReset==='on';try{localStorage.setItem('ta-flip-reset',flipResetEnabled?'1':'0');}catch(err){}}
  if(e.target.closest('#fpsToggle')){showPerf=!showPerf;try{localStorage.setItem('ta-fps',showPerf?'1':'0');}catch(err){}updatePerfVisibility();}
  syncGraphicsButtons();syncFlipResetButton();
});
document.querySelectorAll('#optionTabs [data-otab]').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#optionTabs [data-otab]').forEach(x=>x.classList.toggle('active',x===b));
  const page={video:'optionVideo',audio:'optionAudio',fps:'optionFPS',match:'optionMatch',camera:'optionCamera'}[b.dataset.otab];
  document.querySelectorAll('#po .tabpage').forEach(x=>x.classList.toggle('hid',x.id!==page));
}));
function setVolume(kind,value){const v=Math.max(0,Math.min(100,Number(value)))/100;if(kind==='game')gameVolume=v;else effectsVolume=v;const pct=Math.round(v*100);$(kind+'VolumeValue').textContent=pct+'%';try{localStorage.setItem('ta-volume-'+kind,String(v));}catch(e){}updateAudioGains();}
for(const kind of ['game','effects']){const el=$(kind+'Volume');el.value=Math.round((kind==='game'?gameVolume:effectsVolume)*100);$(kind+'VolumeValue').textContent=el.value+'%';el.addEventListener('input',()=>setVolume(kind,el.value));}
$('renderBrightness').addEventListener('input',()=>{brightness=Math.max(1,Math.min(1.8,Number($('renderBrightness').value)/100));$('renderBrightnessValue').textContent=Math.round(brightness*100)+'%';try{localStorage.setItem('ta-brightness-v2',String(brightness));}catch(e){}renderer.toneMappingExposure=brightness*(graphicsMode==='ultra'?1.12:['real','good'].includes(graphicsMode)?1.06:1);});
$('nativeResolution').addEventListener('click',()=>{exactNative=false;try{localStorage.setItem('ta-exact-native','0');}catch(e){}nativeResolution=true;manualResolution=1;adaptiveScale=1;adaptiveEnabled=true;adaptiveLowSamples=adaptiveHighSamples=0;adaptiveLast=performance.now();try{localStorage.setItem('ta-native-resolution',nativeResolution?'1':'0');localStorage.setItem('ta-adaptive','1');localStorage.setItem('ta-render-resolution','1');}catch(e){}setAdaptiveResolution();syncGraphicsButtons();});
$('renderResolution').addEventListener('input',()=>{exactNative=false;try{localStorage.setItem('ta-exact-native','0');}catch(e){}manualResolution=Math.max(0.1,Math.min(1,Number($('renderResolution').value)/100));nativeResolution=manualResolution>=1;$('renderResolutionValue').textContent=Math.round(manualResolution*100)+'% · '+(nativeResolution?'NATIVA':'ESCALADA');try{localStorage.setItem('ta-native-resolution',nativeResolution?'1':'0');localStorage.setItem('ta-adaptive',adaptiveEnabled?'1':'0');localStorage.setItem('ta-render-resolution',String(manualResolution));}catch(e){}setAdaptiveResolution();syncGraphicsButtons();});
$('exactNative').addEventListener('click',()=>{exactNative=true;nativeResolution=true;manualResolution=1;adaptiveEnabled=false;adaptiveScale=1;adaptiveLowSamples=adaptiveHighSamples=0;try{localStorage.setItem('ta-exact-native','1');localStorage.setItem('ta-native-resolution','1');localStorage.setItem('ta-adaptive','0');localStorage.setItem('ta-render-resolution','1');}catch(e){}setAdaptiveResolution();syncGraphicsButtons();});
function setAirSensitivity(kind,value){const v=Math.max(50,Math.min(150,Number(value)))/100;if(kind==='steer')airSteerSensitivity=v;else airRollSensitivity=v;$(kind+'SensitivityValue').textContent=Math.round(v*100)+'%';try{localStorage.setItem(kind==='steer'?'ta-air-steer':'ta-air-roll',String(v));}catch(e){}}
for(const kind of ['steer','roll']){const el=$(kind+'Sensitivity');el.value=Math.round((kind==='steer'?airSteerSensitivity:airRollSensitivity)*100);$(kind+'SensitivityValue').textContent=el.value+'%';el.addEventListener('input',()=>setAirSensitivity(kind,el.value));}
function syncFlipResetButton(){document.querySelectorAll('[data-flip-reset]').forEach(b=>{const active=b.dataset.flipReset==='on';b.classList.toggle('on',active===flipResetEnabled);b.textContent=active?'Flip reset · ACTIVADO':'Flip reset · DESACTIVADO';});}
syncFlipResetButton();
const CAMERA_SETTINGS=[{key:'distance',id:'camDistance',unit:' m',get:()=>cameraDistance,set:v=>cameraDistance=v},{key:'height',id:'camHeight',unit:' m',get:()=>cameraHeight,set:v=>cameraHeight=v},{key:'angle',id:'camAngle',unit:'°',get:()=>cameraAngle,set:v=>cameraAngle=v},{key:'fov',id:'camFov',unit:'°',get:()=>cameraFov,set:v=>cameraFov=v},{key:'follow',id:'camFollow',unit:'',get:()=>cameraFollowSpeed,set:v=>cameraFollowSpeed=v},{key:'switch',id:'camSwitch',unit:'',get:()=>cameraSwitchSpeed,set:v=>cameraSwitchSpeed=v},{key:'sensitivity',id:'camSensitivity',unit:'%',get:()=>cameraSensitivity*100,set:v=>cameraSensitivity=v/100}];
for(const setting of CAMERA_SETTINGS){const el=$(setting.id),out=$(setting.id+'Value');el.value=setting.get();if(out)out.textContent=el.value+setting.unit;el.addEventListener('input',()=>{const value=Number(el.value);setting.set(value);try{localStorage.setItem('ta-cam-'+setting.key,String(setting.get()));}catch(e){}if(setting.key==='angle')recenterCamera();if(setting.key==='fov'){camera.fov=cameraFov;camera.updateProjectionMatrix();}if(out)out.textContent=el.value+setting.unit;});}
function syncCameraShakeButton(){const b=$('camShakeToggle');b.classList.toggle('on',cameraShakeEnabled);b.textContent=cameraShakeEnabled?'Vibración de cámara · ACTIVADA':'Vibración de cámara · DESACTIVADA';}
syncCameraShakeButton();$('camShakeToggle').addEventListener('click',()=>{cameraShakeEnabled=!cameraShakeEnabled;cameraShakePower=0;try{localStorage.setItem('ta-cam-shake',cameraShakeEnabled?'1':'0');}catch(e){}syncCameraShakeButton();});

document.querySelectorAll('#garageTabs [data-gtab]').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#garageTabs [data-gtab]').forEach(x=>x.classList.toggle('active',x===b));
  $('garageCars').classList.toggle('hid',b.dataset.gtab!=='cars');$('garageColors').classList.toggle('hid',b.dataset.gtab!=='colors');$('garageBoosts').classList.toggle('hid',b.dataset.gtab!=='boosts');
}));
$('gmd').replaceChildren(...MODEL_NAMES.map((name,id)=>{const b=document.createElement('button');b.type='button';b.className='opt garage-car'+(id===0?' on':'');b.dataset.v=String(id);const icon=document.createElement('span');icon.className='car-icon';icon.textContent=MODEL_ICONS[id]||'▰';const label=document.createElement('span');label.textContent=name;b.append(icon,label);return b;}));
function syncGarageButtons(){
  document.querySelectorAll('#gmd .opt').forEach(b=>{const id=Number(b.dataset.v),unlocked=progress.unlockedModels.includes(id),required=id===0?0:id; b.classList.toggle('on',id===cfg.model);b.classList.toggle('locked',!unlocked);b.disabled=!unlocked;let lock=b.querySelector('.unlock-note');if(!lock){lock=document.createElement('small');lock.className='unlock-note';b.appendChild(lock);}lock.textContent=unlocked?'DESBLOQUEADO':'🔒 NIVEL '+required;});
  const colors=$('gc');if(colors){colors.replaceChildren();COLOR_PALETTE.forEach((c,id)=>{const b=document.createElement('button');b.type='button';b.className='opt color-choice'+(cfg.color===c.hex?' on':'')+(progress.unlockedColors.includes(id)?'':' locked');b.dataset.color=String(c.hex);b.title=c.name;b.setAttribute('aria-label',c.name);b.style.setProperty('--swatch','#'+c.hex.toString(16).padStart(6,'0'));const name=document.createElement('span');name.textContent=c.name.toUpperCase();const lock=document.createElement('small');lock.className='unlock-note';lock.textContent=progress.unlockedColors.includes(id)?'DESBLOQUEADO':'🔒 NIVEL '+colorUnlockLevel(id);b.append(name,lock);b.disabled=!progress.unlockedColors.includes(id);b.addEventListener('click',()=>{if(b.disabled)return;cfg.color=c.hex;try{localStorage.setItem('ta-car-color',String(cfg.color));}catch(e){}syncGarageButtons();if(state!=='paused')buildShow();});colors.appendChild(b);});}
  const boostBox=$('boostChoices');if(boostBox){boostBox.replaceChildren();BOOST_STYLES.forEach((style,id)=>{const b=document.createElement('button');b.type='button';b.className='opt boost-choice'+(cfg.boost===id?' on':'')+(progress.unlockedBoosts.includes(id)?'':' locked');b.disabled=!progress.unlockedBoosts.includes(id);b.dataset.boost=String(id);const swatch=document.createElement('i');swatch.style.setProperty('--boost-color','#'+style.color.toString(16).padStart(6,'0'));const name=document.createElement('span');name.textContent=style.name;const lock=document.createElement('small');lock.className='unlock-note';lock.textContent=progress.unlockedBoosts.includes(id)?'DESBLOQUEADO':'🔒 NIVEL '+(MODEL_NAMES.length+2*id-1);b.append(swatch,name,lock);b.addEventListener('click',()=>{if(b.disabled)return;cfg.boost=id;try{localStorage.setItem('ta-boost-style',String(id));}catch(e){}syncGarageButtons();if(state!=='paused')buildShow();});boostBox.appendChild(b);});}
}
$('gmd').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b||b.disabled)return;const id=Number(b.dataset.v);if(!progress.unlockedModels.includes(id))return;cfg.model=id;try{localStorage.setItem('ta-car-model',String(id));}catch(e){}syncGarageButtons();if(state!=='paused')buildShow();});
function panel(id){['pm','pp','pt','pg','po','pausePanel','lanPanel','mapPanel','votePanel','searchPanel','beginnerPanel'].forEach(p=>$(p).classList.toggle('hid',p!==id));}
function updateMapButtons(){document.querySelectorAll('#mapChoices [data-map]').forEach(b=>b.classList.toggle('on',b.dataset.map===selectedMap));const m=MAPS.find(x=>x.id===selectedMap)||MAPS[0];const e=$('mapSelected');if(e)e.textContent='Mapa elegido: '+m.name;}
function setArenaMap(id){if(!MAPS.some(m=>m.id===id))id=MAPS[0].id;selectedMap=id;try{localStorage.setItem('ta-map',id);}catch(e){}applyArenaMap(id);updateMapButtons();}

function paintMapPreview(canvas,map){
  if(!canvas||!map)return;const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#'+map.sky.toString(16).padStart(6,'0'));sky.addColorStop(1,'#'+map.fog.toString(16).padStart(6,'0'));c.fillStyle=sky;c.fillRect(0,0,w,h);
  const accent='#'+map.accent.toString(16).padStart(6,'0');c.fillStyle=accent;c.globalAlpha=.72;c.beginPath();c.arc(w*.78,h*.22,Math.min(w,h)*.10,0,7);c.fill();c.globalAlpha=1;
  c.fillStyle='rgba(6,13,27,.4)';for(let k=0;k<9;k++){const x=k*w/8;c.beginPath();c.moveTo(x,h*.46);c.lineTo(x+w*.09,h*.29+(k%3)*8);c.lineTo(x+w*.18,h*.46);c.fill();}
  c.fillStyle='#17354c';c.fillRect(0,h*.54,w,h*.46);
  c.fillStyle=map.field;c.fillRect(w*.08,h*.60,w*.84,h*.31);c.fillStyle=map.field2;for(let i=0;i<8;i++)if(i%2===0)c.fillRect(w*.08+i*w*.105,h*.60,w*.105,h*.31);
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.strokeRect(w*.08,h*.60,w*.84,h*.31);c.beginPath();c.moveTo(w/2,h*.60);c.lineTo(w/2,h*.91);c.stroke();c.beginPath();c.ellipse(w/2,h*.755,w*.09,h*.07,0,0,7);c.stroke();
  c.fillStyle='#dcecff';c.fillRect(w*.12,h*.68,4,h*.12);c.fillRect(w*.86,h*.68,4,h*.12);
  const fam=map.family;
  if(fam===1){c.fillStyle='rgba(33,153,191,.78)';c.fillRect(0,h*.47,w,h*.08);for(const x of [w*.18,w*.84]){c.fillStyle='#765438';c.fillRect(x,h*.3,4,h*.2);c.fillStyle='#217a4a';c.beginPath();c.arc(x+2,h*.29,11,0,7);c.fill();}}
  if(fam===2){c.fillStyle='rgba(37,48,58,.48)';c.fillRect(0,h*.38,w,h*.14);for(const x of [w*.1,w*.9]){c.fillStyle='#d6b88d';c.fillRect(x,h*.25,12,h*.30);}}
  if(fam===3){c.fillStyle='rgba(89,55,27,.6)';c.fillRect(w*.02,h*.48,w*.96,h*.08);}
  if(fam===4){c.fillStyle='rgba(231,250,255,.58)';for(let i=0;i<20;i++){const x=(i*43)%w,y=(i*29)%(h*.53);c.beginPath();c.arc(x,y,1.5,0,7);c.fill();}}
  if(fam===5){c.fillStyle='rgba(255,112,45,.45)';c.beginPath();c.moveTo(0,h*.52);c.lineTo(w*.2,h*.23);c.lineTo(w*.45,h*.52);c.fill();}
  if(fam===6){c.fillStyle=accent;c.globalAlpha=.55;for(let x=0;x<w;x+=18)c.fillRect(x,h*.49,7,h*.035);c.globalAlpha=1;}
  if(fam===7){c.fillStyle='rgba(28,82,47,.75)';for(const x of [w*.04,w*.92]){c.beginPath();c.arc(x,h*.45,17,0,7);c.fill();}}
  if(fam===8){c.fillStyle='rgba(169,104,45,.45)';c.beginPath();c.moveTo(0,h*.55);c.lineTo(w*.25,h*.35);c.lineTo(w*.46,h*.55);c.fill();}
  if(fam===9){c.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<28;i++){const x=(i*59)%w,y=(i*31)%(h*.55);c.fillRect(x,y,1.5,1.5);}}
}
function renderMapChoices(){const box=$('mapChoices');if(!box)return;box.replaceChildren();for(const m of MAPS){const b=document.createElement('button');b.className='opt map-choice'+(m.id===selectedMap?' on':'');b.dataset.map=m.id;const img=document.createElement('canvas');img.width=220;img.height=112;img.className='map-card-image';paintMapPreview(img,m);const title=document.createElement('span');title.textContent=m.name;b.append(img,title);box.appendChild(b);}}
function showSearchMap(map){const m=MAPS.find(x=>x.id===map)||MAPS[0];setArenaMap(m.id);$('searchMapName').textContent=m.name;paintMapPreview($('searchMapImage'),m);$('searchStatus').textContent='MAPA ELEGIDO · LA PARTIDA ARRANCA EN 3 SEGUNDOS';$('searchCountdown').textContent='3';$('searchPreview').classList.remove('hid');}
function beginMatchSearch(match,opts={}){pendingMatch=match;matchSearchData=opts;matchSearchActive=true;matchSearchElapsed=0;matchPreviewTime=0;matchClientReady=false;searchStartedAt=performance.now();matchIsLanClient=!!opts.client;$('searchPreview').classList.add('hid');$('searchStatus').textContent='BUSCANDO PARTIDA';$('searchCountdown').textContent='10';$('searchMapName').textContent='';panel('searchPanel');$('menu').classList.remove('hid');$('hud').classList.add('hid');$('res').textContent='';state='matchSearch';window.__menu=true;menuOffset();if(opts.host&&window.LanBridge)window.LanBridge.send(JSON.stringify({type:'matchSearchStart'}));}
function cancelMatchSearch(){if(!matchSearchActive)return;matchSearchActive=false;pendingMatch=null;matchSearchData=null;if(lanRole==='host'&&window.LanBridge)window.LanBridge.stop();if(lanRole==='client'&&window.LanBridge)window.LanBridge.stop();lanRole=null;lanGameStarted=false;showMenu('Búsqueda cancelada');}
$('searchCancel').addEventListener('click',cancelMatchSearch);
function setBeginnerMode(on){beginnerMode=!!on;try{localStorage.setItem('ta-beginner-mode',beginnerMode?'1':'0');}catch(e){}syncBeginnerButtons();}
function syncBeginnerButtons(){const b=$('beginnerToggle');if(b){b.textContent=beginnerMode?'GUÍA · ON':'GUÍA';b.classList.toggle('on',beginnerMode);}document.querySelectorAll('[data-beginner-mode]').forEach(x=>x.classList.toggle('on',(x.dataset.beginnerMode==='on')===beginnerMode));}
function answerBeginnerPrompt(on){beginnerAsked=true;try{localStorage.setItem('ta-beginner-asked','1');}catch(e){}setBeginnerMode(on);$('beginnerPanel').classList.add('hid');const q=beginnerQueuedMatch;beginnerQueuedMatch=null;if(q)beginMatchSearch(q.match,q.opts);else showMenu('');}
$('beginnerEnable').addEventListener('click',()=>answerBeginnerPrompt(true));$('beginnerSkip').addEventListener('click',()=>answerBeginnerPrompt(false));$('beginnerToggle').addEventListener('click',()=>setBeginnerMode(!beginnerMode));document.querySelectorAll('[data-beginner-mode]').forEach(b=>b.addEventListener('click',()=>setBeginnerMode(b.dataset.beginnerMode==='on')));

$('mapChoices').addEventListener('click',e=>{const b=e.target.closest('[data-map]');if(b)setArenaMap(b.dataset.map);});
$('mapOpen').addEventListener('click',()=>{renderMapChoices();panel('mapPanel');updateMapButtons();});
document.querySelectorAll('#mapPanel .back').forEach(b=>b.addEventListener('click',()=>panel('pp')));
function shuffledMaps(){const a=MAPS.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,3);}
function renderMapVote(){
  const box=$('voteChoices');box.replaceChildren();
  const counts=Object.fromEntries(voteCandidates.map(m=>[m.id,0]));
  for(let i=0;i<botVotesShown;i++)if(counts[botBallots[i]]!==undefined)counts[botBallots[i]]++;
  const ballots=voteIsClient?[voteHostBallot,voteLocalBallot]:[voteLocalBallot,voteRemoteBallot];
  for(const b of ballots)if(counts[b]!==undefined)counts[b]++;
  for(const m of voteCandidates){const b=document.createElement('button');b.className='opt map-choice vote-choice'+((voteLocalBallot===m.id)?' on':'');b.dataset.vote=m.id;
    const icon=document.createElement('span');icon.className='map-icon '+(m.base==='beach'?'beach-icon':m.base==='house'?'house-icon':m.base==='table'?'table-icon':'stadium-icon');icon.textContent=m.base==='beach'?'☀':m.base==='house'?'⌂':m.base==='table'?'▤':'⚽';
    const title=document.createElement('span');title.textContent=m.name;
    const tally=document.createElement('strong');tally.className='vote-count';tally.textContent=counts[m.id]+' '+(counts[m.id]===1?'VOTO':'VOTOS');
    b.append(icon,title,tally);box.appendChild(b);
  }
  const t=$('voteTimer');if(t)t.textContent=voteElapsed>=voteDuration?'ESPERANDO AL ANFITRIÓN…':'VOTÁ · '+Math.max(0,Math.ceil(voteDuration-voteElapsed))+'s';
}
function broadcastMapVote(){if(lanRole==='host'&&window.LanBridge)window.LanBridge.send(JSON.stringify({type:'mapVoteState',host:voteLocalBallot,shown:botVotesShown}));}
function chooseVote(id){if(!voteActive||!voteCandidates.some(m=>m.id===id)||voteElapsed>=voteDuration)return;voteLocalBallot=id;renderMapVote();if(lanRole==='client'&&window.LanBridge)window.LanBridge.send(JSON.stringify({type:'mapVote',map:id}));if(lanRole==='host')broadcastMapVote();}
$('voteChoices').addEventListener('click',e=>{const b=e.target.closest('[data-vote]');if(b)chooseVote(b.dataset.vote);});
function beginMapVote(match,opts={}){
  pendingMatch=match;voteCandidates=opts.data&&Array.isArray(opts.data.maps)?opts.data.maps.filter(x=>MAPS.some(m=>m.id===x.id)):shuffledMaps();
  if(voteCandidates.length!==3)voteCandidates=shuffledMaps();
  voteIsClient=!!opts.client;voteLocalBallot=null;voteRemoteBallot=null;voteHostBallot=null;botVotesShown=0;voteElapsed=0;voteDuration=10;voteActive=true;
  if(opts.data&&Array.isArray(opts.data.bots))botBallots=opts.data.bots.filter(x=>voteCandidates.some(m=>m.id===x));
  else{const n=match.lan?2:Math.max(1,(match.mode||1)*2-1);botBallots=Array.from({length:n},()=>voteCandidates[Math.floor(Math.random()*voteCandidates.length)].id);}
  botVoteQueue=botBallots.map((id,i)=>({id,at:0.7+Math.random()*7.8,index:i})).sort((a,b)=>a.at-b.at);
  if(opts.client&&opts.data){voteHostBallot=null;}
  $('voteMatchType').textContent=match.lan?'PARTIDA LAN · 2 VS 2':match.t?'TORNEO · PARTIDO '+(tourney?tourney.r+1:1):match.comp?'COMPETITIVO':'PARTIDO VS BOTS';
  renderMapVote();panel('votePanel');$('menu').classList.remove('hid');$('hud').classList.add('hid');$('res').textContent='';state='mapVote';window.__menu=true;menuOffset();
  if(opts.host&&window.LanBridge)window.LanBridge.send(JSON.stringify({type:'mapVoteStart',maps:voteCandidates.map(m=>({id:m.id,name:m.name})),bots:botBallots}));
}
function finishMapVote(){
  if(!voteActive||!pendingMatch)return;voteActive=false;
  const counts=Object.fromEntries(voteCandidates.map(m=>[m.id,0]));
  for(const id of botBallots)if(counts[id]!==undefined)counts[id]++;
  for(const id of [voteLocalBallot,voteRemoteBallot])if(counts[id]!==undefined)counts[id]++;
  const max=Math.max(...Object.values(counts)),winners=voteCandidates.filter(m=>counts[m.id]===max);
  const winner=winners[Math.floor(Math.random()*winners.length)];const match=pendingMatch;pendingMatch=null;
  setArenaMap(winner.id);$('menu').classList.add('hid');
  if(match.lan&&lanRole==='host'){lanGameStarted=false;startLanMatch('host');}
  else startGame(match);
}

$('trainingMenu').addEventListener('click',()=>panel('pt'));
$('pt').addEventListener('click',e=>{const b=e.target.closest('button[data-train]');if(b){audioInit();startGame({mode:0,dur:99999,training:b.dataset.train});}});
$('nj').addEventListener('click',()=>panel('pp'));$('ng').addEventListener('click',()=>panel('pg'));$('no').addEventListener('click',()=>panel('po'));
document.querySelectorAll('.back').forEach(b=>b.addEventListener('click',()=>{if(b.closest('#mapPanel')){panel('pp');return;}if(b.closest('#lanPanel')){if(window.LanBridge)window.LanBridge.stop();lanRole=null;lanGameStarted=false;lanRemote=null;}panel(state==='paused'?'pausePanel':'pm');}));
$('pp').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;audioInit();
  const m=b.dataset.m;if(m==='lan'){panel('lanPanel');$('lanCancel').classList.add('hid');refreshLanRooms();return;}if(m==='t'){tourney={r:0,w:0,l:0,gf:0,ga:0,log:[]};playRound();}else if(m==='c')beginMatchSearch({mode:3,dur:300,comp:true});else beginMatchSearch({mode:Number(m),dur:cfg.dur});});
$('nt').addEventListener('click',()=>{audioInit();if(tourney)playRound();});
function playRound(){beginMatchSearch({mode:2,diff:TR.diffs[tourney.r],dur:TR.dur,t:true});}
function refreshLanRooms(){
  $('lanLobby').classList.add('hid');$('lanActions').classList.remove('hid');$('lanHostSlot').textContent='VOS';$('lanGuestSlot').textContent='ESPERANDO AMIGO…';
  $('lanRooms').replaceChildren();$('lanStatus').textContent='Buscando partidas en la red Wi‑Fi…';
  if(!window.LanBridge){$('lanStatus').textContent='La búsqueda LAN está disponible en la app Android, con ambos teléfonos en la misma red Wi‑Fi.';return;}
  window.LanBridge.discover();
}
function showLanRooms(rooms){
  const box=$('lanRooms');box.replaceChildren();
  if(!rooms.length){$('lanStatus').textContent='No se encontraron partidas. Podés crear una y esperar a tu amigo.';return;}
  $('lanStatus').textContent='Partidas LAN encontradas: '+rooms.length;
  rooms.forEach(room=>{const b=document.createElement('button');b.className='lan-room';b.dataset.service=room.id;const left=document.createElement('span');left.textContent=room.name;const sub=document.createElement('small');sub.textContent='Partida en LAN · 2 vs 2 con bots';left.appendChild(sub);const join=document.createElement('strong');join.textContent='UNIRSE ›';b.append(left,join);box.appendChild(b);});
}
$('lanRefresh').addEventListener('click',refreshLanRooms);
$('lanCreate').addEventListener('click',()=>{
  if(!window.LanBridge){$('lanStatus').textContent='La creación LAN necesita la app Android actualizada.';return;}
  lanRole='host';lanGameStarted=false;$('lanCancel').classList.remove('hid');$('lanStatus').textContent='Creando partida LAN…';
  window.LanBridge.startHost(playerName||'Jugador');
});
$('lanRooms').addEventListener('click',e=>{const b=e.target.closest('.lan-room');if(!b)return;if(!window.LanBridge)return;lanRole='client';lanGameStarted=false;$('lanCancel').classList.remove('hid');$('lanStatus').textContent='Conectando con la partida…';window.LanBridge.joinRoom(b.dataset.service);});
$('lanCancel').addEventListener('click',()=>{if(window.LanBridge)window.LanBridge.stop();lanRole=null;lanGameStarted=false;showMenu('');});
function startLanMatch(role,startInfo=null){
  if(lanGameStarted)return;lanRole=role;lanGameStarted=true;lanNetTimer=0;lanSnapshotTimer=0;lanClientTargets=null;lanInputAge=1;lanRemoteInput={x:0,y:0,jump:false,boost:false,drift:false,roll:0};
  if(role==='client'&&startInfo&&startInfo.map)setArenaMap(startInfo.map);
  startGame({mode:2,dur:300,lan:true});
  if(role==='host'&&window.LanBridge)window.LanBridge.send(JSON.stringify({type:'start',name:playerName||'Anfitrión',color:cfg.color,model:cfg.model,map:selectedMap}));
  if(role==='client'&&startInfo){const hostCar=cars.find(c=>c.team===0&&c!==human);if(hostCar){setCarName(hostCar,startInfo.name||'Anfitrión');setCarAppearance(hostCar,startInfo.color,startInfo.model);}}
}
let chatBotTimer=20,chatSeq=0;const chatSeen=new Set();
function addChatLine(record){
  if(!record||typeof record.text!=='string'||!record.text.trim())return;
  if(record.id&&chatSeen.has(record.id))return;if(record.id)chatSeen.add(record.id);
  const log=$('chatLog'),line=document.createElement('div'),name=document.createElement('span');line.className='chat-line';name.className='chat-name';name.textContent=(String(record.name||'Jugador').slice(0,18))+': ';line.append(name,document.createTextNode(String(record.text).slice(0,100)));log.appendChild(line);while(log.children.length>35)log.firstElementChild.remove();log.scrollTop=log.scrollHeight;
}
function deliverChat(text,quick=false,name=playerName,id=null){
  text=String(text||'').trim().slice(0,100);if(!text)return;
  const record={id:id||('chat-'+Date.now()+'-'+(++chatSeq)+'-'+Math.random().toString(36).slice(2,7)),name:String(name||'Jugador').slice(0,18),text,quick:!!quick};addChatLine(record);
  if(lanGameStarted&&window.LanBridge&&(lanRole==='host'||lanRole==='client'))window.LanBridge.send(JSON.stringify({type:'chat',chat:record}));
}
function setChatOpen(open){$('chatPanel').classList.toggle('hid',!open);$('chatToggle').setAttribute('aria-expanded',String(open));}
$('chatToggle').addEventListener('click',()=>setChatOpen($('chatPanel').classList.contains('hid')));
$('chatClose').addEventListener('click',()=>setChatOpen(false));
$('chatQuick').addEventListener('click',e=>{const b=e.target.closest('[data-chat]');if(b)deliverChat(b.dataset.chat,true);});
$('chatForm').addEventListener('submit',e=>{e.preventDefault();const input=$('chatInput');deliverChat(input.value,false);input.value='';input.blur();});
function updateBotChat(dt){
  if(!cur.mode||state!=='play'||lanRole==='client')return;
  chatBotTimer-=dt;if(chatBotTimer>0)return;
  const bots=cars.filter(c=>!c.human&&!c.remote);if(!bots.length){chatBotTimer=12;return;}
  const bot=bots[Math.floor(Math.random()*bots.length)],phrases=['¡Buen partido!','¡Qué buena atajada!','¡Buen pase!','¡Gol!','¡Buena!','¡Gracias!','¡Hola!','¡Vamos!'];
  deliverChat(phrases[Math.floor(Math.random()*phrases.length)],true,bot.playerName||'Bot');chatBotTimer=18+Math.random()*24;
}
let statsRefresh=0;
function setStatsOpen(open){$('statsPanel').classList.toggle('hid',!open);$('statsToggle').setAttribute('aria-expanded',String(open));if(open)renderStatsBoard();}
function renderStatsBoard(){
  const body=$('statsRows');body.replaceChildren();
  const ordered=cars.slice().sort((a,b)=>(b.stats?.pts||0)-(a.stats?.pts||0));
  for(const c of ordered){const row=document.createElement('tr');row.className=(c.team===0?'stats-blue':'stats-orange')+(c.human?' stats-you':'');
    const values=[c.playerName||'Jugador',String(c.stats?.pts||0),String(c.stats?.g||0),String(c.stats?.a||0),String(c.stats?.sv||0)];
    values.forEach((value,i)=>{const cell=document.createElement('td');cell.textContent=value;if(i===0)cell.className='stats-name';row.appendChild(cell);});body.appendChild(row);}
}
$('statsToggle').addEventListener('click',()=>setStatsOpen($('statsPanel').classList.contains('hid')));
$('statsClose').addEventListener('click',()=>setStatsOpen(false));
window.onLanEvent=raw=>{
  let d;try{d=typeof raw==='string'?JSON.parse(raw):raw;}catch(e){return;}
  if(d.type==='rooms'){if(state==='menu'&&$('lanPanel')&&!$('lanPanel').classList.contains('hid'))showLanRooms(d.rooms||[]);return;}
  if(d.type==='hostReady'){lanRole='host';$('lanRooms').replaceChildren();$('lanLobby').classList.remove('hid');$('lanActions').classList.add('hid');$('lanStatus').textContent='Partida LAN creada. Esperando a que se una tu amigo…';return;}
  if(d.type==='connected'){lanRole='client';$('lanLobby').classList.remove('hid');$('lanActions').classList.add('hid');$('lanHostSlot').textContent='ANFITRIÓN';$('lanGuestSlot').textContent='VOS — CONECTADO';$('lanStatus').textContent='Conectado. Esperando a que el anfitrión inicie la partida…';return;}
  if(d.type==='peerJoined'){if(lanRole==='host'&&!lanGameStarted){$('lanStatus').textContent='¡Tu amigo se unió! Buscando partida…';beginMatchSearch({mode:2,dur:300,lan:true},{host:true});}return;}
  if(d.type==='message'){
    const m=d.data||{};
    if(m.type==='chat'&&m.chat){addChatLine(m.chat);if(lanRole==='host'&&window.LanBridge)window.LanBridge.send(JSON.stringify({type:'chat',chat:m.chat}));return;}
    if(m.type==='matchSearchStart'&&lanRole==='client'){beginMatchSearch({mode:2,dur:300,lan:true},{client:true});return;}
    if(m.type==='randomMapChosen'&&lanRole==='client'&&matchSearchActive){showSearchMap(m.map);matchPreviewTime=3;previewStartedAt=performance.now();return;}
    if(m.type==='readyAfterMap'&&lanRole==='host'&&matchSearchActive){matchClientReady=true;if(matchPreviewTime<0){matchSearchActive=false;pendingMatch=null;matchSearchData=null;lanGameStarted=false;startLanMatch('host');}return;}
    if(m.type==='mapVote'&&lanRole==='host'&&voteActive){voteRemoteBallot=voteCandidates.some(x=>x.id===m.map)?m.map:null;renderMapVote();broadcastMapVote();return;}
    if(m.type==='mapVoteState'&&lanRole==='client'&&voteActive){voteHostBallot=m.host||null;botVotesShown=Math.min(botBallots.length,m.shown|0);renderMapVote();return;}
    if(m.type==='start'&&lanRole==='client'){startLanMatch('client',m);return;}
    if(m.type==='input'&&lanRole==='host'){
      if(lanRemote){if(m.name)setCarName(lanRemote,m.name);if(m.color!==undefined&&m.model!==undefined)setCarAppearance(lanRemote,m.color,m.model);}
      const axis=v=>{const n=Math.max(-1,Math.min(1,Number(v)||0));return Math.abs(n)<0.09?0:n;};
      lanRemoteInput={x:axis(m.x),y:axis(m.y),jump:!!m.jump,boost:!!m.boost,drift:!!m.drift,roll:axis(m.roll)};lanInputAge=0;
      if(lanRemote&&lanRemote.in)Object.assign(lanRemote.in,lanRemoteInput);return;
    }
    if(m.type==='snapshot'&&lanRole==='client'){applyLanSnapshot(m);return;}
    if(m.type==='leave'){$('msg').textContent='Tu amigo salió de la partida';return;}
  }
  if(d.type==='disconnected'){
    if(lanRole==='host'&&lanRemote){lanRemote.in.x=lanRemote.in.y=lanRemote.in.roll=0;lanRemote.in.jump=lanRemote.in.boost=lanRemote.in.drift=false;showMenu('Se desconectó tu amigo');}
    else if(lanRole==='client'){lanRole=null;lanGameStarted=false;showMenu('Se perdió la conexión LAN');}
  }
  if(d.type==='error'){$('lanStatus').textContent=d.message||'No se pudo conectar a la partida.';}
};
window.onLanInput=raw=>{try{const d=typeof raw==='string'?JSON.parse(raw):raw;if(d&&d.type==='input'){const axis=v=>{const n=Math.max(-1,Math.min(1,Number(v)||0));return Math.abs(n)<0.09?0:n;};lanRemoteInput={x:axis(d.x),y:axis(d.y),jump:!!d.jump,boost:!!d.boost,drift:!!d.drift,roll:axis(d.roll)};lanInputAge=0;if(lanRemote&&lanRemote.in)Object.assign(lanRemote.in,lanRemoteInput);}}catch(e){}};
function applyLanSnapshot(m){
  if(!lanGameStarted)return;
  if(m.state==='result'){const finalScore=(m.score||score).join(' - ');const won=m.score?m.score[0]>m.score[1]:false;const progression=awardMatchXP(won);showResult('PARTIDO TERMINADO',finalScore+(progression?'\n+'+progression.xp+' XP'+describeRewards(progression):''),'#fff',won,'VOLVER AL MENÚ',()=>showMenu(''));return;}
  lanClientTargets=m;
  if(m.score){score=m.score;timeLeft=m.timeLeft;overtime=!!m.overtime;$('sb').textContent=score[0];$('so').textContent=score[1];$('tm').textContent=overtime?'+OT':fmt(timeLeft);}
  if(m.state)state=m.state;
  if(m.message!==undefined)$('msg').textContent=m.message;
}
function smoothLanSnapshot(dt){
  if(lanRole!=='client'||!lanClientTargets)return;
  const m=lanClientTargets,a=1-Math.exp(-dt*28);
  if(Array.isArray(m.cars))m.cars.forEach((v,i)=>{const c=cars[i];if(!c||!v)return;if(v.name&&v.name!==c.playerName)setCarName(c,v.name);if(v.color!==undefined&&v.model!==undefined)setCarAppearance(c,v.color,v.model);const target=tv.set(v.x,v.y,v.z);if(c.p.distanceToSquared(target)>100)c.p.copy(target);else c.p.lerp(target,a);c.g.position.copy(c.p);c.yaw=v.yaw;c.pitch=v.pitch;c.roll=v.roll;if(v.q){const q=new THREE.Quaternion().fromArray(v.q);c.g.quaternion.slerp(q,a);}else{c.g.quaternion.copy(carQ(c));}if(v.vel)c.v.fromArray(v.vel);if(v.stats)c.stats=v.stats;c.boost=v.boost;c.ground=!!v.ground;c.wall=v.wall?'remote':null;c.dead=v.dead;c.respawnShield=v.respawnShield||0;if(c.shield){c.shield.visible=c.respawnShield>0;c.shield.material.opacity=0.32;}c.g.visible=!!v.visible;if(c.shadow)c.shadow.position.set(c.p.x,0.075,c.p.z);});
  if(human){if(human.dead>0){const e=$('demoStatus');e.textContent='DEMOLIDO · reaparecés en '+Math.max(0,human.dead).toFixed(1)+' s';e.classList.remove('hid','shield');}else if(human.respawnShield>0){const e=$('demoStatus');e.textContent='ESCUDO · '+human.respawnShield.toFixed(1)+' s';e.classList.remove('hid');e.classList.add('shield');}else $('demoStatus').classList.add('hid');}
  if(m.ball){const target=tv.set(m.ball.x,m.ball.y,m.ball.z);if(ball.p.distanceToSquared(target)>100)ball.p.copy(target);else ball.p.lerp(target,a);ball.m.position.copy(ball.p);ball.v.set(m.ball.vx||0,m.ball.vy||0,m.ball.vz||0);}
}
function sendLanInput(dt){if(lanRole!=='client'||!lanGameStarted||!window.LanBridge)return;lanNetTimer-=dt;if(lanNetTimer>0)return;lanNetTimer=1/60;const i=human.in;window.LanBridge.send(JSON.stringify({type:'input',x:i.x,y:i.y,jump:i.jump,boost:i.boost,drift:i.drift,roll:i.roll,name:playerName,color:cfg.color,model:cfg.model,t:performance.now()}));}
function sendLanSnapshot(dt){if(lanRole!=='host'||!lanGameStarted||!window.LanBridge)return;lanSnapshotTimer-=dt;if(lanSnapshotTimer>0)return;lanSnapshotTimer=1/30;const data={type:'snapshot',state,message:$('msg').textContent,score,timeLeft,overtime,cars:cars.map(c=>({name:c.playerName,color:c.color,model:c.model,x:c.p.x,y:c.p.y,z:c.p.z,yaw:c.yaw,pitch:c.pitch,roll:c.roll,q:c.g.quaternion.toArray(),vel:c.v.toArray(),boost:c.boost,ground:c.ground,wall:!!c.wall,dead:c.dead,respawnShield:c.respawnShield,visible:c.g.visible,stats:c.stats})),ball:{x:ball.p.x,y:ball.p.y,z:ball.p.z,vx:ball.v.x,vy:ball.v.y,vz:ball.v.z}};window.LanBridge.send(JSON.stringify(data));}

// ---------- renderer / scene
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.domElement.id='gl';renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.shadowMap.enabled=false;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
// Reflejo de ambiente precalculado: no dibuja la escena seis veces por frame.
const reflectionFaces=[];
for(let face=0;face<6;face++){
  const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;
  const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,64);
  gradient.addColorStop(0,face===2?'#d8f2ff':'#7da9c8');gradient.addColorStop(0.48,'#c7e6f5');gradient.addColorStop(0.52,'#5a7080');gradient.addColorStop(1,'#263746');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  ctx.fillStyle='rgba(255,255,255,0.55)';ctx.fillRect(7,16,19,2);ctx.fillRect(40,19,16,2);
  reflectionFaces.push(canvas);
}
const arenaReflection=new THREE.CubeTexture(reflectionFaces);arenaReflection.colorSpace=THREE.SRGBColorSpace;arenaReflection.needsUpdate=true;
let adaptiveScale=1,adaptiveLowSamples=0,adaptiveHighSamples=0,adaptiveLast=performance.now();
function graphicsPixelRatio(){const deviceRatio=Math.max(1,devicePixelRatio||1);if(exactNative)return deviceRatio;if(nativeResolution)return Math.min(deviceRatio,1.5)*Math.max(0.1,manualResolution*adaptiveScale);const cap=graphicsMode==='ultra'?1.8:['real','good'].includes(graphicsMode)?1.65:graphicsMode==='lite'?1.5:['performance','perf','off'].includes(graphicsMode)?0.7:1;return Math.min(deviceRatio,cap)*Math.max(0.1,manualResolution*adaptiveScale);}
function setAdaptiveResolution(){renderer.setPixelRatio(graphicsPixelRatio());}
function adaptiveGraphics(now,fps){
  if(!adaptiveEnabled||document.hidden||!['play','count'].includes(state)){adaptiveLowSamples=adaptiveHighSamples=0;adaptiveLast=now;return;}
  if(now-adaptiveLast<1000)return;adaptiveLast=now;
  if(fps<48){adaptiveLowSamples++;adaptiveHighSamples=0;}else if(fps>58){adaptiveHighSamples++;adaptiveLowSamples=0;}else{adaptiveLowSamples=adaptiveHighSamples=0;}
  if(adaptiveLowSamples>=2&&adaptiveScale>(nativeResolution?0.4:0.55)){adaptiveScale=Math.max(nativeResolution?0.4:0.55,adaptiveScale-0.2);setAdaptiveResolution();adaptiveLowSamples=0;}
  else if(adaptiveHighSamples>=4&&adaptiveScale<1){adaptiveScale=Math.min(1,adaptiveScale+0.05);setAdaptiveResolution();adaptiveHighSamples=0;}
}
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a1230);scene.fog=new THREE.Fog(0x0a1230,90,230);
const camera=new THREE.PerspectiveCamera(cameraFov,1,0.5,500);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(window.__menu)menuOffset();}
function menuOffset(){camera.setViewOffset(innerWidth,innerHeight,-innerWidth*(innerWidth>innerHeight?0.2:0),innerWidth>innerHeight?0:innerHeight*0.15,innerWidth,innerHeight);}
addEventListener('resize',resize);resize();
scene.add(new THREE.HemisphereLight(0xc8dcff,0x273d34,1.2));
const sun=new THREE.DirectionalLight(0xffffff,1.12);sun.position.set(30,80,20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-150;sun.shadow.camera.right=150;sun.shadow.camera.top=190;sun.shadow.camera.bottom=-190;sun.shadow.camera.near=1;sun.shadow.camera.far=360;sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-0.00025;sun.shadow.normalBias=0.035;sun.shadow.radius=3;scene.add(sun);
const l1=new THREE.PointLight(0x3377ff,1.2,170);l1.position.set(0,20,-62);scene.add(l1);
const l2=new THREE.PointLight(0xff8a1e,1.2,170);l2.position.set(0,20,62);scene.add(l2);
// Sombras suaves tipo contacto (planos con degradado), baratas para celulares.
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
const shadowCtx=shadowCanvas.getContext('2d'),shadowGrad=shadowCtx.createRadialGradient(64,64,5,64,64,62);
shadowGrad.addColorStop(0,'rgba(0,0,0,0.48)');shadowGrad.addColorStop(0.48,'rgba(0,0,0,0.28)');shadowGrad.addColorStop(1,'rgba(0,0,0,0)');
shadowCtx.fillStyle=shadowGrad;shadowCtx.fillRect(0,0,128,128);
const shadowTex=new THREE.CanvasTexture(shadowCanvas);
function makeSoftShadow(sx,sz,opacity=0.7){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,opacity,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.scale.set(sx,sz,1);m.position.y=0.075;scene.add(m);return m;}
function removeCar(c){scene.remove(c.g);if(c.shadow)scene.remove(c.shadow);if(c.nameTag){scene.remove(c.nameTag);if(c.nameTag.material.map)c.nameTag.material.map.dispose();c.nameTag.material.dispose();}}
function syncGraphicsButtons(){
  document.querySelectorAll('[data-gfx]').forEach(x=>x.classList.toggle('on',x.dataset.gfx===graphicsMode));
  document.querySelectorAll('[data-shadow]').forEach(x=>x.classList.toggle('on',x.dataset.shadow===shadowMode));
  document.querySelectorAll('[data-fx]').forEach(x=>x.classList.toggle('on',(x.dataset.fx==='on')===effectsOn));
  document.querySelectorAll('[data-adaptive]').forEach(x=>x.classList.toggle('on',(x.dataset.adaptive==='on')===adaptiveEnabled));
  document.querySelectorAll('[data-reflections]').forEach(x=>x.classList.toggle('on',(x.dataset.reflections==='on')===reflectionsEnabled));
  $('renderBrightness').value=Math.round(brightness*100);$('renderBrightnessValue').textContent=Math.round(brightness*100)+'%';
  $('nativeResolution').classList.toggle('on',nativeResolution&&!exactNative);$('nativeResolution').textContent=nativeResolution&&!exactNative?'ALTA RESOLUCIÓN ADAPTABLE · ACTIVA':'USAR ALTA RESOLUCIÓN ADAPTABLE';$('exactNative').classList.toggle('on',exactNative);$('exactNative').textContent=exactNative?'NATIVA FIJA · ACTIVA':'USAR NATIVA FIJA';
  $('fpsToggle').classList.toggle('on',showPerf);
  const resolution=$('renderResolution');if(resolution){resolution.value=Math.round(manualResolution*100);$('renderResolutionValue').textContent=Math.round(manualResolution*100)+'%'+(exactNative?' · NATIVA FIJA':nativeResolution?' · ALTA'+(adaptiveEnabled?' ADAPTABLE':' FIJA'):adaptiveEnabled?' · ADAPTABLE':' · ESCALADA');}
}
function applyGraphics(){
  if(!['off','lite','real','good','performance','perf','ultra'].includes(graphicsMode))graphicsMode='lite';
  if(!['none','simple','dynamic'].includes(shadowMode))shadowMode='simple';
  const ultra=graphicsMode==='ultra',real=['real','good','ultra'].includes(graphicsMode);
  const maxPerformance=['off','perf'].includes(graphicsMode);
  const dynamic=shadowMode==='dynamic';
  renderer.shadowMap.enabled=dynamic;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  adaptiveScale=1;adaptiveLowSamples=adaptiveHighSamples=0;setAdaptiveResolution();
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=brightness*(ultra?1.12:real?1.06:1.0);
  sun.intensity=ultra?1.48:graphicsMode==='real'?1.25:graphicsMode==='good'?1.32:graphicsMode==='lite'?1.12:0.95;
  const shadowSpan=ultra?82:real?112:150;sun.shadow.camera.left=-shadowSpan;sun.shadow.camera.right=shadowSpan;sun.shadow.camera.top=ultra?122:real?160:190;sun.shadow.camera.bottom=ultra?-122:real?-160:-190;sun.shadow.camera.updateProjectionMatrix();sun.shadow.radius=ultra?5:real?4:2;
  const size=ultra?2048:real?1024:graphicsMode==='performance'?256:512;
  if(sun.shadow.mapSize.x!==size){if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}sun.shadow.mapSize.set(size,size);}
  sun.shadow.needsUpdate=true;
  if(fieldMesh){fieldMesh.receiveShadow=dynamic;fieldMesh.material.needsUpdate=true;}
  scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.carPaint){const env=reflectionsEnabled?arenaReflection:null;o.material.shininess=ultra?88:real?76:58;o.material.reflectivity=ultra?0.38:0.26;if(o.material.envMap!==env){o.material.envMap=env;o.material.needsUpdate=true;}}});
  const grade=$('colorGrade');if(grade){grade.classList.toggle('active',!maxPerformance&&effectsOn);grade.classList.toggle('strong',graphicsMode==='good'||ultra);}
  try{localStorage.setItem('ta-gfx',graphicsMode);localStorage.setItem('ta-shadow',shadowMode);localStorage.setItem('ta-fx',effectsOn?'1':'0');localStorage.setItem('ta-reflections',reflectionsEnabled?'1':'0');}catch(e){}
}
function updatePerfVisibility(){const e=$('perf');if(e)e.classList.toggle('hid',!showPerf);}
// Textura de cancha intercambiable: césped, arena o madera, con marcas de juego.
function drawFieldTexture(mapId){
  if(!fieldCanvas)return;const g=fieldCanvas.getContext('2d'),map=MAPS.find(m=>m.id===mapId)||MAPS[0],pal=map?[map.field,map.field2]:['#2c8c43','#42a854'];
  g.fillStyle=pal[0];g.fillRect(0,0,512,700);
  for(let i=0;i<20;i++){g.fillStyle=pal[i%2];g.fillRect(0,i*35,512,35);}
  g.fillStyle='rgba(255,255,255,.34)';for(let i=0;i<190;i++){const x=(i*173+41)%512,y=(i*293+19)%700,r=0.7+(i%4)*0.45;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
  g.strokeStyle='rgba(255,255,255,.24)';g.lineWidth=1;for(let i=0;i<22;i++){const x=(i*139+24)%512,y=(i*227+17)%700,r=2+(i%3);g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke();}
  if(map.base==='beach'){g.fillStyle='rgba(207,243,255,.24)';for(let i=0;i<85;i++){const x=(i*83)%512,y=(i*137)%700;g.fillRect(x,y,1.3,1.3);}}
  if(map.base==='house'||map.base==='table'){g.strokeStyle=map.base==='table'?'rgba(62,91,111,.18)':'rgba(49,69,82,.16)';g.lineWidth=2;for(let y=10;y<700;y+=46){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke();}for(let x=80;x<512;x+=150){g.beginPath();g.moveTo(x,0);g.lineTo(x,700);g.stroke();}}
  const line='rgba(41,87,118,.8)';g.strokeStyle=line;g.lineWidth=5;g.strokeRect(6,6,500,688);g.beginPath();g.moveTo(6,350);g.lineTo(506,350);g.stroke();g.beginPath();g.arc(256,350,70,0,7);g.stroke();g.strokeRect(150,6,212,70);g.strokeRect(150,624,212,70);g.strokeRect(190,6,132,34);g.strokeRect(190,660,132,34);g.beginPath();g.arc(256,76,42,0,Math.PI);g.stroke();g.beginPath();g.arc(256,624,42,Math.PI,2*Math.PI);g.stroke();g.fillStyle=line;for(const [x,y] of [[256,105],[256,595],[256,350]]){g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();}
  fieldTexture.needsUpdate=true;
}
(function(){
  fieldCanvas=document.createElement('canvas');fieldCanvas.width=512;fieldCanvas.height=700;fieldTexture=new THREE.CanvasTexture(fieldCanvas);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(W*2,L*2),new THREE.MeshPhongMaterial({map:fieldTexture,shininess:7,specular:0x21452b}));
  f.rotation.x=-Math.PI/2;f.receiveShadow=true;fieldMesh=f;scene.add(f);drawFieldTexture(selectedMap);
})();
// walls
function wall(w,h,x,y,z,ry,col,op){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m;}
// Smooth rounded corners connecting the side and end walls.
function addRoundCorner(sx,sz){
  const r=10,cx=sx*(W-r),cz=sz*(L-r),verts=[],idx=[],segments=18;
  for(let i=0;i<=segments;i++){
    const a=(Math.PI/2)*(i/segments),x=cx+sx*r*Math.cos(a),z=cz+sz*r*Math.sin(a);
    verts.push(x,0,z,x,H,z);
    if(i<segments){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();
  const mat=new THREE.MeshBasicMaterial({color:0x3564b7,transparent:true,opacity:0.42,side:THREE.DoubleSide});
  scene.add(new THREE.Mesh(geo,mat));
  // Rounded transition rails at floor and roof make the curved profile readable.
  for(const y of [0.25,H-0.25]){
    const pts=[];for(let i=0;i<=segments;i++){const a=Math.PI/2*i/segments;pts.push(new THREE.Vector3(cx+sx*r*Math.cos(a),y,cz+sz*r*Math.sin(a)));}
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),segments,0.22,6,false),new THREE.MeshBasicMaterial({color:sx===-1?0x4180ff:0xffa348})));
  }
}
[[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([x,z])=>addRoundCorner(x,z));
wall(L*2,H,-W,H/2,0,Math.PI/2,0x2a4a9a,0.25);wall(L*2,H,W,H/2,0,Math.PI/2,0x2a4a9a,0.25);
for(const s of[-1,1]){
  const col=s<0?0x1e6bff:0xff8a1e;
  wall(W-GW,H,-(W+GW)/2,H/2,s*L,0,0x2a4a9a,0.3);wall(W-GW,H,(W+GW)/2,H/2,s*L,0,0x2a4a9a,0.3);
  wall(GW*2,H-GH,0,GH+(H-GH)/2,s*L,0,0x2a4a9a,0.3);
  const gm=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.35,side:THREE.DoubleSide});
  const box=new THREE.Mesh(new THREE.BoxGeometry(GW*2,GH,GD),gm);box.position.set(0,GH/2,s*(L+GD/2));scene.add(box);
  const fr=new THREE.Mesh(new THREE.BoxGeometry(GW*2+1,0.8,0.8),new THREE.MeshBasicMaterial({color:col}));fr.position.set(0,GH,s*L);scene.add(fr);
  for(const x of[-GW,GW]){const p=new THREE.Mesh(new THREE.BoxGeometry(0.8,GH,0.8),new THREE.MeshBasicMaterial({color:col}));p.position.set(x,GH/2,s*L);scene.add(p);}
}
// Rampas compactas y continuas: una sola malla evita cruces en las esquinas.
const RAMP_RISE=7,RAMP_WIDTH=11,rampGroup=new THREE.Group();
function rampProfile(inset){const t=Math.max(0,Math.min(1,(RAMP_WIDTH-inset)/RAMP_WIDTH));return RAMP_RISE*(1-Math.cos(t*Math.PI/2));}
function rampSurfaceHeight(x,z){
  const side=rampProfile(W-Math.abs(x));
  const t=Math.max(0,Math.min(1,(Math.abs(x)-(GW+1))/4)),goalFade=t*t*(3-2*t);
  const end=rampProfile(L-Math.abs(z))*goalFade;
  if(side<=0)return end;if(end<=0)return side;
  const k=0.8,d=Math.abs(side-end);
  return (side+end+Math.sqrt(d*d+k*k)-k)/2;
}
function rampSurfaceNormal(x,z,out=new THREE.Vector3()){const d=0.2,dx=(rampSurfaceHeight(x+d,z)-rampSurfaceHeight(x-d,z))/(2*d),dz=(rampSurfaceHeight(x,z+d)-rampSurfaceHeight(x,z-d))/(2*d);return out.set(-dx,1,-dz).normalize();}
(function addUnifiedDriveRamps(){
  const step=1,nx=Math.round(W*2/step),nz=Math.round(L*2/step),verts=[],colors=[],idx=[];
  for(let iz=0;iz<=nz;iz++)for(let ix=0;ix<=nx;ix++){
    const x=-W+ix*step,z=-L+iz*step,h=rampSurfaceHeight(x,z);verts.push(x,h+0.025,z);
    let col;if(W-Math.abs(x)<=L-Math.abs(z)||Math.abs(x)<=GW+2)col=x<0?0x398bd1:0xd58a44;else col=z<0?0x398bd1:0xd58a44;
    colors.push(((col>>16)&255)/255,((col>>8)&255)/255,(col&255)/255);
  }
  for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){
    const a=iz*(nx+1)+ix,b=a+1,c=a+nx+1,d=c+1;
    if(Math.max(verts[a*3+1],verts[b*3+1],verts[c*3+1],verts[d*3+1])<=0.04)continue;
    idx.push(a,c,b,b,c,d);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
  const mat=new THREE.MeshPhongMaterial({vertexColors:true,shininess:36,specular:0x8299aa,side:THREE.DoubleSide});const mesh=new THREE.Mesh(geo,mat);mesh.receiveShadow=true;rampGroup.add(mesh);scene.add(rampGroup);
})();
const edge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W*2,H,L*2)),new THREE.LineBasicMaterial({color:0x66aaff}));edge.position.y=H/2;scene.add(edge);

// ---------- estadio: tribunas, público, torres de luz, anillo y cartelería
stadiumGroup=new THREE.Group();
(function(){
  const stand=new THREE.MeshLambertMaterial({color:0x1a2447});
  const crowdGeo=new THREE.BoxGeometry(1.1,1.6,1.1);
  const seats=[];
  function addStand(cx,cz,len,alongX,out){
    for(let r=0;r<7;r++){
      const h=1.2+r*1.5;
      const step=new THREE.Mesh(new THREE.BoxGeometry(alongX?len:2.2,h,alongX?2.2:len),stand);
      step.position.set(alongX?cx:cx+out*(r*2.2+3),h/2,alongX?cz+out*(r*2.2+3):cz);stadiumGroup.add(step);
      for(let k=-len/2+1;k<len/2;k+=1.6){
        seats.push(alongX?[cx+k,h+0.8,cz+out*(r*2.2+3)]:[cx+out*(r*2.2+3),h+0.8,cz+k]);
      }
    }
  }
  addStand(0,L+GD+2,W*2+10,true,1);addStand(0,-(L+GD+2),W*2+10,true,-1);
  addStand(W+3,0,L*2,false,1);addStand(-(W+3),0,L*2,false,-1);
  const crowd=new THREE.InstancedMesh(crowdGeo,new THREE.MeshLambertMaterial({color:0xffffff}),seats.length);
  const m=new THREE.Matrix4(),col=new THREE.Color();
  const pal=[0x1e6bff,0xff8a1e,0xffffff,0xffd024,0xdd2255,0x22cc55];
  seats.forEach((p,i)=>{m.makeTranslation(p[0],p[1],p[2]);crowd.setMatrixAt(i,m);col.setHex(pal[(i*7+(i>>3))%pal.length]);crowd.setColorAt(i,col);});
  crowd.instanceMatrix.needsUpdate=true;if(crowd.instanceColor)crowd.instanceColor.needsUpdate=true;stadiumGroup.add(crowd);
  // torres de luz en las 4 esquinas
  for(const sx of[-1,1])for(const sz of[-1,1]){
    const t=new THREE.Mesh(new THREE.CylinderGeometry(0.7,1,54,8),new THREE.MeshLambertMaterial({color:0x333a55}));t.position.set(sx*(W+30),27,sz*(L+26));stadiumGroup.add(t);
    const lamp=new THREE.Mesh(new THREE.BoxGeometry(9,3,1),new THREE.MeshBasicMaterial({color:0xfff4c2}));lamp.position.set(sx*(W+30),56,sz*(L+26));lamp.lookAt(0,10,0);stadiumGroup.add(lamp);
  }
  // anillo de neón alrededor de la cancha y línea central
  const ring=new THREE.Mesh(new THREE.BoxGeometry(W*2+2,0.15,L*2+2),new THREE.MeshBasicMaterial({color:0x143a7a}));ring.position.y=-0.15;stadiumGroup.add(ring);
  const mid=new THREE.Mesh(new THREE.CircleGeometry(13,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.16}));mid.rotation.x=-Math.PI/2;mid.position.y=0.05;stadiumGroup.add(mid);
  // marcadores de color en las bases de los arcos
  for(const sz of[-1,1]){const c=sz<0?0x1e6bff:0xff8a1e;
    const g=new THREE.Mesh(new THREE.CircleGeometry(18,32),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.28}));g.rotation.x=-Math.PI/2;g.position.set(0,0.06,sz*(L-8));stadiumGroup.add(g);
    // banner sobre el arco
    const bn=new THREE.Mesh(new THREE.BoxGeometry(GW*2+6,3,0.6),new THREE.MeshBasicMaterial({color:c}));bn.position.set(0,GH+3,sz*(L+GD));stadiumGroup.add(bn);
    // red del arco
    const net=new THREE.Mesh(new THREE.PlaneGeometry(GW*2,GH,10,6),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:0.35}));net.position.set(0,GH/2,sz*(L+GD));stadiumGroup.add(net);
  }
  // techo de luces tenue
  const roofL=new THREE.Mesh(new THREE.BoxGeometry(W*2,0.4,2),new THREE.MeshBasicMaterial({color:0x66aaff,transparent:true,opacity:0.6}));
  for(const z of[-90,-60,-30,0,30,60,90]){const r=roofL.clone();r.position.set(0,H-0.2,z);stadiumGroup.add(r);}
  // paneles luminosos alrededor del campo, con marcadores de zona
  for(const side of[-1,1]){
    const rail=new THREE.Mesh(new THREE.BoxGeometry(0.35,1.4,L*1.45),new THREE.MeshBasicMaterial({color:side<0?0x247bff:0xff9838,transparent:true,opacity:0.78}));
    rail.position.set(side*(W-1.2),1.0,0);stadiumGroup.add(rail);
    for(let k=-3;k<=3;k++){
      const placard=new THREE.Mesh(new THREE.BoxGeometry(0.55,2.2,13),new THREE.MeshBasicMaterial({color:(k+side)%2?0x14264b:0x1c315c}));
      placard.position.set(side*(W-1.0),2.1,k*28);stadiumGroup.add(placard);
      const stripe=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.16,10),new THREE.MeshBasicMaterial({color:k%2?0x43c7ff:0xffd45c}));
      stripe.position.set(side*(W-0.65),2.1,k*28);stadiumGroup.add(stripe);
    }
  }
  // dos pantallas grandes de estadio, con marca propia
  const boardCanvas=document.createElement('canvas');boardCanvas.width=512;boardCanvas.height=160;
  const bctx=boardCanvas.getContext('2d');
  const grad=bctx.createLinearGradient(0,0,512,160);grad.addColorStop(0,'#112b62');grad.addColorStop(0.5,'#101828');grad.addColorStop(1,'#5b2a14');
  bctx.fillStyle=grad;bctx.fillRect(0,0,512,160);bctx.strokeStyle='#69cfff';bctx.lineWidth=7;bctx.strokeRect(5,5,502,150);
  bctx.textAlign='center';bctx.fillStyle='#fff';bctx.font='bold 54px Arial';bctx.fillText('TURBO ARENA',256,78);
  bctx.fillStyle='#8eeaff';bctx.font='bold 20px Arial';bctx.fillText('ACELERÁ · SALTÁ · HACÉ EL GOL',256,122);
  const boardTex=new THREE.CanvasTexture(boardCanvas);
  for(const endSide of[-1,1]){
    const board=new THREE.Mesh(new THREE.PlaneGeometry(30,9),new THREE.MeshBasicMaterial({map:boardTex,side:THREE.DoubleSide}));
    board.position.set(0,38,endSide*(L+GD+16));stadiumGroup.add(board);
    const base=new THREE.Mesh(new THREE.BoxGeometry(31,0.8,1),new THREE.MeshBasicMaterial({color:0x18243d}));base.position.set(0,32.5,endSide*(L+GD+16));stadiumGroup.add(base);
  }
  // balizas luminosas en los cuatro vértices y líneas de zona
  for(const sx of[-1,1])for(const sz of[-1,1]){
    const beacon=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.75,5,10),new THREE.MeshBasicMaterial({color:sx===sz?0x39aaff:0xffa23d}));
    beacon.position.set(sx*(W-2),2.5,sz*(L-2));stadiumGroup.add(beacon);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(0.85,10,8),new THREE.MeshBasicMaterial({color:sx===sz?0x77dfff:0xffd477}));cap.position.set(sx*(W-2),5.2,sz*(L-2));stadiumGroup.add(cap);
  }
  // Cubierta alta propia de una arena cerrada: vigas, paños translúcidos y focos.
  const steel=new THREE.MeshStandardMaterial({color:0x182847,metalness:0.72,roughness:0.32});
  const glass=new THREE.MeshBasicMaterial({color:0x3d7db4,transparent:true,opacity:0.075,side:THREE.DoubleSide});
  const roofY=H+34,outerX=W+38,outerZ=L+38;
  for(const x of[-outerX,outerX]){
    const beam=new THREE.Mesh(new THREE.BoxGeometry(2.2,2.2,outerZ*2),steel);beam.position.set(x,roofY,0);stadiumGroup.add(beam);
  }
  for(const z of[-outerZ,outerZ]){
    const beam=new THREE.Mesh(new THREE.BoxGeometry(outerX*2,2.2,2.2),steel);beam.position.set(0,roofY,z);stadiumGroup.add(beam);
  }
  for(let z=-outerZ+20;z<outerZ;z+=28){
    const truss=new THREE.Mesh(new THREE.BoxGeometry(outerX*2,0.75,0.75),steel);truss.position.set(0,roofY-4,z);stadiumGroup.add(truss);
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(outerX*2,26),glass);pane.rotation.x=Math.PI/2;pane.position.set(0,roofY-1,z+13);stadiumGroup.add(pane);
  }
  for(const sx of[-1,1])for(const sz of[-1,1]){
    const column=new THREE.Mesh(new THREE.BoxGeometry(2,roofY,2),steel);column.position.set(sx*outerX,roofY/2,sz*outerZ);stadiumGroup.add(column);
    const lampColor=sx===sz?0x70bdff:0xffbd71;
    const flood=new THREE.Mesh(new THREE.BoxGeometry(8,0.65,1.6),new THREE.MeshBasicMaterial({color:lampColor}));flood.position.set(sx*(W+24),H+18,sz*(L+20));stadiumGroup.add(flood);
  }
  // Marcos redondeados y paneles de red laterales para darle volumen al arco.
  for(const sz of[-1,1]){
    const archPts=[];for(let k=0;k<=16;k++){const a=Math.PI*k/16;archPts.push(new THREE.Vector3(-GW+2*GW*k/16,GH+2.2*Math.sin(a),sz*(L+0.35)));}
    const arch=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts),32,0.48,8,false),new THREE.MeshBasicMaterial({color:sz<0?0x58a8ff:0xffbd65}));stadiumGroup.add(arch);
    for(const side of[-1,1]){const netSide=new THREE.Mesh(new THREE.PlaneGeometry(GD,GH,5,5),new THREE.MeshBasicMaterial({color:0xdceaff,wireframe:true,transparent:true,opacity:0.22,side:THREE.DoubleSide}));netSide.position.set(side*(GW-0.15),GH/2,sz*(L+GD/2));netSide.rotation.y=Math.PI/2;stadiumGroup.add(netSide);}
  }
  scene.fog=new THREE.Fog(0x0a1230,160,420);camera.far=800;camera.updateProjectionMatrix();
})();
scene.add(stadiumGroup);
// Evento navideño de beta: decoración de cancha fuera de las líneas y nieve cosmética.
const holidayGroup=new THREE.Group();scene.add(holidayGroup);
const snowCount=280,snowPositions=new Float32Array(snowCount*3),snowDrifts=new Float32Array(snowCount);
for(let i=0;i<snowCount;i++){snowPositions[i*3]=(Math.random()-.5)*190;snowPositions[i*3+1]=Math.random()*52+1;snowPositions[i*3+2]=(Math.random()-.5)*270;snowDrifts[i]=0.7+Math.random()*1.5;}
const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPositions,3));
const snowMat=new THREE.PointsMaterial({color:0xf1fbff,size:0.42,transparent:true,opacity:.82,depthWrite:false,sizeAttenuation:true});
const snowFall=new THREE.Points(snowGeo,snowMat);snowFall.frustumCulled=false;scene.add(snowFall);
let snowStep=0;
function updateHolidaySnow(dt){if(document.hidden)return;snowStep+=dt;if(snowStep<1/30)return;const elapsed=Math.min(snowStep,.1);snowStep=0;const a=snowGeo.attributes.position.array,phase=performance.now()*.0007;for(let i=0;i<snowCount;i++){const k=i*3;a[k+1]-=snowDrifts[i]*elapsed*3.2;a[k]+=Math.sin(phase+i)*elapsed*.65;if(a[k+1]<0){a[k+1]=44+Math.random()*10;a[k]=(Math.random()-.5)*190;a[k+2]=(Math.random()-.5)*270;}}snowGeo.attributes.position.needsUpdate=true;}
function makeHolidayDecor(){
 const green=new THREE.MeshStandardMaterial({color:0x17623c,roughness:.9}),deepGreen=new THREE.MeshStandardMaterial({color:0x0f492d,roughness:.9}),snow=new THREE.MeshStandardMaterial({color:0xf3fbff,roughness:.72}),red=new THREE.MeshStandardMaterial({color:0xc72f43,roughness:.5}),gold=new THREE.MeshStandardMaterial({color:0xffcf63,metalness:.25,roughness:.38}),trunk=new THREE.MeshStandardMaterial({color:0x71503b,roughness:.95});
 const add=(geometry,material,x,y,z)=>{const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;holidayGroup.add(o);return o;};
 const makeTree=(x,z,scale=1)=>{const t=add(new THREE.CylinderGeometry(.48*scale,.8*scale,3.2*scale,7),trunk,x,1.6*scale,z);for(let tier=0;tier<3;tier++){const h=(8-tier*1.15)*scale,r=(4.2-tier*.65)*scale,y=(4.4+tier*3.15)*scale;add(new THREE.ConeGeometry(r,h,8),tier%2?deepGreen:green,x,y,z);const cap=add(new THREE.ConeGeometry(r*.98,h*.18,8),snow,x,y+h*.36,z);cap.material=snow;}add(new THREE.OctahedronGeometry(.85*scale,0),gold,x,13.9*scale,z);
  for(let k=0;k<9;k++){const a=k*2.4,y=(4.4+(k%3)*3.15)*scale,rr=(3.25-(k%3)*.58)*scale;add(new THREE.SphereGeometry(.34*scale,8,6),[red,gold,new THREE.MeshBasicMaterial({color:0x35d982})][k%3],x+Math.cos(a)*rr,y,z+Math.sin(a)*rr);}
  const base=add(new THREE.CircleGeometry(5.5*scale,16),snow,x,.09,z);base.rotation.x=-Math.PI/2;
 };
 for(const [x,z,s] of [[-79,-82,1],[-79,0,.9],[-79,82,1],[79,-82,1],[79,0,.9],[79,82,1],[32,-130,.85],[-32,130,.85]])makeTree(x,z,s);
 // Regalos decorativos junto a los árboles, todos fuera del área de juego.
 for(const [x,z] of [[-73,-87],[73,-87],[-73,87],[73,87],[-85,4],[85,4]]){const box=add(new THREE.BoxGeometry(2.8,2.2,2.8),((x+z)&1)?red:green,x,1.1,z);const ribbon=add(new THREE.BoxGeometry(.42,2.25,2.84),gold,x,1.1,z);const lid=add(new THREE.BoxGeometry(2.9,.32,2.9),gold,x,2.18,z);add(new THREE.TorusGeometry(.62,.13,6,10),gold,x,2.6,z).rotation.x=Math.PI/2;}
 // Guirnalda de luces por fuera del perímetro de la cancha.
 const points=[new THREE.Vector3(-76,8,-116),new THREE.Vector3(76,8,-116),new THREE.Vector3(76,8,116),new THREE.Vector3(-76,8,116),new THREE.Vector3(-76,8,-116)];const wire=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),96,.12,5,false),new THREE.MeshBasicMaterial({color:0x246046}));holidayGroup.add(wire);
 const bulbs=[0xff394f,0xffd65b,0x56e68b,0x8bdfff];for(let side=0;side<4;side++){const a=points[side],b=points[side+1];for(let n=0;n<15;n++){const t=(n+.5)/15,x=a.x+(b.x-a.x)*t,y=a.y-.22-Math.sin(t*Math.PI)*1.1,z=a.z+(b.z-a.z)*t,o=add(new THREE.SphereGeometry(.43,8,6),new THREE.MeshBasicMaterial({color:bulbs[(n+side)%bulbs.length]}),x,y,z);}}
}
makeHolidayDecor();
function animateHoliday(dt){updateHolidaySnow(dt);}
// Ambientación de los cuatro mapas. La cancha y sus colisiones siguen iguales.
function makeMapDressing(){
  const beach=new THREE.Group(),house=new THREE.Group(),table=new THREE.Group();
  const mat=(color,roughness=0.85)=>new THREE.MeshStandardMaterial({color,roughness});
  const beachSand=mat(0xe8f4f4),sea=mat(0x75bdd7,0.48),leaf=mat(0x238855),trunk=mat(0x806040),houseWall=mat(0xe5edf0),wood=mat(0x785034),fabric=mat(0x25553f),cushion=mat(0xb73442),tableWood=mat(0x94633c),tableEdge=mat(0x4b2c1b),chairMat=mat(0x9b6c45),bookMat=mat(0x2866a5),cupMat=mat(0xe6e9e8,0.2);
  const box=(group,w,h,d,x,y,z,material)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;};
  // Costa, arena de arena, palmeras y sombrillas alrededor del campo.
  const ocean=new THREE.Mesh(new THREE.PlaneGeometry(1100,1100),sea);ocean.rotation.x=-Math.PI/2;ocean.position.y=-1.3;beach.add(ocean);
  const sand=new THREE.Mesh(new THREE.PlaneGeometry(340,430),beachSand);sand.rotation.x=-Math.PI/2;sand.position.y=-0.9;beach.add(sand);
  for(const x of[-93,93])for(const z of[-122,-40,40,122]){
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.65,1,18,8),trunk);stem.position.set(x,8,z);stem.rotation.z=x<0?-0.12:0.12;stem.castShadow=true;beach.add(stem);
    for(let k=0;k<5;k++){const frond=new THREE.Mesh(new THREE.ConeGeometry(1.1,11,6),leaf);frond.position.set(x+(k-2)*1.4,17,z+(k%2?1:-1));frond.rotation.z=(k-2)*0.22;frond.rotation.x=(k-2)*0.17;beach.add(frond);}
  }
  for(const x of[-103,103])for(const z of[-65,65]){
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,8,8),mat(0xf6e5c9));pole.position.set(x,4,z);beach.add(pole);
    const umb=new THREE.Mesh(new THREE.ConeGeometry(5,2.5,12),mat((x*z)>0?0xff795c:0x42a8df));umb.position.set(x,8.2,z);beach.add(umb);
  }
  // Interior amplio de casa: paredes, techo, lámparas, sillones, biblioteca y TV.
  const roomFloor=new THREE.Mesh(new THREE.PlaneGeometry(320,390),wood);roomFloor.rotation.x=-Math.PI/2;roomFloor.position.y=-2;house.add(roomFloor);
  box(house,2,56,320,-91,27,0,houseWall);box(house,2,56,320,91,27,0,houseWall);
  box(house,184,56,2,0,27,-134,houseWall);box(house,184,56,2,0,27,134,houseWall);
  const ceiling=box(house,184,1,270,0,55,0,mat(0xf2e9d8));
  for(const z of[-75,0,75]){const lamp=box(house,18,.65,2,0,53,z,mat(0xffefbd,.35));lamp.material.emissive=new THREE.Color(0x6b5422);}
  for(const side of[-1,1]){
    const x=side*103;box(house,23,9,22,x,4,-65,fabric);box(house,23,9,22,x,4,65,fabric);
    box(house,24,3,23,x,9,-65,cushion);box(house,24,3,23,x,9,65,cushion);
    for(const z of[-76,-54,54,76])box(house,3,10,3,x-side*8,5,z,wood);
  }
  // TV and mueble at far end, plus framed art along room wall.
  box(house,48,4,10,0,2,-151,wood);box(house,37,24,2,0,21,-148,mat(0x101820));box(house,31,18,.4,0,21,-146.7,mat(0x386786,.35));
  for(const x of[-65,65]){box(house,22,18,1,x,35,132,wood);box(house,17,13,.4,x,35,131.2,mat(x<0?0x76a9b5:0x9b7855));}
  // Mesa enorme con faldón, patas, sillas y objetos cotidianos de casa.
  const top=new THREE.Mesh(new THREE.BoxGeometry(190,2.6,270),tableWood);top.position.set(0,-1.5,0);top.castShadow=true;table.add(top);
  for(const x of[-91,91])for(const z of[-130,130])box(table,8,28,8,x,-16,z,tableEdge);
  box(table,190,5,8,0,-5,134,tableEdge);box(table,190,5,8,0,-5,-134,tableEdge);
  box(table,8,5,270,94,-5,0,tableEdge);box(table,8,5,270,-94,-5,0,tableEdge);
  // Madera veteada, dibujada como tablones en la superficie visible.
  const grain=mat(0xc18a52);for(let z=-120;z<=120;z+=22)box(table,184,.035,.16,0,-.17,z,grain);
  for(const side of[-1,1])for(const z of[-82,0,82]){
    const x=side*113;box(table,20,3,19,x,-15,z,chairMat);box(table,20,22,3,x,-4,z-side*10,chairMat);
    for(const dx of[-7,7])for(const dz of[-6,6])box(table,2,16,2,x+dx,-23,z+dz,tableEdge);
  }
  // Taza grande y librito decorativos, siempre afuera de la superficie de juego.
  const cup=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2,7,12),cupMat);cup.position.set(111,3,0);table.add(cup);
  const handle=new THREE.Mesh(new THREE.TorusGeometry(2,0.42,8,16),cupMat);handle.position.set(113.2,3,0);handle.rotation.y=Math.PI/2;table.add(handle);
  for(let i=0;i<3;i++)box(table,15,1.1,19,-112,0.2+i*1.2,-20,mat([0x23649b,0xb94b38,0xd3aa4d][i]));
  mapDressings={beach,house,table};scene.add(beach,house,table);
}
function applyArenaMap(id){
  if(!mapDressings.beach)makeMapDressing();
  const m=MAPS.find(x=>x.id===id)||MAPS[0],base=m.base;
  for(const k of Object.keys(mapDressings))mapDressings[k].visible=k===base;
  stadiumGroup.visible=m.family===0;for(let f=4;f<10;f++)if(themeLandmarks[f])themeLandmarks[f].visible=f===m.family;drawFieldTexture(id);
  scene.background.setHex(m.sky);scene.fog.color.setHex(m.fog);scene.fog.near=base==='beach'?190:base==='house'?180:base==='table'?170:150;scene.fog.far=base==='table'?390:430;sun.intensity=m.light;sun.color.setHex(m.accent);l1.color.setHex(m.accent);l2.color.setHex(m.accent);l1.intensity=base==='house'?0.48:base==='table'?0.75:1.12;l2.intensity=base==='house'?0.48:base==='table'?0.75:1.12;
  if(fieldMesh){fieldMesh.material.color.set('#f5f9fa');fieldMesh.material.needsUpdate=true;}
  updateMapButtons();
}
makeMapDressing();
// Six extra themed arena dressings give the skybox and arena perimeter a distinct identity.
const themeLandmarks=[];
for(let fam=4;fam<10;fam++){
  const group=new THREE.Group(),color=new THREE.Color(MAPS[fam*5].accent),secondary=new THREE.Color(MAPS[fam*5+2].accent);
  const solid=new THREE.MeshStandardMaterial({color:MAPS[fam*5].field,roughness:.72,metalness:fam===6?.3:0});
  const glow=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.82});
  const pale=new THREE.MeshStandardMaterial({color:MAPS[fam*5].field2,roughness:.34,metalness:.15});
  const add=(geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);group.add(o);return o;};
  for(const side of[-1,1])for(let i=0;i<7;i++){
    const z=-145+i*48,x=side*(92+(i%3)*9),height=14+(i%4)*8;
    if(fam===4){add(new THREE.ConeGeometry(6+(i%3)*2,height,6),pale,x,height*.48,z,1,1,1);add(new THREE.ConeGeometry(3,height*.56,6),glow,x,height*.65,z,1,1,1);}
    else if(fam===5){add(new THREE.ConeGeometry(11+(i%2)*5,height,7),solid,x,height*.48,z);add(new THREE.ConeGeometry(4,height*.1,8),glow,x,height*.91,z);}
    else if(fam===6){add(new THREE.BoxGeometry(12+(i%3)*5,height,10),solid,x,height*.48,z);for(let wy=3;wy<height-2;wy+=4)add(new THREE.BoxGeometry(1.2,1.6,.25),glow,x-side*(7+(i%3)*2),wy,z);}
    else if(fam===7){add(new THREE.CylinderGeometry(.65,.9,height*.42,7),solid,x,height*.21,z);for(let tier=0;tier<3;tier++)add(new THREE.ConeGeometry(7-tier*1.4,height*.35,8),tier===1?pale:solid,x,height*.38+tier*height*.2,z);}
    else if(fam===8){add(new THREE.ConeGeometry(15+(i%2)*7,height,6),solid,x,height*.4,z,1,.8,1.4);add(new THREE.SphereGeometry(2.6,8,6),glow,x+side*8,height*.45,z+5);}
    else{add(new THREE.SphereGeometry(5+(i%3)*2,12,8),solid,x,height*.62,z);const ring=new THREE.Mesh(new THREE.TorusGeometry(8+(i%3),.28,5,24),glow);ring.position.set(x,height*.62,z);ring.rotation.x=.5+i*.08;group.add(ring);add(new THREE.SphereGeometry(.8,6,4),pale,x+side*17,height+6,z-8);}
  }
  if(fam===7)for(let i=0;i<18;i++){const x=(i*37%170)-85,z=(i*61%250)-125;add(new THREE.SphereGeometry(.35+i%3*.16,6,4),i%2?glow:pale,x,18+(i%7)*5,z);}
  themeLandmarks[fam]=group;scene.add(group);
}
// ball
const ball={m:new THREE.Group(),p:new THREE.Vector3(),v:new THREE.Vector3()};
// Textura de paneles hexagonales inspirada en una pelota clásica de fútbol.
// Solo cambia la apariencia: radio y física de la pelota quedan iguales.
function makeFootballTexture(){
  // 12 pentágonos negros y 20 hexágonos blancos distribuidos sobre una esfera.
  // Se genera una sola vez; no añade objetos 3D ni archivos externos al APK.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(canvas.width,canvas.height);
  const phi=(1+Math.sqrt(5))/2,vertices=[];
  for(const a of[-1,1])for(const b of[-1,1]){
    vertices.push(new THREE.Vector3(0,a,b*phi).normalize());
    vertices.push(new THREE.Vector3(a,b*phi,0).normalize());
    vertices.push(new THREE.Vector3(b*phi,0,a).normalize());
  }
  const points=vertices.map(v=>({x:v.x,y:v.y,z:v.z,dark:true}));
  // Los centros de las 20 caras del icosaedro quedan entre tres vértices vecinos.
  let minEdge=2;
  for(let i=0;i<vertices.length;i++)for(let j=i+1;j<vertices.length;j++)minEdge=Math.min(minEdge,vertices[i].distanceTo(vertices[j]));
  for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){
    if(Math.abs(vertices[i].distanceTo(vertices[j])-minEdge)>.001||Math.abs(vertices[j].distanceTo(vertices[k])-minEdge)>.001||Math.abs(vertices[k].distanceTo(vertices[i])-minEdge)>.001)continue;
    const v=vertices[i].clone().add(vertices[j]).add(vertices[k]).normalize();points.push({x:v.x,y:v.y,z:v.z,dark:false});
  }
  const w=canvas.width,h=canvas.height;
  for(let y=0;y<h;y++){
    const lat=Math.PI*(y+.5)/h,sy=Math.cos(lat),sr=Math.sin(lat);
    for(let x=0;x<w;x++){
      const lon=2*Math.PI*(x+.5)/w,nx=-Math.cos(lon)*sr,nz=Math.sin(lon)*sr;
      let best=-2,second=-2,id=0;
      for(let k=0;k<points.length;k++){const p=points[k],dot=nx*p.x+sy*p.y+nz*p.z;if(dot>best){second=best;best=dot;id=k;}else if(dot>second)second=dot;}
      const seam=best-second<.012,noise=((x*17+y*31)%11)-5;
      const base=seam?72:points[id].dark?31:239;
      const n=(y*w+x)*4;image.data[n]=Math.max(0,base+noise);image.data[n+1]=Math.max(0,base+noise+(seam?0:2));image.data[n+2]=Math.max(0,base+noise+(points[id].dark?5:-3));image.data[n+3]=255;
    }
  }
  ctx.putImageData(image,0,0);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return texture;
}
const footballTexture=makeFootballTexture();
ball.m.add(new THREE.Mesh(new THREE.SphereGeometry(BR,48,32),new THREE.MeshStandardMaterial({map:footballTexture,roughness:0.82,metalness:0})));

ball.m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
scene.add(ball.m);
const ballShadow=makeSoftShadow(2.7,2.7,0.48);
// Boost pads con aro luminoso y un núcleo facetado.
const pads=[];
function addPad(x,z,big){
  const radius=big?2.2:1.2;
  const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,big?1.2:0.4,16),new THREE.MeshBasicMaterial({color:big?0xffd72f:0xffbd24}));m.position.set(x,big?0.6:0.2,z);scene.add(m);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(radius*1.18,0.12,6,24),new THREE.MeshBasicMaterial({color:0xffe780,transparent:true,opacity:0.85}));ring.rotation.x=Math.PI/2;ring.position.set(x,big?1.05:0.48,z);scene.add(ring);
  const core=new THREE.Mesh(new THREE.OctahedronGeometry(big?0.62:0.38,0),new THREE.MeshBasicMaterial({color:0xfff3a1}));core.position.set(x,big?1.65:0.92,z);scene.add(core);
  pads.push({m,ring,core,x,z,big,t:0});
}
[[-60,-96],[60,-96],[-60,96],[60,96]].forEach(a=>addPad(a[0],a[1],true));
[[0,-66],[0,66],[-42,0],[42,0],[0,-36],[0,36]].forEach(a=>addPad(a[0],a[1],false));
// ---------- cars
const cars=[];
const MODELS=[{w:2,h:0.7,l:3.6,wing:1},{w:2.2,h:0.5,l:4,wing:0,stripe:0xffffff},{w:2.2,h:0.95,l:3.4,wing:1},{w:1.8,h:0.55,l:4.2,wing:1,stripe:0xffffff},{w:2.3,h:1.1,l:3.2,wing:0,stripe:0xffd024},{w:2.4,h:0.8,l:3.8,wing:1,stripe:0x111111},{w:1.9,h:0.52,l:3.15,wing:0,stripe:0xff4fd8,style:'compact'},{w:2.25,h:0.68,l:4.35,wing:1,stripe:0x65ff91,style:'rally'},{w:2.05,h:0.88,l:3.75,wing:1,stripe:0xffd14a,style:'interceptor'},{w:2.45,h:0.92,l:3.45,wing:1,stripe:0x7ee8ff,style:'gt'},{w:2.15,h:0.48,l:3.0,wing:0,stripe:0xff64c8,style:'buggy'},{w:2.0,h:0.58,l:4.35,wing:0,stripe:0xc0d7ff,style:'coupe'},{w:2.1,h:0.56,l:4.5,wing:1,stripe:0xff925e,style:'roadster'},{w:2.2,h:0.82,l:3.9,wing:1,stripe:0x57fff2,style:'cyber'},{w:2.5,h:1.2,l:3.55,wing:0,stripe:0xffcc54,style:'van'},{w:2.3,h:0.66,l:4.1,wing:1,stripe:0x8ba8ff,style:'aero'}];
function makeNameTag(team){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);
  const material=new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false,depthTest:true,toneMapped:false});
  const sprite=new THREE.Sprite(material);sprite.scale.set(5,1.25,1);sprite.renderOrder=4;sprite.visible=false;
  sprite.userData.nameCanvas=canvas;sprite.userData.nameContext=ctx;sprite.userData.nameTeam=team;
  drawNameTag(sprite,team===0?'Jugador':'Bot');return sprite;
}
function drawNameTag(sprite,name){
  const canvas=sprite.userData.nameCanvas,ctx=sprite.userData.nameContext,team=sprite.userData.nameTeam;
  const text=String(name||'Jugador').trim().slice(0,18)||'Jugador';ctx.clearRect(0,0,canvas.width,canvas.height);
  const x=14,y=12,w=484,h=104,r=28;ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
  ctx.fillStyle='rgba(8,14,28,0.88)';ctx.fill();ctx.lineWidth=7;ctx.strokeStyle=team===0?'#45bfff':'#ff9b45';ctx.stroke();
  ctx.font='bold 52px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff';ctx.shadowColor='#000000';ctx.shadowBlur=5;ctx.fillText(text,256,65,430);ctx.shadowBlur=0;
  sprite.material.map.needsUpdate=true;const width=Math.max(2.6,Math.min(6,text.length*0.27+1.5));sprite.scale.set(width,width*0.25,1);
}
function setCarName(c,name){if(!c)return;const next=String(name||'Jugador').trim().slice(0,18)||'Jugador';if(c.playerName===next)return;c.playerName=next;if(c.nameTag)drawNameTag(c.nameTag,c.playerName);}
function updateCarNameTags(){const show=state!=='menu'&&state!=='result'&&state!=='end';for(const c of cars){if(!c.nameTag)continue;c.nameTag.position.set(c.p.x,c.p.y+3.25,c.p.z);c.nameTag.visible=show&&c.g.visible&&c.dead<=0;}}
function makeCar(team,human,role,color,model=0){
  const g=new THREE.Group();const M=MODELS[model]||MODELS[0];
  const paint=new THREE.MeshPhongMaterial({color,shininess:graphicsMode==='ultra'?88:graphicsMode==='good'||graphicsMode==='real'?76:58,specular:0xc0d8ec,envMap:reflectionsEnabled?arenaReflection:null,reflectivity:graphicsMode==='ultra'?0.38:0.26});paint.userData.carPaint=true;
  const dark=new THREE.MeshLambertMaterial({color:0x151a27});
  // Silueta de carrocería baja y aerodinámica, con morro y esquinas redondeadas.
  const bodyShape=new THREE.Shape();bodyShape.moveTo(-M.w*.40,-M.l*.50);
  bodyShape.quadraticCurveTo(-M.w*.50,-M.l*.50,-M.w*.50,-M.l*.36);bodyShape.lineTo(-M.w*.50,M.l*.20);
  bodyShape.quadraticCurveTo(-M.w*.50,M.l*.32,-M.w*.38,M.l*.39);bodyShape.lineTo(-M.w*.25,M.l*.49);
  bodyShape.quadraticCurveTo(-M.w*.18,M.l*.52,0,M.l*.52);bodyShape.quadraticCurveTo(M.w*.18,M.l*.52,M.w*.25,M.l*.49);
  bodyShape.lineTo(M.w*.38,M.l*.39);bodyShape.quadraticCurveTo(M.w*.50,M.l*.32,M.w*.50,M.l*.20);
  bodyShape.lineTo(M.w*.50,-M.l*.36);bodyShape.quadraticCurveTo(M.w*.50,-M.l*.50,M.w*.40,-M.l*.50);bodyShape.closePath();
  const body=new THREE.Mesh(new THREE.ExtrudeGeometry(bodyShape,{depth:0.52,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:0.07,bevelThickness:0.06}),paint);body.rotation.x=Math.PI/2;body.position.y=0.18;g.add(body);
  // carrocería con capó, paragolpes, faldones y difusor trasero
  const hood=new THREE.Mesh(new THREE.BoxGeometry(M.w*0.78,0.12,M.l*0.34),paint);hood.position.set(0,M.h*0.36,M.l*0.28);g.add(hood);
  const frontB=new THREE.Mesh(new THREE.BoxGeometry(M.w*1.08,0.27,0.32),dark);frontB.position.set(0,-0.29,M.l*0.48);g.add(frontB);
  const rearB=new THREE.Mesh(new THREE.BoxGeometry(M.w*1.08,0.3,0.34),dark);rearB.position.set(0,-0.27,-M.l*0.49);g.add(rearB);
  for(const sx of[-1,1]){const skirt=new THREE.Mesh(new THREE.BoxGeometry(0.18,0.22,M.l*0.58),dark);skirt.position.set(sx*M.w*0.48,-0.32,0);g.add(skirt);}
  const cabW=M.style==='compact'||M.style==='buggy'?1.38:M.style==='gt'||M.style==='van'?1.82:1.6,cabH=M.style==='interceptor'||M.style==='roadster'?0.5:M.style==='van'?0.86:0.6,cabL=M.style==='rally'||M.style==='buggy'?1.45:M.style==='coupe'||M.style==='roadster'?2.05:M.style==='van'?2.0:1.7;
  // Cabina facetada con parabrisas inclinado y techo más bajo: silueta de auto, no una caja.
  const cabShape=new THREE.Shape();cabShape.moveTo(-cabL*.5,.22);cabShape.lineTo(-cabL*.40,.22);cabShape.lineTo(-cabL*.22,.22+cabH*.82);cabShape.quadraticCurveTo(-cabL*.16,.22+cabH,cabL*.02,.22+cabH);cabShape.lineTo(cabL*.30,.22+cabH*.88);cabShape.quadraticCurveTo(cabL*.42,.22+cabH*.72,cabL*.5,.22);cabShape.closePath();
  const cab=new THREE.Mesh(new THREE.ExtrudeGeometry(cabShape,{depth:cabW,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.045,bevelThickness:.035}),new THREE.MeshPhongMaterial({color:0x101724,shininess:95,specular:0x8caec8}));cab.rotation.y=Math.PI/2;cab.position.x=-cabW/2;g.add(cab);
  // Parabrisas delantero brillante con forma trapezoidal.
  const windShape=new THREE.Shape();windShape.moveTo(-cabL*.37,.30);windShape.lineTo(-cabL*.21,.22+cabH*.80);windShape.lineTo(-cabL*.04,.22+cabH*.81);windShape.lineTo(-cabL*.12,.34);windShape.closePath();
  const windshield=new THREE.Mesh(new THREE.ShapeGeometry(windShape),new THREE.MeshBasicMaterial({color:0x70cbe8,transparent:true,opacity:.78,side:THREE.DoubleSide,depthWrite:false}));windshield.rotation.y=Math.PI/2;windshield.position.x=cabW*.5+.006;g.add(windshield);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(cabW*.94,.10,cabL*.34),paint);roof.position.set(0,.22+cabH*.98,-cabL*.12);g.add(roof);
  // Líneas finas de puertas y panel lateral para dar escala al modelo.
  for(const sx of[-1,1]){const sill=new THREE.Mesh(new THREE.BoxGeometry(.025,.025,cabL*.48),new THREE.MeshBasicMaterial({color:0xdce8f1,transparent:true,opacity:.32}));sill.position.set(sx*(cabW/2+.012),.17,-.05);g.add(sill);}
  const accent=M.stripe==null?(team===0?0x65caff:0xffc36b):M.stripe;
  const stripeMat=new THREE.MeshBasicMaterial({color:accent});
  for(const sx of[-1,1]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.035,M.l*0.78),stripeMat);stripe.position.set(sx*0.28,M.h*0.48-0.06,0);g.add(stripe);}
  // Frente de auto de pista: splitter bajo y parrilla con lamas, manteniendo identidad propia.
  const splitter=new THREE.Mesh(new THREE.BoxGeometry(M.w*1.12,0.1,0.48),dark);splitter.position.set(0,-0.37,M.l*0.48);g.add(splitter);
  const grille=new THREE.Mesh(new THREE.BoxGeometry(M.w*0.42,0.24,0.08),dark);grille.position.set(0,-0.04,M.l*0.5+0.075);g.add(grille);
  for(let k=0;k<3;k++){const slat=new THREE.Mesh(new THREE.BoxGeometry(M.w*0.34,0.025,0.035),new THREE.MeshBasicMaterial({color:0x8498aa}));slat.position.set(0,-0.11+k*0.07,M.l*0.5+0.12);g.add(slat);}
  // Faros blancos/azules, pilotos rojos y tomas de aire.
  for(const sx of[-1,1]){
    const lamp=new THREE.Mesh(new THREE.BoxGeometry(0.48,0.18,0.08),new THREE.MeshBasicMaterial({color:0x9eeaff}));lamp.position.set(sx*M.w*0.34,0.03,M.l*0.5+0.04);g.add(lamp);
    const tail=new THREE.Mesh(new THREE.BoxGeometry(0.48,0.14,0.08),new THREE.MeshBasicMaterial({color:0xff3249}));tail.position.set(sx*M.w*0.34,0.02,-M.l*0.5-0.04);g.add(tail);
    const intake=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.16,0.22),dark);intake.position.set(sx*0.72,0.16,M.l*0.18);g.add(intake);
  }
  const shield=new THREE.Mesh(new THREE.SphereGeometry(2.9,14,10),new THREE.MeshBasicMaterial({color:0x74eaff,wireframe:true,transparent:true,opacity:0.32,depthWrite:false}));shield.position.y=0.35;shield.visible=false;shield.renderOrder=2;g.add(shield);
  // Alerón deportivo propio: plano ancho, soportes y endplates en los modelos equipados.
  if(M.wing){
    const wingY=Math.max(0.62,M.h*0.78),wingZ=-M.l*0.43,wingSpan=M.w*1.12;
    const wing=new THREE.Mesh(new THREE.BoxGeometry(wingSpan,0.14,0.52),paint);wing.position.set(0,wingY,wingZ);g.add(wing);
    const lip=new THREE.Mesh(new THREE.BoxGeometry(wingSpan*0.92,0.09,0.14),stripeMat);lip.position.set(0,wingY-0.035,wingZ-0.23);g.add(lip);
    for(const sx of[-1,1]){
      const sup=new THREE.Mesh(new THREE.BoxGeometry(0.13,0.38,0.15),dark);sup.position.set(sx*wingSpan*0.31,wingY-0.24,wingZ+0.04);g.add(sup);
      const plate=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.25,0.46),dark);plate.position.set(sx*wingSpan*0.49,wingY-0.02,wingZ);g.add(plate);
    }
  }
  if(M.style==='compact'){const scoop=new THREE.Mesh(new THREE.BoxGeometry(0.46,0.18,0.38),dark);scoop.position.set(0,0.77,-0.45);g.add(scoop);}
  if(M.style==='rally'){for(const sx of[-1,1]){const pod=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.2,0.72),stripeMat);pod.position.set(sx*M.w*0.5,0.12,0.62);g.add(pod);}}
  if(M.style==='interceptor'){for(const sx of[-1,1]){const blade=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.22,1.25),stripeMat);blade.position.set(sx*(M.w*0.5+0.12),-0.06,0.25);g.add(blade);}}
  if(M.style==='gt'||M.style==='aero'||M.style==='cyber'){const dorsal=new THREE.Mesh(new THREE.BoxGeometry(M.style==='cyber'?0.3:0.18,0.42,1.1),stripeMat);dorsal.position.set(0,0.55,-0.15);g.add(dorsal);}
  if(M.style==='buggy'){for(const sx of[-1,1]){const bar=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,1.2,8),stripeMat);bar.position.set(sx*.63,.55,-.1);g.add(bar);}}
  if(M.style==='van'){const roofBox=new THREE.Mesh(new THREE.BoxGeometry(M.w*.72,.18,M.l*.48),paint);roofBox.position.set(0,1.03,-.12);g.add(roofBox);}
  if(M.style==='cyber'){for(const sx of[-1,1]){const fin=new THREE.Mesh(new THREE.BoxGeometry(.16,.5,.9),stripeMat);fin.position.set(sx*1.02,.25,-.4);g.add(fin);}}
  // neumáticos con llantas y tuercas, no solo cilindros negros
  const wm=new THREE.MeshLambertMaterial({color:0x111318}),hub=new THREE.MeshPhongMaterial({color:accent,shininess:105,specular:0xcbd7e8}),metal=new THREE.MeshPhongMaterial({color:0xb8c7d6,shininess:130,specular:0xffffff});
  for(const[x,z]of[[-1.05,1.2],[1.05,1.2],[-1.05,-1.2],[1.05,-1.2]]){
    const w=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,0.48,16),wm);w.rotation.z=Math.PI/2;w.position.set(x,-0.4,z);g.add(w);
    const disk=new THREE.Mesh(new THREE.CylinderGeometry(0.33,0.33,0.06,16),metal);disk.rotation.z=Math.PI/2;disk.position.set(x+(x>0?0.23:-0.23),-0.4,z);g.add(disk);
    const h=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.25,0.50,12),hub);h.rotation.z=Math.PI/2;h.position.set(x,-0.4,z);g.add(h);
    const star=new THREE.Shape();for(let k=0;k<10;k++){const a=k*Math.PI/5,r=k%2===0?0.27:0.11,px=Math.cos(a)*r,py=Math.sin(a)*r;if(k===0)star.moveTo(px,py);else star.lineTo(px,py);}star.closePath();
    const spokes=new THREE.Mesh(new THREE.ShapeGeometry(star),metal);spokes.material.side=THREE.DoubleSide;spokes.rotation.y=Math.PI/2;spokes.position.set(x+(x>0?0.255:-0.255),-0.4,z);g.add(spokes);
    const bolt=new THREE.Mesh(new THREE.SphereGeometry(0.065,8,6),new THREE.MeshBasicMaterial({color:0xf5fbff}));bolt.position.set(x+(x>0?0.27:-0.27),-0.4,z);g.add(bolt);
    // Arco de guardabarro sobre cada neumático, para que las ruedas queden integradas a la carrocería.
    {const pts=[];for(let j=0;j<=12;j++){const a=Math.PI*j/12;pts.push(new THREE.Vector3(x+(x>0?0.08:-0.08),-0.4+Math.sin(a)*0.56,z+Math.cos(a)*0.56));}const flare=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,0.07,5,false),paint);g.add(flare);}
  }
  // luz baja bajo el chasis y dos tubos de escape
  const under=new THREE.Mesh(new THREE.BoxGeometry(M.w*0.78,0.035,M.l*0.62),new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:0.55}));under.position.y=-0.46;g.add(under);
  for(const sx of[-0.55,0.55]){const pipe=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.16,0.35,8),dark);pipe.rotation.x=Math.PI/2;pipe.position.set(sx,-0.27,-M.l*0.53);g.add(pipe);}
  // Accesorios cosméticos del evento: gorro navideño y corona en todos los modelos.
  const hatBrim=new THREE.Mesh(new THREE.TorusGeometry(.43,.13,8,18),new THREE.MeshStandardMaterial({color:0xf5f4ed,roughness:.75}));hatBrim.rotation.x=Math.PI/2;hatBrim.position.set(0,1.2,-.23);g.add(hatBrim);
  const hatCone=new THREE.Mesh(new THREE.ConeGeometry(.39,.72,12),new THREE.MeshStandardMaterial({color:0xd52e43,roughness:.62}));hatCone.position.set(0,1.57,-.23);hatCone.rotation.z=.18;g.add(hatCone);
  const hatPom=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8}));hatPom.position.set(.07,1.94,-.16);g.add(hatPom);
  const wreath=new THREE.Mesh(new THREE.TorusGeometry(.34,.1,7,16),new THREE.MeshStandardMaterial({color:0x23894f,roughness:.85}));wreath.position.set(0,.03,M.l*.5+.2);g.add(wreath);
  const bowMat=new THREE.MeshStandardMaterial({color:0xffd45e,metalness:.2,roughness:.4});for(const sx of[-.13,.13]){const bow=new THREE.Mesh(new THREE.SphereGeometry(.13,7,6),bowMat);bow.scale.set(1,.72,.48);bow.position.set(sx,.2,M.l*.5+.2);g.add(bow);}
  const roofLights=[0xff3f52,0xffd557,0x62e992,0x9beaff];for(let k=0;k<8;k++){const a=k*Math.PI/4,bulb=new THREE.Mesh(new THREE.SphereGeometry(.075,6,5),new THREE.MeshBasicMaterial({color:roofLights[k%4]}));bulb.position.set(Math.cos(a)*.68,1.04,-.23+Math.sin(a)*.46);g.add(bulb);}
  const trailStyle=BOOST_STYLES[human?cfg.boost:0]||BOOST_STYLES[0];const fl=new THREE.Mesh(new THREE.ConeGeometry(0.4,2.2,8),new THREE.MeshBasicMaterial({color:human?trailStyle.color:accent,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false}));fl.rotation.x=-Math.PI/2;fl.position.set(0,-0.05,-2.8);fl.visible=false;g.add(fl);
  // Pequeños difusores traseros para resaltar la silueta al acelerar.
  for(const sx of[-0.36,0.36]){const fin=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.18,0.5),dark);fin.position.set(sx,-0.39,-M.l*0.38);g.add(fin);}
  const shadow=makeSoftShadow(2.4,3.8,0.68);
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  scene.add(g);
  const nameTag=makeNameTag(team);scene.add(nameTag);
  return {team,human,role,g,fl,shield,respawnShield:0,shadow,nameTag,playerName:'',model,p:new THREE.Vector3(),v:new THREE.Vector3(),yaw:0,pitch:0,roll:0,wall:null,landingSettle:0,turtleT:0,wallUp:new THREE.Vector3(0,1,0),wallForward:new THREE.Vector3(0,0,1),boost:33,ground:true,jumps:0,jt:0,flip:0,fdx:0,fdz:0,dead:0,color,
    in:{x:0,y:0,jump:false,boost:false,drift:false,roll:0},jprev:false,jumpHoldT:0,jumpHoldActive:false,turtle:false,recovering:false,waveDashPending:false,stats:{g:0,s:0,sv:0,d:0,a:0,pts:0,t:0},fAge:99,sp:new THREE.Vector3()};
}
function setCarAppearance(c,color,model){
  if(!c)return;let col=Number(color);if(!Number.isFinite(col))col=c.color;
  const mdl=Math.max(0,Math.min(MODELS.length-1,Math.trunc(Number(model)||0)));
  if(c.color===col&&c.model===mdl)return;
  const oldVisible=c.g.visible,name=c.playerName||'Jugador';
  const oldGroup=c.g;
  removeCar(c);oldGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m.dispose());}});
  const fresh=makeCar(c.team,c.human,c.role,col,mdl);
  c.g=fresh.g;c.fl=fresh.fl;c.shield=fresh.shield;c.shadow=fresh.shadow;c.nameTag=fresh.nameTag;c.color=col;c.model=mdl;
  c.g.position.copy(c.p);c.g.quaternion.copy(carQ(c));c.g.visible=oldVisible;
  c.playerName='';setCarName(c,name);
}
const quat=new THREE.Quaternion(),eul=new THREE.Euler(0,0,0,'YXZ');
const wallMat=new THREE.Matrix4(),wallRight=new THREE.Vector3();
function carQ(c){
  if(c.wall){const up=c.wallUp,forward=c.wallForward.clone().projectOnPlane(up).normalize();wallRight.crossVectors(up,forward).normalize();wallMat.makeBasis(wallRight,up,forward);return quat.setFromRotationMatrix(wallMat);}
  if(c.ground){const up=rampSurfaceNormal(c.p.x,c.p.z,new THREE.Vector3());if(up.y<0.999){const forward=new THREE.Vector3(Math.sin(c.yaw),0,Math.cos(c.yaw)).projectOnPlane(up).normalize(),right=new THREE.Vector3().crossVectors(up,forward).normalize();forward.crossVectors(right,up).normalize();wallMat.makeBasis(right,up,forward);return quat.setFromRotationMatrix(wallMat);}}
  eul.set(c.pitch,c.yaw,c.roll,'YXZ');return quat.setFromEuler(eul);
}
function carVerticalBounds(c){
  const M=MODELS[c.model]||MODELS[0],hx=Math.max(M.w*0.5,1.25)+0.08,hy=0.96,hz=M.l*0.5+0.35;
  const q=carQ(c).clone(),v=new THREE.Vector3();let min=Infinity,max=-Infinity;
  for(const x of[-hx,hx])for(const y of[-0.86,1.08])for(const z of[-hz,hz]){v.set(x,y,z).applyQuaternion(q);min=Math.min(min,v.y);max=Math.max(max,v.y);}
  return {floor:Math.max(0.7,-min+0.04),top:max};
}
function carFloorY(c){return rampSurfaceHeight(c.p.x,c.p.z)+carVerticalBounds(c).floor;}
// La gravedad hace girar el auto hacia la cara que esté apoyada en el piso.
// La altura mínima del centro de masa depende de la orientación y del tamaño.
function stepGroundTilt(c,dt){
  const epsilon=0.008,oldPitch=c.pitch,oldRoll=c.roll;
  c.pitch=oldPitch+epsilon;const p1=carFloorY(c);c.pitch=oldPitch-epsilon;const p0=carFloorY(c);c.pitch=oldPitch;
  c.roll=oldRoll+epsilon;const r1=carFloorY(c);c.roll=oldRoll-epsilon;const r0=carFloorY(c);c.roll=oldRoll;
  const dp=(p1-p0)/(2*epsilon),dr=(r1-r0)/(2*epsilon);
  const upright=Math.cos(c.pitch)*Math.cos(c.roll);
  // Nose/tail/side contacts are unstable: a small gravity torque breaks the false balance.
  const tipTorque=upright>-0.3&&upright<0.4?18:0;
  const pitchAngle=Math.atan2(Math.sin(c.pitch),Math.cos(c.pitch));
  const rollAngle=Math.atan2(Math.sin(c.roll),Math.cos(c.roll));
  const damping=Math.exp(-4.0*dt);
  c.groundPitchV=((c.groundPitchV||0)-dp*8.5*dt-Math.sign(pitchAngle)*tipTorque*dt)*damping;
  c.groundRollV=((c.groundRollV||0)-dr*8.5*dt-Math.sign(rollAngle)*tipTorque*dt)*damping;
  c.groundPitchV=Math.max(-6,Math.min(6,c.groundPitchV));c.groundRollV=Math.max(-6,Math.min(6,c.groundRollV));
  c.pitch+=c.groundPitchV*dt;c.roll+=c.groundRollV*dt;
  c.p.y=carFloorY(c);
  c.turtle=!!(c.human&&Math.cos(c.pitch)*Math.cos(c.roll)<0.4);
}
function landCar(c,impactSpeed){
  const upright=Math.cos(c.pitch)*Math.cos(c.roll);
  const upsideDown=upright<-0.35;
  const tip=Math.max(0,1-upright);
  c.p.y=carFloorY(c);
  c.landingSettle=0;
  c.fAge=99;c.flipResetLock=false;c.jumpHoldActive=false;c.jumpHoldT=0;c.mustyUntil=0;c.flickUntil=0;c.flickKind='';c.waveDashPending=false;
  let keep=Math.max(0.45,Math.min(0.92,0.94-Math.min(impactSpeed,24)*0.012-tip*0.17));
  // Recuperación con derrape: sólo al tocar de ruedas, con velocidad lateral y derrape sostenido.
  const sideways=Math.abs(c.v.x*Math.cos(c.yaw)-c.v.z*Math.sin(c.yaw));
  if(c.in.drift&&upright>0.75&&sideways>5&&impactSpeed>2){keep=Math.max(keep,0.94);if(performance.now()-(c.lastPowerslideRecovery||0)>1500){c.lastPowerslideRecovery=performance.now();award(c,'RECUPERACIÓN CON DERRAPE',10,'#9cecff');}}
  c.v.x*=keep;c.v.z*=keep;
  c.jumps=1;c.jt=0;c.recovering=false;
  c.turtle=!!(c.human&&upright<0.4);c.turtleT=0;
  const airDt=c.airTiltDt||0;
  c.groundPitchV=airDt?Math.max(-5,Math.min(5,(c.pitch-c.airOldPitch)/airDt))*0.35:0;
  c.groundRollV=airDt?Math.max(-5,Math.min(5,(c.roll-c.airOldRoll)/airDt))*0.35:0;
  if(c.turtle){c.ground=true;c.v.y=0;}
  else{
    const rebound=Math.min(5.5,impactSpeed*(upright>0.72?0.18:0.11));
    if(impactSpeed>5&&rebound>1.15){c.ground=false;c.v.y=rebound;}
    else{c.ground=true;c.v.y=0;}
  }
  if(effectsOn&&impactSpeed>3)dustBurst(c.p,impactSpeed);
  if(impactSpeed>6&&c.human){sfxThud(Math.min(1,impactSpeed/25)*0.6);rumble(70,0.18,Math.min(0.55,impactSpeed/35));}
}
function boostSpeedRatio(c){return Math.max(0,Math.min(1,(c.boostCarry||0)/1.35));}
function spendBoost(c,amount){const before=c.boost;c.boost=Math.max(0,c.boost-amount);if(before>0&&c.boost<=0)c.boostCarry=1.35;}
function attachWall(c,kind,fromUp){
  if(kind==='roof'){c.wall=null;c.ground=false;c.v.y=-Math.max(3,Math.abs(c.v.y)*0.25);return;}
  c.wall=kind;c.ground=false;
  if(kind==='x+'||kind==='x-'){c.wallUp.set(kind==='x+'?-1:1,0,0);c.p.x=kind==='x+'?W-1.25:-W+1.25;}
  else if(kind==='z+'||kind==='z-'){c.wallUp.set(0,0,kind==='z+'?-1:1);c.p.z=kind==='z+'?L-1.25:-L+1.25;}
  else {c.wall=null;c.ground=false;return;}
  const sp=Math.max(14,c.v.length());
  let fwd;
  if(fromUp){fwd=fromUp.clone();}
  else{
    // la velocidad que iba contra la pared se convierte en subida
    const into=Math.max(0,-c.v.dot(c.wallUp));
    const lat=c.v.clone().projectOnPlane(c.wallUp);
    fwd=lat.clone();fwd.y+=into*1.0+lat.length()*0.35+4;
  }
  fwd.projectOnPlane(c.wallUp);if(fwd.lengthSq()<0.01)fwd.set(0,1,0).projectOnPlane(c.wallUp);
  fwd.normalize();
  c.wallForward.copy(fwd);c.v.copy(fwd).multiplyScalar(sp);c.wallJump=false;c.wallT=0;
  c.p.y=Math.max(c.p.y,0.92);
}
function leaveWall(c,pos){
  const f=c.wallForward;if(Math.abs(f.x)+Math.abs(f.z)>0.05)c.yaw=Math.atan2(f.x,f.z);
  c.wall=null;c.pitch=0;c.roll=0;c.wallCool=0.6;
  if(pos==='ground'){c.ground=true;c.p.y=0.7;c.v.y=0;c.jumps=1;}else{c.ground=false;c.jumps=1;c.jt=0;}
}
function stepWallCar(c,dt){
  if(c.wall==='roof'){c.wall=null;c.ground=false;c.v.y=-Math.max(3,Math.abs(c.v.y)*0.25);return;}
  const i=c.in,jp=i.jump&&!c.jprev;c.jprev=i.jump;
  const dropRoof=c.wall==='roof'&&(jp||i.drift);
  if(jp||dropRoof){
    const wasRoof=c.wall==='roof',side=c.wallForward.clone();
    c.v.addScaledVector(c.wallUp,wasRoof?6:14);
    if(wasRoof){
      c.v.multiplyScalar(0.7);c.v.addScaledVector(side,16);
      if(i.boost&&c.boost>0){c.v.addScaledVector(side,9);spendBoost(c,10);}
      c.ceilingShotUntil=performance.now()+2500;award(c,'CEILING DROP',20,'#8eeaff');
      if(c.human)sfxWhoosh(1500,0.35,0.24);
    }
    if(!wasRoof&&i.y>0.45){c.v.addScaledVector(side,12);if(i.boost&&c.boost>0){c.v.addScaledVector(side,7);spendBoost(c,8);}award(c,'WALL DASH',20,'#ffbf66');if(c.human)sfxWhoosh(1200,0.3,0.2);}
    leaveWall(c,'air');c.jumps=1;c.jt=0;return;
  }
  c.wallT=(c.wallT||0)+dt;
  const turn=-i.x*2.2*dt,rot=new THREE.Quaternion().setFromAxisAngle(c.wallUp,turn);c.wallForward.applyQuaternion(rot).projectOnPlane(c.wallUp).normalize();
  const accel=i.boost&&c.boost>0;let speed=c.v.dot(c.wallForward);
  speed+=i.y*(accel?42:24)*dt;if(accel){spendBoost(c,33*dt);}
  if(Math.abs(i.y)<0.05)speed*=Math.exp(-1.1*dt);
  speed=Math.max(-18,Math.min(accel?52:32+14*boostSpeedRatio(c),speed));
  const grav=new THREE.Vector3(0,-G*0.6,0).projectOnPlane(c.wallUp);
  c.v.copy(c.wallForward).multiplyScalar(speed).addScaledVector(grav,dt);
  c.p.addScaledVector(c.v,dt);
  if(c.wall==='x+'||c.wall==='x-'){
    c.p.x=c.wall==='x+'?W-1.25:-W+1.25;
    if(c.p.y<=rampSurfaceHeight(c.p.x,c.p.z)+1.25&&c.v.y<=0){c.p.x+=c.wallUp.x*0.15;leaveWall(c,'air');c.v.y=Math.min(c.v.y,-1);}
    else if(c.p.y+carVerticalBounds(c).top>H-0.04){c.p.y=H-carVerticalBounds(c).top-0.04;leaveWall(c,'air');c.v.y=-Math.max(3,Math.abs(c.v.y)*0.25);}
    c.p.z=Math.max(-L+1.5,Math.min(L-1.5,c.p.z));
  }else if(c.wall==='z+'||c.wall==='z-'){
    c.p.z=c.wall==='z+'?L-1.25:-L+1.25;
    if(Math.abs(c.p.x)<GW+1){const zp=c.wall==='z+';leaveWall(c,'air');c.p.z=zp?L-1.5:-L+1.5;c.v.z+=zp?-4:4;}
    c.p.x=Math.max(-W+1.5,Math.min(W-1.5,c.p.x));
    if(c.p.y<=rampSurfaceHeight(c.p.x,c.p.z)+1.25&&c.v.y<=0){c.p.z+=c.wallUp.z*0.15;leaveWall(c,'air');c.v.y=Math.min(c.v.y,-1);}
    else if(c.p.y+carVerticalBounds(c).top>H-0.04){c.p.y=H-carVerticalBounds(c).top-0.04;leaveWall(c,'air');c.v.y=-Math.max(3,Math.abs(c.v.y)*0.25);}
  }else{
    leaveWall(c,'air');c.v.y=-Math.max(3,Math.abs(c.v.y)*0.25);
  }
  if(!c.wall){c.jumps=0;c.jt=0;c.wallForward.set(0,0,1);}else if(c.v.length()<2.5&&!accel&&c.wall!=='roof'&&c.wallT>0.4){leaveWall(c,'air');c.v.y=-4;}
  c.g.position.copy(c.p);c.g.quaternion.copy(carQ(c));
  if(c.shadow){const h=Math.max(0,c.p.y-0.7);c.shadow.position.set(c.p.x,0.075,c.p.z);c.shadow.scale.set(2.4+h*0.09,3.8+h*0.12,1);c.shadow.material.opacity=Math.max(0.06,0.68-h*0.018);}
  c.fl.visible=accel;if(accel)trail(c);
}

function fwdOf(c,o){o.set(Math.sin(c.yaw)*Math.cos(c.pitch),-Math.sin(c.pitch),Math.cos(c.yaw)*Math.cos(c.pitch));return o;}
// ---------- state
let score=[0,0],timeLeft=180,overtime=false,state='menu',stTimer=0,human=null,playerTeam=0,ballCam=true,muted=false,lastTouch=null;
let confetti=[];
let goalKmh=0;
let replayBuffer=[],replayFrames=[],replayClock=0,replayPos=0,goalReplayPending=false,goalTeam=0,replayScorer=-1,replayCamSide=1,replayCamLook=new THREE.Vector3(),replayCamReady=false;
const tv=new THREE.Vector3(),tv2=new THREE.Vector3(),tv3=new THREE.Vector3();
function spawnPos(c,i,n){
  const s=c.team===0?-1:1;const xs=n===1?[0]:n===2?[-10,10]:[-14,0,14];
  c.p.set(xs[i%xs.length]*(c.team?-1:1),0.7,s*(n===1?76:i===1?68:72));
  if(n===3)c.p.z=s*(i===1?84:62);
  c.v.set(0,0,0);c.yaw=c.team===0?0:Math.PI;c.pitch=c.roll=0;c.wall=null;c.landingSettle=0;c.turtleT=0;c.groundPitchV=0;c.groundRollV=0;c.airTiltDt=0;c.p.y=carFloorY(c);c.wallUp.set(0,1,0);c.ground=true;c.turtle=false;c.recovering=false;c.waveDashPending=false;c.waveDashT=0;c.jumps=0;c.flip=0;c.flipResetLock=false;c.jumpHoldActive=false;c.jumpHoldT=0;c.fAge=99;c.lastJumpTap=0;c.mustyUntil=0;c.pinchT=0;c.boost=33;c.boostCarry=0;c.supersonic=false;c.supersonicT=0;c.dead=0;c.respawnShield=0;if(c.shield)c.shield.visible=false;c.fly=0;c.g.visible=true;if(c.shadow)c.shadow.visible=true;
}
function newMatch(){
  cars.forEach(c=>removeCar(c));cars.length=0;chatSeen.clear();chatBotTimer=18+Math.random()*12;setChatOpen(false);$('chatLog').innerHTML='<div class="chat-line">Usá frases rápidas o escribí un mensaje.</div>';
  const n=cur.mode||1;
  // En partidos normales, el equipo del jugador se sortea al arrancar.
  // LAN mantiene a los dos humanos juntos en el equipo azul.
  playerTeam=(cur.lan||!cur.mode)?0:Math.floor(Math.random()*2);
  for(let t=0;t<2;t++)for(let i=0;i<n;i++){
    const isH=lanRole==='client'?t===0&&i===1:lanRole==='host'?t===0&&i===0:t===playerTeam&&i===0;
    const c=makeCar(t,isH,i,isH?cfg.color:(t===0?0x1e6bff:0xff8a1e),isH?cfg.model:Math.floor(Math.random()*MODELS.length));
    if(!isH){const nBots=Math.max(1,n-1),personaPool=progress.level<10?[0,1,3,4]:progress.level<20?[0,1,2,3,4]:[0,1,2,3,4,5];c.personaIndex=personaPool[(i+(t*2)+(progress.level>=20?Math.floor(Math.random()*personaPool.length):0))%personaPool.length];}
    setCarName(c,isH?playerName:(lanRole==='host'&&t===0&&i===1?'Amigo':BOT_PERSONAS[c.personaIndex||0].name+' '+(t===0?'Azul':'Naranja')));
    if(lanRole==='host'&&t===0&&i===1){c.remote=true;lanRemote=c;}cars.push(c);if(isH)human=c;
  }
  if(!cur.mode){// training: only player
    cars.forEach(c=>{if(!c.human)removeCar(c)});cars.splice(0,cars.length,human);
  }
  const dl=$('dif');dl.textContent=cur.lan?'LAN 2 vs 2 · dos bots':(cur.mode?'Bots: '+DIFF[cur.diff].n:'Entrenamiento')+' · EQUIPO '+(playerTeam===0?'AZUL':'NARANJA')+' · NIVEL '+progress.level;dl.style.color=cur.mode?DIFF_COL[cur.diff]:'#fff';
  score=[0,0];timeLeft=cur.mode?cur.dur:99999;overtime=false;
  pads.forEach(p=>{p.t=0;p.m.visible=true;p.ring.visible=true;p.core.visible=true;});
  kickoff();
}
function kickoff(){
  $('demoStatus').classList.add('hid');$('demoStatus').classList.remove('shield');replayBuffer=[];replayFrames=[];replayClock=0;goalReplayPending=false;
  const n=cur.mode||1;const cnt=[0,0];
  cars.forEach(c=>{spawnPos(c,cnt[c.team]++,n);});
  ball.p.set(0,BR+0.2,0);ball.v.set(0,0,0);ball.lastBackboard=0;ball.pinchAt=0;ball.pinchCar=null;ball.pinchType='';lastTouch=null;prevTouch=null;
  state='count';stTimer=3.2;countMsg('3');updateCamBadge();
}
// ---------- input
const keys={};let touchStick={x:0,y:0},tb={j:false,b:false,d:false,r:0};
let camYawOffset=0,camPitch=cameraAngle*Math.PI/180,camPointer=null,cameraModeTransitionUntil=0;
const camLookTarget=new THREE.Vector3(0,1,0);
function recenterCamera(){camYawOffset=0;camPitch=cameraAngle*Math.PI/180;cameraModeTransitionUntil=performance.now()+600;}
function toggleBallCam(){ballCam=!ballCam;recenterCamera();updateCamBadge();}
function updateCamBadge(){const e=$('camBadge');if(!e)return;e.textContent=ballCam?'CÁMARA · PELOTA':'CÁMARA · AUTO';e.classList.toggle('ball',ballCam);}
renderer.domElement.style.touchAction='none';
renderer.domElement.addEventListener('pointerdown',e=>{
  if(!human||state==='menu'||state==='result'||e.clientX<innerWidth*0.40)return;
  camPointer={id:e.pointerId,x:e.clientX,y:e.clientY};
  renderer.domElement.setPointerCapture(e.pointerId);e.preventDefault();
},{passive:false});
renderer.domElement.addEventListener('pointermove',e=>{
  if(!camPointer||camPointer.id!==e.pointerId)return;
  const dx=e.clientX-camPointer.x,dy=e.clientY-camPointer.y;camPointer.x=e.clientX;camPointer.y=e.clientY;
  camYawOffset+=dx*0.007*cameraSensitivity;camPitch=Math.max(-0.04,Math.min(1.12,camPitch-dy*0.006*cameraSensitivity));e.preventDefault();
},{passive:false});
const endCam=e=>{if(camPointer&&camPointer.id===e.pointerId)camPointer=null;};
renderer.domElement.addEventListener('pointerup',endCam);renderer.domElement.addEventListener('pointercancel',endCam);
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;keys[e.code]=true;if(e.code==='KeyC')toggleBallCam();if(e.code==='KeyM'){muted=!muted;updateAudioGains();}if(e.code==='KeyR'&&cur.training)resetTraining();if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;});
const st=$('stick'),kn=$('knob');let sid=null;
function stickMove(e){const r=st.getBoundingClientRect();let dx=(e.clientX-(r.left+70))/50,dy=(e.clientY-(r.top+70))/50;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}
  touchStick.x=dx;touchStick.y=-dy;kn.style.left=45+dx*40+'px';kn.style.top=45+dy*40+'px';}
st.addEventListener('pointerdown',e=>{sid=e.pointerId;st.setPointerCapture(sid);stickMove(e);audioInit();});
st.addEventListener('pointermove',e=>{if(e.pointerId===sid)stickMove(e);});
const endS=e=>{if(e.pointerId===sid){sid=null;touchStick.x=touchStick.y=0;kn.style.left='45px';kn.style.top='45px';}};
st.addEventListener('pointerup',endS);st.addEventListener('pointercancel',endS);st.addEventListener('lostpointercapture',endS);
addEventListener('blur',()=>{sid=null;touchStick.x=touchStick.y=0;kn.style.left='45px';kn.style.top='45px';tb.j=tb.b=tb.d=false;tb.r=0;Object.keys(keys).forEach(k=>keys[k]=false);});
function hold(id,f){const b=$(id),active=new Set();b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();active.add(e.pointerId);b.setPointerCapture(e.pointerId);f(true);audioInit();});const u=e=>{if(active.delete(e.pointerId))f(active.size>0);};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('lostpointercapture',u);}
hold('bj',v=>tb.j=v);hold('bb',v=>tb.b=v);hold('bd',v=>tb.d=v);hold('br',v=>tb.r=v?1:0);
$('bc').addEventListener('pointerdown',()=>toggleBallCam());
// ---------- Mandos: mapeo estándar de PS4/PS5, Xbox y compatibles HID
// Botón inferior salta, derecho turbo, izquierdo derrape, superior cambia cámara; gatillos aceleran/frenan, bumpers hacen air-roll.
function getPad(){
  const pads=navigator.getGamepads?navigator.getGamepads():[];let fallback=null;
  for(const g of pads){if(!g||!g.connected)continue;if(g.mapping==='standard')return g;if(!fallback)fallback=g;}
  return fallback;
}
const dz=v=>{v=Number(v)||0;return Math.abs(v)<0.16?0:(Math.sign(v)*(Math.abs(v)-0.16)/0.84);};
const padPrev={};let padCamLast=0;
function padPressed(gp,n){return !!(gp.buttons[n]&&(gp.buttons[n].pressed||(gp.buttons[n].value||0)>0.55));}
function padValue(gp,n){const b=gp.buttons[n];return b?Math.max(Number(b.value)||0,b.pressed?1:0):0;}
function padEdge(gp,n){const p=padPressed(gp,n),key=(typeof gp.index==='number'?gp.index:0)+':'+n,r=p&&!padPrev[key];padPrev[key]=p;return r;}
function readHuman(){
  const i=human.in;
  let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),y=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
  x+=touchStick.x;y+=touchStick.y;
  const gp=getPad();let gj=false,gb=false,gd=false,gr=0;
  if(gp){
    const axis=n=>dz(gp.axes&&gp.axes[n]);
    x+=axis(0)+(padPressed(gp,15)?1:0)-(padPressed(gp,14)?1:0);
    const air=!human.ground&&!human.wall;
    y+=padValue(gp,7)-padValue(gp,6)+(padPressed(gp,12)?1:0)-(padPressed(gp,13)?1:0);
    if(air)y+=-axis(1);
    gj=padPressed(gp,0);gb=padPressed(gp,1);gd=padPressed(gp,2);
    gr=(padPressed(gp,5)?1:0)-(padPressed(gp,4)?1:0);
    if(padEdge(gp,3))toggleBallCam();
    if(padEdge(gp,11))recenterCamera();
    if(padEdge(gp,9)||padEdge(gp,8))togglePause();
    // Stick derecho: orbita la cámara, además del control táctil de arrastre.
    const now=performance.now(),camDt=padCamLast?Math.min(0.04,(now-padCamLast)/1000):0;padCamLast=now;
    const rx=axis(2),ry=axis(3);if(camDt&&(Math.abs(rx)+Math.abs(ry)>0.16)){camYawOffset+=rx*1.9*cameraSensitivity*camDt;camPitch=Math.max(-0.04,Math.min(1.12,camPitch-ry*1.5*cameraSensitivity*camDt));}
  }else{padCamLast=0;}
  i.x=Math.max(-1,Math.min(1,x));i.y=Math.max(-1,Math.min(1,y));
  i.jump=!!(keys.Space||tb.j||gj);i.boost=!!(keys.ShiftLeft||keys.ShiftRight||tb.b||gb);i.drift=!!(keys.ControlLeft||keys.ControlRight||tb.d||gd);
  i.roll=(keys.KeyE?1:0)-(keys.KeyQ?1:0)+tb.r+gr;
}
// navegación del menú con el mando de juego conectado
let menuFocus=0,menuPrev={};
function menuBtns(){return [...document.querySelectorAll('#menu button, #rs button')].filter(b=>b.offsetParent!==null);}
function menuPad(){
  if(state!=='menu'&&state!=='mapVote'&&state!=='result'&&state!=='paused')return;const gp=getPad();if(!gp)return;
  if(state==='paused'&&(padEdge(gp,9)||padEdge(gp,8))){closePause();return;}
  const e=(k,v)=>{const r=v&&!menuPrev[k];menuPrev[k]=v;return r;};
  const up=e('u',padPressed(gp,12)||(Number(gp.axes&&gp.axes[1])||0)<-0.58);
  const dn=e('d',padPressed(gp,13)||(Number(gp.axes&&gp.axes[1])||0)>0.58);
  const lf=e('l',padPressed(gp,14)||(Number(gp.axes&&gp.axes[0])||0)<-0.58);
  const rt=e('r',padPressed(gp,15)||(Number(gp.axes&&gp.axes[0])||0)>0.58);
  const ok=e('x',padPressed(gp,0));
  const bk=e('o',padPressed(gp,1));
  const l=menuBtns();if(!l.length)return;
  if(menuFocus>=l.length)menuFocus=0;
  if(up||lf)menuFocus=(menuFocus+l.length-1)%l.length;
  if(dn||rt)menuFocus=(menuFocus+1)%l.length;
  l.forEach((b,k)=>b.classList.toggle('padf',k===menuFocus));
  if(ok){audioInit();l[menuFocus].click();menuFocus=0;}
  if(bk&&state==='result'){$('rmn').click();menuFocus=0;}
  else if(bk&&state==='paused'&&!document.querySelector('#menu .panel:not(.hid) .back')){closePause();menuFocus=0;}
  else if(bk){const back=document.querySelector('#menu .panel:not(.hid) .back');if(back){back.click();menuFocus=0;}}
}
addEventListener('gamepadconnected',e=>{padCamLast=0;if(state==='menu')$('res').textContent='Mando conectado: stick/D-pad para moverte, X/A elegir, O/B volver; R3 recentra cámara';});
addEventListener('gamepaddisconnected',()=>{padCamLast=0;for(const k of Object.keys(padPrev))delete padPrev[k];if(state==='menu'&&!getPad())$('res').textContent='Mando desconectado; podés seguir con controles táctiles.';});
// ---------- bots
const DIFF=[
 {n:'Fácil',  thr:0.62,boost:0.25,react:0.30,err:0.30,hor:0.0,jump:0.15,demo:0,   shoot:0,   spd:19,pads:0.4},
 {n:'Normal', thr:0.82,boost:0.55,react:0.18,err:0.15,hor:0.6,jump:0.45,demo:0,   shoot:0.4, spd:23,pads:0.7},
 {n:'Difícil',thr:0.95,boost:0.85,react:0.09,err:0.06,hor:1.2,jump:0.8, demo:0.35,shoot:0.8, spd:27,pads:1},
 {n:'Extremo',thr:1.0, boost:1.0, react:0.035,err:0.0,hor:2.0,jump:1.0,demo:0.65,shoot:1.0,spd:36,pads:1},
 {n:'Hyper',thr:1.0,boost:1.0,react:0.018,err:0.0,hor:2.8,jump:1.0,demo:0.85,shoot:1.0,spd:42,pads:1},
 {n:'Tryhard',thr:1.0,boost:1.0,react:0.014,err:0.0,hor:3.4,jump:1.0,demo:0.92,shoot:1.0,spd:45,pads:1},
 {n:'Campeón',thr:1.0,boost:1.0,react:0.010,err:0.0,hor:3.8,jump:1.0,demo:0.96,shoot:1.0,spd:47,pads:1},
 {n:'Leyenda',thr:1.0,boost:1.0,react:0.007,err:0.0,hor:4.2,jump:1.0,demo:1.0,shoot:1.0,spd:49,pads:1},
 {n:'Hyper Tryhard',thr:1.0,boost:1.0,react:0.005,err:0.0,hor:4.6,jump:1.0,demo:1.0,shoot:1.0,spd:51,pads:1}];
const DIFF_COL=['#7dff9a','#7ad0ff','#ffb347','#ff4d4d','#dc70ff','#ff68c9','#f63838','#ffd24a','#60ffb2'];
const BOT_PERSONAS=[{name:'Cazagoles',role:'striker',thr:1.08,boost:1.1,react:1.04,err:.92,hor:1.05,jump:1.05,demo:.85},{name:'Arquero',role:'keeper',thr:.91,boost:.93,react:1.08,err:.85,hor:1.28,jump:1.2,demo:.35},{name:'Demoledor',role:'demo',thr:1.06,boost:1.12,react:.96,err:1.1,hor:1.08,jump:.95,demo:1.55},{name:'Técnico',role:'tactician',thr:.97,boost:1.02,react:.90,err:.70,hor:1.18,jump:1.16,demo:.55},{name:'Caótico',role:'chaos',thr:1.15,boost:.9,react:1.35,err:1.65,hor:.88,jump:1.35,demo:.7},{name:'Tryhard',role:'tryhard',thr:1.12,boost:1.18,react:.78,err:.58,hor:1.2,jump:1.3,demo:1.12}];
// Predicción de la pelota: simula rebotes en piso, paredes y techo hasta 2 segundos
let ballPath=[],pathT=0;
function predictBall(){
  const out=[];let px=ball.p.x,py=ball.p.y,pz=ball.p.z,vx=ball.v.x,vy=ball.v.y,vz=ball.v.z;const h=0.05;
  for(let k=1;k<=40;k++){
    vy-=G*0.72*h;const dr=1-0.012*h;vx*=dr;vy*=dr;vz*=dr;
    px+=vx*h;py+=vy*h;pz+=vz*h;
    if(py<BR){py=BR;if(vy<0)vy*=-0.72;if(Math.abs(vy)<1.3)vy=0;vx*=0.99;vz*=0.99;}
    if(py>H-BR){py=H-BR;if(vy>0)vy*=-0.72;}
    if(Math.abs(px)>W-BR){px=Math.sign(px)*(W-BR);vx*=-0.72;}
    if(Math.abs(pz)>L-BR&&!(Math.abs(px)<GW-0.8&&py<GH-BR)){pz=Math.sign(pz)*(L-BR);vz*=-0.72;}
    out.push({x:px,y:py,z:pz,t:k*h});
  }
  ballPath=out;
}
// Beginner indicators: cyan ball trajectory, green projected landing point, yellow target in rival goal.
const beginnerAssistGroup=new THREE.Group();scene.add(beginnerAssistGroup);
const beginnerPathPositions=new Float32Array(40*3),beginnerPathGeo=new THREE.BufferGeometry();beginnerPathGeo.setAttribute('position',new THREE.BufferAttribute(beginnerPathPositions,3));beginnerPathGeo.setDrawRange(0,0);
const beginnerPathLine=new THREE.Line(beginnerPathGeo,new THREE.LineBasicMaterial({color:0x6be8ff,transparent:true,opacity:.93,depthTest:false}));beginnerPathLine.frustumCulled=false;beginnerAssistGroup.add(beginnerPathLine);
const beginnerLanding=new THREE.Mesh(new THREE.TorusGeometry(1.65,.16,7,28),new THREE.MeshBasicMaterial({color:0x4bffc0,depthTest:false}));beginnerLanding.rotation.x=-Math.PI/2;beginnerLanding.position.y=.2;beginnerAssistGroup.add(beginnerLanding);
const beginnerLandingDot=new THREE.Mesh(new THREE.SphereGeometry(.38,10,8),new THREE.MeshBasicMaterial({color:0x72ffd0,depthTest:false}));beginnerAssistGroup.add(beginnerLandingDot);
const beginnerDirectionArrow=new THREE.Mesh(new THREE.ConeGeometry(.72,1.9,9),new THREE.MeshBasicMaterial({color:0xa2f6ff,depthTest:false}));beginnerAssistGroup.add(beginnerDirectionArrow);
const beginnerGoal=new THREE.Mesh(new THREE.TorusGeometry(3.1,.26,7,32),new THREE.MeshBasicMaterial({color:0xffd74d,depthTest:false}));beginnerAssistGroup.add(beginnerGoal);
const beginnerGoalDot=new THREE.Mesh(new THREE.SphereGeometry(.6,10,8),new THREE.MeshBasicMaterial({color:0xfff0a0,depthTest:false}));beginnerAssistGroup.add(beginnerGoalDot);
const beginnerAimPos=new Float32Array(6),beginnerAimGeo=new THREE.BufferGeometry();beginnerAimGeo.setAttribute('position',new THREE.BufferAttribute(beginnerAimPos,3));const beginnerAimLine=new THREE.Line(beginnerAimGeo,new THREE.LineDashedMaterial({color:0xffd74d,dashSize:2,gapSize:1.2,transparent:true,opacity:.88,depthTest:false}));beginnerAimLine.frustumCulled=false;beginnerAssistGroup.add(beginnerAimLine);
function updateBeginnerAssist(dt){
 const active=beginnerMode&&human&&human.dead<=0&&['play','count'].includes(state);beginnerAssistGroup.visible=!!active;const hint=$('beginnerHint');if(hint)hint.classList.toggle('hid',!active);if(!active)return;
 beginnerAssistClock-=dt;if(beginnerAssistClock<=0){beginnerAssistClock=.1;predictBall();}
 const n=Math.min(40,ballPath.length);for(let i=0;i<n;i++){const q=ballPath[i];beginnerPathPositions[i*3]=q.x;beginnerPathPositions[i*3+1]=q.y+.3;beginnerPathPositions[i*3+2]=q.z;}beginnerPathGeo.attributes.position.needsUpdate=true;beginnerPathGeo.setDrawRange(0,n);if(n>1){const prev=ballPath[n-2],last=ballPath[n-1],dir=new THREE.Vector3(last.x-prev.x,last.y-prev.y,last.z-prev.z);if(dir.lengthSq()>0.001){dir.normalize();beginnerDirectionArrow.visible=true;beginnerDirectionArrow.position.set(last.x,last.y+.3,last.z);beginnerDirectionArrow.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);}else beginnerDirectionArrow.visible=false;}else beginnerDirectionArrow.visible=false;
 let landed=null;
 if(ball.p.y>BR+.4||ball.v.y>1){let px=ball.p.x,py=ball.p.y,pz=ball.p.z,vx=ball.v.x,vy=ball.v.y,vz=ball.v.z;const h=.05;for(let k=0;k<160;k++){vy-=G*.72*h;const dr=1-.012*h;vx*=dr;vy*=dr;vz*=dr;px+=vx*h;py+=vy*h;pz+=vz*h;if(py<=BR){landed={x:px,z:pz};break;}if(py>H-BR){py=H-BR;if(vy>0)vy*=-.72;}if(Math.abs(px)>W-BR){px=Math.sign(px)*(W-BR);vx*=-.72;}if(Math.abs(pz)>L-BR&&!(Math.abs(px)<GW-.8&&py<GH-BR)){pz=Math.sign(pz)*(L-BR);vz*=-.72;}}}
 else landed={x:ball.p.x,z:ball.p.z};
 beginnerLanding.visible=!!landed;beginnerLandingDot.visible=!!landed;if(landed){beginnerLanding.position.set(landed.x,.2,landed.z);beginnerLandingDot.position.set(landed.x,.38,landed.z);}
 const forward=human.team===0?1:-1,gz=forward*(L-1),gx=clampN(-ball.p.x*.3,-GW*.6,GW*.6);beginnerGoal.position.set(gx,GH*.38,gz);beginnerGoalDot.position.set(gx,GH*.38,gz);const start=ball.p.clone();start.y+=.7;beginnerAimPos.set([start.x,start.y,start.z,gx,GH*.38,gz]);beginnerAimGeo.attributes.position.needsUpdate=true;beginnerAimLine.computeLineDistances();
 if(hint){const d=Math.hypot(ball.p.x-human.p.x,ball.p.z-human.p.z);hint.textContent=ball.p.y>BR+2?'Flecha y línea celestes: hacia dónde vuela · aro verde: dónde puede caer.':d>9?'Acercate a la pelota y apuntá al aro amarillo del arco rival.':'Saltá o usá TURBO para pegarle y dirigirla al aro amarillo.';}
}
function pickIntercept(c,d){
  const n=Math.max(1,Math.floor(d.hor*20));let best=null,bs=1e9;
  for(let k=0;k<Math.min(n,ballPath.length);k++){
    const q=ballPath[k];
    if(q.y>(d.jump>=0.8?14:6))continue;
    const ct=Math.max(0,Math.hypot(q.x-c.p.x,q.z-c.p.z)-2.5)/d.spd;
    const slack=ct-q.t;
    if(slack<=0.05)return q;
    if(slack<bs){bs=slack;best=q;}
  }
  return best||{x:ball.p.x,y:ball.p.y,z:ball.p.z,t:0};
}
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function botAI(c,dt){
  const base=DIFF[cur.diff]||DIFF[1],persona=BOT_PERSONAS[c.personaIndex||0],d={...base};for(const key of ['thr','boost','err','hor','jump','demo','shoot','spd','pads'])if(persona[key]!=null)d[key]=Math.max(0,Math.min(key==='err'?1.7:key==='spd'?56:key==='hor'?5:2.5,d[key]*persona[key]));d.react=Math.max(.004,d.react*(persona.react||1));const i=c.in;
  const own=c.team===0?-1:1,dir=-own;
  const sp=Math.hypot(c.v.x,c.v.z);
  const hdist=Math.hypot(ball.p.x-c.p.x,ball.p.z-c.p.z);
  // ---- decisión (cada "react" segundos)
  c.think=(c.think||0)-dt;
  if(c.think<=0){
    c.think=d.react*(0.7+Math.random()*0.6);
    c.aimErr=(Math.random()-0.5)*2*d.err;
    // Rol por distancia: uno presiona; los demás cubren y apoyan.
    const tt=o=>Math.hypot(ball.p.x-o.p.x,ball.p.z-o.p.z)/d.spd+((o.p.z-ball.p.z)*dir>3?1.2:0);
    let rank=0;const mt=tt(c);
    for(const m of cars){if(m!==c&&m.team===c.team&&m.dead<=0&&tt(m)<mt)rank++;}
    if(persona.role==='striker'||persona.role==='tryhard')rank=Math.max(0,rank-1);
    // Detecta un tiro que cruza el área y calcula el punto de bloqueo antes del arco.
    let danger=false,threat=null,saveQ=null;
    for(const q of ballPath){
      if(q.z*own>L-30&&Math.abs(q.x)<GW+8){danger=true;if(!threat||q.z*own>threat.z*own)threat=q;}
      if(ball.v.z*own>3&&q.z*own>=L-17&&q.z*own<=L+GD+BR&&Math.abs(q.x)<GW+3&&q.y<GH+3){
        if(!saveQ||q.t<saveQ.t)saveQ=q;
      }
    }
    if(persona.role==='keeper'&&!danger)rank=Math.max(1,rank);
    c.rank=rank;c.tBoost=false;c.attack=false;c.demo=false;c.saveMode=false;c.saveQ=null;
    const nowMs=performance.now();
    if(c.demoTarget&&(c.demoTarget.dead>0||c.demoTarget.team===c.team||nowMs>(c.demoUntil||0)||Math.hypot(c.demoTarget.p.x-c.p.x,c.demoTarget.p.z-c.p.z)>48))c.demoTarget=null;
    const q=pickIntercept(c,d);
    let tx,tz,sx,sz;
    const offense=()=>{
      // Apuntar al arco rival, con margen respecto del poste; colocarse detrás de la pelota.
      const gx=clampN(-q.x*0.30,-GW*0.48,GW*0.48);
      sx=gx-q.x;sz=dir*L-q.z;const sl=Math.hypot(sx,sz)||1;sx/=sl;sz/=sl;
      // Atacar el punto de intercepción desde atrás: no apuntar al centro de la pelota,
      // así el auto llega por el lado correcto y no se frena antes del contacto.
      tx=q.x-sx*(BR+3.8);tz=q.z-sz*(BR+3.8);
      c.attack=hdist<15;c.tBoost=sp<52&&c.boost>3;c.ty=q.y;
    };
    // El bot mejor ubicado para la intercepción cubre un tiro aun si es el único bot del equipo.
    let keeper=null;
    if(saveQ){
      let best=Infinity;
      for(const m of cars){
        if(m.team!==c.team||m.dead>0||m.human||m.remote)continue;
        const cost=Math.hypot(m.p.x-saveQ.x,m.p.z-saveQ.z);
        if(cost<best){best=cost;keeper=m;}
      }
    }
    if(danger&&saveQ&&keeper===c){
      tx=clampN(saveQ.x,-GW+2,GW-2);tz=clampN(saveQ.z,-L+4,L-4);
      c.saveMode=true;c.saveQ={x:saveQ.x,y:saveQ.y,z:saveQ.z,t:saveQ.t};
      c.aimErr=0;c.tBoost=sp<42&&c.boost>6&&Math.hypot(tx-c.p.x,tz-c.p.z)>5;
    }else if(danger){
      // Quien llega primero despeja; sus compañeros protegen el centro de su arco.
      const emergency=rank===0||hdist<11;
      if(emergency){
        const clearQ=threat||q;
        const side=clearQ.x>=0?1:-1; // despeje hacia la banda más cercana
        sx=side*0.72;sz=dir*0.70;
        tx=clearQ.x-sx*(BR+3.8);tz=clearQ.z-sz*(BR+3.8);
        c.attack=hdist<14;
        c.tBoost=sp<35&&c.boost>8;c.ty=clearQ.y;
      }else{
        // El segundo bot hace de arquero: se alinea con el tiro previsto y no abandona el arco.
        const target=saveQ||threat||q;
        tx=clampN(target.x,-GW+2,GW-2);tz=own*(L-17);
        c.saveMode=false;c.saveQ=null;
        c.tBoost=sp<35&&c.boost>6&&Math.hypot(tx-c.p.x,tz-c.p.z)>5;
      }
    }else if(rank===0){
      offense();
    }else if(rank===1){
      // Apoyo detrás de la jugada para recibir un rebote o cubrir un contraataque.
      tx=clampN(ball.p.x*0.62,-W+9,W-9);
      tz=clampN(ball.p.z+own*19,-L+12,L-12);
    }else{
      // Último hombre: mantenerse entre la pelota y el arco propio.
      tx=clampN(ball.p.x*0.38,-GW+4,GW-4);tz=own*(L-17);
    }
    // Al quedar alineado detrás, atravesar el punto de contacto en vez de
    // quedarse girando alrededor del punto de preparación.
    if(c.attack&&sx!==undefined&&sz!==undefined){
      const dxq=q.x-c.p.x,dzq=q.z-c.p.z;
      const ahead=dxq*sx+dzq*sz,sideways=Math.abs(dxq*sz-dzq*sx);
      if(ahead>0&&ahead<13&&sideways<4.5){tx=q.x+sx*4;tz=q.z+sz*4;}
    }
    // Si el bot está delante de la pelota, rodearla por un costado en lugar
    // de atravesarla en dirección a su propio arco.
    if(!c.saveMode&&(rank===0||danger&&hdist<11)&&(c.p.z-ball.p.z)*dir>4&&hdist<14){
      const side=c.p.x>=ball.p.x?1:-1;
      tx=ball.p.x+side*(BR+5);tz=ball.p.z+own*(BR+5);
      c.attack=false;c.tBoost=sp<25&&c.boost>8;
    }
    // Los bots de mayor nivel pueden intentar una demolición, pero abandonan si hay peligro en su arco.
    if(!danger&&!c.demoTarget&&d.demo>0&&c.boost>16&&rank>0&&Math.random()<d.demo*0.22){
      let target=null,td=42;
      for(const enemy of cars){if(enemy.team===c.team||enemy.dead>0)continue;const ed=Math.hypot(enemy.p.x-c.p.x,enemy.p.z-c.p.z);if(ed<td){td=ed;target=enemy;}}
      if(target){c.demoTarget=target;c.demoUntil=nowMs+1700+Math.random()*1200;}
    }
    if(!danger&&c.demoTarget){
      const target=c.demoTarget,lead=0.22;
      tx=target.p.x+target.v.x*lead;tz=target.p.z+target.v.z*lead;
      c.demo=true;c.attack=false;c.tBoost=true;
    }
    // Buscar recarga sólo si no hay peligro inmediato ni una jugada de ataque cercana.
    if(!c.demo&&!danger&&c.boost<28&&(rank>0||hdist>30)){
      let bd=1e9,bp=null;
      for(const p of pads){if(p.t>0)continue;const dd=Math.hypot(p.x-c.p.x,p.z-c.p.z)-(p.big?10:0);if(dd<bd){bd=dd;bp=p;}}
      if(bp&&bd<48){tx=bp.x;tz=bp.z;c.attack=false;c.tBoost=false;}
    }
    c.shootX=sx||0;c.shootZ=sz||dir;
    c.tx=clampN(tx,-W+4,W-4);c.tz=clampN(tz,-L+4,L-4);
  }
  if(c.tx===undefined){c.tx=0;c.tz=0;}
  const dx=c.tx-c.p.x,dz=c.tz-c.p.z,tdist=Math.hypot(dx,dz);
  const da=wrapA(Math.atan2(dx,dz)+(c.aimErr||0)-c.yaw);
  const faceBall=Math.abs(wrapA(Math.atan2(ball.p.x-c.p.x,ball.p.z-c.p.z)-c.yaw))<0.5;
  i.jump=false;i.roll=0;
  if(c.ground){
    c.aerial=false;
    i.x=clampN(-da*2.6,-1,1);
    let thr=d.thr;
    // Sharp turns slow down instead of overshooting the interception point.
    if(Math.abs(da)>1.35)thr*=0.25;
    else if(Math.abs(da)>0.8)thr*=0.62;
    if(tdist<5&&!c.attack&&!c.demo){thr=sp>7?-0.6:0.15;}
    else if(tdist<8&&c.attack&&Math.abs(da)<0.45&&sp>32)thr*=0.65;
    i.y=thr;
    i.drift=Math.abs(da)>0.75&&sp>13&&d.jump>0.4;
    i.boost=!!(c.tBoost&&c.boost>4&&Math.abs(da)<0.22&&(tdist>9||c.attack||c.demo)&&sp<46&&Math.random()<0.4+0.6*d.boost);
    c.jt2=(c.jt2||0)-dt;
    if(c.jt2<=0&&state==='play'){
      // El arquero salta con la trayectoria de tiro, aunque no sea el bot más cercano a la pelota.
      if(c.saveMode&&c.saveQ&&c.saveQ.t>0.04&&c.saveQ.t<1.05&&Math.abs(c.p.x-c.saveQ.x)<7&&Math.abs(c.p.z-c.saveQ.z)<10&&c.saveQ.y>2.4&&c.saveQ.y<GH+4){
        i.jump=true;c.jt2=0.9;c.aerial=true;c.botFlip=false;
      }else if(c.attack&&hdist<7.5&&faceBall&&Math.abs(da)<0.42&&ball.p.y<5.5&&Math.random()<(d.n==='Extremo'?0.18:d.jump*0.5)){i.jump=true;c.jt2=1;c.botFlip=true;}
      else if(c.rank===0&&ball.p.y>=5&&ball.p.y<13&&hdist<14&&Math.abs(da)<0.35&&d.jump>=0.8&&c.boost>25&&faceBall){i.jump=true;c.jt2=1.5;c.aerial=true;c.botFlip=false;}
    }
  }else{
    i.drift=false;
    if(c.wall){
      const toTarget=tv.copy(new THREE.Vector3(c.tx-c.p.x,0,c.tz-c.p.z)).projectOnPlane(c.wallUp);
      const forward=c.wallForward.clone().projectOnPlane(c.wallUp).normalize();
      let angle=0;if(toTarget.lengthSq()>0.5){toTarget.normalize();angle=Math.atan2(new THREE.Vector3().crossVectors(forward,toTarget).dot(c.wallUp),forward.dot(toTarget));}
      i.x=clampN(-angle*2.2,-1,1);i.y=clampN(tdist/8,0.35,1);
      i.boost=c.boost>5&&tdist>8;
      if(c.attack&&hdist<6&&ball.p.y>4){i.jump=true;i.y=1;c.aerial=true;}
      else c.aerial=false;
      return;
    }
    i.x=clampN(-da*2,-1,1);
    const pw=c.pitch-2*Math.PI*Math.round(c.pitch/(2*Math.PI));
    if(c.aerial){
      const hd=Math.max(1,hdist),desired=Math.atan2(ball.p.y-c.p.y,hd);
      const err=-desired-pw;i.y=clampN(err*3,-1,1);
      i.boost=!!(c.boost>3&&Math.abs(err)<0.5&&c.jt>0.15);
    }else{i.y=clampN(-pw*3,-1,1);i.boost=false;}
    if(c.botFlip&&c.jumps>0&&c.jt>0.1&&c.jt<0.6&&c.flip<=0&&hdist<10){i.jump=true;i.y=1;i.x=0;c.botFlip=false;}
  }
  // recuperarse si queda trabado
  if(c.stuck){i.y=-1;i.x=Math.random()<0.5?1:-1;i.boost=false;}
  c.stuckT=(c.stuckT||0)+dt;
  if(c.stuckT>1){c.stuck=sp<3&&c.ground&&state==='play'&&tdist>6&&Math.abs(da)<0.5;c.stuckT=0;}
}
// ---------- physics
function stepCar(c,dt){
  const i=c.in;
  if(c.dead>0){c.dead-=dt;c.g.visible=false;if(c.shadow)c.shadow.visible=false;if(c.human){const status=$('demoStatus');status.textContent='DEMOLIDO · reaparecés en '+Math.max(0,c.dead).toFixed(1)+' s';status.classList.remove('hid','shield');}if(c.dead<=0){const k=cars.filter(o=>o.team===c.team).indexOf(c);spawnPos(c,k,cur.mode||1);c.respawnShield=1.5;if(c.human){const status=$('demoStatus');status.textContent='¡REAPARECISTE! ESCUDO 1.5 s';status.classList.remove('hid');status.classList.add('shield');}}return;}
  if(c.respawnShield>0){c.respawnShield=Math.max(0,c.respawnShield-dt);if(c.shield){c.shield.visible=true;c.shield.material.opacity=0.2+0.2*(0.5+0.5*Math.sin(performance.now()*0.018));}if(c.human){const status=$('demoStatus');status.textContent='ESCUDO · '+c.respawnShield.toFixed(1)+' s';status.classList.remove('hid');status.classList.add('shield');}}else if(c.shield)c.shield.visible=false;
  if(c.human&&c.respawnShield<=0&&$('demoStatus').classList.contains('shield'))$('demoStatus').classList.add('hid');
  c.boostCarry=Math.max(0,(c.boostCarry||0)-dt);
  if(c.wall){stepWallCar(c,dt);return;}
  const accel=i.boost&&c.boost>0;
  c.jprev=c.jprev||false;const jp=i.jump&&!c.jprev;c.jprev=i.jump;
  if(c.ground){
    if(c.turtle){
      c.v.x*=Math.exp(-2.8*dt);c.v.z*=Math.exp(-2.8*dt);c.v.y=0;
      c.jumps=1;c.jt=0;c.flip=0;
      if(jp){
        c.ground=false;c.turtle=false;c.recovering=true;c.v.y=10.5;c.p.y=carFloorY(c)+0.05;c.jt=0;c.jumps=0;c.fAge=99;
        if(c.human)sfxWhoosh(760,0.24,0.18);
      }
      if(c.ground)stepGroundTilt(c,dt);
      c.g.position.copy(c.p);c.g.quaternion.copy(carQ(c));
      if(c.shadow){c.shadow.position.set(c.p.x,0.075,c.p.z);c.shadow.material.opacity=0.68;}
      c.fl.visible=false;return;
    }
    const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw);
    let vf=c.v.x*fx+c.v.z*fz,vr=c.v.x*rx+c.v.z*rz;
    const rampStep=0.2,gradeX=(rampSurfaceHeight(c.p.x+rampStep,c.p.z)-rampSurfaceHeight(c.p.x-rampStep,c.p.z))/(2*rampStep),gradeZ=(rampSurfaceHeight(c.p.x,c.p.z+rampStep)-rampSurfaceHeight(c.p.x,c.p.z-rampStep))/(2*rampStep);
    let th=i.y;
    if(th*vf<0)vf+=th*55*dt;else vf+=th*24*dt;
    if(Math.abs(th)<0.05)vf*=Math.exp(-0.9*dt);
    if(accel){vf+=40*dt;spendBoost(c,33*dt);}
    const max=accel?52:28+18*boostSpeedRatio(c);vf=Math.max(-20,Math.min(max,vf));
    vr*=i.drift?Math.exp(-2.4*dt):Math.exp(-14*dt);
    const tr=Math.max(2.2,5.2-Math.abs(vf)/14)*(i.drift?1.9:1);
    c.yaw-=i.x*tr*Math.max(-1,Math.min(1,vf/6))*dt;
    c.v.x=fx*vf+rx*vr;c.v.z=fz*vf+rz*vr;
    c.v.x-=G*gradeX*dt;c.v.z-=G*gradeZ*dt;c.v.y=0;c.p.y=carFloorY(c);
    stepGroundTilt(c,dt);c.flip=0;
    c.jumps=1;c.jt=0;
    if(jp){c.v.y=11;c.ground=false;c.p.y=carFloorY(c)+0.05;c.jt=0;c.jumpHoldT=0;c.jumpHoldActive=true;c.lastJumpTap=performance.now();if(c.human)sfxWhoosh(350,0.18,0.14);}
  }else{
    if(c.waveDashT>0){
      c.waveDashT=Math.max(0,c.waveDashT-dt);c.p.y=Math.max(c.p.y,carFloorY(c)+0.12);c.v.y=0;c.ground=false;
      if(c.flip>0){const flipDt=Math.min(dt,c.flip);c.flip=Math.max(0,c.flip-dt);c.pitch+=c.fdz*12.5*flipDt;c.roll+=c.fdx*12.5*flipDt;}
      c.p.x+=c.v.x*dt;c.p.z+=c.v.z*dt;c.yaw-=i.x*2.5*dt;
    }else{
    c.jt+=dt;
    c.airOldPitch=c.pitch;c.airOldRoll=c.roll;c.airTiltDt=dt;
    c.v.y-=G*dt;
    if(jp&&c.jumps>0)c.jumpHoldActive=false;
    if(c.jumpHoldActive){if(!i.jump||c.jumpHoldT>=0.20)c.jumpHoldActive=false;else{const holdDt=Math.min(dt,0.20-c.jumpHoldT);c.v.y+=G*0.62*holdDt;c.jumpHoldT+=holdDt;}}
    if(c.flip>0)c.fT=(c.fT||0)+dt;
    c.fAge+=dt;
    if(c.recovering){
      const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
      c.pitch-=wrapAngle(c.pitch)*Math.min(1,7*dt);c.roll-=wrapAngle(c.roll)*Math.min(1,7*dt);
      if(Math.abs(wrapAngle(c.pitch))+Math.abs(wrapAngle(c.roll))<0.16)c.recovering=false;
    }
    if(c.recovering){}else if(c.cancel>0){c.cancel-=dt;c.yaw+=Math.PI/0.38*dt*c.hfDir;c.pitch*=Math.exp(-11*dt);c.roll*=Math.exp(-11*dt);}
    else if(c.flip>0&&c.hf&&c.fT>0.1&&i.y>0.5){c.cancel=0.38;c.flip=0;c.hf=false;if(c.human)sfxWhoosh(1300,0.3,0.18);award(c,'HALF FLIP',10);}
    // Flip cancel: movimiento contrario detiene la rotación frontal sin cambiar la velocidad de forma artificial.
    else if(c.flip>0&&c.fdz>0&&c.fT>0.06&&c.fT<0.35&&i.y< -0.6){c.flip=0;c.waveDashPending=false;award(c,'FLIP CANCEL',10,'#9cecff');}
    else if(c.flip>0){c.flip-=dt;c.pitch+=c.fdz*12.5*dt;c.roll+=c.fdx*12.5*dt;}
    else if(c.fly>0){c.pitch+=c.spin.x*dt;c.roll+=c.spin.z*dt;c.yaw+=c.spin.x*0.4*dt;}
    else{c.yaw-=i.x*4.6*airSteerSensitivity*dt;c.pitch-=i.y*4.6*airSteerSensitivity*dt;c.roll+=i.roll*5.5*airRollSensitivity*dt;}
    // El control aéreo también corrige suavemente la trayectoria, no sólo apunta el morro.
    if(c.flip<=0&&!c.recovering&&c.fly<=0){const rightX=Math.cos(c.yaw),rightZ=-Math.sin(c.yaw);c.v.x+=rightX*i.x*2.2*airSteerSensitivity*dt+Math.sin(c.yaw)*i.y*1.1*dt;c.v.z+=rightZ*i.x*2.2*airSteerSensitivity*dt+Math.cos(c.yaw)*i.y*1.1*dt;}
    if(accel){fwdOf(c,tv);c.v.addScaledVector(tv,35*dt);spendBoost(c,33*dt);}
    if(jp&&c.jumps>0&&c.jt<1.5){
      c.jumps=0;
      // Stall: giro aéreo y dirección opuesta con salto, sin acelerar el auto.
      if(Math.abs(i.y)<0.3&&Math.abs(i.x)>0.6&&Math.abs(i.roll)>0.5&&i.x*i.roll<0){
        c.flip=0;c.cancel=0;c.v.y=Math.max(-3,Math.min(1,c.v.y));c.fAge=0;
        award(c,'STALL',20,'#b9faff');if(c.human)sfxWhoosh(1050,0.2,0.15);
      }else if(Math.abs(i.x)>0.3||Math.abs(i.y)>0.3){
        c.flip=0.5;c.cancel=0;c.fT=0;
        c.fdz=Math.abs(i.y)>0.3?Math.sign(i.y):0;c.fdx=Math.abs(i.x)>0.3?Math.sign(i.x):0;
        c.waveDashPending=c.jt>0.12&&c.jt<1.45&&c.v.y<-1.5&&c.p.y<6.5;
        const musty=i.y<-0.55&&ball.p.y>c.p.y+0.25&&ball.p.distanceTo(c.p)<5.3;
        const nn=Math.hypot(c.fdz,c.fdx)||1;
        const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw);
        c.v.x+=(fx*c.fdz-rx*c.fdx)*(musty?15:10)/nn;c.v.z+=(fz*c.fdz-rz*c.fdx)*(musty?15:10)/nn;if(!c.waveDashPending)c.v.y=Math.max(c.v.y,musty?7:4);
        if(musty)c.mustyUntil=performance.now()+550;
        // Un flick necesita pelota encima al comenzar el segundo salto y contacto físico durante el giro.
        c.flickUntil=0;c.flickKind='';
        if(!musty&&ball.p.y>c.p.y+0.5&&ball.p.distanceTo(c.p)<5.2){
          if(c.fdz>0&&c.fdx===0)c.flickKind='FRONTAL';
          else if(c.fdz>0&&c.fdx!==0)c.flickKind='DIAGONAL';
          else if(c.fdz===0&&c.fdx!==0)c.flickKind='LATERAL';
          if(c.flickKind){c.flickUntil=performance.now()+500;c.flickSide=Math.sign(i.x)||1;}
        }
        if(c.jt<0.3&&accel&&i.y>0.3&&Math.abs(i.x)>0.3){const ff=Math.sin(c.yaw),fg=Math.cos(c.yaw);c.v.x+=ff*9;c.v.z+=fg*9;award(c,'SPEED FLIP',15);}
        c.hf=c.fdz<0&&!c.fdx;c.hfDir=Math.sign(i.x)||1;c.fAge=0;
        c.fdx=-c.fdx;
        sfxWhoosh(900,0.35,0.22);
      }else{
        c.v.y+=10;sfxWhoosh(500,0.2,0.12);
        if(accel&&performance.now()-(c.lastJumpTap||0)<360){c.v.y+=5;const ff=Math.sin(c.yaw),fz=Math.cos(c.yaw);c.v.x+=ff*4;c.v.z+=fz*4;award(c,'FAST AERIAL',20,'#77e9ff');}
      }
      c.lastJumpTap=performance.now();
    }
    const sp=c.v.length();if(sp>60)c.v.multiplyScalar(60/sp);
    c.p.addScaledVector(c.v,dt);
    const floorY=carFloorY(c);
    if(c.p.y<=floorY||(c.waveDashPending&&c.v.y<-2&&Math.hypot(c.v.x,c.v.z)>6&&c.p.y<=floorY+0.35)){
      let waveDashStarted=false;
      if(c.waveDashPending&&c.v.y<-2&&Math.hypot(c.v.x,c.v.z)>6&&c.wall===null){
        const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw);
        let dx=fx*c.fdz+rx*c.fdx,dz=fz*c.fdz+rz*c.fdx,dl=Math.hypot(dx,dz);
        if(dl<0.1){dx=fx;dz=fz;dl=1;}c.v.x+=dx/dl*13;c.v.z+=dz/dl*13;
        c.stats.pts+=20;c.waveDashPending=false;c.waveDashT=Math.max(0.14,Math.min(0.5,c.flip||0));c.p.y=Math.max(c.p.y,floorY+0.12);c.v.y=0;c.ground=false;c.jt=0;waveDashStarted=true;
        if(c.human)rumble(120,0.24,0.45);
      }else c.waveDashPending=false;
      if(!waveDashStarted){
        const impactSpeed=Math.max(0,-c.v.y);
        landCar(c,impactSpeed);
      }
    }
    const roofLimit=H-carVerticalBounds(c).top-0.04;if(c.p.y>roofLimit){c.p.y=roofLimit;if(c.v.y>0)c.v.y=-Math.max(1.5,c.v.y*0.22);}
    }
  }
  if(c.ground){c.p.addScaledVector(c.v,dt);c.p.y=carFloorY(c);}
  // Attach to vertical walls at speed; jump detaches, roof connects from the wall.
  const inGoalX=Math.abs(c.p.x)<GW-1.2;
  c.wallCool=Math.max(0,(c.wallCool||0)-dt);
  if(!c.wall&&c.wallCool<=0&&c.dead<=0&&c.v.length()>9&&state!=='goal'){
    if(c.p.x>W-2&&c.v.x>3)attachWall(c,'x+');
    else if(c.p.x<-W+2&&c.v.x<-3)attachWall(c,'x-');
    else if(c.p.z>L-2&&c.v.z>3&&!inGoalX)attachWall(c,'z+');
    else if(c.p.z<-L+2&&c.v.z<-3&&!inGoalX)attachWall(c,'z-');
  }
  const zl=inGoalX?L+GD-1.5:L-1.5;
  if(c.p.z>zl){c.p.z=zl;if(c.v.z>0)c.v.z*=-0.2;}if(c.p.z<-zl){c.p.z=-zl;if(c.v.z<0)c.v.z*=-0.2;}
  if(Math.abs(c.p.z)>L-1.5&&inGoalX==false){}
  const xl=Math.abs(c.p.z)>L-1.5?GW-1.2:W-1.5;
  if(c.p.x>xl){c.p.x=xl;if(c.v.x>0)c.v.x*=-0.2;}if(c.p.x<-xl){c.p.x=-xl;if(c.v.x<0)c.v.x*=-0.2;}
  // pads
  for(const p of pads){if(p.t>0){p.t-=dt;if(p.t<=0){p.m.visible=true;p.ring.visible=true;p.core.visible=true;}continue;}
    if(Math.abs(p.x-c.p.x)<(p.big?3:2)&&Math.abs(p.z-c.p.z)<(p.big?3:2)&&c.p.y<3){const gained=Math.min(100-c.boost,p.big?100:12);c.boost=Math.min(100,c.boost+(p.big?100:12));p.t=p.big?10:4;p.m.visible=false;p.ring.visible=false;p.core.visible=false;if(c.human){toastBoost(Math.round(gained));beep(880,0.08,'sine',0.15);setTimeout(()=>beep(1320,0.1,'sine',0.12),60);}}}
  // Swept/fallback floor guard: never allow a car to remain below the arena plane.
  if(!c.wall&&c.p.y<carFloorY(c)&&!c.ground)landCar(c,Math.max(0,-c.v.y));
  // mesh
  c.g.position.copy(c.p);carQ(c);c.g.quaternion.copy(quat);
  if(c.shadow){const h=Math.max(0,c.p.y-0.7);c.shadow.position.set(c.p.x,0.075,c.p.z);c.shadow.scale.set(2.4+h*0.09,3.8+h*0.12,1);c.shadow.material.opacity=Math.max(0.06,0.68-h*0.018);}
  const speedNow=c.v.length(),isSupersonic=speedNow>=48;if(isSupersonic&&!c.supersonic){if(effectsOn)sonicBurst(c);if(c.human)sfxWhoosh(1650,0.24,0.18);}c.supersonic=isSupersonic;if(isSupersonic){c.supersonicT=(c.supersonicT||0)-dt;if(c.supersonicT<=0){c.supersonicT=0.045;supersonicTrail(c);}}
  c.fl.visible=accel;if(accel){c.fl.scale.y=0.8+Math.random()*0.6;trail(c);}
}
function carBall(c){
  if(c.dead>0)return;
  const q=carQ(c).clone(),inv=q.clone().invert();
  const loc=tv.copy(ball.p).sub(c.p).applyQuaternion(inv);
  const h={x:1.0,y:0.6,z:1.8};
  const cl=tv2.set(Math.max(-h.x,Math.min(h.x,loc.x)),Math.max(-h.y,Math.min(h.y,loc.y)),Math.max(-h.z,Math.min(h.z,loc.z)));
  const df=tv3.copy(loc).sub(cl);let d=df.length();
  if(d>=BR+0.2)c.flipResetLock=false;
  if(d<BR){
    const pinchContactPos=ball.p.clone();
    if(d<1e-4){df.set(0,1,0);d=0;}else df.divideScalar(d);
    df.applyQuaternion(q);
    ball.p.addScaledVector(df,BR-d);
    // Guardar la normal real para detectar el choque antes de corregir el impulso del bot.
    const impactNormal=df.clone();
    // Flip reset aproximado: la pelota debe tocar la zona de las cuatro ruedas
    // (parte inferior local del auto), no simplemente el chasis por un costado.
    const wheelR=BR+0.85,wheelR2=wheelR*wheelR;
    const allWheels=[[-1.05,-1.2],[-1.05,1.2],[1.05,-1.2],[1.05,1.2]].every(([wx,wz])=>{
      const dx=loc.x-wx,dy=loc.y+0.4,dz=loc.z-wz;return dx*dx+dy*dy+dz*dz<=wheelR2;
    });
    const wheelNormal=new THREE.Vector3(0,-1,0).applyQuaternion(q);
    if(flipResetEnabled&&!c.ground&&c.jumps===0&&!c.flipResetLock&&allWheels&&wheelNormal.dot(impactNormal)>0.45){c.jumps=1;c.jt=0;c.flipResetLock=true;c.jumpHoldActive=false;award(c,'FLIP RESET',30,'#7affef');if(c.human){const e=$('demoStatus');e.textContent='¡FLIP RESET! · SALTO RECUPERADO';e.classList.remove('hid','shield');setTimeout(()=>{if(e.textContent==='¡FLIP RESET! · SALTO RECUPERADO')e.classList.add('hid');},1300);}}
    if(c.ground)c.flipResetLock=false;
    tv.copy(ball.v).sub(c.v);const vn=tv.dot(impactNormal);
    if(vn<0){
      // Los impulsos de los bots no empujan en dirección a su propio arco.
      if(!c.human){const ownSide=c.team===0?-1:1;if(df.z*ownSide>0){df.z=-df.z;df.normalize();}}
      const sp=c.v.length();
      const pw=Math.min(1,sp/46),pq=pw*pw;
      // Impactos con un poco más de transferencia de velocidad y elevación.
      ball.v.addScaledVector(df,-(1.08+0.48*pw)*vn);
      ball.v.addScaledVector(df,sp*(0.05+0.38*pq));
      ball.v.y+=sp*(0.015+0.19*pq);
      // El flick sólo impulsa la pelota si hay contacto real durante el flip.
      if(c.mustyUntil>performance.now()&&c.flip>0){
        ball.v.x+=Math.sin(c.yaw)*14;ball.v.z+=Math.cos(c.yaw)*14;ball.v.y+=9;
        c.mustyUntil=0;award(c,'MUSTY FLICK',35,'#ffd36a');if(c.human)sfxWhoosh(1450,0.35,0.24);
      }
      const hitNow=performance.now();
      if(cameraShakeEnabled&&c.human&&sp>26)cameraShakePower=Math.max(cameraShakePower,Math.min(0.28,(sp-24)*0.005));
      if(effectsOn&&sp>10&&hitNow-(c.sparkAt||0)>110){c.sparkAt=hitNow;sparkBurst(ball.p,impactNormal,c.team===0?0x89eaff:0xffc06f,sp>32?9:5);}
      if(c.flickUntil>hitNow&&c.flip>0&&c.flickKind){
        const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw);
        const forward=c.flickKind==='LATERAL'?2:c.flickKind==='DIAGONAL'?10:14;
        const side=c.flickKind==='FRONTAL'?0:c.flickSide*(c.flickKind==='LATERAL'?13:9);
        ball.v.x+=fx*forward+rx*side;ball.v.z+=fz*forward+rz*side;ball.v.y+=c.flickKind==='FRONTAL'?8:6;
        award(c,'FLICK '+c.flickKind,25,'#ffd36a');c.flickUntil=0;c.flickKind='';
      }
      if(c.ceilingShotUntil>hitNow){award(c,'CEILING SHOT',45,'#8eeaff');c.ceilingShotUntil=0;}
      if(!c.ground&&ball.p.y>5){
        if(hitNow-(c.airTouchT||0)<2200)c.airTouchCount=(c.airTouchCount||0)+1;else c.airTouchCount=1;
        c.airTouchT=hitNow;
        if(c.airTouchCount===2)award(c,'DOBLE TOQUE',30,'#a8ffed');
        else if(c.airTouchCount>=3&&c.airTouchCount%2===1)award(c,'AIR DRIBBLE',20,'#a8ffed');
      }else{c.airTouchCount=0;c.airTouchT=0;}
      if(ball.lastBackboard&&hitNow-ball.lastBackboard<2200&&ball.backboardSide===(c.team===0?1:-1)&&ball.v.z*(c.team===0?1:-1)>5){
        award(c,'DOBLE TOQUE DE TABLERO',45,'#ff78d5');ball.lastBackboard=0;
      }
      // Compresión entre el auto y una superficie: sin dirección prefijada al arco.
      // La pelota conserva los impulsos normales; solo se añade una respuesta tangencial
      // limitada por el ángulo y la velocidad relativa del contacto.
      const bp=pinchContactPos,sx=Math.sign(bp.x)||1,sz=Math.sign(bp.z)||1;
      const gapX=W-BR-Math.abs(bp.x),gapZ=L-BR-Math.abs(bp.z);
      const backSolid=!(Math.abs(bp.x)<GW-BR*0.4&&bp.y<GH-BR*0.4);
      const incoming=-vn,fastEnough=sp>=22&&incoming>=15;
      let pinchName='',surfaceNormal=null;
      const sideContact=gapX<=0.4&&impactNormal.x*sx>0.52&&c.v.x*sx>14;
      const backContact=gapZ<=0.4&&backSolid&&impactNormal.z*sz>0.52&&c.v.z*sz>14;
      if(fastEnough&&sideContact&&backContact){pinchName='CORNER PINCH';surfaceNormal=new THREE.Vector3(-sx,0,-sz).normalize();}
      else if(fastEnough&&sideContact){pinchName=cur.training==='kuxir'?'KUXIR PINCH':'WALL PINCH';surfaceNormal=new THREE.Vector3(-sx,0,0);}
      else if(fastEnough&&backContact){pinchName='BACKBOARD PINCH';surfaceNormal=new THREE.Vector3(0,0,-sz);}
      if(fastEnough&&!pinchName&&bp.y<=BR+rampSurfaceHeight(bp.x,bp.z)+0.3&&!c.ground&&!c.wall){
        const normal=rampSurfaceNormal(bp.x,bp.z);
        if(impactNormal.dot(normal)<-0.58&&c.v.dot(normal)<-12){pinchName='GROUND PINCH';surfaceNormal=normal;}
      }
      if(fastEnough&&!pinchName&&bp.y>=H-BR-0.4&&impactNormal.y>0.58&&c.v.y>12){pinchName='CEILING PINCH';surfaceNormal=new THREE.Vector3(0,-1,0);}
      const now=performance.now();
      if(pinchName&&now-(c.pinchT||0)>700){
        const rel=c.v.clone().sub(ball.v),tangent=rel.addScaledVector(surfaceNormal,-rel.dot(surfaceNormal));
        const tangentSpeed=tangent.length();
        if(tangentSpeed>3){const strength=Math.min(25,(incoming-15)*0.65,tangentSpeed*0.7);ball.v.addScaledVector(tangent,Math.max(0,strength)/tangentSpeed);}
        ball.pinchAt=now;ball.pinchCar=c;ball.pinchType=pinchName;c.pinchT=now;
        award(c,pinchName,35,'#63eaff');if(c.human)sfxThud(0.85);
      }
      const bs=ball.v.length();if(bs>100)ball.v.multiplyScalar(100/bs);
      {const nowT=performance.now(),own=c.team===0?-1:1;
        if(lastTouch&&lastTouch!==c&&nowT-lastTouchT<6000)prevTouch={car:lastTouch,t:lastTouchT};else if(lastTouch===c){}else prevTouch=null;
        if(ball.p.z*own>L-38&&ball.v.z*own<-12&&Math.abs(ball.p.x)<GW+6){award(c,'¡ATAJADA!',50,'#6aff9a');c.stats.sv++;}
        if(c.flip>0){ball.v.addScaledVector(df,7);award(c,'FLIP HIT',10);}
        const postHitSpeed=ball.v.length();if(postHitSpeed>100)ball.v.multiplyScalar(100/postHitSpeed);
        if(!c.ground&&ball.p.y>GH*0.55&&!c.wall)award(c,'GOLPE AÉREO',20);
        // Reconoce una devolución aérea luego de un rebote en el tablero.
        if(!c.ground&&ball.lastBackboard&&nowT-ball.lastBackboard<2200&&ball.backboardSide===own&&ball.p.y>GH*0.65&&ball.v.z*own<-20){award(c,'PSYCHO SHOT',45,'#ff78d5');ball.lastBackboard=0;}
        if(ball.v.z*(-own)>24&&Math.abs(ball.p.x)<GW+4&&ball.p.z*(-own)>L-60){award(c,'¡TIRO AL ARCO!',20,'#ff9a6a');}
        award(c,'',2);lastTouchT=nowT;}
      c.stats.s++;lastTouch=c;beep(180+Math.min(sp,40)*6,0.07,'square',0.12);if(c.human&&sp>14)rumble(100,0.4,0.8);
    }
  }
}
function stepBall(dt){
  ball.v.y-=G*0.72*dt;ball.v.multiplyScalar(1-0.012*dt);if(ball.v.y>31)ball.v.y=31;
  const floorBefore=rampSurfaceHeight(ball.p.x,ball.p.z);if(ball.p.y<=BR+floorBefore+0.04){const rollDrag=Math.exp(-0.42*dt);ball.v.x*=rollDrag;ball.v.z*=rollDrag;}
  ball.p.addScaledVector(ball.v,dt);
  const e=0.72,floorY=BR+rampSurfaceHeight(ball.p.x,ball.p.z);
  if(ball.p.y<floorY){ball.p.y=floorY;const normal=rampSurfaceNormal(ball.p.x,ball.p.z),normalSpeed=ball.v.dot(normal);if(normalSpeed<0)ball.v.addScaledVector(normal,-1.72*normalSpeed);if(Math.abs(normalSpeed)<1.3){const f=Math.exp(-0.35*dt);ball.v.x*=f;ball.v.z*=f;}}
  if(ball.p.y>H-BR){ball.p.y=H-BR;if(ball.v.y>0)ball.v.y*=-e;}
  const az=Math.abs(ball.p.z),sz=Math.sign(ball.p.z);
  const mouth=Math.abs(ball.p.x)<GW-BR*0.4&&ball.p.y<GH-BR*0.4;
  if(az>L){ // dentro del arco
    if(ball.p.x>GW-BR){ball.p.x=GW-BR;if(ball.v.x>0)ball.v.x*=-e;}
    if(ball.p.x<-GW+BR){ball.p.x=-GW+BR;if(ball.v.x<0)ball.v.x*=-e;}
    if(ball.p.y>GH-BR){ball.p.y=GH-BR;if(ball.v.y>0)ball.v.y*=-e;}
    if(az>L+GD-BR){ball.p.z=sz*(L+GD-BR);ball.v.z*=-0.3;}
  }else if(az>L-BR&&!mouth){ball.p.z=sz*(L-BR);if(Math.sign(ball.v.z)===sz){if(ball.p.y>GH-BR&&Math.abs(ball.p.x)<GW+5){ball.lastBackboard=performance.now();ball.backboardSide=sz;}ball.v.z*=-e;}}
  if(ball.p.x>W-BR){ball.p.x=W-BR;if(ball.v.x>0)ball.v.x*=-e;}
  if(ball.p.x<-W+BR){ball.p.x=-W+BR;if(ball.v.x<0)ball.v.x*=-e;}
  if(ball.v.length()>30)ballTrail();
  {const dvx=ball.v.x-(ball.pv?ball.pv.x:0),dvy=ball.v.y-(ball.pv?ball.pv.y:0),dvz=ball.v.z-(ball.pv?ball.pv.z:0);const dv=Math.hypot(dvx,dvy,dvz);if(ball.pv&&dv>7&&(Math.abs(ball.p.x)>W-BR-0.5||Math.abs(ball.p.z)>L-BR-0.5||ball.p.y<BR+0.3||ball.p.y>H-BR-0.5))sfxThud(Math.min(1,dv/30));if(!ball.pv)ball.pv={x:0,y:0,z:0};ball.pv.x=ball.v.x;ball.pv.y=ball.v.y;ball.pv.z=ball.v.z;}
  ball.m.position.copy(ball.p);
  ballShadow.position.set(ball.p.x,0.065,ball.p.z);ballShadow.scale.set(2.7+ball.p.y*0.055,2.7+ball.p.y*0.055,1);ballShadow.material.opacity=Math.max(0.045,0.48-ball.p.y*0.012);
  ball.m.rotation.x+=ball.v.z*dt/BR;ball.m.rotation.z-=ball.v.x*dt/BR;
}
function carCar(){
  for(let a=0;a<cars.length;a++)for(let b=a+1;b<cars.length;b++){
    const A=cars[a],B=cars[b];if(A.dead>0||B.dead>0)continue;
    tv.copy(B.p).sub(A.p);tv.y=0;const d=tv.length();
    if(d<3&&d>1e-4){
      tv.divideScalar(d);
      const push=(3-d)/2;A.p.addScaledVector(tv,-push);B.p.addScaledVector(tv,push);
      if(A.team!==B.team){
        const closingA=A.v.x*tv.x+A.v.z*tv.z,closingB=-(B.v.x*tv.x+B.v.z*tv.z);
        const speedA=Math.hypot(A.v.x,A.v.z),speedB=Math.hypot(B.v.x,B.v.z);
        const hitA=speedA>=40&&closingA>=30,hitB=speedB>=40&&closingB>=30;
        if(hitA&&!(B.respawnShield>0))demo(B,A);if(hitB&&!(A.respawnShield>0))demo(A,B);
      }
      const rv=tv2.copy(B.v).sub(A.v).dot(tv);
      if(rv<0){A.v.addScaledVector(tv,rv*0.5);B.v.addScaledVector(tv,-rv*0.5);}
    }
  }
}
function demo(v,by){if(!v||!by||v.dead>0||v.respawnShield>0)return;v.dead=3;by.stats.d++;award(by,'DEMOLICIÓN',25,'#ff6a6a');if(effectsOn)demoBurst(v.p);else boom(v.p,0xffaa33,24);beep(90,0.4,'sawtooth',0.25);if(v.human||by.human)rumble(450,1,0.7);}
// Efectos visuales ligeros: comparten un límite de partículas para cuidar Android.
const parts=[];
const pGeo=new THREE.BoxGeometry(0.4,0.4,0.4),cGeo=new THREE.PlaneGeometry(0.8,0.5),ringGeo=new THREE.TorusGeometry(1,0.075,6,24),pMat={};
function pm(c){return pMat[c]||(pMat[c]=new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));}
function ringEffect(p,color,scale=2,life=0.65,horizontal=true){if(!effectsOn||parts.length>420)return;const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:0.82,depthWrite:false}));m.position.copy(p);if(horizontal)m.rotation.x=Math.PI/2;m.scale.setScalar(scale);scene.add(m);parts.push({m,v:new THREE.Vector3(),t:life,life,kind:'ring',base:scale});}
function sparkBurst(p,dir,color,count=7){if(!effectsOn)return;for(let k=0;k<count&&parts.length<440;k++){const m=new THREE.Mesh(pGeo,pm(k%3===0?0xffffff:color));m.position.copy(p);m.scale.setScalar(0.12+Math.random()*0.16);scene.add(m);const v=dir.clone().multiplyScalar(5+Math.random()*10).add(new THREE.Vector3((Math.random()-.5)*18,Math.random()*14,(Math.random()-.5)*18));parts.push({m,v,t:0.22+Math.random()*0.22,kind:'spark'});}}
function dustBurst(p,speed){if(!effectsOn||parts.length>435)return;const count=Math.min(10,5+Math.floor(speed/5));for(let k=0;k<count&&parts.length<445;k++){const m=new THREE.Mesh(cGeo,new THREE.MeshBasicMaterial({color:k%2?0xd9e5ee:0xffffff,transparent:true,opacity:0.34,depthWrite:false,side:THREE.DoubleSide}));m.position.set(p.x+(Math.random()-.5)*1.5,0.18+Math.random()*.12,p.z+(Math.random()-.5)*1.5);m.rotation.x=-Math.PI/2;m.scale.setScalar(.35+Math.random()*.45);scene.add(m);parts.push({m,v:new THREE.Vector3((Math.random()-.5)*4,.5+Math.random()*1.5,(Math.random()-.5)*4),t:.35+Math.random()*.2,life:.55,kind:'dust',base:.35+Math.random()*.45,mat:m.material});}}
function sonicBurst(c){const color=c.human?boostColor(c):c.team===0?0x55dfff:0xff7c3b;const p=c.p.clone();p.y=Math.max(.75,p.y);ringEffect(p,color,1.15,.36,true);const rear=p.clone().add(new THREE.Vector3(-Math.sin(c.yaw)*2,1,-Math.cos(c.yaw)*2));ringEffect(rear,0xffffff,.55,.28,false);}
function demoBurst(p){ringEffect(p,0xffae32,.75,.72,true);ringEffect(p,0xff382e,.5,.55,false);boom(p,0xffaa33,46);boom(p,0xff3322,24);sparkBurst(p,new THREE.Vector3(0,1,0),0xffdb6e,16);}
function goalBurst(team){const p=new THREE.Vector3(0,2.5,team===0?-L:L),color=team===0?0x35a4ff:0xff8a24;ringEffect(p,color,1.15,.9,false);ringEffect(new THREE.Vector3(0,.4,team===0?-L:L),0xffffff,2,.62,true);boom(p,color,24);}
function boom(p,col=0xffaa33,n=30){for(let k=0;k<n;k++){if(parts.length>450)return;const m=new THREE.Mesh(pGeo,pm(k%3?col:0xffffff));m.position.copy(p);m.scale.setScalar(0.6+Math.random()*1.6);scene.add(m);parts.push({m,v:new THREE.Vector3((Math.random()-0.5)*34,Math.random()*28,(Math.random()-0.5)*34),t:1.5});}}
function boostColor(c,secondary=false){const st=BOOST_STYLES[c.human?cfg.boost:0]||BOOST_STYLES[0];return secondary?st.secondary:st.color;}
function trail(c){if(parts.length>420||Math.random()<0.35)return;const m=new THREE.Mesh(pGeo,pm(Math.random()<0.5?boostColor(c):boostColor(c,true)));m.scale.setScalar(0.5+Math.random()*0.6);m.position.set(0,-0.05,-2.5).applyQuaternion(c.g.quaternion).add(c.p);scene.add(m);parts.push({m,v:c.v.clone().multiplyScalar(0.25).add(new THREE.Vector3((Math.random()-0.5)*2,(Math.random()-0.5)*2,(Math.random()-0.5)*2)),t:0.4,g:0});}
function supersonicTrail(c){if(parts.length>420)return;const m=new THREE.Mesh(pGeo,pm(c.human?boostColor(c):c.team===0?0x55dfff:0xff7c3b));m.scale.set(0.8,0.45,1.3);m.position.set(0,0.05,-2.45).applyQuaternion(c.g.quaternion).add(c.p);scene.add(m);parts.push({m,v:c.v.clone().multiplyScalar(-0.12),t:0.24,g:0});}
function ballTrail(){
  const speed=ball.v.length();if(parts.length>420||Math.random()>Math.min(0.78,speed/115))return;
  const dir=ball.v.clone().normalize(),length=Math.min(15,speed*0.19);
  const m=new THREE.Mesh(pGeo,pm(speed>65?0x8feeff:0xe5f2ff));
  m.scale.set(0.42,0.42,length);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir);
  m.position.copy(ball.p).addScaledVector(dir,-length*0.28);scene.add(m);
  parts.push({m,v:ball.v.clone().multiplyScalar(-0.06),t:0.17,g:0});
}
function confettiBurst(team){const cols=[0xffffff,team?0xff8a1e:0x1e6bff,0xffd024,team?0xffd08a:0x8ab6ff];for(let k=0;k<120;k++){if(parts.length>520)return;const m=new THREE.Mesh(cGeo,pm(cols[k%4]));m.position.set((Math.random()-0.5)*60,22+Math.random()*12,(Math.random()-0.5)*90);scene.add(m);parts.push({m,v:new THREE.Vector3((Math.random()-0.5)*5,-2-Math.random()*3,(Math.random()-0.5)*5),t:4,g:1.5,spin:7});}}
function stepParts(dt){for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t-=dt;const progress=Math.max(0,1-q.t/(q.life||q.t||1));if(q.kind==='ring'){q.m.scale.setScalar(q.base*(1+1.35*progress));q.m.material.opacity=Math.max(0,0.82*(1-progress));q.m.rotation.z+=dt*0.35;}else{q.v.y-=(q.g!==undefined?q.g:q.kind==='dust'?2.5:25)*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=dt*(q.spin||5);q.m.rotation.z+=dt*(q.spin||2);if(q.kind==='dust'){q.m.scale.setScalar(q.base*(1+1.1*progress));q.mat.opacity=Math.max(0,.34*(1-progress));}}if(q.t<=0||q.m.position.y<0){scene.remove(q.m);if(q.kind==='ring')q.m.material.dispose();if(q.mat)q.mat.dispose();parts.splice(i,1);}}}
// ---------- vibración del mando
let lastRumble=0;
function rumble(ms,strong,weak){
  const now=performance.now();if(now-lastRumble<120)return;lastRumble=now;
  try{const gp=getPad();const a=gp&&gp.vibrationActuator;if(a&&a.playEffect)a.playEffect('dual-rumble',{startDelay:0,duration:ms,weakMagnitude:weak,strongMagnitude:strong});}catch(e){}
}
let trkT=0;
function award(c,txt,pts,col){if(!c)return;c.stats.pts+=pts;if(c.human&&txt){const e=$('trk');e.textContent=txt+'  +'+pts;e.style.color=col||'#ffe36a';e.style.opacity=1;trkT=1.6;if(c.stats)c.stats.t++;beep(1040,0.08,'triangle',0.12);setTimeout(()=>beep(1560,0.1,'triangle',0.1),70);}}
let prevTouch=null,lastTouchT=0;
// ---------- audio
let ac=null,eng=null,engG=null,eng2=null,eng2G=null,engFilter=null,engNoiseG=null,engNoiseFilter=null,boostTone=null,boostToneG=null,bF=null,gameBus=null,effectsBus=null;
function updateAudioGains(){if(!ac)return;if(gameBus)gameBus.gain.value=muted?0:gameVolume;if(effectsBus)effectsBus.gain.value=muted?0:effectsVolume;}
function audioInit(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();gameBus=ac.createGain();effectsBus=ac.createGain();gameBus.connect(ac.destination);effectsBus.connect(ac.destination);updateAudioGains();engFilter=ac.createBiquadFilter();engFilter.type='lowpass';engFilter.frequency.value=1450;engFilter.Q.value=0.7;engG=ac.createGain();engG.gain.value=0;eng=ac.createOscillator();eng.type='sawtooth';eng.connect(engFilter).connect(engG).connect(gameBus);eng.start();eng2=ac.createOscillator();eng2.type='triangle';eng2G=ac.createGain();eng2G.gain.value=0;eng2G.gain.value=0;eng2.connect(eng2G).connect(gameBus);eng2.start();audioExtra();if(crG)crG.gain.value=0.06;}catch(e){ac=null;}}
let nbuf=null,bG=null,crG=null,lastThud=0;
function noiseBuf(){if(nbuf)return nbuf;nbuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nbuf.getChannelData(0);let b=0;for(let k=0;k<d.length;k++){b=0.97*b+0.03*(Math.random()*2-1);d[k]=b*6;}return nbuf;}
function audioExtra(){
  try{
    const mk=(freq,q,vol,bus)=>{const s=ac.createBufferSource();s.buffer=noiseBuf();s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;if(bus===gameBus)bF=f;const g=ac.createGain();g.gain.value=vol;s.connect(f).connect(g).connect(bus);s.start();return g;};
    bG=mk(920,0.85,0,gameBus);
    // A continuous, filtered turbine layer gives boost its own deeper, rising roar.
    boostTone=ac.createOscillator();boostTone.type='sawtooth';boostTone.frequency.value=180;const boostToneFilter=ac.createBiquadFilter();boostToneFilter.type='lowpass';boostToneFilter.frequency.value=680;boostToneG=ac.createGain();boostToneG.gain.value=0;boostTone.connect(boostToneFilter).connect(boostToneG).connect(gameBus);boostTone.start();
    const ns=ac.createBufferSource();ns.buffer=noiseBuf();ns.loop=true;const nf=ac.createBiquadFilter();nf.type='lowpass';nf.frequency.value=420;engNoiseG=ac.createGain();engNoiseG.gain.value=0;ns.connect(nf).connect(engNoiseG).connect(gameBus);ns.start();engNoiseFilter=nf;crG=mk(500,0.4,0,effectsBus);
  }catch(e){}
}
function sfxWhoosh(fr,d,v){if(!ac||muted)return;try{const s=ac.createBufferSource();s.buffer=noiseBuf();const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(fr,ac.currentTime);f.frequency.exponentialRampToValueAtTime(fr*2.2,ac.currentTime+d);const g=ac.createGain();g.gain.setValueAtTime(0.001,ac.currentTime);g.gain.linearRampToValueAtTime(v*2,ac.currentTime+d*0.3);g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+d);s.connect(f).connect(g).connect(effectsBus);s.start(0,Math.random());s.stop(ac.currentTime+d+0.05);}catch(e){}}
function sfxThud(v){if(!ac||muted)return;const n=performance.now();if(n-lastThud<80)return;lastThud=n;try{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(140,ac.currentTime);o.frequency.exponentialRampToValueAtTime(40,ac.currentTime+0.18);g.gain.setValueAtTime(Math.max(0.05,v)*0.6,ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.2);o.connect(g).connect(effectsBus);o.start();o.stop(ac.currentTime+0.22);}catch(e){}}
function sfxCheer(){if(!ac||muted||!crG)return;const t=ac.currentTime;crG.gain.cancelScheduledValues(t);crG.gain.setValueAtTime(crG.gain.value,t);crG.gain.linearRampToValueAtTime(0.5,t+0.3);crG.gain.linearRampToValueAtTime(0.06,t+4);}
function sfxHorn(){beep(220,0.9,'sawtooth',0.18);beep(277,0.9,'sawtooth',0.14);beep(330,0.9,'sawtooth',0.12);}
function beep(f,d,t='sine',v=0.2){if(!ac||muted)return;const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+d);o.connect(g).connect(effectsBus);o.start();o.stop(ac.currentTime+d);}
// ---------- HUD
const bcv=$('bc2').getContext('2d');
function drawBoost(){
  const c=human,b=Math.max(0,Math.min(100,c?c.boost:0)),pct=b/100,start=-Math.PI/2,end=start+pct*Math.PI*2;
  bcv.clearRect(0,0,90,90);bcv.lineCap='round';
  // Track and ten readable tick marks make remaining boost easier to estimate at a glance.
  bcv.lineWidth=9;bcv.strokeStyle='#000b';bcv.beginPath();bcv.arc(45,45,35,0,Math.PI*2);bcv.stroke();
  for(let i=0;i<10;i++){const a=start+i*Math.PI*0.2,inner=29,outer=40;bcv.beginPath();bcv.lineWidth=i%2===0?2:1;bcv.strokeStyle=i*0.1<=pct?'#fff9':'#c7d6e555';bcv.moveTo(45+Math.cos(a)*inner,45+Math.sin(a)*inner);bcv.lineTo(45+Math.cos(a)*outer,45+Math.sin(a)*outer);bcv.stroke();}
  if(pct>0){const color=pct<=0.2?'#ff4d5e':pct<=0.5?'#ffd34e':'#ff9a2e';bcv.shadowColor=color;bcv.shadowBlur=c&&c.in.boost?14:7;bcv.lineWidth=7;bcv.strokeStyle=c&&c.in.boost?'#fff':color;bcv.beginPath();bcv.arc(45,45,35,start,end);bcv.stroke();bcv.shadowBlur=0;}
  bcv.fillStyle=pct<=0.2?'#ff8892':'#fff';bcv.font='bold 25px Arial';bcv.textAlign='center';bcv.textBaseline='middle';bcv.fillText(String(Math.round(b)),45,44);
  bcv.fillStyle='#dcecff';bcv.font='bold 8px Arial';bcv.fillText('BOOST',45,62);
}
function fmt(t){t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
function msg(t,col){$('msg').textContent=t;$('msg').style.color=col||'#fff';$('msg').classList.remove('goal-celebration','countdown');$('msg').dataset.countText='';}
function countMsg(t){const e=$('msg');if(e.dataset.countText===t)return;e.dataset.countText=t;e.textContent=t;e.style.color='#fff';e.classList.remove('goal-celebration','countdown');void e.offsetWidth;e.classList.add('countdown');}
let boostToastTimer=0;function toastBoost(amount){const e=$('boostToast');e.textContent='TURBO  +'+amount;e.classList.remove('show');void e.offsetWidth;e.classList.add('show');boostToastTimer=1.2;}
function flashArena(team){const e=$('matchFX');e.classList.remove('blue','orange');void e.offsetWidth;e.classList.add(team===0?'blue':'orange');}
function recordReplay(dt){
  if(state!=='play')return;replayClock+=dt;if(replayClock<1/30)return;replayClock%=1/30;
  replayBuffer.push({cars:cars.map(c=>({p:c.p.clone(),q:c.g.quaternion.clone(),visible:c.g.visible})),ball:ball.p.clone(),bq:ball.m.quaternion.clone()});
  if(replayBuffer.length>100)replayBuffer.shift();
}
function applyReplay(dt){
  if(!replayFrames.length)return;
  replayPos=Math.min(replayFrames.length-1,replayPos+dt*30);
  const n=Math.floor(replayPos),mix=replayPos-n,a=replayFrames[n],b=replayFrames[Math.min(n+1,replayFrames.length-1)];if(!a)return;
  a.cars.forEach((v,i)=>{if(!cars[i])return;const nxt=b.cars[i]||v;cars[i].p.copy(v.p).lerp(nxt.p,mix);cars[i].g.position.copy(cars[i].p);cars[i].g.quaternion.copy(v.q).slerp(nxt.q,mix);cars[i].g.visible=mix<0.5?v.visible:nxt.visible;});
  ball.p.copy(a.ball).lerp(b.ball,mix);ball.m.position.copy(ball.p);ball.m.quaternion.copy(a.bq).slerp(b.bq,mix);
}
function updateReplayCam(dt){
  if(!human)return;
  const dir=goalTeam===0?1:-1,phase=replayFrames.length>1?Math.max(0,Math.min(1,replayPos/(replayFrames.length-1))):1;
  const scorer=replayScorer>=0?cars[replayScorer]:null;
  const actor=scorer&&scorer.g.visible?scorer.p:ball.p;
  const side=replayCamSide||1;
  // Cám. televisiva trasera-lateral: mantiene pelota y autor en cuadro, rotando el eje hacia el arco.
  const closing=Math.max(0,Math.min(1,(phase-0.48)/0.45)),ease=closing*closing*(3-2*closing);
  const sideOffset=side*(15-6*ease),backOffset=-dir*(22-9*ease),height=8-2.3*ease;
  const want=tv2.set(Math.max(-W+3,Math.min(W-3,ball.p.x+sideOffset)),Math.min(H-3,height+Math.max(0,ball.p.y-5)*0.22),Math.max(-L+3,Math.min(L-3,ball.p.z+backOffset)));
  const goalFocus=tv.set(Math.max(-GW*0.62,Math.min(GW*0.62,ball.p.x*0.45)),Math.max(2,Math.min(GH*0.65,ball.p.y*0.55)),dir*(L+GD*0.32));
  const look=tv3.set(ball.p.x,Math.max(1.8,ball.p.y*0.72+0.6),ball.p.z);
  look.lerp(goalFocus,ease*0.46);
  // El jugador que definió entra en el encuadre, sin dejar que la cámara abandone la pelota.
  if(scorer&&scorer.g.visible){const actorLook=tv.copy(actor);actorLook.y+=1.1;look.lerp(actorLook,0.13);}
  if(!replayCamReady){camera.position.copy(want);replayCamLook.copy(look);replayCamReady=true;}
  const blend=1-Math.exp(-(3.4+ease*1.8)*dt);camera.position.lerp(want,blend);replayCamLook.lerp(look,1-Math.exp(-5.2*dt));camera.lookAt(replayCamLook);
  const targetFov=Math.max(72,Math.min(cameraFov,82));camera.fov+=(targetFov-camera.fov)*(1-Math.exp(-2.5*dt));camera.updateProjectionMatrix();
}
function finishGoalSequence(){
  replayCamReady=false;if(camera.fov!==cameraFov){camera.fov=cameraFov;camera.updateProjectionMatrix();}
  if(cur.training){resetTraining();return;}
  if(!overtime&&timeLeft<=0&&score[0]!==score[1]){end();return;}
  if(overtime){end();return;}
  kickoff();
}
function startGoalReplay(){
  replayPos=0;replayCamReady=false;state='replay';stTimer=replayFrames.length/30;
  const label=goalTeam===0?'AZUL':'NARANJA';msg('REPETICIÓN · GOL DEL '+label,goalTeam===0?'#4a8dff':'#ff9a2e');
}
// ---------- flow
function goal(team){
  if(effectsOn)goalBurst(team);
  const pinchGoal=ball.pinchAt&&performance.now()-ball.pinchAt<8000&&ball.pinchCar&&ball.pinchCar.team===team;
  if(pinchGoal){award(ball.pinchCar,ball.pinchType+' AL ARCO',100,'#63eaff');ball.pinchAt=0;}
  if(cur.training){state='goal';stTimer=2;goalReplayPending=false;const name=lastTouch&&lastTouch.human?playerName:'Autor desconocido';const speed=Math.round(ball.v.length()*3.6);const text=pinchGoal?'¡'+ball.pinchType+' AL ARCO!':'¡GOL!';$('trinfo').textContent=text+' · Reiniciando la práctica…';msg(text+'\n'+name+'\n'+speed+' km/h');beep(700,0.25,'sine',0.2);return;}
  score[team]++;const playerGoal=!!(lastTouch&&lastTouch.human&&lastTouch.team===team&&team===human.team);if(playerGoal){awardXP(10);toastGoalXP();}const scoreNode=$(team===0?'sb':'so');scoreNode.classList.remove('score-pop');void scoreNode.offsetWidth;scoreNode.classList.add('score-pop');flashArena(team);if(lastTouch&&lastTouch.team===team){lastTouch.stats.g++;award(lastTouch,'¡GOL!',100,'#ffffff');
    if(prevTouch&&prevTouch.car!==lastTouch&&prevTouch.car.team===team&&performance.now()-prevTouch.t<7000){prevTouch.car.stats.a++;award(prevTouch.car,'ASISTENCIA',50,'#7ad0ff');}}
  goalTeam=team;
  const scoring=team?'NARANJA':'AZUL';
  const scorer=lastTouch?(lastTouch.human?playerName:'Bot '+(lastTouch.team?'naranja':'azul')+' '+(cars.filter(c=>c.team===lastTouch.team).indexOf(lastTouch)+1)):'Autor desconocido';
  const goalHeadline=lastTouch&&lastTouch.team!==team?'¡GOL EN CONTRA!':lastTouch?'¡'+scorer+' METIÓ GOL!':'¡GOL DEL '+scoring+'!';
  const kmh=Math.round(ball.v.length()*3.6);goalKmh=kmh;
  replayBuffer.push({cars:cars.map(c=>({p:c.p.clone(),q:c.g.quaternion.clone(),visible:c.g.visible})),ball:ball.p.clone(),bq:ball.m.quaternion.clone()});
  replayFrames=replayBuffer.slice(-90);replayPos=0;replayScorer=lastTouch?cars.indexOf(lastTouch):-1;replayCamSide=replayScorer>=0?(cars[replayScorer].p.x<0?-1:1):(ball.p.x<0?-1:1);replayCamReady=false;goalReplayPending=replayFrames.length>4;
  state='goal';stTimer=2.2;
  msg(goalHeadline+(lastTouch&&lastTouch.team===team?'':'\n'+scorer)+'\n'+kmh+' km/h',team?'#ff9a2e':'#4a8dff');$('msg').classList.add('goal-celebration');
  cars.forEach(c=>{c.dead=0;c.g.visible=true;c.wall=null;c.wallCool=3;c.turtle=false;c.recovering=false;c.cancel=0;c.flip=0;c.fly=3;c.ground=false;c.p.y+=0.6;c.v.x+=(Math.random()-0.5)*26;c.v.z+=(Math.random()-0.5)*26;c.v.y=14+Math.random()*12;c.spin={x:(Math.random()-0.5)*14,z:(Math.random()-0.5)*14};boom(c.p,team?0xff8a1e:0x1e6bff,10);});
  confettiBurst(team);rumble(600,1,1);
  boom(ball.p,team?0xff8a1e:0x1e6bff,80);beep(520,0.5,'square',0.25);setTimeout(()=>beep(780,0.6,'square',0.25),250);sfxHorn();sfxCheer();
}
let showCar=null,menuT=0;
function buildShow(){if(showCar){removeCar(showCar);}showCar=makeCar(0,true,0,cfg.color,cfg.model);showCar.p.set(0,0.7,0);showCar.g.position.copy(showCar.p);}
function showMenu(res){
  replayCamReady=false;if(camera.fov!==cameraFov){camera.fov=cameraFov;camera.updateProjectionMatrix();}
  setChatOpen(false);setStatsOpen(false);$('chatToggle').classList.add('hid');$('statsToggle').classList.add('hid');voteActive=false;matchSearchActive=false;pendingMatch=null;
  if(lanRole&&window.LanBridge)window.LanBridge.stop();lanRole=null;lanGameStarted=false;
  $('rs').classList.add('hid');cars.forEach(c=>removeCar(c));cars.length=0;human=null;state='menu';window.__menu=true;ballCam=true;
  ball.p.set(14,BR,-6);ball.v.set(0,0,0);ball.m.position.copy(ball.p);
  buildShow();menuOffset();msg('');
  $('res').textContent=res||'';panel('pm');$('nt').classList.toggle('hid',!(tourney&&!tourney.done));
  $('demoStatus').classList.add('hid');$('demoStatus').classList.remove('shield');$('menu').classList.remove('hid');$('hud').classList.add('hid');
  ['stick','bj','bb','bd','bc','br','pz','trreset','trinfo','beginnerToggle','beginnerHint'].forEach(x=>$(x).classList.add('hid'));beginnerAssistGroup.visible=false;
  if(!beginnerAsked){panel('beginnerPanel');state='beginnerPrompt';}
}
let lastCur=null,rsAction=null,resT=0,resWin=false,endWait=0;
function end(){
  if(state==='end'||state==='result'||!human)return;
  const winner=score[0]>score[1]?'AZUL':'NARANJA';
  state='end';endWait=3;window.__menu=false;camera.clearViewOffset();
  msg('¡GANÓ EL EQUIPO '+winner+'!',winner==='AZUL'?'#4a8dff':'#ff9a2e');$('msg').classList.add('goal-celebration');
  if(lanRole==='host')sendLanSnapshot(1);
}
function showResult(title,sub,col,win,label,fn){
  setChatOpen(false);setStatsOpen(false);$('chatToggle').classList.add('hid');$('statsToggle').classList.add('hid');cars.forEach(c=>removeCar(c));cars.length=0;human=null;state='result';window.__menu=false;if(lanRole==='host')sendLanSnapshot(1);
  camera.clearViewOffset();
  ball.p.set(16,BR,-8);ball.v.set(0,0,0);ball.m.position.copy(ball.p);
  buildShow();msg('');
  $('rt').textContent=title;$('rt').style.color=col;$('rsub').textContent=sub;
  $('rag').textContent=label;rsAction=fn;
  $('rs').classList.remove('hid');$('menu').classList.add('hid');$('hud').classList.add('hid');
  ['stick','bj','bb','bd','bc','br','pz','trreset','trinfo'].forEach(x=>$(x).classList.add('hid'));
  resWin=win;resT=0;if(win){confettiBurst(0);beep(660,0.3,'square',0.2);setTimeout(()=>beep(990,0.5,'square',0.2),200);}
}
$('rag').addEventListener('click',()=>{audioInit();$('rs').classList.add('hid');if(rsAction)rsAction();});
$('rmn').addEventListener('click',()=>{$('rs').classList.add('hid');showMenu(tourney&&!tourney.done?'TORNEO en pausa: elegí Continuar torneo':'');});
function completeMatch(){
  const st=human.stats,win=score[human.team]>score[1-human.team];lastCur=cur;
  let mvp=cars[0];cars.forEach(c=>{if(c.stats.pts>mvp.stats.pts)mvp=c;});
  const nm=c=>c.human?'VOS':(c.team===0?'Bot azul ':'Bot naranja ')+(cars.indexOf(c)+1);
  const board=cars.slice().sort((a,b)=>b.stats.pts-a.stats.pts).map(c=>nm(c)+' · '+c.stats.pts+' pts · G'+c.stats.g+' A'+c.stats.a+' At'+c.stats.sv).join('\n');
  const progression=awardMatchXP(win);const levelSummary=progression?'\n+'+progression.xp+' XP'+describeRewards(progression):'';
  const info='Resultado '+score[0]+' - '+score[1]+(cur.mode?' · Bots: '+DIFF[cur.diff].n:'')+'\nTus puntos: '+st.pts+' · Trucos: '+st.t+' · Demos: '+st.d+(cur.mode?'\nMVP: '+nm(mvp)+'\n'+board:'')+levelSummary;
  if(cur.t&&tourney){
    tourney.gf+=score[human.team];tourney.ga+=score[1-human.team];if(win)tourney.w++;else tourney.l++;
    tourney.log.push((win?'GANASTE ':'PERDISTE ')+'vs '+TR.names[tourney.r]+' '+score[0]+'-'+score[1]);tourney.r++;
    const lg=tourney.log.join('\n');
    if(tourney.r>=TR.rounds){
      const w=tourney.w;const res=w>=3?'¡CAMPEÓN DEL TORNEO!':w===2?'FINALISTA DEL TORNEO':'ELIMINADO DEL TORNEO';
      tourney.done=true;const champ=w>=3;
      let tournamentBonus='';if(champ&&!tourney.bonusAwarded){const bonus=awardXP(500);tourney.bonusAwarded=true;if(bonus)tournamentBonus='\n+500 XP · BONO POR GANAR EL TORNEO'+describeRewards(bonus);}
      showResult(res,(w*3)+' puntos\n'+lg+levelSummary+tournamentBonus,champ?'#ffd24a':'#ff6a6a',champ,'NUEVO TORNEO',()=>{tourney={r:0,w:0,l:0,gf:0,ga:0,log:[]};playRound();});return;
    }
    showResult(win?'¡GANASTE!':'PERDISTE',info+'\nTORNEO · '+(tourney.w*3)+' pts · siguiente: '+TR.names[tourney.r],win?'#4aff8a':'#ff6a6a',win,'SIGUIENTE PARTIDO',()=>playRound());return;
  }
  showResult(win?'¡GANASTE!':'PERDISTE',info,win?'#4aff8a':'#ff6a6a',win,'BUSCAR PARTIDA',()=>beginMapVote({mode:lastCur.mode,dur:lastCur.dur,comp:lastCur.comp}));
}
const TRAINING={
 free:{name:'LIBRE',hint:'Practicá lo que quieras · R o REINICIAR para resetear.'},
 psycho:{name:'PSYCHO SHOT',hint:'La pelota viene del tablero: saltá y pegale de aire hacia el arco rival.'},
 pinch:{name:'WALL PINCH',hint:'Llevá la pelota casi pegada a la pared y comprimila con un impacto fuerte. No hay tiro automático.'},
 kuxir:{name:'KUXIR PINCH',hint:'Alineate en diagonal y comprimí la pelota contra la pared con velocidad y un contacto limpio.'},
 groundpinch:{name:'GROUND PINCH',hint:'Saltá y caé sobre la pelota con un golpe descendente rápido, apretándola contra el piso.'},
 cornerpinch:{name:'CORNER PINCH',hint:'Buscá la esquina y entrá en diagonal: necesitás comprimir la pelota contra las dos paredes.'},
 backboardpinch:{name:'BACKBOARD PINCH',hint:'Golpeá fuerte la pelota contra la parte sólida del fondo; el rebote depende del impacto y el ángulo.'},
 ceilingpinch:{name:'CEILING PINCH',hint:'Elevá la pelota y comprimila contra el techo con un contacto aéreo fuerte.'},
 musty:{name:'MUSTY FLICK',hint:'Con la pelota arriba y cerca: saltá y hacé el segundo salto hacia atrás.'},
 aerial:{name:'AÉREO AL ARCO',hint:'Celular: tocá SALTO, bajá el joystick para levantar la trompa y mantené TURBO a la vez. Teclado: Espacio + S + Shift.'},
 wave:{name:'WAVE DASH',hint:'Saltá hacia adelante y aterrizá con velocidad para encadenar un wave dash.'},
 flick:{name:'FLICKS',hint:'Con la pelota arriba: saltá y después SALTO + adelante, diagonal o lateral.'},
 flipcancel:{name:'FLIP CANCEL',hint:'Saltá, hacé el segundo salto hacia adelante y enseguida llevá el joystick hacia atrás.'},
 recovery:{name:'RECUPERACIÓN CON DERRAPE',hint:'Al tocar el suelo de ruedas con velocidad lateral, mantené DERRAPE.'},
 flipreset:{name:'FLIP RESET',hint:'Estás invertido debajo de la pelota: turbo para acercarte y tocala con las cuatro ruedas sin aterrizar.'}
};
function resetTraining(){
  if(!cur.training||!human)return;
  const t=TRAINING[cur.training]||TRAINING.free;
  cars.forEach(c=>{if(!c.human)removeCar(c)});
  goalReplayPending=false;replayBuffer=[];replayFrames=[];replayClock=0;
  const c=human;c.dead=0;c.wall=null;c.wallCool=0;c.g.visible=true;c.v.set(0,0,0);c.pitch=c.roll=0;c.yaw=0;c.ground=true;c.turtle=false;c.recovering=false;c.waveDashPending=false;c.waveDashT=0;c.landingSettle=0;c.turtleT=0;c.groundPitchV=0;c.groundRollV=0;c.airTiltDt=0;c.jumpHoldActive=false;c.jumpHoldT=0;c.boost=100;c.boostCarry=0;c.flip=0;c.cancel=0;c.hf=false;c.fAge=99;c.fT=0;c.fly=0;c.jumps=1;c.jt=0;c.jt2=0;c.aerial=false;c.botFlip=false;c.stuck=false;c.stuckT=0;c.mustyUntil=0;c.flipResetLock=false;c.in.jump=false;c.in.boost=false;c.in.drift=false;c.in.x=c.in.y=c.in.roll=0;
  ball.v.set(0,0,0);ball.lastBackboard=0;ball.pinchAt=0;ball.pinchCar=null;ball.pinchType='';ball.backboardSide=0;ball.pv={x:0,y:0,z:0};lastTouch=null;prevTouch=null;score=[0,0];pads.forEach(p=>{p.t=0;p.m.visible=true;p.ring.visible=true;p.core.visible=true;});
  if(cur.training==='psycho'){
    c.p.set(0,0.7,-L+18);c.yaw=0;
    ball.p.set(0,GH+1.4,-L+BR+1.8);ball.v.set(0,1,24);ball.lastBackboard=performance.now();ball.backboardSide=-1;
  }else if(cur.training==='pinch'||cur.training==='kuxir'){
    c.p.set(W-12,0.7,-24);c.yaw=0.42;c.v.set(11,0,23);
    ball.p.set(W-BR-0.35,BR,-15);ball.v.set(0,0,0);
  }else if(cur.training==='groundpinch'){
    c.p.set(0,0.7,-25);c.yaw=0;c.v.set(0,0,29);ball.p.set(0,BR,-17);
  }else if(cur.training==='cornerpinch'){
    c.p.set(W-12,0.7,L-17);c.yaw=2.45;c.v.set(15,0,18);ball.p.set(W-BR-0.35,BR,L-BR-0.35);
  }else if(cur.training==='backboardpinch'){
    c.p.set(0,0.7,L-15);c.yaw=0;c.v.set(0,0,25);ball.p.set(0,GH+2,L-BR-0.35);
  }else if(cur.training==='ceilingpinch'){
    c.p.set(0,H-5,-20);c.yaw=0;c.ground=false;c.v.set(0,4,18);ball.p.set(0,H-BR-0.2,-12);ball.v.set(0,0,0);
  }else if(cur.training==='musty'){
    c.p.set(0,0.7,-27);c.yaw=0;ball.p.set(0,4,-17);
  }else if(cur.training==='flick'){
    c.p.set(0,0.7,-25);c.yaw=0;ball.p.set(0,c.p.y+BR+0.6,-25);ball.v.set(0,0,0);
  }else if(cur.training==='flipcancel'){
    c.p.set(0,0.7,-25);c.yaw=0;c.v.set(0,0,16);ball.p.set(0,BR,5);
  }else if(cur.training==='recovery'){
    c.p.set(0,7,-25);c.yaw=0;c.ground=false;c.jumps=1;c.v.set(14,-4,10);ball.p.set(0,BR,10);
  }else if(cur.training==='flipreset'){
    c.p.set(0,5,-22.4);c.yaw=0;c.roll=Math.PI;c.ground=false;c.jumps=0;c.flipResetLock=false;c.v.set(0,6,7);ball.p.set(0,7.8,-21);ball.v.set(0,0,0);
  }else if(cur.training==='aerial'){
    c.p.set(0,0.7,-19);c.yaw=0;ball.p.set(7,12,-2);ball.v.set(-1,0,3);
  }else if(cur.training==='wave'){
    c.p.set(0,0.7,-18);c.yaw=0;ball.p.set(0,BR,0);
  }else{
    c.p.set(0,0.7,-23);c.yaw=0;ball.p.set(0,BR,0);
  }
  c.g.position.copy(c.p);c.g.quaternion.copy(carQ(c));ball.m.position.copy(ball.p);ball.m.rotation.set(0,0,0);
  ballCam=true;recenterCamera();state='play';stTimer=0;timeLeft=99999;overtime=false;msg('');
  $('trinfo').textContent=t.name+' · '+t.hint;$('trinfo').classList.remove('hid');
  $('tm').textContent='∞';$('sb').textContent='0';$('so').textContent='0';
}
let xpAwarded=false;
function startGame(m){
  if(m.mode&&!m.training)m.diff=m.t?3:chooseDifficulty(m);xpAwarded=false;
  $('demoStatus').classList.add('hid');$('demoStatus').classList.remove('shield');$('rs').classList.add('hid');cur=m;if(!m.t)tourney=null;if(showCar){removeCar(showCar);showCar=null;}
  camera.clearViewOffset();window.__menu=false;
  $('menu').classList.add('hid');$('hud').classList.remove('hid');setChatOpen(false);setStatsOpen(false);$('chatToggle').classList.remove('hid');$('statsToggle').classList.remove('hid');
  ['stick','bj','bb','bd','bc','br','pz'].forEach(x=>$(x).classList.remove('hid'));$('beginnerToggle').classList.remove('hid');$('beginnerHint').classList.toggle('hid',!beginnerMode);$('trreset').classList.toggle('hid',!m.training);$('trinfo').classList.toggle('hid',!m.training);msg('');newMatch();if(m.training)resetTraining();else{state='play';stTimer=0;countMsg('');}
}
let pauseReturnState='play';
function openPause(){
  if(lanRole==='client')return;
  if(!['play','goal','count','replay'].includes(state))return;
  pauseReturnState=state;state='paused';setChatOpen(false);setStatsOpen(false);$('chatToggle').classList.add('hid');$('statsToggle').classList.add('hid');if(lanRole==='host')sendLanSnapshot(1);menuFocus=0;touchStick.x=touchStick.y=0;sid=null;kn.style.left='45px';kn.style.top='45px';tb.j=tb.b=tb.d=false;tb.r=0;camPointer=null;if(engG)engG.gain.value=0;if(eng2G)eng2G.gain.value=0;if(engNoiseG)engNoiseG.gain.value=0;if(bG)bG.gain.value=0;if(boostToneG)boostToneG.gain.value=0;$('garagePauseNote').classList.remove('hid');$('menu').classList.remove('hid');panel('pausePanel');$('res').textContent='PARTIDA EN PAUSA';
}
function closePause(){
  if(state!=='paused')return;
  state=pauseReturnState;if(lanRole==='host')sendLanSnapshot(1);if(human){$('chatToggle').classList.remove('hid');$('statsToggle').classList.remove('hid');}$('garagePauseNote').classList.add('hid');$('menu').classList.add('hid');
  if(human){human.in.jump=false;human.in.boost=false;human.in.drift=false;human.in.x=human.in.y=human.in.roll=0;}
}
function togglePause(){if(lanRole==='client'){if(window.LanBridge)window.LanBridge.stop();lanRole=null;lanGameStarted=false;showMenu('Saliste de la partida LAN');return;}if(state==='paused')closePause();else openPause();}
$('pauseResume').addEventListener('click',closePause);
$('pauseOptions').addEventListener('click',()=>panel('po'));
$('pauseGarage').addEventListener('click',()=>panel('pg'));
$('pauseExit').addEventListener('click',()=>{$('garagePauseNote').classList.add('hid');if(lanRole&&window.LanBridge)window.LanBridge.stop();lanRole=null;lanGameStarted=false;showMenu('');});
$('pz').addEventListener('click',togglePause);
$('trreset').addEventListener('click',()=>resetTraining());
const upd=(dt)=>{
  if(state==='result'){stepParts(dt);resT+=dt;if(resWin&&resT>2.2){resT=0;confettiBurst(0);}return;}
  if(state==='end'&&!(lanRole==='client'&&lanGameStarted)){endWait-=dt;if(endWait<=0){completeMatch();return;}}
  if(state==='matchSearch'&&matchSearchActive){
    if(matchPreviewTime>0){
      matchPreviewTime=Math.max(0,3-(performance.now()-previewStartedAt)/1000);
      $('searchCountdown').textContent=String(Math.ceil(matchPreviewTime));
      if(matchPreviewTime<=0){
        const m=pendingMatch;
        if(m&&m.lan&&lanRole==='host'){if(matchClientReady){matchSearchActive=false;pendingMatch=null;matchSearchData=null;lanGameStarted=false;startLanMatch('host');}else{$('searchStatus').textContent='MAPA LISTO · ESPERANDO JUGADOR';matchPreviewTime=-1;}return;}
        if(matchIsLanClient){$('searchStatus').textContent='MAPA LISTO · ESPERANDO AL ANFITRIÓN';matchPreviewTime=-1;if(window.LanBridge)window.LanBridge.send(JSON.stringify({type:'readyAfterMap'}));return;}
        matchSearchActive=false;pendingMatch=null;matchSearchData=null;
        if(m)startGame(m);
      }
      return;
    }
    if(matchPreviewTime<0)return;
    matchSearchElapsed=(performance.now()-searchStartedAt)/1000;
    $('searchCountdown').textContent=String(Math.max(0,10-Math.floor(matchSearchElapsed)));
    if(matchSearchElapsed>=10){
      if(matchIsLanClient){$('searchStatus').textContent='BUSCANDO PARTIDA · ESPERANDO AL ANFITRIÓN';return;}
      const chosen=MAPS[Math.floor(Math.random()*MAPS.length)];showSearchMap(chosen.id);matchPreviewTime=3;previewStartedAt=performance.now();
      if(lanRole==='host'&&window.LanBridge)window.LanBridge.send(JSON.stringify({type:'randomMapChosen',map:chosen.id}));
    }
    return;
  }
  if(state==='mapVote'){voteElapsed=Math.min(voteDuration,voteElapsed+dt);while(botVoteQueue.length&&botVoteQueue[0].at<=voteElapsed){botVoteQueue.shift();botVotesShown++;renderMapVote();if(lanRole==='host')broadcastMapVote();}renderMapVote();if(voteElapsed>=voteDuration){if(lanRole==='client')renderMapVote();else finishMapVote();}return;}
  if(state==='menu'||state==='paused'||state==='beginnerPrompt')return;
  updateBotChat(dt);if(!$('statsPanel').classList.contains('hid')){statsRefresh-=dt;if(statsRefresh<=0){statsRefresh=0.5;renderStatsBoard();}}
  if(lanRole==='host'&&lanRemote){lanInputAge+=dt;if(lanInputAge>0.20){lanRemoteInput={x:0,y:0,jump:false,boost:false,drift:false,roll:0};Object.assign(lanRemote.in,lanRemoteInput);}}
  if(lanRole==='client'&&lanGameStarted){readHuman();if(lanRole==='client'&&lanGameStarted){sendLanInput(dt);$('spd').textContent=Math.round(human.v.length()*3.6)+' km/h';drawBoost();}return;}
  readHuman();
  if(state==='paused')return;
  if(state==='replay'){applyReplay(dt);stTimer-=dt;if(stTimer<=0)finishGoalSequence();stepParts(dt);sendLanSnapshot(dt);return;}
  if(state==='count'){stTimer-=dt;countMsg(stTimer>0.2?String(Math.ceil(stTimer-0.2)):'¡YA!');
    if(Math.ceil(stTimer)!==Math.ceil(stTimer+dt))beep(stTimer<0.7?880:stTimer<1.7?660:440,0.16,'sine',0.22);
    if(stTimer<=0){state='play';msg('');}
  }
  if(state==='goal'){stTimer-=dt;if(stTimer<=0){if(goalReplayPending){goalReplayPending=false;startGoalReplay();return;}finishGoalSequence();return;}}
  if(state==='play'||state==='goal'||state==='count'||state==='end'){
    pathT-=dt;if(pathT<=0){pathT=0.1;predictBall();}
    const frozen=state==='count';
    const sub=4,sdt=dt/sub;
    for(let s=0;s<sub;s++){
      for(const c of cars){if(!c.human&&!c.remote)botAI(c,sdt);else if(c.remote){if(lanInputAge>0.20)Object.assign(c.in,{x:0,y:0,jump:false,boost:false,drift:false,roll:0});else Object.assign(c.in,lanRemoteInput);}
        if(c.fly>0){c.fly-=sdt;c.in.x=c.in.y=c.in.roll=0;c.in.jump=c.in.boost=c.in.drift=false;}
        if(frozen){c.in.y=0;c.in.boost=false;c.in.jump=false;}
        stepCar(c,sdt);}
      if(state!=='goal')carCar();
      if(!frozen){stepBall(sdt);if(state!=='goal')for(const c of cars)carBall(c);}
    }
    if(state==='play'){
      if(cur.mode&&!overtime){timeLeft-=dt;if(timeLeft<=0){timeLeft=0;if(score[0]===score[1]){overtime=true;msg('¡TIEMPO EXTRA!');setTimeout(()=>{if(state==='play')msg('');},2000);}else{end();return;}}}
      if(ball.p.z>L+BR*0.8)goal(0);else if(ball.p.z<-L-BR*0.8)goal(1);
    }
  }
  recordReplay(dt);
  stepParts(dt);
  // pads rotate
  for(const p of pads){p.m.rotation.y+=dt*1.4;p.ring.rotation.z+=dt*0.8;const pulse=1+Math.sin(performance.now()*0.004+p.x*0.1+p.z*0.1)*0.07;p.ring.scale.setScalar(pulse);p.core.rotation.y+=dt*1.8;p.core.rotation.x+=dt*0.6;}
  if(trkT>0){trkT-=dt;if(trkT<0.5)$('trk').style.opacity=Math.max(0,trkT/0.5);}if(boostToastTimer>0){boostToastTimer-=dt;if(boostToastTimer<=0)$('boostToast').classList.remove('show');}
  $('sb').textContent=score[0];$('so').textContent=score[1];$('tm').textContent=cur.mode?(overtime?'+OT':fmt(timeLeft)):'∞';$('tm').classList.toggle('urgent',!!cur.mode&&!overtime&&timeLeft<=10);
  const sp=human.v.length();const kmh=Math.round(sp*3.6);$('spd').textContent=kmh+' km/h';$('spd').classList.toggle('supersonic',sp>=48);drawBoost();
  const drive=!muted&&human&&human.dead<=0&&(state==='play'||state==='count'||state==='goal');
  const throttle=drive?Math.max(0,Math.min(1,Math.abs(human.in.y))):0;
  const boosting=drive&&human.in.boost&&human.boost>0;
  const engineSpeed=Math.min(52,sp),gear=engineSpeed<13?0:engineSpeed<25?1:engineSpeed<38?2:3,gearStart=[0,12,24,37][gear];const engineHz=70+Math.max(0,engineSpeed-gearStart)*(gear===0?7.4:gear===1?6.5:gear===2?5.6:4.6)+throttle*22+(boosting?18:0);
  if(ac&&engG){const now=ac.currentTime;eng.frequency.setTargetAtTime(engineHz,now,0.045);if(eng2)eng2.frequency.setTargetAtTime(engineHz*2.02,now,0.05);engG.gain.setTargetAtTime(drive?0.042+throttle*0.024+(boosting?0.014:0):0,now,0.07);if(eng2G)eng2G.gain.setTargetAtTime(drive?0.009+throttle*0.008:0,now,0.08);if(engFilter)engFilter.frequency.setTargetAtTime(760+Math.min(52,sp)*20+throttle*420,now,0.08);if(engNoiseG)engNoiseG.gain.setTargetAtTime(drive?0.006+throttle*0.012:0,now,0.12);if(engNoiseFilter)engNoiseFilter.frequency.setTargetAtTime(210+Math.min(52,sp)*3,now,0.12);}
  if(bG&&ac){const now=ac.currentTime;bG.gain.setTargetAtTime(boosting?0.16+Math.min(sp/52,1)*0.045:0,now,boosting?0.035:0.11);if(bF)bF.frequency.setTargetAtTime(620+Math.min(sp,52)*15,now,0.07);if(boostTone){boostTone.frequency.setTargetAtTime(105+Math.min(sp,52)*4.8,now,0.06);boostToneG.gain.setTargetAtTime(boosting?0.018+Math.min(sp/52,1)*0.012:0,now,boosting?0.04:0.1);}}
  sendLanSnapshot(dt);
};
function updCam(dt){
  const c=human;if(!c)return;
  const tgt=tv.copy(c.p);
  let baseYaw;
  let look;
  if(ballCam){
    const dir=tv2.copy(ball.p).sub(c.p);dir.y=0;if(dir.lengthSq()<1)dir.set(Math.sin(c.yaw),0,Math.cos(c.yaw));dir.normalize();
    baseYaw=Math.atan2(dir.x,dir.z);
    look=tv.copy(c.p).lerp(ball.p,0.55);look.y=Math.max(2,look.y*0.8);
  }else{
    baseYaw=c.yaw;
    look=tv.copy(c.p).add(tv2.set(Math.sin(c.yaw),0,Math.cos(c.yaw)).multiplyScalar(10));look.y=2;
  }
  const a=baseYaw+camYawOffset,dist=cameraDistance,cp=Math.cos(camPitch);
  const want=tv3.set(c.p.x-Math.sin(a)*dist*cp,c.p.y+Math.sin(camPitch)*dist+cameraHeight,c.p.z-Math.cos(a)*dist*cp);
  const switching=performance.now()<cameraModeTransitionUntil,followRate=switching?cameraSwitchSpeed:cameraFollowSpeed,blend=1-Math.exp(-followRate*dt);
  camera.position.lerp(want,blend);
  if(camera.position.y<1.5)camera.position.y=1.5;
  camLookTarget.lerp(look,blend);camera.lookAt(camLookTarget);
  if(cameraShakeEnabled&&cameraShakePower>0.001){const t=performance.now()*0.045,amount=cameraShakePower;camera.position.x+=Math.sin(t)*amount;camera.position.y+=Math.cos(t*1.37)*amount*.65;camera.position.z+=Math.sin(t*.81)*amount;cameraShakePower*=Math.exp(-8*dt);}else cameraShakePower=0;
}
camera.position.set(0,30,-60);camera.lookAt(0,0,0);
try{graphicsMode=localStorage.getItem('ta-gfx')||'lite';shadowMode=localStorage.getItem('ta-shadow')||(['real','ultra'].includes(graphicsMode)?'dynamic':'simple');effectsOn=localStorage.getItem('ta-fx')!=='0';showPerf=localStorage.getItem('ta-fps')==='1';const savedRes=localStorage.getItem('ta-render-resolution'),mr=savedRes===null?1:Number(savedRes);if(mr>=0.1&&mr<=1)manualResolution=Math.round(mr*20)/20;nativeResolution=localStorage.getItem('ta-native-resolution')==='1'||(localStorage.getItem('ta-native-resolution')===null&&mr>=1);exactNative=localStorage.getItem('ta-exact-native')==='1';adaptiveEnabled=!exactNative&&(localStorage.getItem('ta-adaptive')!=='0'||nativeResolution);const rf=localStorage.getItem('ta-reflections');reflectionsEnabled=rf===null?['real','good','ultra'].includes(graphicsMode):rf==='1';const br2=Number(localStorage.getItem('ta-brightness-v2')),br=Number(localStorage.getItem('ta-brightness'));if(br2>=1&&br2<=1.8)brightness=br2;else{brightness=1.2;localStorage.setItem('ta-brightness-v2','1.2');}}catch(e){}
try{beginnerMode=localStorage.getItem('ta-beginner-mode')==='1';beginnerAsked=localStorage.getItem('ta-beginner-asked')==='1';}catch(e){}applyGraphics();updatePerfVisibility();syncGraphicsButtons();syncBeginnerButtons();syncGarageButtons();updateProfileUI();applyArenaMap(selectedMap);
showMenu('');
let last=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(0.05,(now-last)/1000);last=now;
  fpsFrames++;if(now-fpsLast>=500){fpsDisplay=Math.round(fpsFrames*1000/(now-fpsLast));adaptiveGraphics(now,fpsDisplay);const ms=fpsFrames?((now-fpsLast)/fpsFrames):0;const pe=$('perf');if(pe)pe.textContent=fpsDisplay+' FPS · '+ms.toFixed(1)+' ms/frame';fpsFrames=0;fpsLast=now;}
  menuPad();
  upd(dt);updateBeginnerAssist(dt);animateHoliday(dt);
  if(lanRole==='client'&&lanGameStarted)smoothLanSnapshot(dt);
  updateCarNameTags();
  if(state==='paused'){}else if(human&&state==='replay')updateReplayCam(dt);else if(human&&state!=='menu')updCam(dt);else{const t=now/5000;if(showCar){showCar.yaw=t*2.2;showCar.g.position.copy(showCar.p);showCar.g.quaternion.copy(carQ(showCar));if(showCar.shadow){showCar.shadow.position.set(showCar.p.x,0.075,showCar.p.z);showCar.shadow.material.opacity=shadowMode==='dynamic'?0.28:0.58;}}camera.position.set(Math.sin(t)*11,3.6,Math.cos(t)*11);camera.lookAt(0,1,0);}
  ballShadow.visible=shadowMode!=='none'&&state!=='menu'&&state!=='result'&&state!=='end';
  for(const c of cars)if(c.shadow)c.shadow.visible=shadowMode!=='none'&&c.dead<=0&&state!=='menu'&&state!=='result'&&state!=='end';
  if(showCar&&showCar.shadow)showCar.shadow.visible=shadowMode!=='none'&&(state==='menu'||state==='result');
  renderer.render(scene,camera);
}
requestAnimationFrame(loop);
