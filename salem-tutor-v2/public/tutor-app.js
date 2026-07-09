/* ================= state ================= */
const state = {
  topic:"", grade:"",
  course:null,
  selectedCourses:[], selectedTrending:[],
  plan:[], planIntro:"",
  stepIndex:0,
  difficulty:2,
  streak:0, correct:0, total:0,
  stepCorrect:0, consecWrong:0,
  problem:null, attempts:0, hintsGiven:0,
  askedQuestions:[],
  chat:[],            // {who:"tutor"|"student", text}
  mode:"idle",        // idle | lesson | solving | solved
  busy:false
};
const $ = id => document.getElementById(id);

/* ================= أكاديمية موسى — course catalog ================= */
// لاحقًا: اجعل موقعك يقدّم هذا الكتالوج من /api/courses بنفس البنية،
// وضع الرابط في COURSES_URL ليُحمَّل تلقائيًا (يشمل المقررات الكبيرة مثل 29 درسًا).
const COURSES_URL = ""; // مثال: "/api/courses"
const MOOSA_COURSES = [
  {
    id:"awal-thanawi-f2-quads",
    title:"رياضيات أول ثانوي — الفصل الثاني",
    unit:"وحدة الأشكال الرباعية",
    grade:"المرحلة الثانوية",
    base:"https://moosa.tv/ar/الرياضيات/الثانوية/أول-ثانوي-2026/الفصل-الثاني/",
    lessons:[
      {t:"المضلع ومجموع زواياه الداخلية",f:"ما هو المضلع وكيف نحسب مجموع زواياه الداخلية",u:"ما-هو-المضلع-ومجموع-زاوياه-الداخلية-01KTJDB2W19JB1FQQGGARBKYHT"},
      {t:"الزوايا الخارجية للمضلع",f:"مجموع قياسات الزوايا الخارجية لأي مضلع",u:"مجموع-قياسات-الزوايا-الخارجية-للمضلع-01KTJDDKM7HH0K816PKTRSSMNC"},
      {t:"خصائص متوازي الأضلاع",f:"الأضلاع والزوايا المتقابلة في متوازي الأضلاع",u:"خصائص-متوازي-الأضلاع-01KTJHRFKE3XX2P7348F5SPRE8"},
      {t:"قطرا متوازي الأضلاع",f:"القطران ينصّف كل منهما الآخر",u:"قطرا-متوازي-الأضلاع-01KTJHT00DAH01G06YE3Q6J0QK"},
      {t:"شروط متوازي الأضلاع",f:"متى يكون الشكل الرباعي متوازي أضلاع",u:"شروط-متوازي-الأضلاع-01KTJHW6JN20SWRZ3PHM9ZJ8RY"},
      {t:"خصائص المستطيل",f:"المستطيل كحالة خاصة من متوازي الأضلاع",u:"خصائص-المستطيل-حالة-خاصة-من-متوازي-الأضلاع-01KTJHXY8J36PFK3EA3SRRJ7CS"},
      {t:"المعين",f:"المعين كحالة خاصة من متوازي الأضلاع",u:"المعين-حالة-خاصة-من-متوازي-الأضلاع-01KTJJ0HDJ92B9SGA8BWP3S0EV"},
      {t:"الشروط الكافية للمعين",f:"متى يكون متوازي الأضلاع معينًا",u:"الشروط-الكافية-للمعين-01KTJJ36KE5KB02NMJTGZ1W0EN"},
      {t:"المربع",f:"المربع كحالة خاصة من المستطيل والمعين",u:"المربع-حالة-خاصة-من-المستطيل-والمعين-01KTJJ1Z0S747NPKVZS1XBNFF8"},
      {t:"شبه المنحرف متطابق الساقين",f:"خصائص شبه المنحرف متطابق الساقين",u:"شبه-المنحرف-متطابق-الساقين-01KTJJ4EM4YG1HYTE5F9CA11KW"},
      {t:"القطعة المتوسطة لشبه المنحرف",f:"طول القطعة المتوسطة نصف مجموع القاعدتين",u:"القطعة-المتوسطة-لشبه-المنحرف-01KTJJ5T4W08C11650GA6MBC0M"}
    ]
  },
  {
    id:"thani-thanawi-f2-seq",
    title:"رياضيات ثاني ثانوي — الفصل الثاني",
    unit:"المتتابعات والمتسلسلات",
    grade:"المرحلة الثانوية",
    base:"https://moosa.tv/ar/الرياضيات/الثانوية/ثاني-ثانوي/الفصل-الثاني/",
    lessons:[
      {t:"المعادلات والمتباينات النسبية",f:"حل المعادلات والمتباينات النسبية",u:"حل-المعادلات-والمتباينات-النسبية-01KRTJ4WGTEE67Q7A1CTZ464WD"},
      {t:"المتتابعات بوصفها دوالّ",f:"فهم المتتابعة كدالة مجالها الأعداد الطبيعية",u:"المتتابعات-بوصفها-دوالّ-01KRTK7Q7GJBR3D65CT29VNSPN"},
      {t:"المتسلسلات الحسابية",f:"المتتابعات والمتسلسلات الحسابية: الحد النوني والمجموع",u:"المتتابعات-والمتسلسلات-الحسابية-01KRTNX167EJ4WGHXSCJHD51FX"},
      {t:"المتسلسلات الهندسية",f:"المتتابعات والمتسلسلات الهندسية: الأساس والمجموع",u:"المتتابعات-والمتسلسلات-الهندسية-01KRTRCKBHNQSE69SSTHWSX8GQ"},
      {t:"المتسلسلات اللانهائية",f:"مجموع المتسلسلة الهندسية اللانهائية عند |ر| < 1",u:"المتسلسلات-الهندسية-اللانهائية-01KRTW19J8017JW6S71JYGP94R"},
      {t:"نظرية ذات الحدين",f:"مفكوك ذات الحدين ومعاملاته",u:"نظرية-ذات-الحدين-01KRTXHH2EWEP4X2M04W084S9Y"},
      {t:"الاستقراء الرياضي",f:"البرهان باستعمال مبدأ الاستقراء الرياضي",u:"البرهان-باستعمال-مبدأ-الاستقراء-الرياضيّ-01KRTYSZFXN5T3XCGVTN2MD3N5"}
    ]
  }
];
let catalog = MOOSA_COURSES;
// FR-1.4: course cards are multi-select toggles, not immediate navigation —
// the merged roadmap is built once by buildMergedRoadmap().
function renderCourseCards(){
  const grid=$("courseGrid");grid.innerHTML="";
  catalog.forEach(c=>{
    const b=document.createElement("button");
    b.className="course-card";b.type="button";
    b.innerHTML=`<div class="cc-title">${c.title}</div><div class="cc-meta">${c.unit} · ${c.lessons.length} درسًا · 🎬 مع فيديوهات الشرح</div>`;
    b.onclick=()=>toggleCourse(c,b);
    grid.appendChild(b);
  });
}
function toggleCourse(c,btn){
  const i=state.selectedCourses.indexOf(c);
  if(i>=0){state.selectedCourses.splice(i,1);btn.classList.remove("selected");}
  else{state.selectedCourses.push(c);btn.classList.add("selected");}
}
async function loadCatalog(){
  if(!COURSES_URL){renderCourseCards();return;}
  try{
    const r=await fetch(COURSES_URL);
    if(r.ok){const list=await r.json();if(Array.isArray(list)&&list.length)catalog=list;}
  }catch(e){console.warn("catalog fallback",e);}
  renderCourseCards();
}
loadCatalog();

