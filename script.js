
const STORAGE_KEY = "personalBudgetTransactions";
function getTransactions(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||[]}catch{return []}}
function saveTransactions(items){localStorage.setItem(STORAGE_KEY,JSON.stringify(items))}
function money(value){return "₹"+Number(value||0).toLocaleString("en-IN",{maximumFractionDigits:2})}
function totals(items){return items.reduce((t,x)=>{if(x.type==="income")t.income+=Number(x.amount);else t.expense+=Number(x.amount);return t},{income:0,expense:0})}
function makeTable(items,showDelete=false){
 if(!items.length)return '<p class="empty">No transactions added yet.</p>';
 return `<table><thead><tr><th>Row</th><th>Date</th><th>Name</th><th>Type</th><th>Amount</th>${showDelete?'<th>Action</th>':''}</tr></thead><tbody>`+
 items.map((x,i)=>`<tr><td>${i+1}</td><td>${x.date||"—"}</td><td>${escapeHtml(x.name)}</td><td>${x.type}</td><td>${money(x.amount)}</td>${showDelete?`<td><button class="danger" onclick="deleteTransaction('${x.id}')">Delete</button></td>`:""}</tr>`).join("")+
 `</tbody></table>`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function updateDashboard(){
 const items=getTransactions(),t=totals(items);
 const income=document.getElementById("income"),expense=document.getElementById("expense"),balance=document.getElementById("balance");
 if(income){income.textContent=money(t.income);expense.textContent=money(t.expense);balance.textContent=money(t.income-t.expense)}
 const recent=document.getElementById("recent");if(recent)recent.innerHTML=makeTable(items.slice(-5).reverse());
}
function updateTransactions(){const el=document.getElementById("transactionsTable");if(el)el.innerHTML=makeTable(getTransactions().slice().reverse(),true)}
function deleteTransaction(id){saveTransactions(getTransactions().filter(x=>x.id!==id));updateTransactions();updateDashboard();updateReports()}
function updateReports(){
 const items=getTransactions(),t=totals(items),ic=items.filter(x=>x.type==="income").length,ec=items.length-ic;
 const a=document.getElementById("incomeCount");if(!a)return;
 document.getElementById("incomeCount").textContent=ic;document.getElementById("expenseCount").textContent=ec;
 document.getElementById("savingsRate").textContent=(t.income?((t.income-t.expense)/t.income*100).toFixed(1):0)+"%";
 document.getElementById("reportSummary").textContent=`Total income: ${money(t.income)} · Total expenses: ${money(t.expense)} · Balance: ${money(t.income-t.expense)}.`;
 document.getElementById("categorySummary").innerHTML=makeTable([{date:"—",name:"Income",type:"Total",amount:t.income},{date:"—",name:"Expense",type:"Total",amount:t.expense}]);
}
const form=document.getElementById("transactionForm");
if(form){
 document.getElementById("transactionDate").value=new Date().toISOString().slice(0,10);
 form.addEventListener("submit",e=>{
  e.preventDefault();const name=document.getElementById("transactionName").value.trim(),amount=Number(document.getElementById("amount").value),type=document.getElementById("transactionType").value,date=document.getElementById("transactionDate").value;
  const msg=document.getElementById("message");
  if(!name||!Number.isFinite(amount)||amount<=0||!date){msg.textContent="Please enter a valid name, amount and date.";msg.className="error";return}
  const items=getTransactions();items.push({id:Date.now().toString(),name,amount,type,date});saveTransactions(items);
  msg.textContent="Transaction saved successfully!";msg.className="success";form.reset();document.getElementById("transactionDate").value=new Date().toISOString().slice(0,10);
 });
}
updateDashboard();updateTransactions();updateReports();
