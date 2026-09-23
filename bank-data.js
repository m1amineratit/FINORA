(function(root){
  'use strict';
  const categories={
    rent:{name:'Rent',icon:'home',type:'fixed',color:'#75839e'},
    utilities:{name:'Utilities',icon:'bolt',type:'fixed',color:'#789bb1'},
    telecom:{name:'Mobile & internet',icon:'phone',type:'fixed',color:'#a0acbf'},
    transport:{name:'Transport',icon:'car',type:'fixed',color:'#679fba'},
    groceries:{name:'Groceries',icon:'basket',type:'essential',color:'#64a49e'},
    coffee:{name:'Coffee',icon:'coffee',type:'discretionary',color:'#c28a55'},
    delivery:{name:'Food delivery',icon:'bag',type:'discretionary',color:'#7c64ae'},
    restaurants:{name:'Restaurants',icon:'restaurant',type:'discretionary',color:'#bb6c87'},
    entertainment:{name:'Entertainment',icon:'play',type:'discretionary',color:'#6891bc'},
    shopping:{name:'Shopping',icon:'shopping',type:'discretionary',color:'#b38bc2'},
    salary:{name:'Income',icon:'briefcase',type:'income',color:'#26877f'}
  };
  let id=0;
  const transactions=[];
  function add(category,merchant,amount,day,recurring=false){transactions.push({id:`aug-${++id}`,merchant,amount:Math.round(amount*100),category,date:`2026-08-${String(day).padStart(2,'0')}`,direction:category==='salary'?'credit':'debit',account:'current',recurring,icon:categories[category].icon});}
  add('salary','Atlas Design LLC · Salary',12000,1,true);
  add('rent','Marina Residence · Rent',4000,2,true);
  add('utilities','DEWA',550,3,true);
  add('telecom','du · Mobile & internet',320,4,true);
  [38,31,41,29,24,27,19,32,25,28,26,21,34,23,30,27,32].forEach((n,i)=>add('coffee',['Starbucks','Costa Coffee','Starbucks','% Arabica','Flat White'][i%5],n,[2,3,5,7,8,10,12,14,16,18,20,22,24,26,28,29,31][i]));
  [71,68,89,54,76,92,63,81,70,84,72].forEach((n,i)=>add('delivery',i%2?'Talabat':'Deliveroo',n,[3,5,8,11,13,16,19,22,25,28,30][i]));
  [180,145,210,155].forEach((n,i)=>add('restaurants',['The Noodle House','Zaatar w Zeit','Operation Falafel','PAUL'][i],n,[6,13,21,29][i]));
  add('transport','Careem',43,7);add('transport','ENOC',157,15);add('transport','RTA · Metro & parking',450,25);
  add('entertainment','Netflix',49,9,true);add('entertainment','Spotify',29,10,true);add('entertainment','VOX Cinemas & arcade',262,23);
  [220,150,250].forEach((n,i)=>add('shopping',['Noon','Uniqlo','Amazon.ae'][i],n,[12,20,27][i]));
  [186,244,320].forEach((n,i)=>add('groceries',['Carrefour','Spinneys','Carrefour'][i],n,[4,17,26][i]));
  const data={version:1,period:'2026-08',periodLabel:'August 2026',asOf:'2026-09-01',currency:'AED',
    customer:{name:'Adam Hassan',firstName:'Adam',initials:'AH'},
    accounts:{current:{id:'current',name:'CBI Current Account',last4:'4821',openingBalance:1204725,balance:1482025},savings:{id:'savings',name:'CBI Savings',last4:'9056',openingBalance:382000,balance:382000}},
    card:{name:'CBI Mastercard',last4:'6384',used:342000,limit:1000000,dueDate:'2026-09-09',dueDays:8,statementBalance:342000},
    previous:{period:'2026-07',income:1200000,categories:{rent:400000,utilities:53000,telecom:32000,transport:62000,groceries:71000,coffee:37200,delivery:72000,restaurants:76000,entertainment:31000,shopping:68000}},
    categories,transactions:transactions.sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id))};
  if(typeof module!=='undefined')module.exports=data;else root.BankData=data;
})(typeof globalThis!=='undefined'?globalThis:this);
