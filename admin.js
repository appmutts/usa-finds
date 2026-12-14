/* Admin da lista de encomendas. Chave publica (anon/publishable) do projeto: NUNCA colocar service_role aqui. */
const SB_URL='https://zjblxxwpfgrpjtpduyvm.supabase.co';
const SB_KEY='COLE_AQUI_A_CHAVE_PUBLICAVEL'; // sb_publishable_... (Supabase > Settings > API Keys)
const R=document.getElementById('r');
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});

function limpa(){R.className='';R.textContent=''}
function login(){
  limpa();R.appendChild(el('h1',null,'Entrar'));
  const f=el('form');f.noValidate=true;
  const l=el('label',null,'E-mail'),i=el('input');i.type='email';i.autocomplete='email';l.appendChild(i);
  const b=el('button',null,'Enviar código');b.type='submit';const m=el('div');m.id='m';
  f.append(l,b,m);R.appendChild(f);
  f.onsubmit=async ev=>{
    ev.preventDefault();m.textContent='';const email=i.value.trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){m.textContent='Confira o e-mail.';return}
    b.disabled=true;
    const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:false}});
    b.disabled=false;
    if(error){m.textContent='Não foi possível enviar o código.';return}
    codigo(email);
  };
}
function codigo(email){
  limpa();R.appendChild(el('h1',null,'Digite o código'));
  R.appendChild(el('p',null,'Enviamos um código para '+email+'.'));
  const f=el('form');f.noValidate=true;
  const l=el('label',null,'Código'),i=el('input');i.inputMode='numeric';i.autocomplete='one-time-code';i.maxLength=8;l.appendChild(i);
  const b=el('button',null,'Entrar');b.type='submit';const m=el('div');m.id='m';
  f.append(l,b,m);R.appendChild(f);
  f.onsubmit=async ev=>{
    ev.preventDefault();m.textContent='';b.disabled=true;
    const {error}=await sb.auth.verifyOtp({email,token:i.value.trim(),type:'email'});
    b.disabled=false;
    if(error){m.textContent='Código inválido ou expirado.';return}
    lista();
  };
}
async function sair(){await sb.auth.signOut();login()}
async function lista(){
  const {data:ses}=await sb.auth.getSession();
  if(!ses.session)return login();
  limpa();
  const {data:adm}=await sb.rpc('eh_admin');
  if(adm!==true){
    R.appendChild(el('div','msg','Sem acesso.'));
    const b=el('button',null,'Sair');b.onclick=sair;R.appendChild(b);return;
  }
  const {data,error}=await sb.rpc('listar_encomendas');
  if(error){R.appendChild(el('div','msg','Não foi possível carregar.'));return}
  R.appendChild(el('h1',null,'Encomendas'));
  const top=el('div','top'),lb=el('label'),cb=el('input');cb.type='checkbox';cb.checked=true;cb.style.cssText='display:inline;width:auto;margin-right:6px';
  lb.append(cb,'Só não avisados');const out=el('button','sec','Sair');out.onclick=sair;top.append(lb,out);R.appendChild(top);
  const w=el('div','wrap');R.appendChild(w);
  const fmt=d=>new Date(d).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
  function desenha(){
    w.textContent='';
    const rows=data.filter(r=>!cb.checked||!r.avisado);
    if(!rows.length){w.appendChild(el('div','msg','Nenhuma encomenda.'));return}
    const t=el('table'),h=el('tr');['Produto','Nome','WhatsApp','Data','Avisado'].forEach(x=>h.appendChild(el('th',null,x)));t.appendChild(h);
    for(const r of rows){
      const tr=el('tr',r.avisado?'off':'');
      const a=el('a',null,r.telefone);a.href='https://wa.me/'+r.telefone.replace(/\D/g,'');a.target='_blank';a.rel='noopener';
      const td=el('td');td.appendChild(a);
      const c=el('input');c.type='checkbox';c.checked=r.avisado;c.style.cssText='width:auto;margin:0';
      c.onchange=async()=>{
        c.disabled=true;const v=c.checked;
        const {error}=await sb.from('encomendas').update({avisado:v,avisado_em:v?new Date().toISOString():null}).eq('id',r.id);
        c.disabled=false;
        if(error){c.checked=!v;alert('Não foi possível salvar.');return}
        r.avisado=v;r.avisado_em=v?new Date().toISOString():null;desenha();
      };
      const ca=el('td');ca.appendChild(c);if(r.avisado_em)ca.append(' '+fmt(r.avisado_em));
      tr.append(el('td',null,r.produto),el('td',null,r.nome),td,el('td',null,fmt(r.criado_em)),ca);t.appendChild(tr);
    }
    w.appendChild(t);
  }
  cb.onchange=desenha;desenha();
}
lista();
