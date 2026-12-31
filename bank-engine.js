(function(root){
  'use strict';
  const sum=rows=>rows.reduce((n,t)=>n+t.amount,0);
  const percent=(a,b)=>b?Math.round(a/b*10000)/100:0;
  function analyze(data){
    const rows=data.transactions.filter(t=>t.date.startsWith(data.period));
    for(const t of rows)if(!Number.isSafeInteger(t.amount)||t.amount<=0||!data.categories[t.category])throw new Error('Invalid demo ledger');
    const debits=rows.filter(t=>t.direction==='debit'),income=sum(rows.filter(t=>t.direction==='credit')),expenses=sum(debits);
    const categories=Object.fromEntries(Object.entries(data.categories).filter(([,c])=>c.type!=='income').map(([id,c])=>{
      const evidence=debits.filter(t=>t.category===id),amount=sum(evidence),previous=data.previous.categories[id]||0;
      return [id,{id,...c,amount,count:evidence.length,share:percent(amount,expenses),incomeShare:percent(amount,income),average:evidence.length?Math.round(amount/evidence.length):0,previous,change:previous?percent(amount-previous,previous):null,evidenceIds:evidence.map(t=>t.id)}];
    }));
    const fixed=sum(debits.filter(t=>data.categories[t.category].type==='fixed'));
    const discretionary=sum(debits.filter(t=>data.categories[t.category].type==='discretionary'));
    const merchants=Object.values(debits.reduce((acc,t)=>{const m=acc[t.merchant]||={merchant:t.merchant,amount:0,count:0,ids:[]};m.amount+=t.amount;m.count++;m.ids.push(t.id);return acc;},{})).filter(m=>m.count>1).sort((a,b)=>b.count-a.count);
    const recurring=debits.filter(t=>t.recurring),previousExpenses=Object.values(data.previous.categories).reduce((a,b)=>a+b,0);
    const salaryDay=rows.find(t=>t.category==='salary')?.date;
    const postSalary=debits.filter(t=>salaryDay&&t.date>=salaryDay&&(Date.parse(t.date)-Date.parse(salaryDay))/86400000<7);
    const profile={period:data.period,income,expenses,surplus:income-expenses,savingsRate:percent(income-expenses,income),fixed,discretionary,essential:expenses-fixed-discretionary,creditUtilization:percent(data.card.used,data.card.limit),availableCredit:data.card.limit-data.card.used,totalBalance:data.accounts.current.balance+data.accounts.savings.balance,categories,recurring,recurringTotal:sum(recurring),merchants,transactionCount:rows.length,expenseCount:debits.length,previousExpenses,expenseChange:percent(expenses-previousExpenses,previousExpenses),postSalaryTotal:sum(postSalary),emergencyMonths:Math.round(data.accounts.savings.balance/(fixed+categories.groceries.amount)*100)/100};
    profile.patterns=detect(profile);
    return profile;
  }
  function detect(p){
    const patterns=[];
    const frequent=Object.values(p.categories).filter(c=>c.type==='discretionary').sort((a,b)=>b.count-a.count)[0];
    if(frequent?.count>=8)patterns.push({id:frequent.id+'-frequency',category:frequent.id,title:'Small moments. A bigger picture.',reason:`${frequent.name} is your most frequent discretionary category this month.`,severity:'discovery'});
    if(p.categories.delivery.change>=10)patterns.push({id:'delivery-change',category:'delivery',title:'A month of doorstep dinners',reason:'Food delivery spending changed compared with July.',severity:'discovery'});
    if(p.recurring.length)patterns.push({id:'recurring',category:'entertainment',title:'The quietly recurring ones',reason:'Your demo ledger includes recurring subscriptions and bills.',severity:'discovery'});
    return patterns;
  }
  function privacyContext(p){
    return {period:p.period,monthly_income:p.income,monthly_expenses:p.expenses,category_totals:Object.fromEntries(Object.entries(p.categories).map(([k,c])=>[k,c.amount])),transaction_counts:Object.fromEntries(Object.entries(p.categories).map(([k,c])=>[k,c.count])),savings_rate:p.savingsRate,credit_utilization:p.creditUtilization,monthly_changes:Object.fromEntries(Object.entries(p.categories).map(([k,c])=>[k,c.change])),recurring_expenses:{total:p.recurringTotal,count:p.recurring.length},amount_unit:'fils'};
  }
  function evidence(data,ids){const allowed=new Set(ids);return data.transactions.filter(t=>allowed.has(t.id));}
  function reconcile(data,p){return data.accounts.current.openingBalance+p.income-p.expenses===data.accounts.current.balance;}
function insight(p,action,id,value){
 const c=p.categories[id],base=p.surplus;
 if(action==='summary')return {rows:[['Income',p.income],['Expenses',p.expenses],['Surplus',base]],note:'Surplus is what remains after expenses. It may still be in your current account.'};
 if(action==='compare')return {rows:[['July',p.previousExpenses],['August',p.expenses],['Difference',p.expenses-p.previousExpenses]],note:'These are monthly expense totals. Two months alone cannot establish a trend.'};
 if(action==='patterns'){
 const top=Object.values(p.categories).filter(x=>x.type==='discretionary').sort((a,b)=>b.count-a.count)[0];
 return {rows:[[top.name,top.amount],['Average purchase',top.average]],note:`${top.count} purchases made ${top.name.toLowerCase()} your most frequent discretionary category.`}}
 if(action==='save'&&Number.isInteger(value)&&value>0&&value<=100000)return {rows:[['Monthly surplus',base],['Set aside',value*100],['Unallocated',base-value*100],['After 12 months',value*1200]],note:'Assumes equal monthly deposits with no interest. Setting money aside does not change expenses.'};
 if(!['category','cut'].includes(action)||!['coffee','delivery','restaurants','shopping','groceries','transport','entertainment','recurring'].includes(id))throw Error('Unsupported topic');
 const amount=id==='recurring'?p.recurringTotal:c.amount;
 if(action==='category')return id==='recurring'?{rows:[['Recurring expenses',amount]],note:`${p.recurring.length} bills and subscriptions are marked recurring.`}:{rows:[['July',c.previous],['August',amount],['Average purchase',c.average]],note:`${c.count} ${c.name.toLowerCase()} transactions in August.`};
 if(!Number.isInteger(value)||value<1||value>100)throw Error('Invalid percentage');
 const delta=Math.round(amount*value/100);
 return {rows:[['Original spending',amount],['Simulated spending',amount-delta],['Original surplus',base],['Simulated surplus',base+delta]],note:`A ${value}% reduction would free AED ${(delta/100).toFixed(2)} for the month if everything else stayed the same.`}
}
  const api={insight,analyze,detect,privacyContext,evidence,reconcile,percent};
  if(typeof module!=='undefined')module.exports=api;else root.BankEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