// The pure step-shape each source contributes to a merged roadmap (FR-2.1/2.2)
// — kept as its own function since selectCourse() used to inline this.
function courseToSteps(c){
  return c.lessons.map(l=>({title:l.t,focus:l.f,url:l.u?c.base+l.u:null}));
}
// The free-topic LLM planning call, extracted from the old $("btnPlan").onclick
// so it can be one segment among several in a merged roadmap.
async function planFreeTopicSteps(topic,grade){
  const prompt=`أنت وكيل تخطيط تعليمي عربي. الموضوع: "${topic}" للمرحلة: ${grade}.
صمّم خطة دراسية من 4 إلى 5 خطوات متدرجة من الأساسيات إلى الإتقان.
أجب بصيغة JSON فقط بدون أي نص آخر وبدون Markdown:
{"intro":"جملة أو جملتان تصفان الرحلة","steps":[{"title":"عنوان قصير (كلمتان إلى ثلاث)","focus":"وصف المفهوم في جملة"}]}`;
  const plan=parseJSON(await callClaude(prompt));
  return {intro:plan.intro||"",steps:plan.steps.slice(0,6)};
}

/* ================= trending (FR-1.3, data-driven, recency-only for now) ================= */
async function loadTrending(){
  const wrap=$("trendingWrap"),row=$("trendingChips");
  try{
    const grade=getGradeContext();
    const r=await fetch("/api/trending?stage="+encodeURIComponent(grade));
    const {items}=r.ok?await r.json():{items:[]};
    if(!items||!items.length){wrap.hidden=true;return;}
    wrap.hidden=false;row.innerHTML="";
    items.forEach(it=>{
      const b=document.createElement("button");
      b.className="chip";b.type="button";b.textContent="🔥 "+it.nameAr;
      b.onclick=()=>{
        const i=state.selectedTrending.indexOf(it);
        if(i>=0){state.selectedTrending.splice(i,1);b.classList.remove("selected");}
        else{state.selectedTrending.push(it);b.classList.add("selected");}
      };
      row.appendChild(b);
    });
  }catch(e){console.warn("trending fallback",e);wrap.hidden=true;}
}

/* ================= grade/taxonomy (SRS §7) ================= */
function getGradeContext(){
  if($("trackMode").value==="exam") return $("examTrack").value;
  return $("stageYear").value+" — "+$("semester").value;
}
$("trackMode").onchange=()=>{
  const exam=$("trackMode").value==="exam";
  $("curriculumFields").hidden=exam;
  $("examFields").hidden=!exam;
};

