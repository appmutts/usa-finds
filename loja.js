const FN='https://zjblxxwpfgrpjtpduyvm.supabase.co/functions/v1/';
const API=FN+'checkout',CART=FN+'carrinho',ENC=FN+'encomendar',SOL=FN+'solicitar';
const brl=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const $=id=>document.getElementById(id);
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function foto(url,alt){const f=el('div','foto');if(url){const i=el('img');i.src=url;i.alt=alt;i.loading='lazy';f.appendChild(i)}else{f.classList.add('vazia');f.appendChild(el('span','soon','Foto em breve'))}return f}
const R=$('r');

/* ---------- carrinho (estado no servidor; o navegador guarda só o id) ---------- */
function carrinhoId(){let id=localStorage.getItem('uf_carrinho');
  if(!id){id=crypto.randomUUID();localStorage.setItem('uf_carrinho',id)}return id}
async function cart(acao,produto_id){
  const x=await fetch(CART,{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({acao,carrinho_id:carrinhoId(),produto_id})});
  return x.json().catch(()=>({ok:false,erro:'falha'}));
}
const ERROS={limite_produto:'Você já tem o máximo de 2 unidades deste produto.',limite_carrinho:'O carrinho aceita no maximo 5 unidades.',
  reservado:'Esta unidade está reservada por outra pessoa agora. Tente de novo em alguns minutos.',esgotado:'Produto esgotado.',
  limite_ip:'Muitas reservas seguidas. Tente novamente mais tarde.',falha:'Não foi possível reservar. Tente novamente.'};
const msgErro=e=>ERROS[e]||ERROS.falha;

