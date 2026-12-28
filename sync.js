(()=>{
if(!window.FIREBASE||!window.firebase)return;
firebase.initializeApp(window.FIREBASE);
const ref=firebase.database().ref('familia'),BK='cazaestrellas-base';
let base={},user=null;
try{base=JSON.parse(localStorage.getItem(BK))||{}}catch(e){}
const J=['tasks','prizes','spent'];
const flat=d=>{const f={pin:d.pin||'',rec:d.rec||''};for(const k of J)f[k]=JSON.stringify(d[k]);for(const k in d.log)f['log/'+k]=d.log[k];return f};
const unflat=f=>{const d={pin:f.pin||'',rec:f.rec||'',log:{},v2:1,v3:1};for(const k of J)d[k]=f[k]?JSON.parse(f[k]):D[k];for(const k in f)if(k.startsWith('log/'))d.log[k.slice(4)]=f[k];return d};
const diff=(a,b)=>{const o={};for(const k in {...a,...b})if(a[k]!==b[k])o[k]=b[k]===undefined?null:b[k];return o};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));localStorage.setItem(BK,JSON.stringify(base))}catch(e){}};
let ready=false;
onSave=()=>{if(ready){const p=diff(base,flat(D));if(Object.keys(p).length)ref.update(p)}};
function receive(snap){
 const v=snap.val()||{},r={};
 for(const k in v)if(k!='log')r[k]=v[k];
 for(const k in v.log||{})r['log/'+k]=v.log[k];
 let pend=diff(base,flat(D));
 if(!Object.keys(base).length&&Object.keys(r).length) /* móvil nuevo: manda la nube */
  pend=Object.fromEntries(Object.entries(pend).filter(([k,x])=>k.startsWith('log/')&&!(k in r)&&x));
 const all={...r,...pend};for(const k in all)if(all[k]===null)delete all[k];
 D=unflat(all);base=r;ready=true;store();
 if(Object.keys(pend).length)ref.update(pend);
 if(!['pin','edit','forgot'].includes(view[0]))render();
}
const draw=render;
render=()=>{draw();if(view[0]!='home')return;
 m.insertAdjacentHTML('beforeend',user?'<p>☁️ Sincronizado con la familia</p>':'<div class="c" style="display:block"><b>☁️ Conectar este móvil</b><input id="mail" type="email" placeholder="Correo de la familia"><input id="pass" type="password" placeholder="Contraseña"><button class="on" id="login">Conectar</button></div>')};
document.addEventListener('click',e=>{if(e.target.id=='login')firebase.auth().signInWithEmailAndPassword(document.getElementById('mail').value.trim(),document.getElementById('pass').value).catch(()=>{msg='No se ha podido conectar. Revisa correo y contraseña';render()})});
firebase.auth().onAuthStateChanged(u=>{user=u;ref.off();ready=false;if(u)ref.on('value',receive,()=>{msg='Sin permiso: revisa las reglas de Firebase';render()});render()});
})();
