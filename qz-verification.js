(function(){
"use strict";
const ADMIN="zt45HeyVJIhTUxtn8hXYWzOvXO93";
const el=id=>document.getElementById(id);
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let stop=null,added=false;
function mount(role){
 if(added)return;
 let anchor=role==="merchant"?(el("mShop")&&el("mShop").closest("section")):el("dProfile");
 if(!anchor)return; added=true;
 let sec=document.createElement("section");sec.className="card";sec.id="qzVerifyCard";
 sec.innerHTML='<h3>🛡️ QUIQZO Verification</h3><p class="muted">Online document upload is disabled. कृपया आवश्यक कागदपत्रे Admin कडे प्रत्यक्ष दाखवून तपासणी करून घ्या.</p><b id="qzVerifyStatus">Status: Loading…</b><p id="qzVerifyNote" class="muted"></p><button class="primary" id="qzVerifyRequest" onclick="QZVerification.request()">Request Verification</button><p id="qzVerifyMsg" class="muted"></p>';
 anchor.insertAdjacentElement("afterend",sec);render(role);
}
async function render(role){
 try{const uid=auth.currentUser.uid,ref=db.collection("verificationSubmissions").doc(role+"_"+uid),snap=await ref.get(),d=snap.exists?snap.data():{};
 el("qzVerifyStatus").textContent="Status: "+String(d.status||"Not Verified").toUpperCase();
 el("qzVerifyNote").textContent=d.reviewNote?"Admin note: "+d.reviewNote:(d.status==="pending"?"Please show your documents to Admin in person.":"Bring your documents for offline verification.");
 el("qzVerifyRequest").disabled=d.status==="pending"||d.status==="approved";
 el("qzVerifyRequest").textContent=d.status==="pending"?"Request Pending":d.status==="approved"?"Verified ✓":d.status==="rejected"?"Request Again":"Request Verification";
 }catch(e){el("qzVerifyMsg").textContent="Could not load verification status: "+e.message;}
}
async function request(){
 try{const uid=auth.currentUser.uid,role=el("mShop")?"merchant":"partner",ref=db.collection("verificationSubmissions").doc(role+"_"+uid),snap=await ref.get(),old=snap.exists?snap.data():{};
 if(old.status==="approved"||old.status==="pending")return;
 const data={role:role,ownerUid:uid,docs:{},status:"pending",submittedAt:firebase.firestore.FieldValue.serverTimestamp(),updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
 if(snap.exists)await ref.update(data);else await ref.set(data);
 el("qzVerifyMsg").textContent="Request sent. Admin will verify your documents offline.";await render(role);
 }catch(e){el("qzVerifyMsg").textContent="Request failed: "+e.message;}
}
function adminMount(){
 let main=el("adminMain");if(!main||el("qzAdminVerify"))return;
 let s=document.createElement("section");s.className="card";s.id="qzAdminVerify";s.innerHTML='<h3>🛡️ Offline Verification Requests</h3><p class="muted">Check documents in person, then update the status here.</p><div id="qzAdminVerifyList">Loading…</div>';
 main.insertBefore(s,main.firstChild);
 stop=db.collection("verificationSubmissions").onSnapshot(snap=>adminRender(snap.docs.map(x=>Object.assign({id:x.id},x.data()))),e=>{el("qzAdminVerifyList").textContent=e.message;});
}
function adminRender(rows){
 let box=el("qzAdminVerifyList");if(!rows.length){box.textContent="No verification requests yet.";return;}
 box.innerHTML=rows.map(x=>'<div class="item" style="padding:12px;border-bottom:1px solid #ddd"><b>'+(x.role==="merchant"?"Merchant":"Delivery Partner")+' · '+esc(x.ownerUid)+'</b><p>Status: '+esc(x.status)+'</p><p>Documents: check offline in person.</p><p>Note: '+esc(x.reviewNote||"—")+'</p><button class="approve" onclick="QZVerification.review(\''+esc(x.id)+'\',\'approved\')">Approve</button> <button class="reject" onclick="QZVerification.review(\''+esc(x.id)+'\',\'rejected\')">Reject</button></div>').join("");
}
async function review(id,status){
 let note=status==="rejected"?prompt("Reason for rejection (required):"):"";if(status==="rejected"&&!note)return;
 try{await db.collection("verificationSubmissions").doc(id).update({status:status,reviewNote:note,reviewedAt:firebase.firestore.FieldValue.serverTimestamp(),reviewedBy:auth.currentUser.uid});}catch(e){alert("Review failed: "+e.message);}
}
window.QZVerification={request:request,review:review};
function init(u){if(!u)return;if(u.uid===ADMIN){adminMount();return;}if(el("mShop"))mount("merchant");else if(el("dProfile"))mount("partner");}
let n=0,t=setInterval(()=>{n++;if(typeof auth!=="undefined"&&typeof db!=="undefined"&&auth.currentUser){init(auth.currentUser);clearInterval(t);}if(n>100)clearInterval(t);},300);
if(typeof auth!=="undefined")auth.onAuthStateChanged(u=>{added=false;if(stop)stop();stop=null;if(!u)return;init(u);});
})();