const $=id=>document.getElementById(id), KEY="gautam-ai-local-v2";
let chats=(()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return []}})(), activeId=chats[0]?.id||null, busy=false;
const KB=[
{keys:["artificial intelligence","ai kya","एआई क्या","कृत्रिम बुद्धिमत्ता"],a:"Artificial Intelligence (AI) ऐसी तकनीक है जिसमें कंप्यूटर डेटा और नियमों से भाषा समझने, पैटर्न पहचानने और समस्याएँ हल करने जैसे काम करते हैं। इसके क्षेत्र हैं Machine Learning, Natural Language Processing, Computer Vision और Robotics।"},
{keys:["machine learning","मशीन लर्निंग"],a:"Machine Learning, AI का हिस्सा है। इसमें कंप्यूटर उदाहरणों और डेटा से पैटर्न सीखता है ताकि नए डेटा पर अनुमान या वर्गीकरण कर सके।"},
{keys:["html","css","javascript","website","वेबसाइट","coding","कोडिंग"],a:"वेबसाइट की तीन बुनियादी तकनीकें हैं:\\n• HTML – संरचना\\n• CSS – डिजाइन और लेआउट\\n• JavaScript – इंटरैक्शन और फीचर्स।"},
{keys:["cybersecurity","cyber security","ethical hacking","termux","साइबर सिक्योरिटी"],a:"Cybersecurity में डिवाइस, नेटवर्क और डेटा सुरक्षित रखना शामिल है। शुरुआत IP address, DNS, ports, Linux/Termux commands, मजबूत passwords और 2FA से करें। अभ्यास केवल अपने सिस्टम या अनुमति वाले lab में करें।"},
{keys:["trading","share market","stock market","शेयर बाजार","शेयर मार्केट"],a:"Trading सीखने के लिए शेयर, index, exchange, candlestick और volume समझें। फिर risk management सीखें और paper trading से अभ्यास करें। यह शैक्षिक जानकारी है, निवेश सलाह नहीं।"},
{keys:["study timetable","study plan","time table","timetable","पढ़ाई","टाइम टेबल"],a:"एक सरल study routine:\\n• 25 मिनट – कठिन विषय\\n• 5 मिनट – ब्रेक\\n• 25 मिनट – दूसरा विषय\\n• 10 मिनट – revision\\n• 5 मिनट – अगले दिन की तैयारी।"},
{keys:["government job","सरकारी नौकरी","railway","रेलवे","bpsc","deled","exam","परीक्षा"],a:"सरकारी परीक्षा के लिए आधिकारिक notification से eligibility, syllabus और तारीखें जाँचें। Syllabus को छोटे हिस्सों में बाँटें, रोज revision करें और पुराने प्रश्नपत्र हल करें।"}
];
const INTENTS=[
{keys:["hello","hi","hey","namaste","नमस्ते","हेलो"],a:"नमस्ते! मैं Gautam AI हूँ। मैं अपने स्थानीय Knowledge Base और Smart Matching Engine से सवालों के जवाब देता हूँ। आप क्या जानना चाहते हैं?"},
{keys:["tum kaun","तुम कौन","your name","who are you","परिचय दो","तुम्हारा नाम"],a:"मेरा नाम Gautam AI है। मैं इस वेबसाइट में चलने वाला छोटा Hybrid Chat Engine हूँ। मैं किसी बाहरी AI API या Gemini Model का उपयोग नहीं करता। मैं सवालों का इरादा पहचानता हूँ और अपने Knowledge Base से जवाब खोजता हूँ।"},
{keys:["what can you do","kya kar sakte","क्या कर सकते","तुम क्या कर"],a:"मैं AI, coding, पढ़ाई की योजना, cybersecurity की सुरक्षित शुरुआती जानकारी, trading की शैक्षिक जानकारी और सरल गणित में मदद कर सकता हूँ। मेरी जानकारी सीमित है; मैं अभी ChatGPT जैसा खुला Language Model नहीं हूँ।"},
{keys:["thank you","thanks","धन्यवाद","शुक्रिया"],a:"आपका स्वागत है! कोई और सवाल हो तो पूछिए।"}
];
function norm(s){return String(s||"").toLocaleLowerCase("hi").replace(/[’']/g,"").replace(/[^\p{L}\p{N}\s.+*/()-]/gu," ").replace(/\s+/g," ").trim()}
function score(q,p){p=norm(p);if(q.includes(p))return p.includes(" ")?5:3;let w=p.split(" ").filter(x=>x.length>2),n=w.filter(x=>q.includes(x)).length;return n>=Math.min(2,w.length)?n:0}
function math(s){let x=String(s).replace(/,/g,"").replace(/(?:what is|calculate|solve|गणना करो|हल करो)/gi,"").trim();if(!x||!/^[0-9+\-*/().%\s]+$/.test(x)||!/[+*/%]/.test(x)&&!/\d\s*-\s*\d/.test(x))return null;let t=x.match(/\d+(?:\.\d+)?|[()+\-*/%]/g);if(!t||t.join("")!==x.replace(/\s/g,""))return null;let i=0;function f(){if(t[i]==="+"){i++;return f()}if(t[i]==="-"){i++;return-f()}if(t[i]==="("){i++;let v=e();if(t[i++]!==")")throw 0;return v}let n=+t[i++];if(!Number.isFinite(n))throw 0;return n}function m(){let v=f();while(["*","/","%"].includes(t[i])){let o=t[i++],b=f();if((o==="/"||o==="%")&&!b)throw 0;v=o==="*"?v*b:o==="/"?v/b:v%b}return v}function e(){let v=m();while(t[i]==="+"||t[i]==="-"){let o=t[i++],b=m();v=o==="+"?v+b:v-b}return v}try{let v=e();return i===t.length&&Number.isFinite(v)?String(+v.toFixed(8)):null}catch{return null}}
function reply(input,history){let q=norm(input),n=math(q);if(n!==null)return "जवाब: "+n;let best=null,sc=0;for(let r of INTENTS){let s=Math.max(...r.keys.map(k=>score(q,k)),0);if(s>sc){sc=s;best=r}}if(best&&sc>=3)return best.a;best=null;sc=0;for(let d of KB){let s=Math.max(...d.keys.map(k=>score(q,k)),0);if(s>sc){sc=s;best=d}}if(best&&sc>=2)return best.a;if(/^(aur|और|more|continue|आगे)/i.test(q)){let prev=[...history].reverse().find(x=>x.role==="user");if(prev){let p=norm(prev.text),d=KB.find(x=>x.keys.some(k=>p.includes(norm(k))));if(d)return d.a+"\\n\\nयह मेरी स्थानीय Knowledge Base में उपलब्ध जानकारी तक सीमित है।"}}return "मेरी मौजूदा Knowledge Base में इसका भरोसेमंद जवाब नहीं मिला। सवाल को सरल शब्दों में पूछें। अभी मैं AI, पढ़ाई, coding, cybersecurity, trading की बुनियादी जानकारी और सरल गणित में मदद कर सकता हूँ।"}
function save(){localStorage.setItem(KEY,JSON.stringify(chats.slice(0,30)))}
function current(){return chats.find(c=>c.id===activeId)}
function render(){let l=$("historyList");l.innerHTML="";chats.forEach(c=>{let b=document.createElement("button");b.className="history-item"+(c.id===activeId?" active":"");b.textContent=c.title||"New conversation";b.onclick=()=>{activeId=c.id;render();close()};l.appendChild(b)});let box=$("messages"),c=current(),has=!!(c&&c.messages.length);box.innerHTML="";$("welcome").style.display=has?"none":"block";box.classList.toggle("visible",has);if(has)c.messages.forEach(m=>{let r=document.createElement("div");r.className="message "+m.role;let a=document.createElement("div");a.className="message-avatar";a.textContent=m.role==="user"?"G":"✦";let b=document.createElement("div");b.className="bubble";b.textContent=m.text;r.append(a,b);box.appendChild(r)});box.scrollTop=box.scrollHeight}
function close(){$("sidebar").classList.remove("open")}
function add(role,text){let c=current();c.messages.push({role,text});if(role==="user"&&c.title==="New conversation")c.title=text.slice(0,34);save();render()}
function busySet(v){busy=v;$("sendBtn").disabled=v;$("promptInput").disabled=v;$("sendBtn").innerHTML=v?"…":"<span>↑</span>"}
function send(text){let p=text.trim();if(!p||busy)return;if(!activeId){chats.unshift({id:Date.now().toString(36),title:"New conversation",messages:[]});activeId=chats[0].id}let old=current().messages.slice();add("user",p);$("promptInput").value="";resize();busySet(true);let t=document.createElement("div");t.className="message";t.id="typing";t.innerHTML='<div class="message-avatar">✦</div><div class="bubble typing">Gautam AI is thinking…</div>';$("messages").appendChild(t);$("messages").classList.add("visible");$("welcome").style.display="none";setTimeout(()=>{try{$("typing")?.remove();add("assistant",reply(p,old))}catch(e){$("typing")?.remove();add("assistant","स्थानीय Engine में समस्या आई।")}finally{busySet(false);$("promptInput").focus()}},150)}
function resize(){let e=$("promptInput");e.style.height="auto";e.style.height=Math.min(e.scrollHeight,150)+"px"}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();send($("promptInput").value)});
$("promptInput").addEventListener("input",resize);$("promptInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit()}});
$("newChat").onclick=()=>{chats.unshift({id:Date.now().toString(36),title:"New conversation",messages:[]});activeId=chats[0].id;save();render();$("promptInput").focus()};
$("clearHistory").onclick=()=>{if(chats.length&&confirm("Delete all saved chats from this browser?")){chats=[];activeId=null;save();render();$("toast").textContent="Chat history cleared";$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2000)}};
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>send(b.dataset.prompt)));