const SUGGESTIONS = ["التكامل والمساحة تحت المنحنى","المشتقات","الاحتمالات","الكسور والنسب","المعادلات الخطية","النسبة المئوية","العرض والطلب (اقتصاد)"];
SUGGESTIONS.forEach(t=>{
  const b=document.createElement("button");
  b.className="chip";b.type="button";b.textContent=t;
  b.onclick=()=>{$("topic").value=t;};
  $("topicChips").appendChild(b);
});
loadTrending();
function show(s){document.querySelectorAll(".screen").forEach(x=>x.classList.remove("active"));$(s).classList.add("active");window.scrollTo({top:0,behavior:"smooth"});}
function toast(m){const t=$("toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400);}

/* ================= Claude API ================= */
// للتشغيل المحلي (laptop) وعلى موقعك (moosa.tv): "/api/tutor" عبر local-server.js أو route.ts
// داخل Claude.ai فقط غيّره إلى: "https://api.anthropic.com/v1/messages"
const API_ENDPOINT = "/api/tutor";
async function callClaude(userContent){
  const res = await fetch(API_ENDPOINT,{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:1000,
      messages:[{role:"user",content:userContent}]})
  });
  if(!res.ok) throw new Error("HTTP "+res.status);
  const data = await res.json();
  return (data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("\n");
}
// Sends the student's drawing (a PNG data URL) + a prompt to the tutor.
// Uses the Anthropic image-block shape; the server maps it to each backend.
async function callClaudeVision(text,imageDataURL){
  const base64=(imageDataURL.split(",")[1])||"";
  const res = await fetch(API_ENDPOINT,{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:1000,
      messages:[{role:"user",content:[
        {type:"image",source:{type:"base64",media_type:"image/png",data:base64}},
        {type:"text",text}
      ]}]})
  });
  if(!res.ok) throw new Error("HTTP "+res.status);
  const data = await res.json();
  return (data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("\n");
}
// Dedicated explanation endpoint (standard/eli5/alt) — Phase 2/3 (RAG+cache)
// will extend the server side of this without changing this call shape.
const EXPLAIN_ENDPOINT = "/api/tutor/explain";
async function callTutorExplain(step,grade,mode){
  const res = await fetch(EXPLAIN_ENDPOINT,{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({title:step.title,focus:step.focus,grade,mode,videoUrl:step.url||null,topicId:step.topicId||null})
  });
  if(!res.ok) throw new Error("HTTP "+res.status);
  const data = await res.json();
  return (data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("\n");
}
function parseJSON(text){
  const clean=text.replace(/```json|```/g,"").trim();
  const s=clean.indexOf("{"), e=clean.lastIndexOf("}");
  return JSON.parse(clean.slice(s,e+1));
}

/* ================= answer-checker tool ================= */
function normalizeDigits(s){
  const map={"٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9","۰":"0","۱":"1","۲":"2","۳":"3","۴":"4","۵":"5","۶":"6","۷":"7","۸":"8","۹":"9","٫":".","،":",","٬":"","−":"-"};
  return (s||"").toString().split("").map(c=>map[c]!==undefined?map[c]:c).join("");
}
function isPureNumber(raw){
  const s=normalizeDigits(raw).trim().replace(/\s+/g,"");
  return /^-?\d+(\.\d+)?(\/-?\d+(\.\d+)?)?%?$/.test(s);
}
function parseNumeric(raw){
  let s=normalizeDigits(raw).trim().replace(/\s+/g,"").replace(/,/g,"");
  if(!s) return NaN;
  const frac=s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if(frac){const d=parseFloat(frac[2]);return d===0?NaN:parseFloat(frac[1])/d;}
  const pct=s.match(/^(-?\d+(?:\.\d+)?)%$/);
  if(pct) return parseFloat(pct[1])/100;
  const n=parseFloat(s);return isNaN(n)?NaN:n;
}
function checkAnswerTool(student,correct){
  const a=parseNumeric(student),b=parseNumeric(correct);
  if(isNaN(a)||isNaN(b)) return {correct:normalizeDigits(student).trim().toLowerCase()===normalizeDigits(correct).trim().toLowerCase()};
  const tol=Math.max(0.01,Math.abs(b)*0.005);
  return {correct:Math.abs(a-b)<=tol};
}

/* ================= chat UI ================= */
function addMsg(who,text,opts={}){
  const log=$("chatLog");
  const m=document.createElement("div");m.className="msg "+who;
  const av=document.createElement("div");av.className="mini-av";av.textContent=who==="tutor"?"🐪":"🧑";
  const b=document.createElement("div");b.className="bubble"+(opts.wide?" wide":"")+(opts.tone?" "+opts.tone:"");
  if(opts.title){const t=document.createElement("div");t.className="q-title";t.textContent=opts.title;b.appendChild(t);}
  const body=document.createElement("div");
  if(opts.big) body.className="q-body";
  body.textContent=text; b.appendChild(body);
  m.appendChild(av);m.appendChild(b);log.appendChild(m);
  if(opts.visual){
    const holder=document.createElement("div");holder.className="visual-holder";
    const cv=document.createElement("canvas");holder.appendChild(cv);b.appendChild(holder);
    requestAnimationFrame(()=>{ if(!renderVisual(opts.visual,cv)) holder.remove(); });
  }
  state.chat.push({who,text});
  if(state.chat.length>30) state.chat.shift();
  log.scrollTop=log.scrollHeight;
  return b;
}
let typingEl=null;
function showTyping(){
  hideTyping();
  const log=$("chatLog");
  typingEl=document.createElement("div");typingEl.className="msg tutor";
  typingEl.innerHTML='<div class="mini-av">🐪</div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div>';
  log.appendChild(typingEl);log.scrollTop=log.scrollHeight;
  $("tutorStatus").textContent="يكتب…";
}
function hideTyping(){ if(typingEl){typingEl.remove();typingEl=null;} $("tutorStatus").textContent="معك الآن"; }
function setQuick(items){
  const row=$("quickRow");row.innerHTML="";
  items.forEach(([label,fn])=>{
    const b=document.createElement("button");b.className="chip";b.type="button";b.textContent=label;
    b.onclick=()=>{ if(!state.busy) fn(); };
    row.appendChild(b);
  });
}
function tutorErr(retryFn){
  hideTyping();
  const box=$("tutorError");
  box.innerHTML='انقطع الاتصال بالمعلّم. <button class="chip" id="retryBtn">إعادة المحاولة</button>';
  box.classList.add("show");
  $("retryBtn").onclick=()=>{box.classList.remove("show");retryFn();};
}

/* ================= context for the tutor ================= */
function tutorContext(){
  const step=state.plan[state.stepIndex]||{};
  let ctx=`أنت "سالم"، معلّم خصوصي عربي ودود وصبور لطالب في ${state.grade}.
الموضوع: ${state.topic}. المحطة الحالية: ${step.title} — ${step.focus}.`;
  if(state.course) ctx+=`\nأنت المعلّم المساعد في "أكاديمية موسى"، والطالب يتابع مقرر "${state.course.title}" (${state.course.unit}) — هذا الدرس رقم ${state.stepIndex+1} من ${state.plan.length}. التزم بمنهج المقرر ومصطلحاته المدرسية السعودية.`;
  ctx+=`\nمستوى الصعوبة الحالي: ${state.difficulty}/5. أداء الطالب: ${state.correct} صحيحة من ${state.total}.
أسلوبك: جمل قصيرة دافئة، تشجيع صادق بلا مبالغة، أمثلة من الحياة اليومية، وتستخدم الأسلوب السقراطي (توجّه بأسئلة بدل أن تُلقّن).`;
  if(state.problem && state.mode==="solving"){
    ctx+=`\nالمسألة المطروحة الآن: "${state.problem.question}"
الإجابة الصحيحة (سرّية): ${state.problem.answer}
محاولات الطالب الفاشلة حتى الآن: ${state.attempts}.
قاعدة صارمة: لا تكشف الإجابة النهائية ولا الحل الكامل إلا إذا طلب الطالب ذلك صراحةً أو بعد 3 محاولات فاشلة. وجّهه خطوة واحدة في كل مرة.`;
  }
  const recent=state.chat.slice(-10).map(m=>(m.who==="tutor"?"المعلم: ":"الطالب: ")+m.text).join("\n");
  if(recent) ctx+=`\n\nآخر المحادثة:\n${recent}`;
  return ctx;
}

/* ================= plan ================= */
const PLAN_MSGS=["أرسم خريطة رحلتك التعليمية…","أرتب المفاهيم من الأسهل إلى الأصعب…","أجهّز محطات الرحلة…"];
let msgTimer=null;
function cycleMsgs(el,msgs){let i=0;$(el).textContent=msgs[0];clearInterval(msgTimer);msgTimer=setInterval(()=>{i=(i+1)%msgs.length;$(el).textContent=msgs[i];},2200);}

// FR-2.1: merge algorithm — catalog selections first (each in its own official
// order), then the custom topic (if any), then trending selections, in that
// fixed, predictable order. No AI reordering of already-known content (FR-2.2).
async function buildMergedRoadmap(){
  const topic=$("topic").value.trim();
  if(!state.selectedCourses.length && !topic && !state.selectedTrending.length){
    $("setupError").textContent="اختر مقررًا، أو اكتب موضوعًا، أو اختر وسمًا رائجًا 🙂";
    $("setupError").classList.add("show");return;
  }
  $("setupError").classList.remove("show");
  const grade=getGradeContext();
  show("screen-plan");
  $("planReady").style.display="none";$("planLoading").style.display="flex";
  $("planError").classList.remove("show");
  cycleMsgs("planLoadingMsg",PLAN_MSGS);
  try{
    let steps=[],introParts=[];
    for(const c of state.selectedCourses){
      steps.push(...courseToSteps(c));
      introParts.push(`مقرر "${c.title}"`);
    }
    if(topic){
      const {intro,steps:s}=await planFreeTopicSteps(topic,grade);
      steps.push(...s);
      introParts.push(intro||`موضوع "${topic}"`);
    }
    for(const t of state.selectedTrending){
      steps.push({title:t.nameAr,focus:t.nameAr,url:t.url||null,topicId:t.topicId});
      introParts.push(`"${t.nameAr}" (رائج)`);
    }
    const onlyOneCourse=state.selectedCourses.length===1 && !topic && !state.selectedTrending.length;
    state.course=onlyOneCourse?state.selectedCourses[0]:null;
    state.topic=topic||state.selectedCourses.map(c=>c.title).concat(state.selectedTrending.map(t=>t.nameAr)).join(" + ")||"رحلة مدمجة";
    state.grade=grade;
    state.plan=steps;
    state.planIntro=introParts.length>1?("رحلتك المدمجة تجمع: "+introParts.join("، ")+"."):(introParts[0]||"");
    Object.assign(state,{stepIndex:0,difficulty:2,streak:0,correct:0,total:0,stepCorrect:0,consecWrong:0,askedQuestions:[],chat:[],problem:null,mode:"idle"});
    $("chatLog").innerHTML="";
    $("planLoading").style.display="none";$("planReady").style.display="block";
    $("planTitle").textContent="رحلتك في: "+state.topic;
    $("planDesc").textContent=state.planIntro;
    renderStops("stopsRow");
  }catch(e){
    console.error(e);$("planLoading").style.display="none";
    const box=$("planError");
    let friendlyMsg = "تعذّر إنشاء الخطة.";
    const detailStr = String(e.message || e);
    if (detailStr.includes("Failed to fetch") || detailStr.includes("NetworkError")) {
      friendlyMsg = "فشل الاتصال بالخادم المحلي. تأكد من تشغيل الخادم عبر الأمر node local-server.js وأنك تتصفح التطبيق من خلال http://localhost:3000 وليس بفتح الملف مباشرة من المجلد.";
    } else if (detailStr.includes("429") || detailStr.toLowerCase().includes("quota") || detailStr.toLowerCase().includes("limit")) {
      friendlyMsg = "عذرًا، تم تجاوز حد الاستخدام المجاني المسموح به (Quota Exceeded) لمزوّد الخدمة. يرجى الانتظار دقيقة أو استخدام مفتاح API آخر.";
    }
    box.innerHTML=friendlyMsg + ' <button class="chip" onclick="document.getElementById(\'btnPlan\').click()">إعادة المحاولة</button>' + `<br><small style="opacity:.7;direction:ltr;display:inline-block">${detailStr.slice(0,300)}</small>`;
    box.classList.add("show");
  }finally{clearInterval(msgTimer);}
}
$("btnPlan").onclick=buildMergedRoadmap;
function renderStops(id){
  const row=$(id);row.innerHTML="";
  const n=state.plan.length,MAX=7;
  let start=0,end=n;
  if(n>MAX){
    start=Math.min(Math.max(state.stepIndex-3,0),n-MAX);
    end=start+MAX;
  }
  const addStop=(s,i)=>{
    const d=document.createElement("div");
    d.className="stop"+(i===state.stepIndex?" current":"")+(i<state.stepIndex?" done":"");
    d.setAttribute("role","listitem");
    d.title=s.title;
    d.innerHTML=`<span class="flag" aria-hidden="true">🚩</span><div class="dot">${i<state.stepIndex?"✓":i+1}</div><div class="name">${s.title}</div>`;
    row.appendChild(d);
  };
  const addMore=(count)=>{
    const d=document.createElement("div");
    d.className="stop";d.setAttribute("role","listitem");
    d.innerHTML=`<div class="dot">…</div><div class="name">+${count}</div>`;
    row.appendChild(d);
  };
  if(start>0)addMore(start);
  for(let i=start;i<end;i++)addStop(state.plan[i],i);
  if(end<n)addMore(n-end);
}
$("btnReplan").onclick=()=>show("screen-setup");
$("btnStart").onclick=()=>{show("screen-tutor");refreshHUD();startLesson();};

/* ================= lesson (teach first!) ================= */
async function startLesson(){
  if(state.busy)return;state.busy=true;state.mode="lesson";
  renderStops("stopsRowMini");
  const step=state.plan[state.stepIndex];
  $("hudStation").textContent=`📍 ${step.title} (${state.stepIndex+1}/${state.plan.length})`;
  setQuick([]);showTyping();
  try{
    const out=parseJSON(await callTutorExplain(step,state.grade,"standard"));
    hideTyping();
    addMsg("tutor",out.lesson,{visual:out.visual,wide:!!out.visual,title:"📖 درس: "+step.title});
    const chips=[["✅ فهمت، أعطني مسألة",giveProblem]];
    if(step.url) chips.push(["🎬 شاهد شرح الفيديو",()=>window.open(step.url,"_blank","noopener")]);
    chips.push(["🤔 اشرح بطريقة أخرى",()=>explainMode("alt")]);
    chips.push(["🧒 اشرح كأني صغير",()=>explainMode("eli5")]);
    setQuick(chips);
  }catch(e){console.error(e);tutorErr(startLesson);}
  finally{state.busy=false;}
}
// FR-3.4/3.5 — re-explain the current step, simplified or via a different
// approach. Same explain endpoint as startLesson, mode-tagged (Phase 5); the
// UI chips already existed, only the backend call path is new.
async function explainMode(mode){
  if(state.busy)return;state.busy=true;
  const step=state.plan[state.stepIndex];
  setQuick([]);showTyping();
  try{
    const out=parseJSON(await callTutorExplain(step,state.grade,mode));
    hideTyping();
    const title=mode==="eli5"?"🧒 شرح مبسّط":"🔁 شرح بديل";
    addMsg("tutor",out.lesson,{visual:out.visual,wide:!!out.visual,title});
    const chips=[["✅ فهمت، أعطني مسألة",giveProblem]];
    if(step.url) chips.push(["🎬 شاهد شرح الفيديو",()=>window.open(step.url,"_blank","noopener")]);
    chips.push(["🤔 اشرح بطريقة أخرى",()=>explainMode("alt")]);
    chips.push(["🧒 اشرح كأني صغير",()=>explainMode("eli5")]);
    setQuick(chips);
  }catch(e){console.error(e);tutorErr(()=>explainMode(mode));}
  finally{state.busy=false;}
}

/* ================= problems ================= */
const DIFF_LABEL=["","سهلة جدًا","سهلة","متوسطة","صعبة","تحدٍ حقيقي"];
async function giveProblem(){
  if(state.busy)return;state.busy=true;
  setQuick([]);showTyping();
  const step=state.plan[state.stepIndex];
  try{
    const avoid=state.askedQuestions.slice(-4).map((q,i)=>`${i+1}) ${q}`).join("\n");
    const prompt=`أنت مولّد مسائل تدريبية عربي للمرحلة: ${state.grade}.
الموضوع: ${state.topic}. المحطة: ${step.title} — ${step.focus}.
مستوى الصعوبة: ${state.difficulty}/5 (${DIFF_LABEL[state.difficulty]}).
اكتب مسألة واحدة إجابتها النهائية رقم واحد (صحيح أو عشري أو كسر بسيط). ليست اختيارًا من متعدد.
استخدم العربية الفصحى، ويمكن استخدام س، ص، ^ للأسس، √ للجذر.
أرفق دائمًا رسمًا "visual" يوضح المسألة، بأرقام مطابقة تمامًا لأرقام السؤال (null فقط إذا كان الرسم مستحيلًا). الأنواع المتاحة:
{"type":"function_area","expr":"x*x","xmin":-1,"xmax":4,"a":0,"b":3}
{"type":"polygon","sides":6,"diagonals":true,"angle":120,"label":"مضلع سداسي"}
{"type":"shape","kind":"rect","w":8,"h":5} / {"kind":"triangle","base":6,"height":4} / {"kind":"circle","r":7}
{"type":"bars","labels":["أ","ب","ج"],"values":[3,7,5]}
{"type":"fraction","total":8,"shaded":3}
{"type":"number_line","min":-5,"max":5,"points":[-2,3]}
${avoid?`لا تكرر هذه المسائل:\n${avoid}`:""}
أجب بصيغة JSON فقط بدون Markdown:
{"question":"نص السؤال","answer":"رقم بأرقام إنجليزية مثل 12.5 أو 3/4","hint":"تلميح لا يكشف الحل","explanation":"خطوات الحل في 2-3 جمل","visual":{...} أو null}`;
    const p=parseJSON(await callClaude(prompt));
    if(!p.question||p.answer===undefined) throw new Error("bad problem");
    state.problem=p;state.attempts=0;state.hintsGiven=0;state.mode="solving";
    state.askedQuestions.push(p.question);
    hideTyping();
    addMsg("tutor",p.question,{big:true,wide:!!p.visual,visual:p.visual,title:`✏️ مسألة ${DIFF_LABEL[state.difficulty]} · المحطة ${state.stepIndex+1}`});
    solvingChips();
  }catch(e){console.error(e);tutorErr(giveProblem);}
  finally{state.busy=false;}
}
function solvingChips(){
  const items=[
    ["💡 تلميح",askHint],
    ["🪜 وجّهني خطوة خطوة",()=>studentSays("لا أعرف من أين أبدأ، وجّهني للخطوة الأولى فقط")],
  ];
  if(state.attempts>=2||state.hintsGiven>=2) items.push(["👀 أرني الحل",revealSolution]);
  items.push(["⏭️ مسألة أخرى",skipProblem]);
  setQuick(items);
}

/* ================= answering & Socratic guidance ================= */
$("btnSend").onclick=onSend;
$("chatInput").addEventListener("keydown",e=>{if(e.key==="Enter")onSend();});
function onSend(){
  const inp=$("chatInput"),text=inp.value.trim();
  if(!text||state.busy)return;
  inp.value="";
  if(state.mode==="solving"&&isPureNumber(text)) handleAnswer(text);
  else studentSays(text);
}
async function studentSays(text){
  if(state.busy)return;state.busy=true;
  addMsg("student",text);
  showTyping();
  try{
    const prompt=`${tutorContext()}

رسالة الطالب الجديدة: "${text}"
رُدّ عليه كمعلّم خصوصي (5 جمل كحد أقصى). أرفق رسمًا "visual" بنفس أنواع النظام (function_area / polygon / shape / bars / fraction / number_line) كلما كان الرسم يوضح الفكرة — خاصة في الأسئلة الهندسية والبيانية، وإلا null.
تذكّر: إن كانت هناك مسألة مطروحة فلا تكشف إجابتها النهائية إلا بطلب صريح منه.
أجب بصيغة JSON فقط بدون Markdown: {"reply":"...","visual":{...} أو null}`;
    const raw=await callClaude(prompt);
    let reply,visual=null;
    try{const o=parseJSON(raw);reply=o.reply||raw;visual=o.visual||null;}catch(e){reply=raw.trim();}
    hideTyping();
    addMsg("tutor",reply,{visual,wide:!!visual});
    if(state.mode==="solving")solvingChips();
    else if(state.mode==="lesson")setQuick([["✅ فهمت، أعطني مسألة",giveProblem],["🤔 سؤال آخر عندي",()=>$("chatInput").focus()]]);
    else if(state.mode==="solved")solvedChips();
  }catch(e){console.error(e);tutorErr(()=>studentSays(text));}
  finally{state.busy=false;}
}
async function handleAnswer(text){
  state.busy=true;
  addMsg("student",text);
  const res=checkAnswerTool(text,state.problem.answer);
  if(res.correct){
    const firstTry=state.attempts===0&&state.hintsGiven===0;
    state.total++;state.correct++;state.streak++;state.stepCorrect++;state.consecWrong=0;
    state.mode="solved";
    const praise=firstTry?"ممتاز! من أول محاولة 🎉":"أحسنت! وصلت للإجابة الصحيحة 👏";
    addMsg("tutor",praise+"\n"+(state.problem.explanation||""),{tone:"good"});
    if(state.streak%2===0&&state.difficulty<5){state.difficulty++;toast("⬆ ارتفع مستوى الصعوبة!");}
    refreshHUD();solvedChips();
    state.busy=false;
  }else{
    state.attempts++;
    if(state.attempts>=3){state.busy=false;revealSolution(true);return;}
    showTyping();
    try{
      const prompt=`${tutorContext()}

الطالب أجاب: "${text}" وهي إجابة خاطئة (المحاولة رقم ${state.attempts}).
كمعلّم سقراطي: في 2-3 جمل، اشرح بلطف لماذا هذا المسار غير صحيح على الأرجح، ثم اطرح سؤالًا توجيهيًا واحدًا يقوده للخطوة الصحيحة.
ممنوع منعًا باتًا ذكر الإجابة النهائية أو رقمها.
أجب بنص عادي فقط.`;
      const reply=await callClaude(prompt);
      hideTyping();
      addMsg("tutor",reply.trim()||"قريب! راجع الخطوة الأولى: ماذا نفعل أولًا؟",{tone:"bad"});
      solvingChips();
    }catch(e){
      hideTyping();
      addMsg("tutor","ليست الإجابة الصحيحة — جرّب مرة أخرى، وفكّر: ما أول خطوة في هذا النوع من المسائل؟",{tone:"bad"});
      solvingChips();
    }finally{state.busy=false;refreshHUD();}
  }
}
async function askHint(){
  if(state.busy)return;
  state.hintsGiven++;
  if(state.hintsGiven===1&&state.problem.hint){
    addMsg("tutor","💡 "+state.problem.hint);
    solvingChips();return;
  }
  studentSays("أعطني تلميحًا إضافيًا أقرب للحل، دون كشف الإجابة");
}
function revealSolution(auto=false){
  if(state.mode!=="solving")return;
  state.mode="solved";state.total++;state.streak=0;state.consecWrong++;
  if(state.consecWrong>=2&&state.difficulty>1){state.difficulty--;state.consecWrong=0;toast("⬇ خفّفت الصعوبة قليلًا لنثبّت الأساس");}
  const pre=auto?"لا بأس أبدًا، الخطأ جزء من التعلّم 🌱 هذا هو الحل:\n":"حسنًا، إليك الحل خطوة بخطوة:\n";
  addMsg("tutor",pre+(state.problem.explanation||"")+"\nالإجابة النهائية: "+state.problem.answer,{tone:"bad",title:"👀 الحل"});
  refreshHUD();solvedChips();
}
function skipProblem(){
  if(state.mode==="solving"){state.mode="idle";}
  giveProblem();
}
function solvedChips(){
  const step=state.plan[state.stepIndex]||{};
  const items=[["🚀 مسألة أخرى",giveProblem],["🤔 عندي سؤال عن الحل",()=>$("chatInput").focus()]];
  if(step.url) items.push(["🎬 شاهد شرح الفيديو",()=>window.open(step.url,"_blank","noopener")]);
  if(state.stepCorrect>=3&&state.stepIndex<state.plan.length-1) items.unshift(["🏁 المحطة التالية",nextStation]);
  if(state.stepIndex>=state.plan.length-1&&state.stepCorrect>=3) items.push(["🎓 أنهيت الرحلة!",()=>toast("🎉 مبروك! أتممت جميع المحطات")]);
  setQuick(items);
}
function nextStation(){
  if(state.stepIndex<state.plan.length-1){
    state.stepIndex++;state.stepCorrect=0;state.mode="idle";state.problem=null;
    toast("🏁 محطة جديدة: "+state.plan[state.stepIndex].title);
    renderStops("stopsRowMini");
    startLesson();
  }
}
function refreshHUD(){
  $("hudStreak").textContent=state.streak;
  $("hudAcc").textContent=state.total?Math.round(100*state.correct/state.total)+"%":"—";
  const suns=$("hudSuns");suns.innerHTML="";
  for(let i=1;i<=5;i++){const s=document.createElement("span");s.textContent="\u25CF";if(i>state.difficulty)s.className="off";suns.appendChild(s);}
}
refreshHUD();

/* ================= visual renderer (deterministic canvas) ================= */
const PAL={ink:"#111827",soft:"#6B7280",gold:"#4B5563",goldDeep:"#374151",teal:"#059669",dune:"#D1D5DB",card:"#FFFFFF",coral:"#DC2626"};
function setupCanvas(cv,hCss){
  const wCss=Math.max(240,(cv.parentElement.clientWidth||300)-4);
  const dpr=window.devicePixelRatio||1;
  cv.width=wCss*dpr;cv.height=hCss*dpr;
  cv.style.width=wCss+"px";cv.style.height=hCss+"px";
  const ctx=cv.getContext("2d");
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,wCss,hCss);
  ctx.font="13px 'Tajawal'";
  return {ctx,W:wCss,H:hCss};
}
function makeFn(expr){
  let s=(expr||"").toString().toLowerCase().replace(/\s+/g,"").replace(/\^/g,"**");
  if(!/^[0-9x+\-*/().,*a-z]*$/.test(s)) return null;
  const words=s.match(/[a-z]+/g)||[];
  const ok=new Set(["x","sin","cos","tan","sqrt","abs","exp","log","pi","e"]);
  if(!words.every(w=>ok.has(w))) return null;
  const js=s.replace(/\b(sin|cos|tan|sqrt|abs|exp|log)\b/g,"Math.$1")
            .replace(/\bpi\b/g,"Math.PI").replace(/\be\b(?!\w)/g,"Math.E");
  try{const f=new Function("x","return "+js);f(1.3);return f;}catch(err){return null;}
}
function renderVisual(v,cv){
  if(!v||!v.type||v.type==="none")return false;
  try{
    if(v.type==="function_area")return drawFunctionArea(v,cv);
    if(v.type==="polygon")return drawPolygon(v,cv);
    if(v.type==="shape")return drawShape(v,cv);
    if(v.type==="bars")return drawBars(v,cv);
    if(v.type==="fraction")return drawFraction(v,cv);
    if(v.type==="number_line")return drawNumberLine(v,cv);
  }catch(err){console.error("visual",err);}
  return false;
}
function niceTicks(min,max){
  const span=max-min,step=Math.pow(10,Math.floor(Math.log10(span/5)));
  const s=[1,2,5,10].map(m=>m*step).find(st=>span/st<=8)||step*10;
  const out=[];for(let t=Math.ceil(min/s)*s;t<=max+1e-9;t+=s)out.push(+t.toFixed(6));
  return out;
}
function drawFunctionArea(v,cv){
  const f=makeFn(v.expr);if(!f)return false;
  const xmin=+v.xmin,xmax=+v.xmax;if(!(xmax>xmin))return false;
  const {ctx,W,H}=setupCanvas(cv,280);
  const N=240,xs=[],ys=[];let ymin=Infinity,ymax=-Infinity;
  for(let i=0;i<=N;i++){
    const x=xmin+(xmax-xmin)*i/N;let y=f(x);
    if(!isFinite(y))y=NaN;
    xs.push(x);ys.push(y);
    if(isFinite(y)){ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);}
  }
  if(!isFinite(ymin))return false;
  ymin=Math.min(ymin,0);ymax=Math.max(ymax,0);
  const pad=(ymax-ymin)*0.15||1;ymin-=pad;ymax+=pad;
  const m={l:44,r:14,t:12,b:30};
  const X=x=>m.l+(x-xmin)/(xmax-xmin)*(W-m.l-m.r);
  const Y=y=>H-m.b-(y-ymin)/(ymax-ymin)*(H-m.t-m.b);
  ctx.strokeStyle="rgba(17,24,39,.08)";ctx.lineWidth=1;ctx.fillStyle=PAL.soft;ctx.textAlign="center";
  niceTicks(xmin,xmax).forEach(t=>{ctx.beginPath();ctx.moveTo(X(t),m.t);ctx.lineTo(X(t),H-m.b);ctx.stroke();ctx.fillText(t,X(t),H-m.b+18);});
  ctx.textAlign="right";
  niceTicks(ymin,ymax).forEach(t=>{ctx.beginPath();ctx.moveTo(m.l,Y(t));ctx.lineTo(W-m.r,Y(t));ctx.stroke();ctx.fillText(t,m.l-6,Y(t)+4);});
  ctx.strokeStyle=PAL.soft;ctx.lineWidth=1.5;
  if(ymin<0&&ymax>0){ctx.beginPath();ctx.moveTo(m.l,Y(0));ctx.lineTo(W-m.r,Y(0));ctx.stroke();}
  if(xmin<0&&xmax>0){ctx.beginPath();ctx.moveTo(X(0),m.t);ctx.lineTo(X(0),H-m.b);ctx.stroke();}
  let a=+v.a,b=+v.b;
  if(isFinite(a)&&isFinite(b)&&b>a){
    a=Math.max(a,xmin);b=Math.min(b,xmax);
    const grad=ctx.createLinearGradient(0,m.t,0,H-m.b);
    grad.addColorStop(0,"rgba(75,85,99,.55)");grad.addColorStop(1,"rgba(75,85,99,.15)");
    ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(X(a),Y(0));
    for(let i=0;i<=N;i++){const x=xs[i];if(x<a||x>b||!isFinite(ys[i]))continue;ctx.lineTo(X(x),Y(ys[i]));}
    ctx.lineTo(X(b),Y(0));ctx.closePath();ctx.fill();
    ctx.fillStyle=PAL.goldDeep;ctx.textAlign="center";ctx.font="bold 13px 'Tajawal'";
    ctx.fillText("a = "+v.a,X(a),Y(0)+(ymin<-pad?-8:22));
    ctx.fillText("b = "+v.b,X(b),Y(0)+(ymin<-pad?-8:22));
    ctx.font="13px 'Tajawal'";
  }
  ctx.strokeStyle=PAL.teal;ctx.lineWidth=3;ctx.lineJoin="round";ctx.beginPath();
  let pen=false;
  for(let i=0;i<=N;i++){
    if(!isFinite(ys[i])){pen=false;continue;}
    const px=X(xs[i]),py=Y(ys[i]);
    if(py<m.t-40||py>H-m.b+40){pen=false;continue;}
    pen?ctx.lineTo(px,py):(ctx.moveTo(px,py),pen=true);
  }
  ctx.stroke();
  return true;
}
function drawPolygon(v,cv){
  const n=Math.max(3,Math.min(12,Math.round(+v.sides)||5));
  const {ctx,W,H}=setupCanvas(cv,240);
  const cx=W/2,cy=H/2-10,r=Math.min(W,H)/2-42;
  const pts=[];
  for(let i=0;i<n;i++){
    const a=-Math.PI/2+i*2*Math.PI/n;
    pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);
  }
  const grad=ctx.createLinearGradient(0,cy-r,0,cy+r);
  grad.addColorStop(0,"rgba(107,114,128,.30)");grad.addColorStop(1,"rgba(209,213,219,.30)");
  ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<n;i++)ctx.lineTo(pts[i][0],pts[i][1]);
  ctx.closePath();ctx.fillStyle=grad;ctx.fill();
  ctx.strokeStyle=PAL.goldDeep;ctx.lineWidth=3;ctx.lineJoin="round";ctx.stroke();
  // triangulation diagonals from vertex 0
  if(v.diagonals){
    ctx.setLineDash([6,5]);ctx.strokeStyle=PAL.teal;ctx.lineWidth=2;
    for(let i=2;i<n-1;i++){
      ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);ctx.lineTo(pts[i][0],pts[i][1]);ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle=PAL.teal;ctx.font="bold 13px 'Tajawal'";ctx.textAlign="center";
    ctx.fillText((n-2)+" مثلثات",cx,cy+r+22);
  }
  // vertices
  pts.forEach(pt=>{
    ctx.beginPath();ctx.fillStyle=PAL.navbar||PAL.ink;ctx.arc(pt[0],pt[1],4,0,Math.PI*2);ctx.fill();
  });
  // interior angle marker at vertex 1
  if(v.angle!==undefined&&v.angle!==null&&isFinite(+v.angle)){
    const i=1,prev=pts[0],cur=pts[i],next=pts[(i+1)%n];
    const a1=Math.atan2(prev[1]-cur[1],prev[0]-cur[0]);
    const a2=Math.atan2(next[1]-cur[1],next[0]-cur[0]);
    ctx.beginPath();ctx.strokeStyle=PAL.coral;ctx.lineWidth=2;
    ctx.arc(cur[0],cur[1],18,a2,a1);ctx.stroke();
    ctx.fillStyle=PAL.coral;ctx.font="bold 13px 'Tajawal'";ctx.textAlign="center";
    const mid=(a1+a2)/2+(Math.abs(a1-a2)>Math.PI?Math.PI:0);
    ctx.fillText((+v.angle)+"\u00B0",cur[0]+30*Math.cos(mid),cur[1]+30*Math.sin(mid)+4);
  }
  if(v.label){
    ctx.fillStyle=PAL.ink;ctx.font="bold 14px 'Tajawal'";ctx.textAlign="center";
    ctx.fillText(v.label,cx,H-8);
  }
  return true;
}
function drawShape(v,cv){
  const {ctx,W,H}=setupCanvas(cv,220);
  const cx=W/2,cy=H/2-8;
  ctx.lineWidth=3;ctx.strokeStyle=PAL.goldDeep;
  const grad=ctx.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,"rgba(107,114,128,.35)");grad.addColorStop(1,"rgba(209,213,219,.35)");
  ctx.fillStyle=grad;
  ctx.font="bold 14px 'Tajawal'";ctx.textAlign="center";
  const label=(txt,x,y)=>{ctx.fillStyle=PAL.ink;ctx.fillText(txt,x,y);ctx.fillStyle=grad;};
  if(v.kind==="rect"){
    const w=+v.w||4,h=+v.h||3,sc=Math.min((W-120)/w,(H-90)/h);
    const pw=w*sc,ph=h*sc;
    ctx.fillRect(cx-pw/2,cy-ph/2,pw,ph);ctx.strokeRect(cx-pw/2,cy-ph/2,pw,ph);
    label(w,cx,cy+ph/2+24);label(h,cx-pw/2-20,cy+5);
    return true;
  }
  if(v.kind==="triangle"){
    const b=+v.base||+v.b||4,h=+v.height||+v.h||3,sc=Math.min((W-120)/b,(H-90)/h);
    const pb=b*sc,ph=h*sc;
    ctx.beginPath();ctx.moveTo(cx-pb/2,cy+ph/2);ctx.lineTo(cx+pb/2,cy+ph/2);ctx.lineTo(cx-pb/2,cy-ph/2);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.setLineDash([5,5]);ctx.strokeStyle=PAL.soft;ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(cx-pb/2,cy-ph/2);ctx.lineTo(cx-pb/2,cy+ph/2);ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle=PAL.goldDeep;ctx.lineWidth=3;
    label(b,cx,cy+ph/2+24);label(h,cx-pb/2-20,cy+5);
    return true;
  }
  if(v.kind==="circle"){
    const r=+v.r||3,pr=Math.min(W,H)/2-46;
    ctx.beginPath();ctx.arc(cx,cy,pr,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.strokeStyle=PAL.ink;ctx.lineWidth=2;
    ctx.moveTo(cx,cy);ctx.lineTo(cx+pr,cy);ctx.stroke();
    ctx.beginPath();ctx.fillStyle=PAL.ink;ctx.arc(cx,cy,3.5,0,Math.PI*2);ctx.fill();
    label("نق = "+r,cx+pr/2,cy-10);
    return true;
  }
  return false;
}
function drawBars(v,cv){
  const labels=v.labels||[],vals=(v.values||[]).map(Number);
  if(!vals.length||vals.some(isNaN))return false;
  const {ctx,W,H}=setupCanvas(cv,240);
  const m={l:36,r:14,t:18,b:34},vmax=Math.max(...vals)*1.15||1;
  const bw=(W-m.l-m.r)/vals.length;
  ctx.strokeStyle="rgba(17,24,39,.08)";ctx.fillStyle=PAL.soft;ctx.textAlign="right";
  niceTicks(0,vmax).forEach(t=>{const y=H-m.b-t/vmax*(H-m.t-m.b);ctx.beginPath();ctx.moveTo(m.l,y);ctx.lineTo(W-m.r,y);ctx.stroke();ctx.fillText(t,m.l-6,y+4);});
  vals.forEach((val,i)=>{
    const x=m.l+i*bw+bw*0.18,w=bw*0.64;
    const h=val/vmax*(H-m.t-m.b),y=H-m.b-h;
    const grad=ctx.createLinearGradient(0,y,0,H-m.b);
    grad.addColorStop(0,PAL.gold);grad.addColorStop(1,PAL.dune);
    ctx.fillStyle=grad;
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x,y,w,h,[8,8,0,0]);else ctx.rect(x,y,w,h);
    ctx.fill();
    ctx.fillStyle=PAL.ink;ctx.textAlign="center";ctx.font="bold 13px 'Tajawal'";
    ctx.fillText(val,x+w/2,y-6);
    ctx.font="13px 'Tajawal'";
    ctx.fillText(labels[i]??"",x+w/2,H-m.b+20);
  });
  ctx.strokeStyle=PAL.soft;ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(m.l,H-m.b);ctx.lineTo(W-m.r,H-m.b);ctx.stroke();
  return true;
}
function drawFraction(v,cv){
  const total=Math.max(1,Math.min(24,+v.total||4)),shaded=Math.max(0,Math.min(total,+v.shaded||1));
  const {ctx,W,H}=setupCanvas(cv,210);
  const cx=W/2,cy=H/2-6,r=Math.min(W,H)/2-32;
  for(let i=0;i<total;i++){
    const a0=-Math.PI/2+i/total*2*Math.PI,a1=-Math.PI/2+(i+1)/total*2*Math.PI;
    ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,a0,a1);ctx.closePath();
    ctx.fillStyle=i<shaded?PAL.gold:PAL.card;
    ctx.fill();ctx.strokeStyle=PAL.goldDeep;ctx.lineWidth=2.5;ctx.stroke();
  }
  ctx.fillStyle=PAL.ink;ctx.font="bold 15px 'Tajawal'";ctx.textAlign="center";
  ctx.fillText(shaded+" / "+total,cx,cy+r+22);
  return true;
}
function drawNumberLine(v,cv){
  const min=+v.min,max=+v.max;if(!(max>min))return false;
  const {ctx,W,H}=setupCanvas(cv,110);
  const m=38,y=H/2+6;
  const X=x=>m+(x-min)/(max-min)*(W-2*m);
  ctx.strokeStyle=PAL.ink;ctx.lineWidth=2.5;
  ctx.beginPath();ctx.moveTo(m-14,y);ctx.lineTo(W-m+14,y);ctx.stroke();
  [[W-m+14,-1],[m-14,1]].forEach(([px,d])=>{ctx.beginPath();ctx.moveTo(px,y);ctx.lineTo(px+8*d,y-5);ctx.moveTo(px,y);ctx.lineTo(px+8*d,y+5);ctx.stroke();});
  ctx.font="13px 'Tajawal'";ctx.textAlign="center";ctx.fillStyle=PAL.soft;
  niceTicks(min,max).forEach(t=>{ctx.beginPath();ctx.moveTo(X(t),y-6);ctx.lineTo(X(t),y+6);ctx.stroke();ctx.fillText(t,X(t),y+24);});
  (v.points||[]).forEach(p=>{
    if(p<min||p>max)return;
    ctx.beginPath();ctx.fillStyle=PAL.coral;ctx.arc(X(p),y,7,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle=PAL.coral;ctx.font="bold 13px 'Tajawal'";
    ctx.fillText(p,X(p),y-14);
    ctx.strokeStyle=PAL.ink;ctx.lineWidth=2.5;ctx.font="13px 'Tajawal'";ctx.fillStyle=PAL.soft;
  });
  return true;
}

/* ================= drawing board ================= */
const DRAW = {
  ctx:null, drawing:false, ready:false, hasInk:false,
  color:"#111827", size:5, erasing:false,
  last:null, undo:[], MAXUNDO:24
};
const PEN_COLORS=["#111827","#059669","#2563EB","#DC2626","#D97706","#7C3AED"];

function drawInit(){
  const cv=$("drawCanvas"); if(!cv) return;
  const wrap=cv.parentElement;
  const dpr=window.devicePixelRatio||1;
  const w=wrap.clientWidth, h=cv.clientHeight;   // CSS pixels
  cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr);
  const ctx=cv.getContext("2d");
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.lineCap="round"; ctx.lineJoin="round";
  ctx.fillStyle="#fff"; ctx.fillRect(0,0,w,h);   // white paper (needed for vision)
  DRAW.ctx=ctx; DRAW.ready=true; DRAW.hasInk=false; DRAW.undo=[];
}
function drawPos(cv,e){
  const r=cv.getBoundingClientRect();
  const t=e.touches?e.touches[0]:e;
  return { x:(t.clientX-r.left), y:(t.clientY-r.top) };
}
function drawPushUndo(){
  const cv=$("drawCanvas"); if(!cv) return;
  try{
    DRAW.undo.push(DRAW.ctx.getImageData(0,0,cv.width,cv.height));
    if(DRAW.undo.length>DRAW.MAXUNDO) DRAW.undo.shift();
  }catch(_){}
}
function drawStart(e){
  if(!DRAW.ready) return;
  e.preventDefault();
  drawPushUndo();
  DRAW.drawing=true; DRAW.hasInk=true;
  DRAW.last=drawPos($("drawCanvas"),e);
}
function drawMove(e){
  if(!DRAW.drawing) return;
  e.preventDefault();
  const cv=$("drawCanvas"), ctx=DRAW.ctx, p=drawPos(cv,e);
  ctx.strokeStyle=DRAW.erasing?"#fff":DRAW.color;
  ctx.lineWidth=DRAW.erasing?DRAW.size*2.4:DRAW.size;
  ctx.beginPath(); ctx.moveTo(DRAW.last.x,DRAW.last.y); ctx.lineTo(p.x,p.y); ctx.stroke();
  DRAW.last=p;
}
function drawEnd(){ DRAW.drawing=false; }
function drawUndo(){
  if(!DRAW.undo.length){ drawClear(); return; }
  DRAW.ctx.putImageData(DRAW.undo.pop(),0,0);
}
function drawClear(){
  const cv=$("drawCanvas"); if(!DRAW.ready) return;
  const w=cv.clientWidth,h=cv.clientHeight;
  DRAW.ctx.save(); DRAW.ctx.setTransform(1,0,0,1,0,0);
  DRAW.ctx.fillStyle="#fff"; DRAW.ctx.fillRect(0,0,cv.width,cv.height); DRAW.ctx.restore();
  DRAW.hasInk=false; DRAW.undo=[];
}
function drawToggle(){
  const panel=$("drawPanel"), btn=$("btnDraw");
  const opening=panel.hasAttribute("hidden");
  if(opening){
    panel.removeAttribute("hidden"); btn.classList.add("on");
    // canvas has real size only once visible → init/resize now
    requestAnimationFrame(()=>{ if(!DRAW.ready) drawInit(); panel.scrollIntoView({behavior:"smooth",block:"nearest"}); });
  }else{
    panel.setAttribute("hidden",""); btn.classList.remove("on");
  }
}
async function drawSubmit(){
  if(state.busy){ toast("انتظر لحظة…"); return; }
  if(!DRAW.ready||!DRAW.hasInk){ toast("ارسم شيئًا أولاً ✏️"); return; }
  const img=$("drawCanvas").toDataURL("image/png");
  state.busy=true; $("drawSend").disabled=true;
  addMsg("student","🖼️ عرضتُ رسمتي");
  showTyping();
  try{
    const prompt=`${tutorContext()}

أرسل الطالب صورة رسمة يدوية (شكل هندسي أو خطوات حل). راجعها كمعلّم خصوصي ودود:
- صف بإيجاز ما تراه في الرسمة.
- إن كانت متعلقة بالمسألة المطروحة، قيّم صحّتها وصحّح الأخطاء بلطف.
- امدح ما هو صحيح، ووجّه الطالب لتحسين رسمته أو حله.
رُدّ بالعربية بـ5 جمل كحد أقصى، بنص عادي بدون JSON.`;
    const reply=await callClaudeVision(prompt,img);
    hideTyping();
    addMsg("tutor",(reply||"").trim()||"لم أتمكّن من رؤية الرسمة بوضوح، حاول أن ترسمها أكبر قليلًا.");
    if(state.mode==="solving")solvingChips();
    else if(state.mode==="solved")solvedChips();
    else setQuick([["✅ فهمت، أعطني مسألة",giveProblem],["🤔 سؤال آخر عندي",()=>$("chatInput").focus()]]);
  }catch(e){ console.error(e); tutorErr(drawSubmit); }
  finally{ state.busy=false; $("drawSend").disabled=false; }
}

