const API='https://zjblxxwpfgrpjtpduyvm.supabase.co/functions/v1/checkout';
const brl=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const $=id=>document.getElementById(id);
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function foto(url,alt){const f=el('div','foto');if(url){const i=el('img');i.src=url;i.alt=alt;i.loading='lazy';f.appendChild(i)}return f}
const R=$('r');
async function get(slug){
  const x=await fetch(API+(slug?'?slug='+encodeURIComponent(slug):''));
  if(!x.ok)return null; return (await x.json()).produtos||[];
}
async function home(){
  try{
    const ps=await get(); if(!ps)throw 0;
    if(!ps.length){R.className='msg';R.textContent='Em breve, novidades por aqui.';return}
    R.className='grade';R.textContent='';
    for(const p of ps){
      const a=el('a','card');a.href='produto.html?p='+encodeURIComponent(p.slug);
      const f=foto(p.imagens&&p.imagens[0],p.nome);
      if(p.estoque<=0)f.appendChild(el('span','tag','Esgotado'));
      const i=el('div','info');i.appendChild(el('h2','nome',p.nome));i.appendChild(el('div','preco',brl(p.preco_centavos)));
      a.append(f,i);R.appendChild(a);
    }
  }catch(e){R.className='msg';R.textContent='Nao foi possivel carregar os produtos.'}
}
async function produto(){
  const sp=new URLSearchParams(location.search),slug=sp.get('p');
  try{
    const ps=slug&&await get(slug);
    if(!ps||!ps.length){R.className='msg';R.textContent='Produto nao encontrado.';return}
    const p=ps[0];document.title=p.nome+' | USA Finds';
    R.className='';R.textContent='';
    const w=el('div','prod');
    const g=el('div');const imgs=p.imagens||[];const main=foto(imgs[0],p.nome);g.appendChild(main);
    if(imgs.length>1){const m=el('div','mini');imgs.forEach((u,k)=>{const t=el('img');t.src=u;t.alt=p.nome+' '+(k+1);if(!k)t.className='on';
      t.onclick=()=>{main.querySelector('img').src=u;m.querySelectorAll('img').forEach(x=>x.className='');t.className='on'};m.appendChild(t)});g.appendChild(m)}
    const d=el('div');
    if(sp.get('obrigado'))d.appendChild(el('div','ok','Obrigado! Seu pagamento esta em confirmacao.'));
    d.appendChild(el('h1',null,p.nome));d.appendChild(el('div','preco',brl(p.preco_centavos)));
    if(p.descricao)d.appendChild(el('div','desc',p.descricao));
    const ok=p.estoque>0;
    d.appendChild(el('div','est',ok?(p.estoque<=3?'Ultimas '+p.estoque+' unidades':'Em estoque'):'Esgotado'));
    const b=el('button',null,ok?'Comprar':'Esgotado');b.disabled=!ok;const m=el('div');m.id='m';
    b.onclick=async()=>{
      b.disabled=true;b.textContent='Aguarde...';m.textContent='';
      try{
        const x=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},
          body:JSON.stringify({produto_id:p.id,redirect_url:location.origin+location.pathname+'?p='+encodeURIComponent(p.slug)+'&obrigado=1'})});
        const j=await x.json();if(!j.url)throw new Error(j.erro||'erro');location.href=j.url;
      }catch(err){m.textContent='Nao foi possivel iniciar a compra. Tente novamente.';b.disabled=false;b.textContent='Comprar'}
    };
    d.append(b,m);w.append(g,d);R.appendChild(w);
  }catch(e){R.className='msg';R.textContent='Nao foi possivel carregar o produto.'}
}
