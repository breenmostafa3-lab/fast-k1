// ===== fast-k : الكود المشترك بين العميل والكابتن والمديرة =====
if (typeof firebase === 'undefined') {
  const b = document.createElement('div');
  b.style.cssText = 'position:fixed;inset:0;z-index:99;background:#050505;color:#fff;padding:40px 24px;text-align:center;font-size:18px;line-height:1.9';
  b.innerHTML = '⚠️ التطبيق مش قادر يحمّل مكتبة Firebase.<br>اتأكدي إن النت شغال، وإن الصفحة مفتوحة من رابط الموقع على المتصفح مش من داخل تطبيق أو معاينة ملفات.';
  document.body.appendChild(b);
  throw new Error('firebase is not defined');
}
const firebaseConfig = {
  apiKey: "AIzaSyCc4_1ACvsfiZiPE9UIpUf9wT-H4X1P4LA",
  authDomain: "fast-k-c38a4.firebaseapp.com",
  projectId: "fast-k-c38a4",
  storageBucket: "fast-k-c38a4.firebasestorage.app",
  messagingSenderId: "983312433599",
  appId: "1:983312433599:web:a8ac15daf43581699a210a",
  measurementId: "G-30CB8XTQ60"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
firebase.auth().onAuthStateChanged(u=>{ if(!u) firebase.auth().signInAnonymously().catch(e=>{}); });
let settings = {scooter:7, car:10, percent:20, base:10, debtLimit:200, clientCancelFee:15, captainCancelFee:20, freeCancelMin:2, pass:"1234"};
db.collection('settings').doc('config').onSnapshot(doc=>{
  if(doc.exists) settings = {...settings, ...doc.data()};
  if(typeof onSettings === 'function') onSettings();
});
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toD=x=>x&&x.toDate?x.toDate():(x?new Date(x):new Date(0));
const money=n=>(Math.round((n||0)*100)/100)+' ج';
const vName=v=>v==='scooter'?'موتوسيكل 🛵':'عربية 🚗';
const statusLabel=s=>s==='pending'?'مستني كابتن ⏳':s==='accepted'?'اتقبلت ✅':s==='done'?'خلصت 🏁':s==='cancelled'?'اتلغت ❌':esc(s);

async function markFeePaid(id){
  const ref=db.collection('rides').doc(id);
  try{
    await db.runTransaction(async t=>{
      const s=await t.get(ref); if(!s.exists) return;
      const d=s.data();
      if(d.status!=='cancelled'||!(d.cancelFee>0)||d.feePaid) return;
      const cut=Math.round(d.cancelFee*settings.percent/100);
      t.update(ref,{feePaid:true,feePaidAt:new Date(),price:d.cancelFee,managerCut:cut,captainEarn:d.cancelFee-cut});
    });
  }catch(e){alert('حصل خطأ، جرّب تاني');}
}