(function initDrawUI(){
  const pens=$("penColors");
  if(pens){
    PEN_COLORS.forEach((c,i)=>{
      const b=document.createElement("button");
      b.className="pen"+(i===0?" sel":""); b.type="button";
      b.style.background=c; b.title="لون"; b.setAttribute("aria-label","لون");
      b.onclick=()=>{
        DRAW.color=c; DRAW.erasing=false;
        $("penTool").classList.add("on"); $("eraseTool").classList.remove("on");
        pens.querySelectorAll(".pen").forEach(x=>x.classList.remove("sel")); b.classList.add("sel");
      };
      pens.appendChild(b);
    });
  }
  $("btnDraw").onclick=drawToggle;
  $("penTool").onclick=()=>{ DRAW.erasing=false; $("penTool").classList.add("on"); $("eraseTool").classList.remove("on"); };
  $("eraseTool").onclick=()=>{ DRAW.erasing=true; $("eraseTool").classList.add("on"); $("penTool").classList.remove("on"); };
  $("penSize").oninput=e=>{ DRAW.size=+e.target.value; };
  $("undoTool").onclick=drawUndo;
  $("clearTool").onclick=drawClear;
  $("drawSend").onclick=drawSubmit;

  const cv=$("drawCanvas");
  cv.addEventListener("pointerdown",e=>{ cv.setPointerCapture(e.pointerId); drawStart(e); });
  cv.addEventListener("pointermove",drawMove);
  cv.addEventListener("pointerup",drawEnd);
  cv.addEventListener("pointerleave",drawEnd);
  cv.addEventListener("pointercancel",drawEnd);

  let rz; window.addEventListener("resize",()=>{
    if(!DRAW.ready||$("drawPanel").hasAttribute("hidden")) return;
    clearTimeout(rz); rz=setTimeout(()=>{ DRAW.ready=false; drawInit(); },200);
  });
})();