let ESTADO={itens:[],expira:null,offset:0,total:0};
let tick=null,aviso=null;
function fmt(ms){const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function restante(){return ESTADO.expira?ESTADO.expira-(Date.now()+ESTADO.offset):0}
function qtdTotal(){return ESTADO.itens.reduce((a,i)=>a+i.quantidade,0)}

function iconeCarrinho(){
  const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:'24',height:'24',fill:'none',stroke:'currentColor','stroke-width':'1.75','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))s.setAttribute(k,v);
  for(const d of ['M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.4 8H6','M9.5 20h.01','M17 20h.01']){const p=document.createElementNS(N,'path');p.setAttribute('d',d);s.appendChild(p)}
  return s}
function chrome(){
  const h=document.querySelector('header');
  if(h&&!$('uf-cart')){const a=el('a','cart');a.id='uf-cart';a.href='carrinho.html';a.setAttribute('aria-label','Carrinho');
    a.append(iconeCarrinho(),el('b',null,''));h.appendChild(a)}
  if(!$('uf-bar')){const b=el('a','bar');b.id='uf-bar';b.href='carrinho.html';b.hidden=true;document.body.appendChild(b)}
  if(!$('uf-aviso')){const b=el('div','aviso');b.id='uf-aviso';b.hidden=true;document.body.appendChild(b)}
}
function pinta(){
  const n=qtdTotal(),c=document.querySelector('#uf-cart b');
  if(c){c.textContent=n;c.hidden=!n}
  const bar=$('uf-bar');
  if(bar){bar.hidden=!n;bar.textContent='Seus produtos estão reservados por '+fmt(restante())}
  const t=$('uf-tempo');if(t)t.textContent=fmt(restante());
}
function mostraAviso(txt){const a=$('uf-aviso');if(!a)return;a.textContent=txt;a.hidden=false;clearTimeout(aviso);aviso=setTimeout(()=>a.hidden=true,9000)}
async function atualiza(){
  const j=await cart('consultar');
  if(!j||!j.ok)return ESTADO;
  const antes=Number(localStorage.getItem('uf_exp'))||null;
  ESTADO={itens:j.itens,total:j.total_centavos,expira:j.expira_em?new Date(j.expira_em).getTime():null,
    offset:new Date(j.agora).getTime()-Date.now()};
  if(ESTADO.itens.length){localStorage.setItem('uf_exp',String(ESTADO.expira))}
  else{localStorage.removeItem('uf_exp');
    if(antes&&antes<=new Date(j.agora).getTime()){mostraAviso('O tempo acabou e o produto voltou para a vitrine.');window.dispatchEvent(new Event('uf-expirou'))}}
  pinta();return ESTADO;
}
let PRONTO=null;
function pronto(){return PRONTO||(PRONTO=atualiza())}
async function iniciaCarrinho(){
  chrome();pinta();
  await pronto();
  clearInterval(tick);
  tick=setInterval(()=>{if(ESTADO.itens.length&&restante()<=0)atualiza();else pinta()},1000);
}
document.addEventListener('DOMContentLoaded',iniciaCarrinho);

/* ---------- vitrine ---------- */
let VOFF=0;
async function get(slug){
  const x=await fetch(API+(slug?'?slug='+encodeURIComponent(slug):''));
  if(!x.ok)return null; const j=await x.json();
  if(j.agora)VOFF=new Date(j.agora).getTime()-Date.now();
  return j.produtos||[];
}
/* reservado por OUTRA pessoa: disponivel 0, estoque > 0, e o item nao esta no carrinho desta pessoa */
function meu(p){return ESTADO.itens.some(i=>i.produto_id===p.id)}
function liberaMs(p){return p.libera_em&&!meu(p)?new Date(p.libera_em).getTime()-(Date.now()+VOFF):null}
function tagIndisp(p){
  if(p.disponivel>0)return null;
  if(p.estoque<=0)return 'Esgotado \u00b7 Encomendar';
  const ms=liberaMs(p);
  return ms==null?'Reservado':'Reservado \u00b7 at\u00e9 '+Math.max(1,Math.ceil(ms/60000))+' min';
}
async function home(){
  R.parentNode.appendChild(pedir());
  async function desenha(){
  try{
    await pronto();
    const ps=await get(); if(!ps)throw 0;
    if(!ps.length){R.className='msg';R.textContent='Em breve, novidades por aqui.';return}
    R.className='grade';R.textContent='';
    for(const p of ps){
      const a=el('a','card');a.href='produto.html?p='+encodeURIComponent(p.slug);
      const f=foto(p.imagens&&p.imagens[0],p.nome);
      const t=tagIndisp(p);if(t)f.appendChild(el('span','tag',t));
      const i=el('div','info');i.appendChild(el('h2','nome',p.nome));i.appendChild(el('div','preco',brl(p.preco_centavos)));
      a.append(f,i);R.appendChild(a);
    }
  }catch(e){R.className='msg';R.textContent='Não foi possível carregar os produtos.'}
  }
  desenha();window.addEventListener('uf-expirou',desenha);
  setInterval(()=>{if(R.querySelector('.tag'))desenha()},30000);
}
function pedir(){
  const box=el('div','enc pedir');
  const abrir=el('button','sec','Não achou o que queria? Peça um produto');abrir.type='button';box.appendChild(abrir);
  abrir.onclick=()=>{
    box.textContent='';box.appendChild(el('h2',null,'Peça um produto'));
    const f=el('form');f.noValidate=true;
    const campo=(rot,nome,max,extra)=>{const l=el('label',null,rot),i=el('input');i.name=nome;i.maxLength=max;if(extra)extra(i);l.appendChild(i);f.appendChild(l);return i};
    const ma=campo('Marca','marca',80),pr=campo('Nome do produto','produto',120),lk=campo('Link do produto (opcional)','link',300,i=>{i.type='url';i.inputMode='url';i.placeholder='https://'});
    const n=campo('Seu nome','nome',80,i=>{i.autocomplete='name'});
    const t=campo('WhatsApp com DDD','telefone',20,i=>{i.type='tel';i.inputMode='tel';i.autocomplete='tel';i.placeholder='(11) 99999-9999'});
    const hp=el('div','hp');hp.setAttribute('aria-hidden','true');const h=el('input');h.name='site';h.tabIndex=-1;h.autocomplete='off';hp.appendChild(h);
    const l3=el('label','aceite'),c=el('input');c.type='checkbox';c.name='aceite';
    l3.append(c,' Entendo que é só uma solicitação, sem compromisso de compra, e que meu WhatsApp será usado apenas para responder sobre este pedido.');
    const m=el('div');m.id='m';
    const b=el('button',null,'Enviar solicitação');b.type='submit';
    f.append(hp,l3,b,m);box.appendChild(f);
    f.onsubmit=async ev=>{
      ev.preventDefault();m.className='';
      if(!ma.value.trim()){m.textContent='Informe a marca.';return}
      if(pr.value.trim().length<2){m.textContent='Informe o nome do produto.';return}
      const lv=lk.value.trim();
      if(lv&&!/^https?:\/\/\S+$/i.test(lv)){m.textContent='O link deve começar com http:// ou https://.';return}
      if(n.value.trim().length<2){m.textContent='Informe seu nome.';return}
      let d=t.value.replace(/\D/g,'');if(d.startsWith('55')&&d.length===13)d=d.slice(2);
      if(!/^[1-9][1-9]9\d{8}$/.test(d)){m.textContent='Informe um WhatsApp com DDD, ex.: (11) 99999-9999.';return}
      if(!c.checked){m.textContent='Marque a caixa para continuar.';return}
      b.disabled=true;b.textContent='Aguarde...';
      try{
        const x=await fetch(SOL,{method:'POST',headers:{'content-type':'application/json'},
          body:JSON.stringify({marca:ma.value.trim(),produto:pr.value.trim(),link:lv,nome:n.value.trim(),telefone:t.value,aceite:true,site:h.value})});
        const j=await x.json().catch(()=>({}));
        if(j.ok){box.textContent='';box.appendChild(el('div','ok','Solicitação recebida. Respondemos pelo WhatsApp.'));return}
        m.textContent=j.erro==='limite'?'Muitos pedidos seguidos. Tente novamente mais tarde.':j.erro==='nome'?'Confira o nome.':j.erro==='telefone'?'Confira o WhatsApp.':j.erro==='link'?'Confira o link.':j.erro==='produto'?'Confira a marca e o produto.':'Não foi possível enviar. Tente novamente.';
      }catch(e){m.textContent='Não foi possível enviar. Tente novamente.'}
      b.disabled=false;b.textContent='Enviar solicitação';
    };
  };
  return box;
}
function encomenda(p){
  const box=el('div','enc');
  const abrir=el('button',null,'Encomendar');box.appendChild(abrir);
  abrir.onclick=()=>{
    box.textContent='';
    box.appendChild(el('p','encinfo','N\u00e3o temos este produto agora. Deixe seu WhatsApp e avisamos se ele voltar. N\u00e3o \u00e9 uma promessa de recompra.'));
    const f=el('form');f.noValidate=true;
    const l1=el('label',null,'Nome'),n=el('input');n.name='nome';n.maxLength=80;n.autocomplete='name';l1.appendChild(n);
    const l2=el('label',null,'WhatsApp com DDD'),t=el('input');t.name='telefone';t.type='tel';t.inputMode='tel';t.autocomplete='tel';t.placeholder='(11) 99999-9999';l2.appendChild(t);
    const hp=el('div','hp');hp.setAttribute('aria-hidden','true');const h=el('input');h.name='site';h.tabIndex=-1;h.autocomplete='off';hp.appendChild(h);
    const l3=el('label','aceite'),c=el('input');c.type='checkbox';c.name='aceite';
    l3.append(c,' Entendo que \u00e9 s\u00f3 um pedido de aviso, sem compromisso de compra, e que meu WhatsApp ser\u00e1 usado apenas para avisar sobre este produto.');
    const m=el('div');m.id='m';
    const b=el('button',null,'Enviar pedido de aviso');b.type='submit';
    f.append(l1,l2,hp,l3,b,m);box.appendChild(f);
    f.onsubmit=async ev=>{
      ev.preventDefault();m.className='';
      if(n.value.trim().length<2){m.textContent='Informe seu nome.';return}
      let d=t.value.replace(/\D/g,'');if(d.startsWith('55')&&d.length===13)d=d.slice(2);
      if(!/^[1-9][1-9]9\d{8}$/.test(d)){m.textContent='Informe um WhatsApp com DDD, ex.: (11) 99999-9999.';return}
      if(!c.checked){m.textContent='Marque a caixa para continuar.';return}
      b.disabled=true;b.textContent='Aguarde...';
      try{
        const x=await fetch(ENC,{method:'POST',headers:{'content-type':'application/json'},
          body:JSON.stringify({slug:p.slug,nome:n.value.trim(),telefone:t.value,aceite:true,site:h.value})});
        const j=await x.json().catch(()=>({}));
        if(j.ok){box.textContent='';const o=el('div','ok','Pedido de aviso registrado. Se o produto voltar, avisamos pelo WhatsApp.');box.appendChild(o);return}
        m.textContent=j.erro==='limite'?'Muitos pedidos seguidos. Tente novamente mais tarde.':j.erro==='nome'?'Confira o nome.':j.erro==='telefone'?'Confira o WhatsApp.':'N\u00e3o foi poss\u00edvel registrar. Tente novamente.';
      }catch(e){m.textContent='N\u00e3o foi poss\u00edvel registrar. Tente novamente.'}
      b.disabled=false;b.textContent='Enviar pedido de aviso';
    };
  };
  return box;
}
async function produto(){
  const sp=new URLSearchParams(location.search),slug=sp.get('p');
  let p;
  async function carrega(){const ps=slug&&await get(slug);if(!ps||!ps.length)return false;p=ps[0];return true}
  let rel=null,poll=null,busca=false;
  async function recarrega(){
    if(busca)return;busca=true;
    try{const antes=JSON.stringify([p.disponivel,p.estoque,p.libera_em]);await carrega();
      if(JSON.stringify([p.disponivel,p.estoque,p.libera_em])!==antes)desenha()}catch(e){}
    busca=false;
  }
  try{
    await pronto();
    if(!await carrega()){R.className='msg';R.textContent='Produto não encontrado.';return}
    document.title=p.nome+' | USA Finds';
    function desenha(){
    clearInterval(rel);clearInterval(poll);
    R.className='';R.textContent='';
    const w=el('div','prod');
    const g=el('div');const imgs=p.imagens||[];const main=foto(imgs[0],p.nome);g.appendChild(main);
    if(imgs.length>1){const m=el('div','mini');imgs.forEach((u,k)=>{const t=el('img');t.src=u;t.alt=p.nome+' '+(k+1);if(!k)t.className='on';
      t.onclick=()=>{main.querySelector('img').src=u;m.querySelectorAll('img').forEach(x=>x.className='');t.className='on'};m.appendChild(t)});g.appendChild(m)}
    const d=el('div');
    d.appendChild(el('h1',null,p.nome));d.appendChild(el('div','preco',brl(p.preco_centavos)));
    if(p.descricao)d.appendChild(el('div','desc',p.descricao));
    const ok=p.disponivel>0,t=tagIndisp(p);
    const est=el('div','est',ok?(p.disponivel===1?'Última unidade':p.disponivel<=3?'Últimas '+p.disponivel+' unidades':'Em estoque'):(p.estoque<=0?'Esgotado':t));
    d.appendChild(est);
    if(!ok&&liberaMs(p)!=null){
      const lim=new Date(p.libera_em).getTime();let ult=0;
      const rest=()=>lim-(Date.now()+VOFF);
      const pinta2=()=>{est.textContent='Reservado por outra pessoa. Pode voltar em até '+fmt(rest())};
      pinta2();
      rel=setInterval(()=>{pinta2();if(rest()<=0&&Date.now()-ult>4000){ult=Date.now();recarrega()}},1000);
      poll=setInterval(recarrega,25000);
    }
    const m=el('div');m.id='m';
    const add=el('button',null,ok?'Adicionar ao carrinho':(p.estoque>0?'Reservado':'Esgotado')),now=el('button','sec','Comprar agora');
    add.disabled=now.disabled=!ok;
    async function reservar(){
      m.textContent='';const j=await cart('reservar',p.id);
      if(!j.ok){m.textContent=msgErro(j.erro);if(j.erro==='reservado'||j.erro==='esgotado'){await carrega();desenha()}return false}
      await atualiza();return true;
    }
    add.onclick=async()=>{add.disabled=now.disabled=true;const o=add.textContent;add.textContent='Aguarde...';
      if(await reservar()){m.className='okm';m.textContent='Adicionado! Reservado por '+fmt(restante())+'. ';
        const a=el('a',null,'Ver carrinho');a.href='carrinho.html';m.appendChild(a);await carrega();
        }else m.className='';
      add.textContent=o;add.disabled=now.disabled=false};
    now.onclick=async()=>{add.disabled=now.disabled=true;if(await reservar())location.href='carrinho.html';else add.disabled=now.disabled=false};
    if(p.estoque<=0){d.append(encomenda(p))}else{d.append(add,now,m);const sd=el('p','semtroca','Sem troca ou devolução. ');const sa=el('a',null,'Veja os termos');sa.href='termos.html';sd.append(sa,'.');d.appendChild(sd)}
    w.append(g,d);R.appendChild(w);
    }
    desenha();window.addEventListener('uf-expirou',async()=>{await carrega();desenha()});
  }catch(e){R.className='msg';R.textContent='Não foi possível carregar o produto.'}
}

/* ---------- página do carrinho ---------- */
const CAMPOS=['nome','email','telefone','cep','rua','numero','bairro','cidade','uf','complemento'];
const ROT={nome:'Nome completo',email:'E-mail',telefone:'Telefone com DDD',cep:'CEP',rua:'Rua',numero:'Número',bairro:'Bairro',cidade:'Cidade',uf:'UF',complemento:'Complemento (opcional)'};
const salvos=()=>{try{return JSON.parse(localStorage.getItem('uf_comprador')||'null')}catch(e){return null}};
function valida(d){
  const dig=s=>String(d[s]||'').replace(/\D/g,'');
  if((d.nome||'').trim().length<3)return 'nome';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((d.email||'').trim()))return 'email';
  let t=dig('telefone');if(t.startsWith('55')&&t.length>=12)t=t.slice(2);
  if(!/^[1-9][1-9]9?\d{8}$/.test(t)||(t.length===11&&t[2]!=='9'))return 'telefone';
  if(dig('cep').length!==8)return 'cep';
  for(const k of ['rua','numero','bairro','cidade'])if(!(d[k]||'').trim())return k;
  if(!/^[A-Za-z]{2}$/.test((d.uf||'').trim()))return 'uf';
  return null;
}
async function paginaCarrinho(){
  const params=new URLSearchParams(location.search);
  if(params.get('obrigado')){
    localStorage.removeItem('uf_carrinho');localStorage.removeItem('uf_exp');
    R.className='';R.textContent='';R.appendChild(el('div','ok','Obrigado! Seu pagamento está em confirmação. Assim que for aprovado, entraremos em contato para a entrega.'));
    const a=el('a','voltar','Voltar para a loja');a.href='./';R.appendChild(a);return;
  }
  let rascunho=null;
  function guarda(){const g=R.querySelector('form');if(g&&g.elements.nome){rascunho={};for(const k of CAMPOS)rascunho[k]=g.elements[k].value}}
  async function desenha(){
    guarda();
    await atualiza();R.className='';R.textContent='';
    if(!ESTADO.itens.length){R.className='msg';R.textContent='Seu carrinho está vazio.';const a=el('a','voltar','Ver produtos');a.href='./';a.style.display='block';R.appendChild(a);return}
    const t=el('div','tempo');t.append('Reservado por ',el('b',null,fmt(restante())));t.lastChild.id='uf-tempo';R.appendChild(t);
    const s1=el('div'),s2=el('div');R.append(s1,s2);
    s1.appendChild(el('h1',null,'Carrinho'));
    for(const i of ESTADO.itens){
      const l=el('div','item');l.appendChild(foto(i.imagem,i.nome));
      const c=el('div','ic');c.append(el('div','nome',i.nome),el('div',null,i.quantidade+' x '+brl(i.preco_centavos)));
      const b=el('button','rm','Remover');b.onclick=async()=>{b.disabled=true;await cart('remover',i.produto_id);localStorage.removeItem('uf_exp');await desenha();mostraAviso('Produto removido do carrinho.')};
      c.appendChild(b);l.appendChild(c);s1.appendChild(l);
    }
    s1.appendChild(el('div','total','Total: '+brl(ESTADO.total)));
    const cont=el('button',null,'Continuar');cont.type='button';cont.onclick=()=>{location.hash='dados'};s1.appendChild(cont);
    const vb=el('button','sec','Voltar ao carrinho');vb.type='button';vb.onclick=()=>{if(location.hash==='#dados')history.back();else mostra()};
    s2.append(el('h1',null,'Dados para entrega'),el('div','box',qtdTotal()+(qtdTotal()===1?' item':' itens')+' - Total: '+brl(ESTADO.total)));
    const f=el('form');f.noValidate=true;s2.appendChild(f);s2.appendChild(vb);
    function mostra(){guarda();const e2=location.hash==='#dados';s1.hidden=e2;s2.hidden=!e2;if(e2)window.scrollTo(0,0)}
    window.onhashchange=mostra;
    const m=el('div');m.id='m';
    let dados=salvos();
    function resumo(){
      f.textContent='';const b=el('div','box');
      b.append(el('b',null,'Entrega para:'),el('div',null,dados.nome+' - '+dados.telefone),el('div',null,dados.email),
        el('div',null,dados.rua+', '+dados.numero+(dados.complemento?' - '+dados.complemento:'')+' - '+dados.bairro),
        el('div',null,dados.cidade+'/'+dados.uf.toUpperCase()+' - CEP '+dados.cep));
      const ed=el('button','link','Editar');ed.type='button';ed.onclick=()=>form(dados);
      const es=el('button','link','Esquecer meus dados');es.type='button';es.onclick=()=>{localStorage.removeItem('uf_comprador');dados=null;rascunho=null;form({})};
      b.append(ed,es);f.appendChild(b);f.appendChild(pagar());
    }
    function form(v){
      f.textContent='';f.appendChild(el('h2',null,'Seus dados'));
      for(const k of CAMPOS){const lb=el('label',null,ROT[k]);const inp=el('input');inp.name=k;inp.value=v[k]||'';
        inp.autocomplete={nome:'name',email:'email',telefone:'tel',cep:'postal-code',rua:'address-line1',cidade:'address-level2',uf:'address-level1'}[k]||'off';
        if(k==='telefone'){inp.type='tel';inp.inputMode='tel';inp.placeholder='(11) 99999-9999'}
        if(k==='email'){inp.type='email'}
        if(k==='cep'){inp.inputMode='numeric';inp.maxLength=9;inp.placeholder='00000-000';inp.onblur=viacep}
        if(k==='uf'){inp.maxLength=2}
        lb.appendChild(inp);f.appendChild(lb)}
      f.appendChild(pagar());
    }
    async function viacep(){
      const cep=f.elements.cep.value.replace(/\D/g,'');if(cep.length!==8)return;
      try{const x=await fetch('https://viacep.com.br/ws/'+cep+'/json/');const j=await x.json();if(j.erro)return;
        if(j.logradouro)f.elements.rua.value=j.logradouro;if(j.bairro)f.elements.bairro.value=j.bairro;
        if(j.localidade)f.elements.cidade.value=j.localidade;if(j.uf)f.elements.uf.value=j.uf}catch(e){}
    }
    function pagar(){
      const w=el('div');const b=el('button',null,'Pagar '+brl(ESTADO.total));b.type='submit';
      const la=el('label','aceite'),ck=el('input');ck.type='checkbox';ck.name='aceite_termos';
      const ta=el('a',null,'termos de compra');ta.href='termos.html';ta.target='_blank';ta.rel='noopener';
      la.append(ck,' Li e concordo com os ',ta);
      b.disabled=true;ck.onchange=()=>{b.disabled=!ck.checked;if(ck.checked)m.textContent=''};
      w.append(la,b,m);
      f.onsubmit=async ev=>{
        ev.preventDefault();m.textContent='';
        if(!ck.checked){m.textContent='Marque a caixa para continuar.';return}
        let d=dados;if(f.elements.nome){d={};for(const k of CAMPOS)d[k]=f.elements[k].value.trim()}
        const err=valida(d);
        if(err){m.textContent='Confira o campo: '+ROT[err].replace(' (opcional)','')+'.';return}
        localStorage.setItem('uf_comprador',JSON.stringify(d));dados=d;
        b.disabled=true;b.textContent='Aguarde...';
        try{
          const x=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},
            body:JSON.stringify({carrinho_id:carrinhoId(),aceite_termos:true,comprador:d,redirect_url:location.origin+location.pathname.replace(/[^/]*$/,'')+'carrinho.html?obrigado=1'})});
          const j=await x.json();
          if(!j.url){if(j.erro==='carrinho_vazio'){desenha();return}if(j.erro==='termos'){m.textContent='Marque a caixa para continuar.';b.disabled=false;b.textContent='Pagar '+brl(ESTADO.total);return}if(j.erro==='indisponivel'){m.textContent='Um item acabou de esgotar. Remova-o para continuar.';b.disabled=false;b.textContent='Pagar';return}throw 0}
          location.href=j.url;
        }catch(e){m.textContent='Não foi possível iniciar o pagamento. Tente novamente.';b.disabled=false;b.textContent='Pagar '+brl(ESTADO.total)}
      };
      return w;
    }
    if(dados&&!valida(dados))resumo();else form(rascunho||dados||{});mostra();
  }
  desenha();window.addEventListener('uf-expirou',desenha);
}
