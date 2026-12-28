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
    const host=document.getElementById("qzSoundSettings");
    if(!host) return;
    host.innerHTML='<div style="margin:14px 0 8px;padding:14px;border:1px solid #dce9df;border-radius:14px;background:#f4faf5"><div style="font-weight:900;color:#064e35;margin-bottom:5px">⚙️ Settings</div><div style="font-size:12px;color:#68776d;margin-bottom:10px">New order notification sound</div><button id="qzSoundToggle" type="button" style="width:100%;border:0;border-radius:10px;padding:11px;background:#064e35;color:#fff;font-weight:800"></button></div>';
    const b=document.getElementById("qzSoundToggle");
    b.textContent=enabled?"🔔 Order sound ON":"🔕 Order sound OFF";
    b.setAttribute("aria-label",enabled?"Turn order sound off":"Turn order sound on");
    b.addEventListener("click",()=>{
      enabled=!enabled;
      localStorage.setItem("QUIQZOOrderSound",enabled?"on":"off");
      if(enabled) tone();
      paint();
    });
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