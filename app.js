const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "gautam-ai-chats-v1";
let chats = loadChats();
let activeId = chats[0]?.id || null;
let busy = false;

function loadChats(){ try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []} }
function saveChats(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(chats.slice(0,30))); }
function currentChat(){ return chats.find(c=>c.id===activeId); }
function newId(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
function toast(msg){ const el=$("toast"); el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300); }
function escapeText(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

function renderHistory(){
  const list=$("historyList"); list.innerHTML="";
  chats.forEach(chat=>{
    const b=document.createElement("button"); b.className="history-item"+(chat.id===activeId?" active":"");
    b.textContent=chat.title||"New conversation"; b.title=b.textContent;
    b.onclick=()=>{activeId=chat.id;renderAll();closeSidebar();}; list.appendChild(b);
  });
}
function renderMessages(){
  const chat=currentChat(); const messages=$("messages"); messages.innerHTML="";
  const has=!!(chat&&chat.messages.length);
  $("welcome").style.display=has?"none":"block";
  messages.classList.toggle("visible",has);
  if(!has)return;
  chat.messages.forEach(m=>{
    const row=document.createElement("div");row.className="message "+m.role;
    const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent=m.role==="user"?"G":"✦";
    const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=m.text;
    row.append(avatar,bubble);messages.appendChild(row);
  });
  messages.scrollTop=messages.scrollHeight;
}
function renderAll(){renderHistory();renderMessages();}
function createChat(){
  const c={id:newId(),title:"New conversation",messages:[]};chats.unshift(c);activeId=c.id;saveChats();renderAll();$("promptInput").focus();
}
function closeSidebar(){$("sidebar").classList.remove("open");}
function addMessage(role,text){
  const c=currentChat();if(!c)return;
  c.messages.push({role,text});
  if(role==="user"&&c.title==="New conversation")c.title=text.slice(0,34)+(text.length>34?"…":"");
  saveChats();renderAll();
}
function setBusy(v){busy=v;$("sendBtn").disabled=v;$("promptInput").disabled=v;$("sendBtn").innerHTML=v?"…":"<span>↑</span>";}
async function sendMessage(text){
  const prompt=text.trim();if(!prompt||busy)return;
  if(!activeId)createChat();
  addMessage("user",prompt);$("promptInput").value="";resizeInput();setBusy(true);
  const typing=document.createElement("div");typing.className="message";typing.id="typing";
  typing.innerHTML='<div class="message-avatar">✦</div><div class="bubble typing">Gautam AI is thinking…</div>';
  $("messages").appendChild(typing);$("messages").classList.add("visible");$("welcome").style.display="none";
  try{
    const history=currentChat().messages.slice(-12).map(m=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.text}]}));
    // The latest user message is included in history; send it as the conversation contents.
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:history})});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Request failed. Please try again.");
    const answer=data.reply||"I couldn't generate a response. Please try again.";
    $("typing")?.remove();addMessage("assistant",answer);
  }catch(err){
    $("typing")?.remove();addMessage("assistant","Sorry, I couldn't connect right now. "+err.message);
  }finally{setBusy(false);$("promptInput").focus();}
}
function resizeInput(){const el=$("promptInput");el.style.height="auto";el.style.height=Math.min(el.scrollHeight,150)+"px";}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();sendMessage($("promptInput").value);});
$("promptInput").addEventListener("input",resizeInput);
$("promptInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit();}});
$("newChat").onclick=createChat;
$("clearHistory").onclick=()=>{if(!chats.length)return; if(confirm("Delete all saved chats from this browser?")){chats=[];activeId=null;saveChats();renderAll();toast("Chat history cleared");}};
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>sendMessage(b.dataset.prompt)));
$("openSidebar").onclick=()=>$("sidebar").classList.add("open");
$("closeSidebar").onclick=closeSidebar;
function toggleTheme(){document.body.classList.toggle("light");localStorage.setItem("gautam-ai-theme",document.body.classList.contains("light")?"light":"dark");}
$("themeToggle").onclick=toggleTheme;$("topThemeToggle").onclick=toggleTheme;
if(localStorage.getItem("gautam-ai-theme")==="light")document.body.classList.add("light");
if(!activeId&&chats.length===0){activeId=null;}renderAll();
