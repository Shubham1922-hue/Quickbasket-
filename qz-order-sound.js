/* QUIQZO order alert sound: enable once per dashboard/browser. */
(function(){
  const seen = Object.create(null);
  let enabled = localStorage.getItem("QUIQZOOrderSound") === "on";
  let audio = null;
  function tone(){
    try{
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if(!Ctx) return;
      audio = audio || new Ctx();
      if(audio.state === "suspended") audio.resume();
      const now = audio.currentTime;
      [[880,0],[1175,.16],[1568,.32]].forEach(([freq,delay])=>{
        const osc=audio.createOscillator(), gain=audio.createGain();
        osc.type="sine"; osc.frequency.value=freq;
        gain.gain.setValueAtTime(.0001,now+delay);
        gain.gain.exponentialRampToValueAtTime(.18,now+delay+.025);
        gain.gain.exponentialRampToValueAtTime(.0001,now+delay+.22);
        osc.connect(gain); gain.connect(audio.destination);
        osc.start(now+delay); osc.stop(now+delay+.24);
      });
    }catch(e){console.warn("QUIQZO sound unavailable",e);}
  }
  function paint(){
    let b=document.getElementById("qzSoundToggle");
    if(!b){
      b=document.createElement("button"); b.id="qzSoundToggle"; b.type="button";
      b.style.cssText="position:fixed;z-index:10000;right:14px;bottom:16px;border:0;border-radius:30px;padding:12px 16px;background:#064e35;color:#fff;font-weight:800;box-shadow:0 5px 18px #0003;font-size:13px";
      b.addEventListener("click",()=>{
        enabled=!enabled;
        localStorage.setItem("QUIQZOOrderSound",enabled?"on":"off");
        if(enabled) tone();
        paint();
      });
      document.body.appendChild(b);
    }
    b.textContent=enabled?"🔔 Order sound ON":"🔕 Order sound OFF";
    b.setAttribute("aria-label",enabled?"Turn order sound off":"Turn order sound on");
  }
  function check(snapshot,channel){
    if(!snapshot) return;
    if(!seen[channel]){
      seen[channel]=true;
      snapshot.docs.forEach(d=>{seen[channel+":"+d.id]=true;});
      return;
    }
    const fresh=snapshot.docChanges().filter(c=>c.type==="added"&&!seen[channel+":"+c.doc.id]);
    fresh.forEach(c=>{seen[channel+":"+c.doc.id]=true;});
    if(fresh.length&&enabled) tone();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",paint);
  else paint();
  window.QZOrderSound={check,preview:tone};
})();