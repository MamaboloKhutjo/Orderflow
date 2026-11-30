/* OrderFlow API/session foundation */
(function(){
 const BASE='https://orderflow-api.hisgraceministries.co.za/api';
 const SESSION='orderflow.session.v2';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function session(){try{const s=JSON.parse(sessionStorage.getItem(SESSION)||'null');if(!s||!s.token||Date.now()>=s.expiresAt){sessionStorage.removeItem(SESSION);return null;}return s;}catch{return null;}}
 async function request(path,opts={}){const s=session();const headers={'Content-Type':'application/json',...(opts.headers||{})};if(s?.token)headers.Authorization='Bearer '+s.token;const res=await fetch(BASE+path,{...opts,headers});if(res.status===401){sessionStorage.removeItem(SESSION);if(!location.pathname.endsWith('/login.html'))location.href=['/till/','/station/','/admin/'].some(x=>location.pathname.includes(x))?'../login.html':'login.html';}if(!res.ok){let msg=`Request failed (${res.status})`;try{const body=await res.json();msg=body.message||msg;}catch{}throw new Error(msg);}if(res.status===204)return null;return res.json();}
 async function login(username,password){const data=await request('/auth/login',{method:'POST',body:JSON.stringify({username,password})});sessionStorage.setItem(SESSION,JSON.stringify({token:data.token,user:data.user,expiresAt:Date.now()+Math.min(data.expiresIn||28800,28800)*1000}));return data.user;}
 function logout(){sessionStorage.removeItem(SESSION);location.href=['/till/','/station/','/admin/'].some(x=>location.pathname.includes(x))?'../login.html':'login.html';}
 window.OrderFlowAPI={base:BASE,request,login,logout,session,esc};
})();