/* ===== MOBILE SIDEBAR CONTROLS ===== */

const sidebar = $("sidebar");
const menuButton = $("openSidebar");
const closeButton = $("closeSidebar");

// Create background overlay
const sidebarOverlay = document.createElement("div");
sidebarOverlay.className = "sidebar-backdrop";
sidebarOverlay.id = "sidebarBackdrop";
document.body.appendChild(sidebarOverlay);

function openSidebar() {
  sidebar.classList.add("open");
  sidebarOverlay.classList.add("show");
  menuButton.setAttribute("aria-expanded", "true");
}

function close() {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("show");
  menuButton.setAttribute("aria-expanded", "false");
}

menuButton.onclick = openSidebar;
closeButton.onclick = close;
sidebarOverlay.onclick = close;

// Close sidebar with Escape key
document.addEventListener("keydown", e => {
  if (e.key === "Escape") close();
});


function theme(){document.body.classList.toggle("light");localStorage.setItem("gautam-ai-theme",document.body.classList.contains("light")?"light":"dark")}
$("themeToggle").onclick=theme;$("topThemeToggle").onclick=theme;if(localStorage.getItem("gautam-ai-theme")==="light")document.body.classList.add("light");
if($("engineStatus"))$("engineStatus").textContent="Local AI Engine · No API required";render();
