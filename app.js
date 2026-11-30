const TARGET=140000, MONTHLY=12000;
const amounts=Array.from({length:100},(_,i)=>[1000,1100,1200,1300,1400,1500,1600,1700,1800,1400][i%10]);
const STORAGE_KEY="w211-savings-v1";
let done=Array(100).fill(false), manualDeposits=[], filterFree=false, pendingIndex=null;
const $=id=>document.getElementById(id);
const money=n=>Math.round(n).toLocaleString("uk-UA")+" ₴";
function load(){try{const x=JSON.parse(localStorage.getItem(STORAGE_KEY));if(Array.isArray(x)&&x.length===100){done=x.map(Boolean)}else if(x&&Array.isArray(x.done)){done=x.done.map(Boolean).slice(0,100);while(done.length<100)done.push(false);manualDeposits=Array.isArray(x.manualDeposits)?x.manualDeposits.filter(v=>Number.isFinite(v)&&v>0):[]}}catch(e){}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify({done,manualDeposits}))}
function total(){return done.reduce((s,v,i)=>s+(v?amounts[i]:0),0)+manualDeposits.reduce((s,v)=>s+v,0)}
function renderDeposits(){const el=$("depositHistory");if(!el)return;el.innerHTML=manualDeposits.length?manualDeposits.slice(-5).reverse().map((v,i)=>`<span class="deposit-entry">＋ ${money(v)} <button type="button" data-remove-deposit="${manualDeposits.length-1-i}" aria-label="Видалити внесок">×</button></span>`).join(""):"<span class=\"muted\">Поки немає окремих внесків</span>";el.querySelectorAll('[data-remove-deposit]').forEach(b=>b.addEventListener('click',()=>{manualDeposits.splice(Number(b.dataset.removeDeposit),1);save();render();toast('Внесок видалено')}))}
function count(){return done.filter(Boolean).length}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function renderCells(){
 const grid=$("cellsGrid");grid.innerHTML="";
 amounts.forEach((v,i)=>{if(filterFree&&done[i])return;const b=document.createElement("button");b.className="cell"+(done[i]?" done":"");b.innerHTML=`<small>КРОК ${String(i+1).padStart(2,"0")}</small><b>${v.toLocaleString("uk-UA")} ₴</b>`;b.setAttribute("aria-label",`Крок ${i+1}: ${v} гривень${done[i]?", внесок зроблено":""}`);b.addEventListener("click",()=>openConfirm(i));grid.appendChild(b)});
 $("freeCount").textContent=`${100-count()} доступно`;
}
const levels=[10,20,30,40,50,60,70,80,90,100];
function renderLevels(){
 const n=count(), t=total();$("levelPill").textContent=`LEVEL ${Math.min(10,Math.floor(t/14000)+1)}`;
 $("levelsList").innerHTML=levels.map((m,i)=>{const threshold=m*1400,unlocked=t>=threshold;const progress=Math.min(100,t/threshold*100);return `<div class="level-row ${unlocked?"unlocked":""}"><div class="level-icon">${unlocked?"✓":i+1}</div><div><div class="level-name">${["Перший старт","Увійшов у ритм","Третина шляху","Чверть дистанції","Середина шляху","Стабільний темп","Фініш наближається","Останній ривок","Майже власник","W211 FUND COMPLETE"][i]}</div><div class="level-sub">Рівень ${i+1} · ${money(threshold)}</div><div class="mini-track"><div class="mini-fill" style="width:${progress}%"></div></div></div><span class="level-state">${unlocked?"ВІДКРИТО":"ЗАБЛОКОВАНО"}</span></div>`}).join("");
 const achievements=[["🚦","Перший внесок",1],["💵","5 000 ₴",5000],["🪙","10 000 ₴",10000],["🏁","25 000 ₴",25000],["⭐","50 000 ₴",50000],["👑","100 000 ₴",100000],["🏆","W211 придбано",140000]];
 $("achievements").innerHTML=achievements.map(([icon,name,v])=>`<div class="achievement ${t>=v?"unlocked":""}"><span>${icon}</span><strong>${name}</strong></div>`).join("");
}
function render(){
 const t=total(),n=count(),p=Math.min(100,t/TARGET*100),left=Math.max(0,TARGET-t);
 $("savedValue").textContent=money(t);$("percentValue").textContent=p.toFixed(1)+"%";$("progressFill").style.width=p+"%";
 $("remainingValue").textContent=money(left);$("cellsValue").textContent=`${n} / 100`;
 const next=[10000,25000,50000,75000,100000,140000].find(x=>t<x);
 $("nextMilestone").textContent=next?`Наступна ціль: ${money(next)}`:"Усі цілі пройдено — час забирати W211!";
 $("nextMilestoneHint").textContent=next?`Ще ${money(next-t)} до наступної відмітки`:"Вітаємо з накопиченням!";
 renderCells();renderLevels();renderDeposits();
}
function openConfirm(i){pendingIndex=i;const isDone=done[i];$("modalTitle").textContent=isDone?"Скасувати внесок?":"Підтвердити внесок";$("modalText").textContent=isDone?`Прибрати відмітку ${money(amounts[i])} з накопичень?`:`Ти справді відклав ${money(amounts[i])}? Підтверджуй лише після реального внеску.`;$("confirmModal").textContent=isDone?"Так, скасувати":"Так, я відклав";$("modal").hidden=false}
function closeModal(){$("modal").hidden=true;pendingIndex=null}
$("confirmModal").addEventListener("click",()=>{if(pendingIndex===null)return;done[pendingIndex]=!done[pendingIndex];save();render();toast(done[pendingIndex]?"Внесок додано. Крок до W211!":"Відмітку скасовано");closeModal()});
$("addDepositBtn").addEventListener("click",()=>{const field=$("depositAmount"),value=Math.round(Number(field.value));if(!Number.isFinite(value)||value<=0){toast("Вкажи суму більше нуля");field.focus();return}manualDeposits.push(value);save();field.value="";render();toast(`Збережено внесок ${money(value)}`)});
$("depositAmount").addEventListener("keydown",e=>{if(e.key==="Enter")$("addDepositBtn").click()});
$("cancelModal").addEventListener("click",closeModal);$("modalClose").addEventListener("click",closeModal);
$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closeModal()});
$("filterBtn").addEventListener("click",()=>{filterFree=!filterFree;$("filterBtn").textContent=filterFree?"Показати всі":"Показати вільні";renderCells()});
$("randomBtn").addEventListener("click",()=>{const available=done.map((v,i)=>v?-1:i).filter(i=>i>=0);if(!available.length){toast("Усі клітинки закрито! Вітаємо!");return}const i=available[Math.floor(Math.random()*available.length)];const cell=$("cellsGrid").children[filterFree?available.indexOf(i):i];cell?.scrollIntoView({behavior:"smooth",block:"center"});openConfirm(i)});
$("resetBtn").addEventListener("click",()=>{if(confirm("Точно скинути всі 100 відміток? Це не можна буде автоматично скасувати.")){done=Array(100).fill(false);manualDeposits=[];save();render();toast("Прогрес скинуто")}});
$("exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({project:"W211 Savings Club",version:2,done,manualDeposits,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="w211-savings-backup.json";a.click();URL.revokeObjectURL(a.href);toast("Резервну копію завантажено")});
$("importBtn").addEventListener("click",()=>$("importFile").click());
$("importFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.done)||data.done.length!==100)throw new Error();done=data.done.map(Boolean);manualDeposits=Array.isArray(data.manualDeposits)?data.manualDeposits.filter(v=>Number.isFinite(v)&&v>0):[];save();render();toast("Прогрес відновлено")}catch(err){alert("Не вдалося прочитати файл резервної копії.")}e.target.value=""});
function renderMonths(){const el=$("monthList");el.innerHTML=Array.from({length:12},(_,i)=>`<div class="month-chip ${i===11?"final":""}"><span>МІСЯЦЬ ${i+1}</span><b>${money((i+1)*MONTHLY)}</b></div>`).join("")}
load();render();renderMonths();