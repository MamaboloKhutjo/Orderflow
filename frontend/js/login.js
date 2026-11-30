const $=id=>document.getElementById(id);
const loginForm=$('login-form');
$('login-panel').hidden=false;
$('setup-panel').hidden=true;
loginForm.innerHTML=`<label for="staff-id">Username</label><input id="staff-id" name="username" type="text" autocomplete="username" required><label for="staff-pin">Password</label><input id="staff-pin" name="password" type="password" autocomplete="current-password" minlength="8" required><button class="btn" type="submit">Sign in</button>`;
$('first-admin-form')?.remove();
$('login-form').addEventListener('submit',async e=>{e.preventDefault();const feedback=$('login-feedback');feedback.textContent='Signing in…';try{const user=await OrderFlowAPI.login($('staff-id').value.trim(),$('staff-pin').value);location.href={till:'till/',kitchen:'station/',admin:'admin/'}[String(user.role).toLowerCase()]||'admin/';}catch(err){feedback.textContent=err.message||'Unable to sign in. Check your credentials and connection.';}});
if(new URLSearchParams(location.search).has('next'))$('login-feedback').textContent='Sign in with an account assigned to that workspace.';
