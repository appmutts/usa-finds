/* Finds USA - loja. APIs: Supabase Edge Functions. */
const FN='https://zjblxxwpfgrpjtpduyvm.supabase.co/functions/v1/';
const API=FN+'checkout',CART=FN+'carrinho',ENC=FN+'encomendar',SOL=FN+'solicitar',RAS=FN+'rastro';
/* aviso de retirada e envio: aparece em TODOS os produtos, na sacola e nos termos. Para mudar, mude so aqui. */
const RETIRADA='Retirada em Sorocaba a partir de 04/01. Para enviar a outro lugar do Brasil, é preciso cotar o frete.';
const brl=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const $=id=>document.getElementById(id);
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();

function h(tag,props,...kids){const e=document.createElement(tag);
  if(typeof props==='string'){e.className=props;props=null}
  if(kids[0]&&typeof kids[0]==='object'&&!kids[0].nodeType&&!Array.isArray(kids[0])){props=Object.assign({},props,kids.shift())}
  if(props)for(const k in props){const v=props[k];
    if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;
    else if(typeof v==='boolean'&&k.startsWith('aria-'))e.setAttribute(k,String(v));
    else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)e.append(k.nodeType?k:document.createTextNode(k));
  return e}
const IC={
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
bag:'<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',
bagplus:'<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/><path d="M12 12.5v4M10 14.5h4"/>',
heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
chevr:'<path d="m9 6 6 6-6 6"/>',chevl:'<path d="m15 6-6 6 6 6"/>',chevd:'<path d="m6 9 6 6 6-6"/>',
minus:'<path d="M5 12h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
menu:'<path d="M4 8h16M4 16h11"/>',pix:'<path d="m12 3.5 8.5 8.5-8.5 8.5L3.5 12z"/><path d="m8 8 2.6 2.6a2 2 0 0 0 2.8 0L16 8M8 16l2.6-2.6a2 2 0 0 1 2.8 0L16 16"/>',fala:'<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"/><path d="M9 10h6M9 13.5h4"/>',
pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>'};
function ico(n,s=24){const d=document.createElement('div');
  d.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';
  return d.firstChild}
/* ---------- fotos da vitrine ----------
   Com tratamento (fotos.js): usa img/t/<slug>.webp. Sem tratamento: a foto original, enquadrada sozinha:
   fundo branco vira recorte sobre a cor do cartao; foto na mao preenche o cartao. O produto nunca e alterado. */
const arq=u=>{try{return decodeURIComponent(String(u).split(/[?#]/)[0].split('/').pop())}catch(e){return ''}};
/* versao das fotos: vem do ?v= do fotos.js, para a foto refeita nao ficar presa na memoria do celular */
const VF=(()=>{const l=document.querySelector('link[data-js][href^="fotos.js"]'),m=l&&l.getAttribute('href').match(/\?v=[\w-]+/);return m?m[0]:''})();
const tratada=u=>typeof FOTOS!=='undefined'&&FOTOS[arq(u)]||null;
function enquadra(i,gal){let c='t-f';
  try{const n=24,k=document.createElement('canvas');k.width=k.height=n;const x=k.getContext('2d');x.drawImage(i,0,0,n,n);const d=x.getImageData(0,0,n,n).data;let b=0,t=0;
    for(let y=0;y<n;y++)for(let z=0;z<n;z++)if(!y||!z||y===n-1||z===n-1){t++;const o=(y*n+z)*4;if(Math.min(d[o],d[o+1],d[o+2])>236)b++}
    if(b/t>.8)c='t-w'}catch(e){}
  const pr=i.naturalWidth/i.naturalHeight;if(gal&&c==='t-f'&&(pr<.72||pr>1.4))c='t-c';
  i.classList.remove('t-auto');i.classList.add(c)}
function imgT(u,alt,o){o=o||{};const t=tratada(u);
  if(t){const w=h('img',{class:'t-'+t[1],src:'img/t/'+t[0]+'.webp'+VF,alt:alt||'',loading:o.ja?null:'lazy',decoding:'async'});
    /* a foto nao chegou (internet ruim): pede mais uma vez; se falhar de novo, usa a original do banco */
    w.onerror=()=>{w.onerror=()=>{w.onerror=null;w.className='t-c';w.src=u};setTimeout(()=>{w.src='img/t/'+t[0]+'.webp?r='+Date.now().toString(36)},900)};return w}
  const i=h('img',{class:'t-auto',alt:alt||'',loading:o.ja||o.espera?null:'lazy',decoding:'async',crossorigin:'anonymous'});
  i.onload=()=>enquadra(i,o.gal);
  i.onerror=()=>{if(i.crossOrigin!==null){i.removeAttribute('crossorigin');i.src=u}else{i.onerror=null;i.classList.remove('t-auto')}};
  if(o.espera)i._pede=()=>{i._pede=null;i.src=u};else i.src=u;return i}
const fmtP=c=>'R$\u00a0'+(c/100).toLocaleString('pt-BR',c%100===0?{maximumFractionDigits:0}:{minimumFractionDigits:2,maximumFractionDigits:2});
function rot(txt,c){const sp=h('span','rt',c==null?txt:txt+' \u00b7 '+fmtP(c));return [sp,ico('arrow',20)]}
function foto(url,alt){const f=h('div','foto');
  if(url)f.append(imgT(url,alt));else{f.classList.add('vazia');f.append('Foto em breve')}return f}
const precoTxt=(c,varia)=>[varia?h('small','ap','a partir de '):null,h('b',null,fmtP(c)),h('small',null,' no Pix')];

/* ---------- marca, categoria (derivadas; o certo e campo no banco) ---------- */
const MARCAS=['Bath & Body Works','Lacoste','Kate Spade','Coach','Kipling','Owala','Gucci','Olaplex','Carolina Herrera','Rhode','Tower 28','Nerds','e.l.f.',"Victoria's Secret",'Rabanne','Jo Malone','Sephora','ONE/SIZE',"Nature's Bounty",'Pet Head','Neutrogena','Mario Badescu',"L'Oréal",'Tiger Balm','got2b','WHOOP','Mini Brands','Meta','Apple','Colgate','Anua','numbuzin','celimax','Abib','Marvis','Dyson',"Trader Joe's",'Starface','Tajín',"Dr Teal's",'KONG',"M&M's",'GAP','Millers Forge','Chick-fil-A',"Sweet Baby Ray's",'After Bite','Banana Boat','Panda Express','Bounce','Hidden Valley','Lemme','Monday','Heinz','Jimmy Choo','Versace','Dolce & Gabbana','Vince Camuto','Vaseline','Nutella'];
const CAT={'garrafa-owala':'Casa','tajin-clasico-menos-sodio-142g':'Casa','chick-fil-a-sauce-226g':'Casa','sweet-baby-rays-barbecue-original':'Casa','panda-express-molho-de-laranja-588g':'Casa','bounce-pet-hair-lencos-secadora-30-folhas':'Casa','hidden-valley-ranch-original-473ml':'Casa','heinz-sweet-relish-375ml':'Casa','owala-freesip-946ml-sweet-talk':'Casa','gucci-flora':'Beleza','good-girl':'Beleza','olaplex-3-7':'Beleza','rhode-glazing-mist':'Beleza','rhode-highlighting-milk':'Beleza','tower28-sos-mini':'Beleza','nerds-rainbow':'Doces','nerds-very-berry':'Doces','nerds-cherry-lemonade':'Doces','mms-minis-ao-leite-tubo-natal-50g':'Doces','nutella-biscuits-276g':'Doces','produto-teste':'Casa','trader-joes-reusable-tote-bag':'Bolsas','lacoste-plissada-bege':'Bolsas','lacoste-plissada-verde-escuro':'Bolsas'};
const GM='-cor-';
const ORDEM_COR=['rhode-pocket-blush-cor-candy-apple','rhode-pocket-blush-cor-piggy','rhode-pocket-blush-cor-sprinkle','rhode-pocket-bronze-cor-pebble','rhode-pocket-bronze-cor-sip','rhode-pocket-bronze-cor-sunbed','rhode-pocket-bronze-cor-bake','rhode-pocket-bronze-cor-plunge','rhode-glazing-mist-tam-80ml','rhode-glazing-mist-tam-30ml','rhode-highlight-milk-cor-01','rhode-highlight-milk-cor-02','rhode-highlight-milk-cor-03','rhode-highlight-milk-cor-04','rhode-peptide-lip-tint-cor-jelly-bean','rhode-peptide-lip-tint-cor-ribbon','rhode-peptide-lip-tint-cor-toast','rhode-peptide-lip-tint-cor-salty-tan','rhode-peptide-lip-tint-cor-pretzel','rhode-peptide-lip-tint-cor-raspberry-jelly','rhode-peptide-lip-tint-cor-pbj','rhode-peptide-lip-tint-cor-espresso','kate-spade-ivy-cor-preta','kate-spade-ivy-cor-vermelha','kate-spade-ivy-cor-vinho','kate-spade-ivy-cor-off-white','kate-spade-tiracolo-barrinha-cor-off-white','kate-spade-tiracolo-barrinha-cor-roxa','kate-spade-tiracolo-barrinha-cor-marrom','kate-spade-tiracolo-barrinha-cor-preta','kate-spade-ombro-aba-redonda-cor-off-white','kate-spade-ombro-aba-redonda-cor-roxa','kate-spade-ombro-aba-redonda-cor-marrom','kate-spade-dumpling-camurca-cor-vermelha','kate-spade-dumpling-camurca-cor-taupe','gap-moletom-masculino-preto-tam-pp','gap-moletom-masculino-preto-tam-p','gap-moletom-masculino-preto-tam-m','gap-moletom-masculino-preto-tam-g','gap-moletom-masculino-cinza-tam-pp','gap-moletom-masculino-cinza-tam-p','gap-moletom-masculino-cinza-tam-m','gap-moletom-masculino-cinza-tam-g','gap-sacola-lona-cor-crua','gap-sacola-lona-cor-listrada','gap-sacola-lona-cor-vermelha-bolinhas','gap-sacola-lona-cor-azul-amarelo','gap-moletom-feminino-capuz-rosa-choque-tam-p','gap-moletom-feminino-capuz-rosa-choque-tam-m','gap-moletom-feminino-capuz-rosa-choque-tam-g','mini-perfume-op-jimmy-choo','mini-perfume-op-jimmy-choo-floral','mini-perfume-op-versace-eros-pour-femme','mini-perfume-op-versace-bright-crystal-absolu','mini-perfume-op-vince-camuto-amore','mini-perfume-op-versace-dylan-blue','mini-perfume-op-versace-eros-energy','mini-perfume-op-versace-man-eau-fraiche','mini-perfume-op-versace-pour-homme','mini-perfume-op-dolce-gabbana-light-blue-pour-homme','mini-perfume-op-dolce-gabbana-devotion-pour-homme','mini-perfume-op-dolce-gabbana-k-pour-homme','vaseline-lip-therapy-op-maple-fizz','vaseline-lip-therapy-op-mochatini','vaseline-lip-therapy-op-butterscotch-chai'];
const ordCor=vs=>{const i=v=>{const k=ORDEM_COR.indexOf(v.slug);return k<0?1e9:k};return vs.slice().sort((a,b)=>i(a)-i(b))};
const ALIAS={'rhode-glazing-mist-80ml':'rhode-glazing-mist-tam-80ml'};
const grupoDe=s=>{const m=/-(cor|tam|op)-/.exec(s);return m&&m.index>0?s.slice(0,m.index):null};
const tam=p=>/-tam-/.test(p.slug||'');
/* familia '-op-': o nome da opcao vem como 'nome, genero, tamanho'; o botao mostra so o nome, separado por genero */
const opc=p=>/-op-/.test(p.slug||''),perf=p=>/^mini-perfume/.test(p.slug||'');
const OPC=p=>perf(p)?'perfume':'aroma';
function enriquece(p,i){
  const nv=/^Novidade \u00b7 /.test(p.nome),nm=nv?p.nome.slice(11):p.nome,n=norm(nm);p.nov=nv;p.marca=MARCAS.find(m=>n.includes(norm(m)))||'';
  let c=nm;p.limpo=nm;
  if(p.marca){const re=new RegExp('\\s*\\(\\s*'+p.marca+'\\s*\\)|\\b'+p.marca.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?!\\w)\\s*','i');c=c.replace(re,' ')}
  c=c.replace(/\s+/g,' ').trim();p.curto=c.length>2?c:nm;p.curto=(/^iP/.test(p.curto)?p.curto[0]:p.curto[0].toUpperCase())+p.curto.slice(1).replace(/(\d) (ml|mm|g|kg|oz|un|unidades|peças|lenços|gummies|adesivos)(?![\wç])/gi,'$1\u00a0$2');p.exib=p.marca&&p.curto!==nm?p.marca+' '+p.curto:p.curto;
  p.cat=CAT[p.slug]||((p.slug.startsWith('kate-spade-')||p.slug.startsWith('gap-sacola-')||p.slug.startsWith('coach-')||p.slug.startsWith('kipling-'))?'Bolsas':(p.slug.startsWith('bath-body-works-')||p.slug.startsWith('elf-')||p.slug.startsWith('victorias-secret-')||p.slug.startsWith('rabanne-')||p.slug.startsWith('rhode-')||p.slug.startsWith('jo-malone-')||p.slug.startsWith('sephora-')||p.slug.startsWith('one-size-')||p.slug.startsWith('natures-bounty-')||p.slug.startsWith('lemme-')||p.slug.startsWith('monday-')||p.slug.startsWith('neutrogena-')||p.slug.startsWith('mario-badescu-')||p.slug.startsWith('dr-teals-')||p.slug.startsWith('loreal-')||p.slug.startsWith('tiger-balm-')||p.slug.startsWith('banana-boat-')||p.slug.startsWith('after-bite-')||p.slug.startsWith('got2b-')||p.slug.startsWith('mini-perfume')||p.slug.startsWith('vaseline-')||/^(colgate|anua|numbuzin|celimax|abib|marvis|dyson|starface)-/.test(p.slug))?'Beleza':/^(pet-head|kong|millers-forge)-/.test(p.slug)?'Pet':/^(meta|apple|whoop)-/.test(p.slug)?'Eletrônicos':p.slug.startsWith('gap-moletom-')?'Roupas':p.slug.startsWith('mini-brands-')?'Brinquedos':'Outros');p.grp=grupoDe(p.slug);
  if(p.grp){const k=p.nome.lastIndexOf(' \u00b7 ');p.cor=k>0?p.nome.slice(k+3):p.slug.slice(p.grp.length+GM.length)}
  if(p.grp&&opc(p)&&perf(p)){const [a,g,ml]=p.cor.split(', '),b=p.marca?a.replace(p.marca,'').trim():a;p.curto=(b||a)+', mini perfume '+(g||'')+(ml?', '+ml.replace(' ','\u00a0'):'');p.exib=(b&&p.marca?p.marca+' ':'')+p.curto}
  p.ord=i;return p}
/* TRAVA de vitrine (21/12): a secao Bolsas aparece como Esgotado, menos os slugs de BOLSAS_A_VENDA.
   E so visual: o estoque de verdade fica no banco. Para desfazer, deixe BOLSAS_ESGOTADAS=false e troque o ?v= do app.js nos html. */
const BOLSAS_ESGOTADAS=true,BOLSAS_A_VENDA=new Set(['trader-joes-reusable-tote-bag','coach-elora-crossbody-marrom','coach-plaza-bag-18-preta','coach-plaza-bag-18-marrom','coach-plaza-bag-18-monograma-marrom','kate-spade-ivy-camurca-verde','kate-spade-ivy-tweed-branca-perolas','kate-spade-ivy-cor-preta','kate-spade-ivy-cor-vermelha','kate-spade-ivy-cor-vinho','kate-spade-ivy-cor-off-white','kate-spade-madison-rose-metalizada','kate-spade-juliette-mini-pessego','kate-spade-ivy-estampa-cobra-rosada','kate-spade-tiracolo-barrinha-cor-off-white','kate-spade-tiracolo-barrinha-cor-roxa','kate-spade-tiracolo-barrinha-cor-marrom','kate-spade-tiracolo-barrinha-cor-preta','kate-spade-ombro-aba-redonda-cor-off-white','kate-spade-ombro-aba-redonda-cor-roxa','kate-spade-ombro-aba-redonda-cor-marrom','kate-spade-grande-lisa-vermelha','kate-spade-dumpling-camurca-cor-vermelha','kate-spade-dumpling-camurca-cor-taupe','gap-sacola-lona-cor-crua','gap-sacola-lona-cor-listrada','gap-sacola-lona-cor-vermelha-bolinhas','gap-sacola-lona-cor-azul-amarelo']);
/* PRAZO DE VENDA: passada a data (horario de Brasilia), o produto aparece esgotado e nao entra na sacola nem no pagamento.
   Para mudar o lote todo, troque PRAZO_LOTE; para um produto so, troque a data dele na lista. Depois troque o ?v= do app.js nos html.
   E trava do site: o estoque de verdade fica no banco. */
const PRAZO_LOTE='2026-12-29T00:00:00-03:00',PRAZO_31='2026-12-31T12:00:00-03:00',VENDE_ATE={
  'pet-head-ultimutt-clean-300ml':PRAZO_LOTE,
  'owala-freesip-946ml-sweet-talk':PRAZO_LOTE,
  'loreal-infallible-3-second-spray-fixador':PRAZO_LOTE,
  'neutrogena-lencos-demaquilantes-7':PRAZO_LOTE,
  'tiger-balm-ultra-strength-10g':PRAZO_LOTE,
  'got2b-glued-gel-sobrancelha-baby-hair':PRAZO_31,
  'meta-adventurer-preto-transparente-standard':PRAZO_LOTE,
  'apple-watch-se-3-gps-40mm-estelar-areia-pm':PRAZO_LOTE,
  'whoop-5-0-peak-12-meses-preto':PRAZO_LOTE,
  'mini-brands-really-works-vinyl-vitrolinha':PRAZO_LOTE,
  'colgate-harry-potter-kit-hogwarts-5-pecas':PRAZO_LOTE,
  'colgate-harry-potter-creme-dental-130g':PRAZO_LOTE,
  'anua-heartleaf-oleo-de-limpeza-200ml':PRAZO_31,
  'numbuzin-n9-creme-para-os-olhos-10ml':PRAZO_LOTE,
  'celimax-vita-a-retinal-shot-15ml':PRAZO_LOTE,
  'abib-collagen-eye-patch-60-adesivos':PRAZO_LOTE,
  'abib-collagen-wrapping-mask-100ml':PRAZO_LOTE,
  'marvis-jasmin-mint-creme-dental-75ml':PRAZO_LOTE,
  'coach-plaza-bag-18-preta':PRAZO_LOTE,
  'coach-plaza-bag-18-marrom':PRAZO_LOTE,
  'coach-plaza-bag-18-monograma-marrom':PRAZO_LOTE,
  'dyson-airwrap-id-straight-wavy-plum-copper':PRAZO_LOTE,
  'dyson-supersonic-travel-ceramic-pink':PRAZO_LOTE,
  'apple-magic-mouse-usb-c-branco':PRAZO_LOTE,
  'starface-lift-off-tiras-para-o-nariz-8':PRAZO_LOTE,
  'tajin-clasico-menos-sodio-142g':PRAZO_31,
  /* fotos do outlet (Kate Spade e GAP): saem junto com o lote, a pedido */
  'kate-spade-ivy-camurca-verde':PRAZO_LOTE,
  'kate-spade-ivy-tweed-branca-perolas':PRAZO_LOTE,
  'kate-spade-ivy-cor-preta':PRAZO_LOTE,
  'kate-spade-ivy-cor-vermelha':PRAZO_LOTE,
  'kate-spade-ivy-cor-vinho':PRAZO_LOTE,
  'kate-spade-ivy-cor-off-white':PRAZO_LOTE,
  'kate-spade-madison-rose-metalizada':PRAZO_LOTE,
  'kate-spade-juliette-mini-pessego':PRAZO_LOTE,
  'kate-spade-ivy-estampa-cobra-rosada':PRAZO_LOTE,
  'kate-spade-tiracolo-barrinha-cor-off-white':PRAZO_LOTE,
  'kate-spade-tiracolo-barrinha-cor-roxa':PRAZO_LOTE,
  'kate-spade-tiracolo-barrinha-cor-marrom':PRAZO_LOTE,
  'kate-spade-tiracolo-barrinha-cor-preta':PRAZO_LOTE,
  'kate-spade-ombro-aba-redonda-cor-off-white':PRAZO_LOTE,
  'kate-spade-ombro-aba-redonda-cor-roxa':PRAZO_LOTE,
  'kate-spade-ombro-aba-redonda-cor-marrom':PRAZO_LOTE,
  'kate-spade-grande-lisa-vermelha':PRAZO_LOTE,
  'kate-spade-dumpling-camurca-cor-vermelha':PRAZO_LOTE,
  'kate-spade-dumpling-camurca-cor-taupe':PRAZO_LOTE,
  'gap-moletom-feminino-capuz-florido-rosa-p':PRAZO_LOTE,
  'gap-moletom-feminino-capuz-rosas-azuis-pp':PRAZO_LOTE,
  'gap-moletom-masculino-preto-tam-pp':PRAZO_LOTE,
  'gap-moletom-masculino-preto-tam-p':PRAZO_LOTE,
  'gap-moletom-masculino-preto-tam-m':PRAZO_LOTE,
  'gap-moletom-masculino-preto-tam-g':PRAZO_LOTE,
  'gap-moletom-masculino-cinza-tam-pp':PRAZO_LOTE,
  'gap-moletom-masculino-cinza-tam-p':PRAZO_LOTE,
  'gap-moletom-masculino-cinza-tam-m':PRAZO_LOTE,
  'gap-moletom-masculino-cinza-tam-g':PRAZO_LOTE,
  'gap-sacola-lona-cor-crua':PRAZO_LOTE,
  'gap-sacola-lona-cor-listrada':PRAZO_LOTE,
  'gap-sacola-lona-cor-vermelha-bolinhas':PRAZO_LOTE,
  'gap-sacola-lona-cor-azul-amarelo':PRAZO_LOTE,
  'gap-moletom-feminino-capuz-rosa-choque-tam-p':PRAZO_LOTE,
  'gap-moletom-feminino-capuz-rosa-choque-tam-m':PRAZO_LOTE,
  'gap-moletom-feminino-capuz-rosa-choque-tam-g':PRAZO_LOTE,
  'colgate-wisp-max-fresh-24-mini-escovas':'2026-12-29T23:23:00-03:00',
  'chick-fil-a-sauce-226g':PRAZO_31,
  'sweet-baby-rays-barbecue-original':PRAZO_31,
  'after-bite-caneta-coceira-picada-14ml':PRAZO_31,
  'banana-boat-kids-sport-bastao-fps-50-14g':PRAZO_31,
  'panda-express-molho-de-laranja-588g':PRAZO_31,
  'bounce-pet-hair-lencos-secadora-30-folhas':PRAZO_31,
  'hidden-valley-ranch-original-473ml':PRAZO_31,
  'loreal-elvive-hyaluron-pure-serum-raiz-oleosa-102ml':PRAZO_31,
  'nerds-rainbow':PRAZO_31,'nerds-cherry-lemonade':PRAZO_31,'nerds-very-berry':PRAZO_31,
  'lemme-glow-gomas-60':PRAZO_31,'lemme-immunity-gomas-60':PRAZO_31,'lemme-mini-must-haves-kit-3-potinhos':PRAZO_31,
  'monday-mascara-deep-moisture-queratina-250ml':PRAZO_31,'monday-shampoo-a-seco-original-37g':PRAZO_31,'heinz-sweet-relish-375ml':PRAZO_31,
  'mini-perfume-op-jimmy-choo':PRAZO_31,'mini-perfume-op-jimmy-choo-floral':PRAZO_31,'mini-perfume-op-versace-eros-pour-femme':PRAZO_31,'mini-perfume-op-versace-bright-crystal-absolu':PRAZO_31,'mini-perfume-op-vince-camuto-amore':PRAZO_31,'mini-perfume-op-versace-dylan-blue':PRAZO_31,'mini-perfume-op-versace-eros-energy':PRAZO_31,'mini-perfume-op-versace-man-eau-fraiche':PRAZO_31,'mini-perfume-op-versace-pour-homme':PRAZO_31,'mini-perfume-op-dolce-gabbana-light-blue-pour-homme':PRAZO_31,'mini-perfume-op-dolce-gabbana-devotion-pour-homme':PRAZO_31,'mini-perfume-op-dolce-gabbana-k-pour-homme':PRAZO_31,
  'vaseline-lip-therapy-op-maple-fizz':PRAZO_31,'vaseline-lip-therapy-op-mochatini':PRAZO_31,'vaseline-lip-therapy-op-butterscotch-chai':PRAZO_31,
  'elf-wow-brow-gel-sobrancelha-deep-brown':PRAZO_31,'loreal-true-match-base-liquida-n3-30ml':PRAZO_31,'loreal-true-match-base-liquida-w4-30ml':PRAZO_31,'tiger-balm-adesivo-grande-4-unidades':PRAZO_31,'tiger-balm-pomada-red-extra-strength-18g':PRAZO_31,
  'natures-bounty-hair-skin-nails-capsulas-150':PRAZO_31,'natures-bounty-biotina-10000-mcg-90-capsulas':PRAZO_31};
const venceu=p=>{const d=p&&VENDE_ATE[p.slug];return !!d&&Date.now()+(VOFF||ESTADO.offset||0)>=Date.parse(d)};
/* tirados de venda a pedido (24/12): vao para a aba Sob encomenda. Para voltar: tire o slug daqui, troque o ?v= nos html e reponha o estoque no banco. */
const FORA_DE_VENDA=new Set(['sephora-perfume-sampler','gucci-flora','good-girl']);
/* tirados do site a pedido (30/12): fora de venda e fora tambem da aba Sob encomenda. O link direto ainda abre, como esgotado. */
const FORA_DO_SITE=new Set(['millers-forge-743c-cortador-de-unhas-caes','apple-watch-se-3-gps-40mm-estelar-areia-pm','coach-elora-crossbody-marrom',
  'loreal-elvive-hyaluron-pure-serum-raiz-oleosa-102ml']);
function semVenda(p){
  if(venceu(p)||FORA_DE_VENDA.has(p.slug)||FORA_DO_SITE.has(p.slug)){p.estoque=0;p.disponivel=0;p.libera_em=null;return p}
  if(!BOLSAS_ESGOTADAS||p.cat!=='Bolsas'||BOLSAS_A_VENDA.has(p.slug))return p;
  p.estoque=0;p.disponivel=0;p.libera_em=null;
  if(Array.isArray(p.variacoes))p.variacoes=p.variacoes.map(v=>Object.assign({},v,{estoque:0,disponivel:0}));
  return p}
/* ESGOTADO NAO APARECE (24/12): a vitrine, a busca, as categorias e os filtros so recebem o que tem estoque.
   estoque ja vem sem o que foi vendido; reservado na sacola de alguem (estoque>0, disponivel 0) continua aparecendo.
   O esgotado fica so na aba "Sob encomenda" (?aba=encomenda), que some quando esta vazia.
   Quando o estoque volta, o produto reaparece sozinho. O link direto do produto continua abrindo. */
const aVenda=ps=>ps.filter(p=>p.estoque>0);
/* familia com alguma cor a venda: cada cor esgotada vira um card proprio na aba, com o link dela */
function sobEncomenda(ps){const g=new Set(aVenda(ps).map(p=>p.grp).filter(Boolean));
  return agrupa(ps.filter(p=>p.estoque<=0&&!FORA_DO_SITE.has(p.slug)).map(p=>g.has(p.grp)?Object.assign({},p,{grp:null}):p))}
/* produtos de uma mesma familia (slug 'grupo-cor-nome') viram um so card na vitrine; cada cor continua sendo um produto no banco */
/* foto do cartao de uma familia, quando nao serve a da primeira opcao */
const CAPA_GRUPO={'vaseline-lip-therapy':'/p/vaseline-lip-therapy/capa-loja.jpg','mini-perfume':'/p/mini-perfume/capa-loja.jpg'};
function agrupa(ps){const out=[],G=new Map();
  for(const p of ps){if(!p.grp){out.push(p);continue}
    let g=G.get(p.grp);if(!g){g={vs:[]};G.set(p.grp,g);out.push(g)}g.vs.push(p)}
  return out.map(g=>{if(!g.vs)return g;const vs=ordCor(g.vs),a=vs.find(v=>v.disponivel>0)||vs[0],k=a.nome.lastIndexOf(' \u00b7 ');
    const b=enriquece({nome:k>0?a.nome.slice(0,k):a.nome,slug:a.grp},a.ord),soma=f=>vs.reduce((x,v)=>x+v[f],0),
      /* o preco do card so conta o que tem estoque; tudo esgotado: conta todos (e o card nem mostra) */
      cv=vs.filter(v=>v.estoque>0),pr=(cv.length?cv:vs).map(v=>v.preco_centavos),min=Math.min(...pr);
    return Object.assign(b,{vs,id:a.id,imagens:CAPA_GRUPO[a.grp]?[CAPA_GRUPO[a.grp]]:a.imagens,slug:a.grp,preco_centavos:min,varia:pr.some(x=>x!==min),disponivel:soma('disponivel'),estoque:soma('estoque'),libera_em:null,busca:vs.map(v=>v.cor).join(' '),ord:Math.max(...vs.map(v=>v.ord))})})}

/* ---------- favoritos ---------- */
const favs=()=>{try{return new Set(JSON.parse(localStorage.getItem('uf_fav')||'[]'))}catch(e){return new Set()}};
function togFav(slug){const s=favs();s.has(slug)?s.delete(slug):s.add(slug);localStorage.setItem('uf_fav',JSON.stringify([...s]));return s.has(slug)}
function favBtn(p){const b=h('button',{class:'fav',type:'button','data-fav':p.slug,'aria-label':'Favoritar '+p.curto,'aria-pressed':favs().has(p.slug)},ico('heart',22));
  b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const on=togFav(p.slug);b.setAttribute('aria-pressed',on);/* o mesmo produto pode estar em dois lugares da pagina */for(const o of document.querySelectorAll('.fav'))if(o.dataset.fav===p.slug)o.setAttribute('aria-pressed',on);if(window.__favMudou)window.__favMudou()};return b}

/* ---------- carrinho (estado no servidor; o navegador guarda so o id) ---------- */
function carrinhoId(){let id=localStorage.getItem('uf_carrinho');if(!id){id=crypto.randomUUID();localStorage.setItem('uf_carrinho',id)}return id}
async function comPrazo(url,o,ms){const a=new AbortController(),t=setTimeout(()=>a.abort(),ms||20000);
  try{const x=await fetch(url,Object.assign({signal:a.signal},o||{}));const j=await x.json().catch(()=>null);return {ok:x.ok,j}}finally{clearTimeout(t)}}
async function cart(acao,produto_id,extra){
  try{const x=await comPrazo(CART,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.assign({acao,carrinho_id:carrinhoId(),produto_id},extra||{}))});
    return x.j||{ok:false,erro:'falha'}}catch(e){return {ok:false,erro:'falha'}}}
const ERROS={limite_produto:'Você já tem o máximo de 2 unidades deste produto.',limite_carrinho:'Sua sacola já tem 5 unidades, que é o máximo por pedido. Finalize essa compra ou tire um item da sacola.',
  reservado:'Esta unidade está reservada por outra pessoa agora. Tente de novo em alguns minutos.',esgotado:'Produto esgotado.',
  limite_ip:'Muitas reservas seguidas. Tente novamente mais tarde.',falha:'A internet falhou e não foi possível reservar. Tente novamente.'};
const msgErro=e=>ERROS[e]||ERROS.falha;
let ESTADO={itens:[],expira:null,offset:0,total:0},tick=null,PRONTO=null,VOFF=0,FALHOU=false,ENCERRADO=false;
/* sacola que ja existia antes desta visita; sem ela, nao ha o que consultar */
const TINHA_SACOLA=(()=>{try{return !!localStorage.getItem('uf_carrinho')}catch(e){return true}})();
function fmt(ms){const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
const restante=()=>ESTADO.expira?ESTADO.expira-(Date.now()+ESTADO.offset):0;
const qtdTotal=()=>ESTADO.itens.reduce((a,i)=>a+i.quantidade,0);
const minhaQtd=p=>{if(p.vs)return p.vs.reduce((a,v)=>a+minhaQtd(v),0);const i=ESTADO.itens.find(i=>i.produto_id===p.id);return i?i.quantidade:0};
const meu=p=>minhaQtd(p)>0;

let tt=null;
function toast(txt){let t=$('uf-toast');if(!t){t=h('div',{class:'toast',id:'uf-toast',role:'status'});document.body.append(t)}
  t.textContent=txt;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,Math.max(5000,txt.length*75))}
/* quem chega por link (WhatsApp) nao tem para onde voltar: a seta leva para a loja */
try{if(history.length<=1)history.replaceState(Object.assign({},history.state,{chegou:1}),'')}catch(e){}
function voltaOuLoja(){let de='';try{const u=new URL(document.referrer);if(u.origin===location.origin)de=u.pathname}catch(e){}
  if(de&&!/^\/(p|beleza|bolsas|casa|doces)\//.test(de)&&history.length>1&&!(history.state&&history.state.chegou))history.back();else location.href='./'}
function voltar(){window.__voltar?window.__voltar():voltaOuLoja()}
const vaiBusca=()=>{const i=$('q');if(i){i.focus({preventScroll:true});i.closest('.ctl').scrollIntoView({behavior:'smooth',block:'start'})}};
function chrome(tipo){
  document.body.classList.add('pg-'+tipo);
  /* a pagina nasce curta e cresce: quem cuida do lugar ao voltar e o app (home) */
  if(tipo!=='termos')try{history.scrollRestoration='manual'}catch(e){}
  /* pagina devolvida da memoria do navegador: sem isto o botao voltaria travado */
  addEventListener('pageshow',e=>{if(e.persisted){if(tipo==='home')atualiza();else if(tipo!=='termos')location.reload()}});
  const hd=h('header','top'),logo=()=>{const a=h('a',{class:'logo '+MARCA.logo,href:'./','aria-label':'Finds USA, página inicial'});a.innerHTML=LOGOS[MARCA.logo];return a};
  const esq=h('div','esq',tipo==='home'
    ?h('button',{class:'ib mn',type:'button','aria-label':'Menu','aria-haspopup':'dialog',onclick:abreMenu},ico('menu'))
    :h('button',{class:'ib',type:'button','aria-label':'Voltar',onclick:voltar},ico('back')));
  const dir=h('div','dir',tipo==='home'?h('button',{class:'ib',type:'button','aria-label':'Buscar',onclick:vaiBusca},ico('search')):h('a',{class:'ib',href:'./#busca','aria-label':'Buscar'},ico('search')),
    h('a',{class:'ib',href:'carrinho.html','aria-label':'Sacola'},ico('bag'),h('b',{id:'uf-n',hidden:true})));
  hd.append(esq,logo(),dir);document.body.prepend(h('div','faixa-av',RETIRADA.split('. ')[0]),hd);
  if(tipo==='home')hd.after(h('nav',{class:'cats-topo','aria-label':'Categorias'}));
  document.body.append(h('footer','rod',h('div','rod-w',logo(),h('p',null,'Achados dos Estados Unidos, em poucas unidades.'),
    h('div','rod-l',h('a',{href:'./'},'Loja'),h('a',{href:'./?aba=encomenda'},'Sob encomenda'),h('a',{href:'carrinho.html'},'Sacola'),h('a',{href:'termos.html'},'Termos de compra')),
    h('p','priv','Registramos as páginas e produtos que você vê, sem dados pessoais, para melhorar a loja. ',h('a',{href:'termos.html#privacidade'},'Saiba mais')),
    RS.interno?h('p','priv','Modo interno: navegação não registrada.'):null)));
  if(GRUPO&&(tipo==='home'||tipo==='produto'))botaoGrupo();
  rastroPagina(tipo);
  const on=()=>hd.classList.toggle('rolou',scrollY>4);addEventListener('scroll',on,{passive:true});on();
}
function pinta(){
  const n=qtdTotal(),c=$('uf-n');if(c){c.textContent=n;c.hidden=!n;c.parentNode.setAttribute('aria-label','Sacola, '+n+(n===1?' item':' itens'))}
  const r=$('res');if(r){r.hidden=!n;const b=r.querySelector('b');if(b)b.textContent=fmt(restante())}
  const t=$('uf-tempo');if(t)t.textContent=fmt(restante());
}
async function atualiza(){
  const j=await cart('consultar');if(ENCERRADO)return ESTADO;FALHOU=!j||!j.ok;if(FALHOU)return ESTADO;
  const antes=Number(localStorage.getItem('uf_exp'))||null;
  ESTADO={itens:j.itens,total:j.total_centavos,expira:j.expira_em?new Date(j.expira_em).getTime():null,offset:new Date(j.agora).getTime()-Date.now()};
  if(ESTADO.itens.length)localStorage.setItem('uf_exp',String(ESTADO.expira));
  else{localStorage.removeItem('uf_exp');
    if(antes&&antes<=new Date(j.agora).getTime()){toast('O tempo acabou e o produto voltou para a vitrine.');window.dispatchEvent(new Event('uf-expirou'))}}
  pinta();return ESTADO}
const pronto=()=>PRONTO||(PRONTO=TINHA_SACOLA?atualiza():Promise.resolve(ESTADO));
function iniciaCarrinho(tipo){
  const m=document.querySelector('main');
  if(tipo!=='sacola'){const r=h('div',{class:'res',id:'res',hidden:true},'Sacola reservada por ',h('b',null,'15:00'),h('a',{href:'carrinho.html'},'Ver sacola'));m.prepend(r)}
  pinta();pronto();
  clearInterval(tick);tick=setInterval(()=>{if(ESTADO.itens.length&&restante()<=0)atualiza();else pinta()},1000);
}
async function reservarN(p,n,extra,vaiSair){
  if(venceu(p))return {ok:false,feitos:0,erro:'esgotado'};
  const reg=k=>{if(k&&!p.mudo)rastro('sacola_add',{produto_slug:p.slug,extra:{qtd:k}})};
  for(let k=0;k<n;k++){const j=await cart('reservar',p.id,extra);if(!j.ok){reg(k);return {ok:false,feitos:k,erro:j.erro}}}
  reg(n);if(!vaiSair)await atualiza();return {ok:true,feitos:n}}

/* ---------- rastro de visitas (proprio; sem dados pessoais, nada digitado, sem IP) ---------- */
const RS={q:[],on:false,off:false},SL=s=>String(s||'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,100),TX=s=>String(s).replace(/[^\p{L}\p{N} ,._\/\-·]/gu,'').slice(0,60);
let SLUG_ATUAL=null;
try{const i=new URLSearchParams(location.search).get('interno');
  if(i==='1')localStorage.setItem('uf_interno','1');else if(i==='0')localStorage.removeItem('uf_interno');
  RS.interno=localStorage.getItem('uf_interno')==='1'}catch(e){}
RS.off=!!RS.interno||navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true;
function rastro(tipo,o){if(RS.off)return;try{o=o||{};const e={tipo,t:Date.now(),v:carrinhoId()};
  if(o.pagina)e.pagina=o.pagina;const sl=SL(o.produto_slug);if(/^[a-z0-9]/.test(sl))e.produto_slug=sl;const c=SL(o.cor);if(/^[a-z0-9]/.test(c))e.cor=c;
  if(o.origem)e.origem=o.origem;if(o.aparelho)e.aparelho=o.aparelho;
  if(o.extra){const x={};for(const k in o.extra){const v=o.extra[k];if(typeof v==='number')x[k]=v;else if(typeof v==='string'&&TX(v))x[k]=TX(v)}e.extra=x}
  if(RS.q.length>=60)RS.q.shift();RS.q.push(e)}catch(x){}}
function rsSessao(){try{let s=sessionStorage.getItem('uf_sessao');if(!s){s=crypto.randomUUID();sessionStorage.setItem('uf_sessao',s)}return s}catch(e){return null}}
function rastroEnvia(){if(!RS.on||!RS.q.length)return;
  try{const sessao=rsSessao(),por=new Map(),agora=Date.now();
    for(const e of RS.q.splice(0)){if(!por.has(e.v))por.set(e.v,[]);por.get(e.v).push(e)}
    for(const [v,es] of por)for(let i=0;i<es.length;i+=20){
      const eventos=es.slice(i,i+20).map(e=>{const r=Object.assign({},e);delete r.v;delete r.t;r.dt=Math.max(0,Math.min(600000,agora-e.t));return r});
      const corpo=JSON.stringify({visitante:v,sessao,eventos});let ok=false;
      try{ok=!!(navigator.sendBeacon&&navigator.sendBeacon(RAS,new Blob([corpo],{type:'text/plain;charset=UTF-8'})))}catch(x){}
      if(!ok)try{fetch(RAS,{method:'POST',body:corpo,keepalive:true,headers:{'content-type':'text/plain;charset=UTF-8'}}).catch(()=>{})}catch(x){}}}catch(x){}}
/* 'ref' = host de origem repassado pelas paginas de previa /p/<slug>/ (o redirecionamento perde o referrer); lido e removido da barra */
const REF=(()=>{try{const u=new URL(location.href),r=u.searchParams.get('ref');if(r===null)return '';u.searchParams.delete('ref');history.replaceState(history.state,'',u.pathname+u.search+u.hash);return r.toLowerCase().replace(/[^a-z0-9.-]/g,'').slice(0,60)}catch(e){return ''}})();
function origemDe(){const ua=navigator.userAgent,sp=new URLSearchParams(location.search),san=s=>String(s||'').toLowerCase().replace(/[^a-z0-9 _.\/-]/g,'').slice(0,40);
  const us=san(sp.get('utm_source')),um=san(sp.get('utm_medium'));if(us)return um?us+'/'+um:us;
  let host=REF.replace(/^www\./,'');if(!host)try{host=new URL(document.referrer).hostname.replace(/^www\./,'')}catch(e){}
  if(host&&host!==location.hostname.replace(/^www\./,'')){
    if(/instagram\.com$/.test(host))return 'Instagram';if(/(^|\.)facebook\.com$|(^|\.)fb\.(com|me)$/.test(host))return 'Facebook';
    if(/(^|\.)wa\.me$|whatsapp\.com$/.test(host))return 'WhatsApp';if(/(^|\.)google\./.test(host))return 'Google';return san(host)||'Direto/link'}
  return /Instagram/.test(ua)?'Instagram':/FBAN|FBAV/.test(ua)?'Facebook':'Direto/link'}
function aparelhoDe(){const ua=navigator.userAgent,t=navigator.maxTouchPoints||0,ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&t>1);
  const tipo=ipad||/Tablet/.test(ua)||(/Android/.test(ua)&&!/Mobile/.test(ua))?'tablet':/Mobi|iPhone|Android/.test(ua)?'celular':'computador';
  const so=ipad||/iPhone|iPod/.test(ua)?'iOS':/Android/.test(ua)?'Android':/Macintosh/.test(ua)?'Mac':/Windows/.test(ua)?'Windows':'outro';
  const nv=/Instagram/.test(ua)?'Instagram':/FBAN|FBAV/.test(ua)?'Facebook':/CriOS|Chrome\//.test(ua)&&!/Edg|OPR/.test(ua)?'Chrome':/Safari\//.test(ua)&&!/Chrome|CriOS|Edg|OPR/.test(ua)?'Safari':'outro';
  return tipo+'/'+so+'/'+nv}
function rastroPagina(tipo){try{
  if(!sessionStorage.getItem('uf_vis')){sessionStorage.setItem('uf_vis','1');const sp=new URLSearchParams(location.search);
    rastro('visita',{origem:origemDe(),aparelho:aparelhoDe(),extra:(sp.get('igshid')||sp.get('fbclid'))?{ig:1}:null})}
  const p=SL(new URLSearchParams(location.search).get('p'));
  rastro('pagina',{pagina:location.pathname.replace(/[^A-Za-z0-9._\-\/]/g,'').slice(0,80)+(tipo==='produto'&&p?'?p='+p:'')})}catch(e){}}
function rastroArma(){const go=()=>{RS.on=true;rastroEnvia();setInterval(rastroEnvia,5000);setInterval(()=>{if(!document.hidden)rastro('ping')},60000)};
  window.requestIdleCallback?requestIdleCallback(go,{timeout:3000}):setTimeout(go,1500)}
if(document.readyState==='complete')rastroArma();else addEventListener('load',rastroArma,{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)rastroEnvia()});addEventListener('pagehide',rastroEnvia);

/* ---------- folha inferior ---------- */
function folha(titulo,corpo,pe){
  const prev=document.activeElement;
  const veu=h('div','veu'),f=h('div',{class:'folha',role:'dialog','aria-modal':'true','aria-label':titulo});
  const kd=e=>{if(e.key==='Escape')return fechar();if(e.key!=='Tab')return;
    const l=[...f.querySelectorAll('a[href],button,input')].filter(x=>!x.disabled&&x.tabIndex>=0&&x.offsetParent);if(!l.length)return;
    const a=l[0],z=l[l.length-1],at=document.activeElement;
    if(!f.contains(at)){e.preventDefault();a.focus()}else if(e.shiftKey&&at===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&at===z){e.preventDefault();a.focus()}};
  function fechar(){f.classList.remove('on');veu.classList.remove('on');document.removeEventListener('keydown',kd);
    setTimeout(()=>{veu.remove();f.remove();document.body.style.overflow='';if(prev&&prev.focus)prev.focus()},250)}
  f.append(h('div','cab',h('h2',null,titulo),h('button',{class:'rb',type:'button','aria-label':'Fechar',onclick:fechar},ico('x'))),h('div','corpo',corpo));
  if(pe)f.append(h('div','pe',pe));
  veu.onclick=fechar;document.body.append(veu,f);document.body.style.overflow='hidden';document.addEventListener('keydown',kd);
  requestAnimationFrame(()=>{veu.classList.add('on');f.classList.add('on')});
  setTimeout(()=>{const i=f.querySelector('input,button.chip,button.bt')||f.querySelector('.cab button');i&&i.focus&&i.focus({preventScroll:true})},300);
  return {fechar,el:f}}
function campo(f,rot,nome,max,extra){const l=h('label',null,rot),i=h('input',{name:nome,maxlength:max});if(extra)extra(i);l.append(i);f.append(l);return i}
function honeypot(){const d=h('div','hp',{'aria-hidden':'true'}),i=h('input',{name:'site',tabindex:'-1',autocomplete:'off'});d.append(i);return [d,i]}
const telOk=t=>{let d=t.replace(/\D/g,'');if(d.startsWith('55')&&d.length===13)d=d.slice(2);return /^[1-9][1-9]9\d{8}$/.test(d)};

/* ---------- vitrine ---------- */
async function get(slug){
  const x=await comPrazo(API+(slug?'?slug='+encodeURIComponent(slug):''));if(!x.ok||!x.j)return null;
  const j=x.j;if(j.agora)VOFF=new Date(j.agora).getTime()-Date.now();
  let ps=(j.produtos||[]).map(enriquece).map(semVenda);
  return ps}
const liberaMs=p=>p.libera_em&&!meu(p)?new Date(p.libera_em).getTime()-(Date.now()+VOFF):null;
function tagIndisp(p){
  if(p.disponivel>0)return null;
  if(p.vs)return p.estoque<=0?'Esgotado':meu(p)?'Na sua sacola':'Reservado';
  if(p.estoque<=0)return 'Esgotado';
  if(meu(p))return 'Na sua sacola';
  const ms=liberaMs(p);return ms==null?'Reservado':'Reservado · até '+Math.max(1,Math.ceil(ms/60000))+' min'}
const lnk=p=>'produto.html?p='+encodeURIComponent(p.slug);

let PADRAO='asc'; /* ordem sem filtro: menor preco; em Novidades, os mais novos */
const F0=()=>({q:'',cats:new Set(),marcas:new Set(),min:'',max:'',ordem:PADRAO,fav:false});
/* busca: sem acento, sem apostrofo ou ponto, palavras em qualquer ordem */
const chao=s=>norm(s).replace(/['\u2019\u2018`\u00b4.]/g,'').replace(/[^a-z0-9]+/g,' ').trim(),VAZIAS=new Set(['a','o','de','da','do','para','pra','com','e']);
const OUTROS_NOMES=[[/wow brow/,'brow gel fibra volume preenchedor rimel mascara maquiagem make marrom escuro'],[/got2b/,'brow edge laminada fixar cabelo penteado maquiagem make'],[/anua/,'demaquilante coreano coreana k-beauty skincare maquiagem limpeza dupla cleansing oil'],[/ipad/,'tablet seminovo segunda mao apple'],[/true match/,'maquiagem foundation rosto pele loreal'],[/tiger balm/,'dor dores muscular massagem pomada balsamo costas patch emplastro'],[/nutella/,'biscoito bolacha cookie chocolate avela doce ferrero'],[/vaseline/,'hidratante labial labios boca lip balm vaselina batom'],[/miniatura/,'mini perfume mulher homem presente'],[/lip tint/,'batom gloss labial'],[/pet head|millers forge/,'cachorro cao caes dog'],[/tote/,'sacola bolsa'],[/watch/,'relogio'],[/magic mouse/,'mouse sem fio computador'],[/meta /,'oculos'],[/blush|bronze|highlight/,'maquiagem make'],[/setting|primer|fixador/,'maquiagem make'],[/dyson/,'secador cabelo'],[/owala/,'garrafa copo'],[/perfum|mist|cologne/,'perfume'],[/nerds/,'bala doce'],[/kong/,'brinquedo cachorro cao pet pelucia'],[/dr teal.*espuma/,'sais bolhas banheira bubble bath'],[/creme dental/,'pasta de dente'],[/after bite/,'mosquito pernilongo inseto alergia farmacia'],[/banana boat/,'sol praia piscina crianca filtro solar'],[/relish/,'molho picles pepino agridoce cachorro quente hot dog hamburguer tempero comida'],[/monday/,'cabelo capilar'],[/mascara de cabelo/,'creme hidratacao tratamento hair mask'],[/shampoo a seco/,'dry shampoo xampu'],[/capsulas/,'suplemento vitamina biotina colageno softgel'],[/lemme/,'suplemento vitamina goma gummy gummies bala'],[/lemme glow/,'biotina colageno'],[/mini must/,'melatonina vitaminas probiotico viagem'],[/elvive/,'elseve loreal cabelo tratamento'],[/raiz oleosa/,'soro couro cabeludo oleosidade cabelo oleoso'],[/hidden valley/,'molho salada tempero comida dip hamburguer'],[/bounce/,'lenco folha amaciante secadora roupa lavanderia pelo cachorro cao gato dog'],[/panda express/,'molho chines agridoce frango orange chicken tempero comida'],[/chick-fil|barbecue/,'molho churrasco bbq tempero comida']];
const textoBusca=p=>{if(p._tb==null){const t=chao(p.nome+' '+p.marca+' '+p.cat+' '+(p.busca||''));p._tb=t+OUTROS_NOMES.filter(([x])=>x.test(t)).map(x=>' '+x[1]).join('')}return p._tb};
function filtra(ps,F){
  const q=chao(F.q).split(' ').filter(Boolean),q2=q.filter(x=>!VAZIAS.has(x)),ps_=q2.length?q2:q,fv=favs();
  let r=ps.filter(p=>{
    if(ps_.length){const t=textoBusca(p);if(!ps_.every(x=>t.includes(x)))return false}
    if(F.cats.size&&!F.cats.has(p.cat))return false;
    if(F.marcas.size&&!F.marcas.has(p.marca))return false;
    if(F.min!==''&&p.preco_centavos<Number(F.min)*100)return false;
    if(F.max!==''&&p.preco_centavos>Number(F.max)*100)return false;
    if(F.fav&&!fv.has(p.slug))return false;return true});
  if(F.ordem==='asc')r.sort((a,b)=>a.preco_centavos-b.preco_centavos);
  else if(F.ordem==='desc')r.sort((a,b)=>b.preco_centavos-a.preco_centavos);
  else if(F.ordem==='novo')r.sort((a,b)=>b.ord-a.ord);
  return r}
const nFiltros=F=>F.cats.size+F.marcas.size+(F.min!==''||F.max!==''?1:0)+(F.ordem!==PADRAO?1:0)+(F.fav?1:0);

const poucas=p=>p.disponivel<=0||p.vs?'':p.disponivel===1?'Última':p.disponivel<=3?'Últimas '+p.disponivel:'';
function card(p,onMudou,largo){
  const a=h('article','card'+(largo?' larga':'')),ok=p.disponivel>0,esg=p.estoque<=0,minha=!ok&&meu(p),t=tagIndisp(p);
  const f=h('div','foto');
  const l=h('a',{class:'fl',href:lnk(p),'aria-label':p.exib});
  if(p.imagens&&p.imagens[0])l.append(imgT(p.imagens[0],''));else{f.classList.add('vazia');l.append(h('span','sem','Foto em breve'))}
  f.append(l);if(t&&!esg)f.append(h('span','tag st',t));else if(ehUsado(p))f.append(h('span','tag','Usado'));else if(ehNovo(p))f.append(h('span','tag','Novidade'));f.append(favBtn(p));
  const info=h('div','info',h('div','marca',h('span',null,p.marca||p.cat),poucas(p)?h('b',null,poucas(p)):null),
    h('a',{href:lnk(p),class:'nl'},h('h3','nome',p.curto)),p.vs&&h('div','cores',p.vs.length===1?p.vs[0].cor:p.vs.length+(tam(p.vs[0])?' tamanhos':opc(p.vs[0])?' '+OPC(p.vs[0])+'s':' cores')));
  const r=h('button',{class:'rbs',type:'button','aria-label':'Adicionar à sacola',title:'Adicionar à sacola'},ico('bagplus',20));
  if(esg||(!ok&&!minha))r.disabled=true;
  r.onclick=async e=>{e.stopPropagation();e.preventDefault();
    if(p.vs){location.href=lnk(p);return}
    if(minha&&!ok){toast('Esta unidade já está na sua sacola.');return}
    if(minhaQtd(p)>=2){toast(ERROS.limite_produto);return}
    r.disabled=true;r.classList.add('carregando');
    const j=await reservarN(p,1);r.classList.remove('carregando');r.disabled=false;
    if(j.ok){toast(FALHOU?'Adicionado à sacola.':'Adicionado à sacola. Reservado por '+fmt(restante())+'.');onMudou()}
    else{toast(msgErro(j.erro));if(j.erro==='reservado'||j.erro==='esgotado')onMudou()}};
  if(esg)info.append(h('div','plinha',h('button',{class:'bt sec enc',type:'button','aria-label':'Encomendar '+p.curto,onclick:e=>{e.stopPropagation();e.preventDefault();
    /* familia: a cor se escolhe na pagina do produto */
    if(p.vs&&p.vs.length>1)location.href=lnk(p);else encomendar(p.vs?p.vs[0]:p)}},'Encomendar')));
  else info.append(h('div','plinha',h('div','preco',precoTxt(p.preco_centavos,p.varia)),r));
  a.classList.add('clic');a.onclick=e=>{if(e.target.closest('button,a'))return;location.href=lnk(p)};
  a.append(f,info);return a}

function abreFiltros(ps,F,aplicar){
  const T={q:F.q,cats:new Set(F.cats),marcas:new Set(F.marcas),min:F.min,max:F.max,ordem:F.ordem,fav:F.fav};
  const cats=[...new Set(ps.map(p=>p.cat))].filter(c=>c!=='Outros'),marcas=MARCAS.filter(m=>ps.some(p=>p.marca===m));
  const ver=h('button',{class:'bt neutro',type:'button'},'Ver produtos'),lim=h('button',{class:'bt sec',type:'button'},'Limpar');
  const cont=()=>{const n=filtra(ps,T).length;ver.textContent=n?'Ver '+n+(n===1?' produto':' produtos'):'Nenhum produto';ver.disabled=!n};
  const chips=(lista,S)=>{const w=h('div','chips');for(const v of lista){const c=h('button',{class:'chip',type:'button','aria-pressed':S.has(v)},v);
    c.onclick=()=>{S.has(v)?S.delete(v):S.add(v);c.setAttribute('aria-pressed',S.has(v));cont()};w.append(c)}return w};
  const corpo=h('div');
  const ord=h('div','ordena');
  for(const [v,r] of [['rel','Relevância'],['novo','Novidades'],['asc','Menor preço'],['desc','Maior preço']]){
    const i=h('input',{type:'radio',name:'ordem',value:v,checked:T.ordem===v});i.onchange=()=>{T.ordem=v;cont()};
    ord.append(h('label',null,i,r))}
  const mn=h('input',{type:'number',inputmode:'numeric',min:'0',placeholder:'0',value:T.min,'aria-label':'Preço mínimo em reais'}),
        mx=h('input',{type:'number',inputmode:'numeric',min:'0',placeholder:'Sem limite',value:T.max,'aria-label':'Preço máximo em reais'});
  mn.oninput=()=>{T.min=mn.value;cont()};mx.oninput=()=>{T.max=mx.value;cont()};
  const fv=h('button',{class:'chip',type:'button','aria-pressed':T.fav},'Somente favoritos');fv.onclick=()=>{T.fav=!T.fav;fv.setAttribute('aria-pressed',T.fav);cont()};
  corpo.append(h('div','grupo',h('h3',null,'Ordenar por'),ord),h('div','grupo',h('h3',null,'Categoria'),chips(cats,T.cats)),
    h('div','grupo',h('h3',null,'Marca'),chips(marcas,T.marcas)),
    h('div','grupo',h('h3',null,'Faixa de preço (R$)'),h('div','faixa',h('label',null,'De',mn),h('label',null,'Até',mx))),
    h('div','grupo',fv));
  const fo=folha('Filtros',corpo,[lim,ver]);cont();
  lim.onclick=()=>{T.cats.clear();T.marcas.clear();T.min=T.max='';T.ordem=PADRAO;T.fav=false;fo.fechar();aplicar(T)};
  ver.onclick=()=>{fo.fechar();aplicar(T)};
}

function abrePedir(){
  rastro('pedir_abriu');
  const f=h('form',{class:'f',novalidate:true}),m=h('div','msg',{role:'alert'});
  const ma=campo(f,'Marca','marca',80),pr=campo(f,'Nome do produto','produto',120),
    lk=campo(f,'Link do produto (opcional)','link',300,i=>{i.type='url';i.inputMode='url';i.placeholder='https://'}),
    n=campo(f,'Seu nome','nome',80,i=>{i.autocomplete='name'}),
    t=campo(f,'WhatsApp com DDD','telefone',20,i=>{i.type='tel';i.inputMode='tel';i.autocomplete='tel';i.placeholder='(11) 99999-9999'});
  const [hp,hi]=honeypot(),c=h('input',{type:'checkbox',name:'aceite'});
  const l3=h('label','aceite',c,'Entendo que é só uma solicitação, sem compromisso de compra, e que meu WhatsApp será usado apenas para responder sobre este pedido.');
  const b=h('button',{class:'bt neutro bloco',type:'submit'},'Enviar solicitação');
  f.append(hp,l3,m);
  const fo=folha('Peça um produto',f,[b]);b.setAttribute('form','');b.onclick=()=>f.requestSubmit();
  f.onsubmit=async ev=>{ev.preventDefault();m.className='msg';
    if(!ma.value.trim())return m.textContent='Informe a marca.';
    if(pr.value.trim().length<2)return m.textContent='Informe o nome do produto.';
    const lv=lk.value.trim();if(lv&&!/^https?:\/\/\S+$/i.test(lv))return m.textContent='O link deve começar com http:// ou https://.';
    if(n.value.trim().length<2)return m.textContent='Informe seu nome.';
    if(!telOk(t.value))return m.textContent='Informe um WhatsApp com DDD, ex.: (11) 99999-9999.';
    if(!c.checked)return m.textContent='Marque a caixa para continuar.';
    b.classList.add('carregando');
    try{const x=await fetch(SOL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({marca:ma.value.trim(),produto:pr.value.trim(),link:lv,nome:n.value.trim(),telefone:t.value,aceite:true,site:hi.value})});
      const j=await x.json().catch(()=>({}));
      if(j.ok){m.className='msg ok';m.textContent='Solicitação recebida. Respondemos pelo WhatsApp.';b.hidden=true;return}
      m.textContent=j.erro==='limite'?'Muitos pedidos seguidos. Tente novamente mais tarde.':j.erro==='nome'?'Confira o nome.':j.erro==='telefone'?'Confira o WhatsApp.':j.erro==='link'?'Confira o link.':j.erro==='produto'?'Confira a marca e o produto.':'Não foi possível enviar. Tente novamente.'
    }catch(e){m.textContent='Não foi possível enviar. Tente novamente.'}
    b.classList.remove('carregando')};
}

/* home sem busca/filtro: topo, categorias, novidades, destaques e uma secao por categoria; ?c=<slug> abre a categoria */
const ORDEM_CAT=['Beleza','Bolsas','Roupas','Eletrônicos','Brinquedos','Doces','Casa','Pet'];
const catSlug=c=>norm(c).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const porCat=r=>{const by=new Map();for(const p of r){if(!by.has(p.cat))by.set(p.cat,[]);by.get(p.cat).push(p)}
  return [...ORDEM_CAT.filter(c=>by.has(c)),...[...by.keys()].filter(c=>!ORDEM_CAT.includes(c))].map(c=>[c,by.get(c)])};
const ABA_ENC='Sob encomenda';
const irCat=c=>c===ABA_ENC?{href:'./?aba=encomenda',onclick:e=>{if(window.__vaiEnc){e.preventDefault();window.__vaiEnc()}}}:({href:'?c='+catSlug(c),onclick:e=>{if(window.__vaiCat){e.preventDefault();window.__vaiCat(catSlug(c))}}});
const titulo=(a,b,c)=>h('h2',null,a,h('em',null,b),c||null);
/* so entra em destaque o que esta a venda */
const oferta=(ps,s)=>ps.find(p=>p.estoque>0&&(p.slug===s||(p.vs&&p.vs.some(v=>v.slug===s&&v.estoque>0))));
const recorteDe=p=>{const t=p&&p.imagens&&p.imagens[0]&&tratada(p.imagens[0]);return t&&t[1]!=='f'?t:null};
function escolhe(ps,lista,fora,tipo){for(const s of lista||[]){const p=oferta(ps,s),t=recorteDe(p);if(p&&t&&!fora.has(p.slug)&&(!tipo||t[1]===tipo)){fora.add(p.slug);return p}}return null}
function topoLoja(ps){
  const usados=new Set(),T=MARCA.topo,pal=h('div','palco',h('div',{class:'gg','aria-hidden':'true'},MARCA.palavra));
  const poe=(p,c)=>{if(p)pal.append(h('a',{class:'pz '+c,href:lnk(p),'aria-label':p.exib},imgT(p.imagens[0],'',{ja:true})))};
  /* a lista do marca.js esgotou: usa qualquer produto a venda com foto recortada */
  const resto=()=>escolhe(ps,ps.map(p=>p.slug),usados,'r');
  const pend=escolhe(ps,T.pendurada,usados,'p');if(pend)poe(pend,'pz-p');else poe(escolhe(ps,T.centro,usados)||resto(),'pz-c');
  poe(escolhe(ps,T.esquerda,usados)||resto(),'pz-e');poe(escolhe(ps,T.direita,usados)||resto(),'pz-d');
  if(ps.length&&!usados.size)pal.classList.add('vazio-p');
  return h('section',{class:'topo','aria-label':'Destaques'},pal,h('div','topo-t',h('h1',null,MARCA.frase[0],h('em',null,MARCA.frase[1])),
    h('div',null,h('p',null,MARCA.apoio),h('button',{class:'bt',type:'button',onclick:()=>{const n=$('novos')||$('lista');n&&n.scrollIntoView({behavior:'smooth',block:'start'})}},'Ver os achados',ico('arrow',19)))))}
function secCats(ps){const cs=porCat(ps).filter(([c])=>c!=='Outros');if(cs.length<2)return null;
  return h('section','secao',h('div','sec-t',titulo('O que você ','procura','?')),h('div','trilho cats',cs.map(([c,l])=>{
    const p=(MARCA.capas[c]||[]).map(s=>oferta(ps,s)).find(Boolean)||l.find(p=>p.estoque>0&&recorteDe(p))||l.find(p=>p.estoque>0)||l[0];
    return h('a',Object.assign({class:'cat'},irCat(c)),h('div','foto',p.imagens&&p.imagens[0]?imgT(p.imagens[0],''):null),h('span',null,c))})))}
/* NOVIDADES: os ultimos cadastrados que estao a venda (a API devolve na ordem do cadastro), com as marcas misturadas. Atualiza sozinha. */
const N_NOVOS=12,N_JANELA=18;let NOVOS=[];const ehNovo=p=>NOVOS.some(x=>x.slug===p.slug);
/* usado: leva a etiqueta Usado e nao entra em Novidades */
const ehUsado=p=>/-usado$/.test(p.slug||'');
function novidades(ps){const l=ps.filter(p=>p.estoque>0&&!ehUsado(p)).sort((a,b)=>b.ord-a.ord).slice(0,N_JANELA),out=[];
  while(l.length&&out.length<N_NOVOS){const ult=out.slice(-3).map(p=>p.marca);let i=l.findIndex(p=>!ult.includes(p.marca));if(i<0)i=0;out.push(l.splice(i,1)[0])}
  return out}
function secNovos(onMudou){const l=NOVOS.slice(0,8);if(l.length<2)return null;if(l.length>2&&l.length%2)l.pop();
  return h('section',{class:'secao',id:'novos'},h('div','sec-t',titulo('Últimas ','novidades'),NOVOS.length>l.length?h('a',Object.assign({class:'sec-v'},irCat('Novidades')),'Ver todas',ico('arrow',17)):null),h('div','grade',l.map(p=>card(p,onMudou))))}
const CURVA='<svg class="curva" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V120C300 90 250 210 140 200S20 270 0 330Z"/></svg>';
function secBlocos(ps){const l=[];for(const b of MARCA.blocos){const p=oferta(ps,b.slug);if(p&&recorteDe(p))l.push([b,p]);if(l.length===2)break}
  if(!l.length)return null;
  return h('section','secao blocos'+(l.length===1?' um':''),l.map(([b,p],i)=>{const e=h('a',{class:'bloco-d'+(i?' claro':''),href:lnk(p)});if(!i)e.innerHTML=CURVA;
    e.append(h('div','im',imgT(p.imagens[0],'')),h('div','tt',titulo(b.titulo[0],b.titulo[1]),h('p',null,b.texto),h('span','bt'+(i?'':' cl'),b.botao,ico('arrow',19))));return e}))}
const secVant=()=>h('section','secao vant',[['pin','Retirada em Sorocaba',RETIRADA.split('. ')[0].replace('Retirada em Sorocaba a','A')],['pix','Pague com Pix','O preço que você vê é o do Pix'],['fala','Fale pelo WhatsApp','Frete e encomendas são cotados por lá']].map(([i,t,x])=>h('div',null,ico(i,27),h('b',null,t),h('span',null,x))));
function secoes(r,onMudou){const w=h('div','secoes');
  for(const [c,l] of porCat(r)){const pouco=l.length<=2,t=h('div',pouco?'grade pouco n'+l.length:'trilho');for(const p of l)t.append(card(p,onMudou,l.length===1));
    w.append(h('section',{class:'secao',id:'c-'+catSlug(c)},h('div','sec-t',h('h2',null,c),pouco?null:h('a',Object.assign({class:'sec-v'},irCat(c)),'Ver '+(l.length>9?'os '+l.length:'todos'),ico('arrow',17))),t))}
  return w}
/* grupo de WhatsApp: para tirar o botao da loja, deixe GRUPO vazio; para trocar o convite, troque so este endereco */
const GRUPO='https://chat.whatsapp.com/DdzRJI3zcMJBVCHCRBf0je';
const linkGrupo=(at,...c)=>h('a',Object.assign({href:GRUPO,target:'_blank',rel:'noopener noreferrer nofollow'},at),...c);
/* botao redondo no canto; a etiqueta aparece uma vez so por pessoa e some ao rolar ou em 5 segundos */
function jaViuGrupo(){for(const g of ['localStorage','sessionStorage'])try{const s=window[g];if(s.getItem('uf_grupo'))return true;s.setItem('uf_grupo','1');return false}catch(e){}return true}
function botaoGrupo(){
  const b=linkGrupo({class:'grp','aria-label':'Entrar no grupo de promoções no WhatsApp'},h('span','grp-t','Entrar no grupo'),h('span','grp-i',h('img',{src:'img/marca/whatsapp.svg',alt:'',width:30,height:30})));
  let y0=null,tm;const fecha=()=>{b.classList.add('so');logo();clearTimeout(tm);removeEventListener('scroll',on)},on=()=>{if(y0===null)y0=scrollY;else if(Math.abs(scrollY-y0)>30)fecha()};
  if(jaViuGrupo())b.classList.add('so');else{setTimeout(()=>{y0=scrollY;addEventListener('scroll',on,{passive:true})},900);tm=setTimeout(fecha,5000)}
  /* parado, nunca fica em cima de um botao: sobe ate achar um lugar livre (so mexe quando a rolagem para) */
  let dy=0,td;const desvia=()=>{const c=getComputedStyle(b),dir=document.documentElement.clientWidth-(parseFloat(c.right)||0),bx=innerHeight-(parseFloat(c.bottom)||0),F=8,
      eu=[...b.children].slice(b.classList.contains('so')?1:0).map(e=>{const l=dir-b.offsetWidth+e.offsetLeft,t=bx-b.offsetHeight+e.offsetTop;return[l,t,l+e.offsetWidth,t+e.offsetHeight]}),
      bs=[...document.querySelectorAll('main button:not(.slide),main .bt,main .sec-v')].filter(e=>!e.closest('.barra')).map(e=>e.getBoundingClientRect()).filter(q=>q.height&&q.bottom>0&&q.top<innerHeight);
    let n=0;for(let k=0;k<12;k++){let m=n;for(const [l,t,r,d] of eu)for(const q of bs)if(q.right>l-F&&q.left<r+F&&q.bottom>t-n-F&&q.top<d-n+F)m=Math.max(m,Math.ceil(d-q.top+F));if(m===n)break;n=m}
    if(n>innerHeight*.5)n=0;if(n!==dy){dy=n;b.style.transform=n?'translateY('+-n+'px)':''}},logo=()=>{clearTimeout(td);td=setTimeout(desvia,140)};
  addEventListener('scroll',logo,{passive:true});addEventListener('resize',logo);if(window.ResizeObserver)new ResizeObserver(desvia).observe(document.body);
  document.body.classList.add('tem-grp');document.body.append(b)}
let CATS_MENU=[];
function abreMenu(){const l=h('div','menu-l');let fo;
  for(const c of CATS_MENU){const o=irCat(c),k=o.onclick;o.onclick=e=>{k(e);fo&&fo.fechar()};l.append(h('a',o,c,ico('chevr',20)))}
  if(GRUPO)l.append(linkGrupo({},'Grupo de promoções',ico('chevr',20)));
  l.append(h('button',{type:'button',onclick:()=>{fo.fechar();setTimeout(abrePedir,280)}},'Encomendar um produto',ico('chevr',20)),h('a',{href:'termos.html'},'Termos de compra',ico('chevr',20)));
  fo=folha('Menu',l)}
async function home(){
  chrome('home');const R=$('r');iniciaCarrinho('home');
  const F=F0();let PS=[],ESG=[],capaDe=null;
  const bi=h('input',{id:'q',type:'search',placeholder:'Buscar produtos',autocomplete:'off','aria-label':'Buscar produtos',enterkeyhint:'search'});
  const bx=h('button',{class:'x',type:'button','aria-label':'Limpar busca',hidden:true},ico('x',20));
  const busca=h('div','busca',ico('search',22),bi,bx);
  const fb=h('button',{class:'filtrar',type:'button','aria-haspopup':'dialog'},ico('sliders'),h('span',null,'Filtrar'),h('i',{hidden:true}),ico('chevr',20));
  const ctl=h('div','ctl',busca,fb),cab=h('div',{class:'cat-cab',hidden:true}),lista=h('div',{id:'lista','aria-live':'polite'}),capa=h('div',{class:'capa',hidden:true});
  R.replaceWith(capa,ctl);ctl.after(cab);cab.after(lista);
  const catAtual=()=>{try{return catSlug(new URLSearchParams(location.search).get('c')||'')}catch(e){return''}};
  const abaAtual=()=>{try{return new URLSearchParams(location.search).get('aba')==='encomenda'}catch(e){return false}};
  let CAT=catAtual(),ABA=abaAtual();
  const padrao=()=>{const n=CAT==='novidades'?'novo':'asc';if(F.ordem===PADRAO)F.ordem=n;PADRAO=n};padrao();
  /* ao voltar do produto: mesmo lugar, mesma busca e mesmos filtros */
  const CHAVE='uf_lugar',volta0=(()=>{try{const n=performance.getEntriesByType('navigation')[0];if(!n||n.type==='navigate')return null;const g=JSON.parse(sessionStorage.getItem(CHAVE));return g&&g.u===location.pathname+location.search?g:null}catch(e){return null}})();
  if(volta0){F.q=volta0.q||'';F.cats=new Set(volta0.cats);F.marcas=new Set(volta0.marcas);F.min=volta0.min;F.max=volta0.max;F.ordem=volta0.ordem;F.fav=volta0.fav;bi.value=F.q}
  let montou=false;
  addEventListener('pagehide',()=>{if(montou)try{sessionStorage.setItem(CHAVE,JSON.stringify({u:location.pathname+location.search,y:scrollY,q:F.q,cats:[...F.cats],marcas:[...F.marcas],min:F.min,max:F.max,ordem:F.ordem,fav:F.fav}))}catch(e){}});
  /* troca de tela dentro da loja: anota o lugar da atual antes de sair */
  const empurra=url=>{history.replaceState(Object.assign({},history.state,{y:scrollY}),'');history.pushState({},'',url)};
  const qs=(c,aba)=>{const q=new URLSearchParams(location.search);if(c)q.set('c',c);else q.delete('c');if(aba)q.set('aba','encomenda');else q.delete('aba');const s=q.toString();return location.pathname+(s?'?'+s:'')+location.hash};
  const nProd=l=>l.reduce((n,p)=>n+(p.vs?p.vs.length:1),0);
  window.__vaiCat=c=>{empurra(qs(c));CAT=c;ABA=false;padrao();const x=PS.find(p=>catSlug(p.cat)===c);Object.assign(F,F0());bi.value='';rastro('filtro',{extra:{categoria:x?x.cat:c}});desenha();scrollTo(0,0)};
  /* aba Sob encomenda; vindo de uma busca, o que foi digitado continua valendo */
  const vaiAba=(on,busca)=>{empurra(qs('',on));CAT='';ABA=on;padrao();const q=busca?F.q:'';Object.assign(F,F0(),{q});bi.value=q;desenha();scrollTo(0,0)};
  const irAba=on=>e=>{e.preventDefault();vaiAba(on,true)};window.__vaiEnc=()=>vaiAba(true);
  addEventListener('popstate',e=>{CAT=catAtual();ABA=abaAtual();padrao();desenha();scrollTo(0,(e.state&&e.state.y)||0)});
  const pe=h('section','pedir',h('div',null,titulo('Não achou o que ','queria','?'),h('p',null,'Encomende um produto e respondemos pelo WhatsApp.')),h('button',{class:'bt',type:'button',onclick:abrePedir},'Encomendar produto'));
  lista.after(pe);
  function desenha(){
    const n=nFiltros(F),bd=fb.querySelector('i');bd.hidden=!n;bd.textContent=n;bx.hidden=!F.q;
    lista.textContent='';cab.textContent='';const enc=ABA&&ESG.length>0;cab.hidden=!CAT&&!enc;fb.hidden=enc;ctl.classList.toggle('so',enc);pe.hidden=enc;
    const vit=!enc&&!CAT&&!F.q&&!nFiltros(F);if(capa.hidden===vit){capa.hidden=!vit;if(!vit&&document.activeElement===bi)scrollTo(0,0)}
    NOVOS=novidades(PS);CATS_MENU=[...(NOVOS.length?['Novidades']:[]),...porCat(PS).map(x=>x[0]).filter(c=>c!=='Outros'),...(ESG.length?[ABA_ENC]:[])];const nv=document.querySelector('.cats-topo');if(nv){nv.textContent='';for(const c of CATS_MENU)nv.append(h('a',Object.assign({'aria-current':(c===ABA_ENC?enc:!enc&&CAT===catSlug(c))?'page':null},irCat(c)),c))}
    if(vit){const sg=PS.filter(p=>p.estoque>0).map(p=>p.slug).join();if(sg!==capaDe){capaDe=sg;capa.textContent='';capa.append(topoLoja(PS))}}
    const volta=()=>h('a',{class:'cat-volta',href:qs(''),onclick:e=>{e.preventDefault();empurra(qs(''));CAT='';ABA=false;padrao();desenha();scrollTo(0,0)}},ico('back',18),'Voltar para a loja');
    if(enc){const r=filtra(ESG,Object.assign(F0(),{q:F.q,ordem:'rel'}));
      cab.append(volta(),h('div','cat-t',h('h1',null,'Sob ',h('em',null,'encomenda')),h('span','sec-n',r.length+(r.length===1?' produto':' produtos'))),h('p','aba-nota','Estes esgotaram. Toque em Encomendar e avisamos pelo WhatsApp se voltarem, sem compromisso.'));
      if(!r.length){lista.append(h('div','vazio','Nenhum produto encontrado.',h('div',null,h('button',{class:'bt sec',type:'button',onclick:()=>{F.q='';bi.value='';desenha()}},'Limpar busca'))));return}
      const g=h('div','grade');for(const p of r)g.append(card(p,recarrega));lista.append(g);return}
    /* nada a venda, mas existe na aba: link curto para ela */
    const naAba=q=>{const n=filtra(ESG,Object.assign(F0(),{q})).length;return n?h('p','aba-dica',h('a',{class:'link',href:qs('',true),onclick:irAba(true)},n===1?'Ver 1 produto sob encomenda':'Ver '+n+' produtos sob encomenda')):null};
    const nvd=CAT==='novidades',BASE=nvd?NOVOS:CAT?PS.filter(p=>catSlug(p.cat)===CAT):PS;
    if(CAT){const nome=nvd?'Novidades':BASE[0]?BASE[0].cat:ORDEM_CAT.find(c=>catSlug(c)===CAT)||'Categoria';
      cab.append(volta(),
        h('div','cat-t',h('h1',null,nome),PS.length?h('span','sec-n',BASE.length+(BASE.length===1?' produto':' produtos')):null))}
    if(!PS.length){lista.append(h('div','vazio','Em breve, novidades por aqui.',naAba(F.q)));return}
    if(CAT&&!BASE.length){lista.append(h('div','vazio','Nenhum produto à venda nesta categoria.',naAba(ORDEM_CAT.find(c=>catSlug(c)===CAT)||CAT)));return}
    const r=nvd&&!F.q&&!nFiltros(F)?BASE:filtra(BASE,F);
    if(!r.length){lista.append(h('div','vazio','Nenhum produto encontrado.',F.q?naAba(F.q):null,h('div',null,h('button',{class:'bt sec',type:'button',onclick:()=>{Object.assign(F,F0());bi.value='';desenha()}},'Limpar busca e filtros'))));return}
    if(vit){for(const x of [secCats(r),secNovos(recarrega),secBlocos(r),secVant()])if(x)lista.append(x);lista.append(secoes(r,recarrega));
      if(ESG.length)lista.append(h('a',Object.assign({class:'faixa-enc'},irCat(ABA_ENC)),h('div',null,h('b',null,'Sob encomenda'),h('span',null,ESG.length===1?'1 produto que esgotou. Peça para avisar se voltar.':ESG.length+' produtos que esgotaram. Peça para avisar se voltarem.')),ico('arrow',21)));return}
    const g=h('div','grade');for(const p of r)g.append(card(p,recarrega));lista.append(g)}
  async function recarrega(){try{const ps=await get();if(ps){PS=agrupa(aVenda(ps));ESG=sobEncomenda(ps);desenha()}}catch(e){}}
  let buscou=false;bi.oninput=()=>{if(!buscou&&bi.value){buscou=true;rastro('busca')}F.q=bi.value;desenha()};bx.onclick=()=>{bi.value='';F.q='';desenha();bi.focus()};
  fb.onclick=()=>abreFiltros(CAT==='novidades'?NOVOS:CAT?PS.filter(p=>catSlug(p.cat)===CAT):PS,F,T=>{Object.assign(F,T);rastro('filtro',{extra:{marca:[...T.marcas].join(','),categoria:[...T.cats].join(','),ordem:T.ordem,fav:T.fav?1:0}});desenha()});
  window.__favMudou=()=>{if(F.fav)desenha()};
  if(!CAT&&!ABA){capa.hidden=false;capa.append(topoLoja([]))}
  if(location.hash==='#busca')setTimeout(vaiBusca,60);
  lista.append(h('div','vazio','Carregando...'));
  async function abre(){
    try{const g=get();g.catch(()=>{});await pronto();const ps=await g;if(!ps)throw 0;ESG=sobEncomenda(ps);PS=agrupa(aVenda(ps));desenha();montou=true;if(volta0&&volta0.y)scrollTo(0,volta0.y)}
    catch(e){lista.textContent='';lista.append(h('div','vazio','Não foi possível carregar os produtos.',h('div',null,h('button',{class:'bt sec',type:'button',onclick:()=>{lista.textContent='';lista.append(h('div','vazio','Carregando...'));abre()}},'Tentar de novo'))))}}
  await abre();
  addEventListener('uf-expirou',recarrega);
  setInterval(()=>{if(!ABA&&lista.querySelector('.tag.st')&&!document.hidden)recarrega()},30000);
}

/* ---------- tela cheia com zoom ---------- */
function lightbox(imgs,i){
  rastro('foto',{produto_slug:SLUG_ATUAL});
  const prev=document.activeElement;
  const lb=h('div',{class:'lb',role:'dialog','aria-modal':'true','aria-label':'Foto ampliada'}),img=h('img',{src:imgs[i],alt:''});
  let s=1,x=0,y=0;const ps=new Map();let d0=0,s0=1,tap=0,tx=0,ty=0,mv=false;
  const ap=()=>{img.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'};
  const lim=()=>{const mx=(s-1)*img.clientWidth/2,my=(s-1)*img.clientHeight/2;x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y))};
  const zoom=(ns,cx,cy)=>{ns=Math.max(1,Math.min(4,ns));const r=lb.getBoundingClientRect(),px=cx-r.left-r.width/2,py=cy-r.top-r.height/2;
    x=px-(px-x)*ns/s;y=py-(py-y)*ns/s;s=ns;if(s===1){x=0;y=0}lim();ap()};
  const dist=()=>{const [a,b]=[...ps.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  /* o X fica fora da captura do toque: senao o toque nele vai para a foto e ela nao fecha */
  lb.onpointerdown=e=>{if(e.target.closest('.fechar'))return;lb.setPointerCapture(e.pointerId);ps.set(e.pointerId,{x:e.clientX,y:e.clientY});mv=false;if(ps.size===2){d0=dist();s0=s}};
  lb.onpointermove=e=>{const p=ps.get(e.pointerId);if(!p)return;
    if(ps.size===2){p.x=e.clientX;p.y=e.clientY;const [a,b]=[...ps.values()];zoom(s0*dist()/d0,(a.x+b.x)/2,(a.y+b.y)/2);mv=true}
    else if(s>1){x+=e.clientX-p.x;y+=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;lim();ap();mv=true}
    else if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>6)mv=true};
  lb.onpointerup=lb.onpointercancel=e=>{const had=ps.has(e.pointerId);ps.delete(e.pointerId);
    if(had&&!mv&&e.type==='pointerup'&&ps.size===0){const n=Date.now();
      if(n-tap<320&&Math.hypot(e.clientX-tx,e.clientY-ty)<30){zoom(s>1?1:2.5,e.clientX,e.clientY);tap=0}else{tap=n;tx=e.clientX;ty=e.clientY}}};
  lb.onwheel=e=>{e.preventDefault();zoom(s*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY)};
  const kd=e=>{if(e.key==='Escape')fecha()};
  function fecha(){document.removeEventListener('keydown',kd);lb.remove();document.body.style.overflow='';prev&&prev.focus&&prev.focus()}
  lb.append(img,h('button',{class:'fechar',type:'button','aria-label':'Fechar',onclick:fecha},ico('x')));
  document.body.append(lb);document.body.style.overflow='hidden';document.addEventListener('keydown',kd);lb.querySelector('button').focus();
}

/* ---------- produto ---------- */
function partes(p){
  const ls=(p.descricao||'').split('\n').map(s=>s.trim()).filter(Boolean);
  const origem=ls.filter(l=>/^origem:/i.test(l)).map(l=>l.replace(/^origem:\s*/i,'')).join('\n');
  const aviso=ls.filter(l=>/^aviso:/i.test(l)).map(l=>l.replace(/^aviso:\s*/i,'')).join('\n');
  const desc=ls.filter(l=>!/^(origem|aviso):/i.test(l)&&!/^retirada/i.test(l)).join('\n');
  return {origem,desc,aviso}}
function encomendar(p){
  rastro('encomendar_abriu',{produto_slug:p.slug});
  const f=h('form',{class:'f',novalidate:true}),m=h('div','msg',{role:'alert'});
  f.append(h('p','ex','Não temos este produto agora. Deixe seu WhatsApp e avisamos se ele voltar. Não é uma promessa de recompra.'));
  const n=campo(f,'Nome','nome',80,i=>{i.autocomplete='name'}),t=campo(f,'WhatsApp com DDD','telefone',20,i=>{i.type='tel';i.inputMode='tel';i.autocomplete='tel';i.placeholder='(11) 99999-9999'});
  const [hp,hi]=honeypot(),c=h('input',{type:'checkbox',name:'aceite'});
  f.append(hp,h('label','aceite',c,'Entendo que é só um pedido de aviso, sem compromisso de compra, e que meu WhatsApp será usado apenas para avisar sobre este produto.'),m);
  const b=h('button',{class:'bt neutro bloco',type:'button'},'Enviar pedido de aviso');
  const fo=folha('Encomendar',f,[b]);b.onclick=()=>f.requestSubmit();
  f.onsubmit=async ev=>{ev.preventDefault();m.className='msg';
    if(n.value.trim().length<2)return m.textContent='Informe seu nome.';
    if(!telOk(t.value))return m.textContent='Informe um WhatsApp com DDD, ex.: (11) 99999-9999.';
    if(!c.checked)return m.textContent='Marque a caixa para continuar.';
    b.classList.add('carregando');
    try{
      const x=await fetch(ENC,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({slug:p.slug,nome:n.value.trim(),telefone:t.value,aceite:true,site:hi.value})});
      const j=await x.json().catch(()=>({}));
      if(j.ok){m.className='msg ok';m.textContent='Pedido de aviso registrado. Se o produto voltar, avisamos pelo WhatsApp.';b.hidden=true;return}
      m.textContent=j.erro==='limite'?'Muitos pedidos seguidos. Tente novamente mais tarde.':j.erro==='nome'?'Confira o nome.':j.erro==='telefone'?'Confira o WhatsApp.':'Não foi possível registrar. Tente novamente.'
    }catch(e){m.textContent='Não foi possível registrar. Tente novamente.'}
    b.classList.remove('carregando')};
}
async function produto(){
  chrome('produto');const R=$('r');iniciaCarrinho('produto');
  const sp=new URLSearchParams(location.search),slug=ALIAS[sp.get('p')]||sp.get('p');let p,rel=null,poll=null,busca=false,abriuEnc=false,GRP=null,GV=null,cur=slug,ultSlug=null,kAt=0;
  const carregaG=async()=>{const ps=await get(),fam=(ps||[]).filter(x=>x.grp===GRP);if(!fam.length)return false;
    /* cor esgotada sai da escolha, menos a do link aberto ou a que esta na tela; familia toda esgotada abre inteira, com Encomendar */
    const vs=ordCor(aVenda(fam).length?fam.filter(x=>x.estoque>0||x.slug===slug||x.slug===cur):fam);GV=vs;p=vs.find(x=>x.slug===cur)||vs.find(x=>x.disponivel>0)||vs[0];cur=p.slug;return true};
  const carrega=async()=>{if(!slug)return false;
    if(GRP)return carregaG();
    const g0=grupoDe(slug);if(g0){GRP=g0;return carregaG()}
    const ps=await get(slug);if(ps&&ps.length){p=ps[0];return true}
    const todos=await TODOS;if(todos&&todos.some(x=>x.grp===slug)){GRP=slug;return carregaG()}
    return false};
  /* a lista toda serve ao link de familia e ao Veja tambem: pede junto, sem fila */
  const TODOS=get();TODOS.catch(()=>{});
  async function recarrega(){if(busca)return;busca=true;
    try{const a=JSON.stringify([p.disponivel,p.estoque,p.libera_em,GV&&GV.map(v=>v.disponivel)]);await carrega();if(JSON.stringify([p.disponivel,p.estoque,p.libera_em,GV&&GV.map(v=>v.disponivel)])!==a)desenha()}catch(e){}busca=false}
  function desenha(from){
    const sy=window.scrollY;
    clearInterval(rel);clearInterval(poll);R.className='';R.textContent='';
    document.title=p.limpo+' | Finds USA';
    if(p.slug!==ultSlug){rastro(ultSlug==null?'produto':'cor',{produto_slug:p.slug,cor:GRP?p.slug.slice(GRP.length).replace(/^-(cor|tam|op)-/,''):null});ultSlug=p.slug;SLUG_ATUAL=p.slug}
    const og=(k,v)=>{const e=document.querySelector('meta[property="'+k+'"]');if(e)e.setAttribute('content',v)};
    og('og:title',p.limpo+' | Finds USA');og('og:url','https://findsusa.com.br/produto.html?p='+encodeURIComponent(p.slug));
    const tw=document.querySelector('meta[name="twitter:title"]');if(tw)tw.setAttribute('content',p.limpo+' | Finds USA');
    const GM2=!!(GRP&&GV&&GV.length>1&&!(p.cat==='Roupas'&&tam(p)))/* roupa: as fotos sao as mesmas em todo tamanho; deslizar nao pode trocar o tamanho */,idxAt=GM2?Math.max(0,GV.findIndex(v=>v.slug===p.slug)):0;
    /* familia de cores: um slide por cor (a 1a foto de cada), na ordem dos chips */
    const SL=GM2?GV.flatMap((v,vi)=>{const us=v.imagens||[];return us.length?us.map((u,k)=>({vi,u})):[{vi,u:''}]}):null,at=GM2?Math.max(0,SL.findIndex(x=>x.vi===idxAt)):0;
    const imgs=GM2?SL.map(x=>x.u):(p.imagens||[]),ok=p.disponivel>0,esg=p.estoque<=0,vars=Array.isArray(p.variacoes)?p.variacoes:[];
    let vsel=null;
    /* galeria */
    const gal=h('div','gal'),tr=h('div','fotos',{tabindex:'0','aria-label':'Fotos do produto'});
    const pas=()=>tr.children.length>1?tr.children[1].offsetLeft-tr.children[0].offsetLeft:tr.clientWidth;
    if(imgs.length)imgs.forEach((u,k)=>{const nm=GM2?GV[SL[k].vi].limpo+(imgs.length>GV.length?' '+(k+1):''):p.limpo+(imgs.length>1?' '+(k+1):'');
      tr.append(u?h('button',{class:'slide',type:'button','aria-label':'Ampliar foto: '+nm,onclick:()=>lightbox(imgs.filter(Boolean),imgs.slice(0,k).filter(Boolean).length)},imgT(u,nm,{gal:true,ja:k===at,espera:k!==at})):h('div','slide vazia','Foto em breve'))});
    else tr.append(h('div','slide vazia','Foto em breve'));
    /* originais pesam: carrega a foto da vez; a vizinha so depois dela, e as outras conforme desliza */
    const pede=k=>{const i=tr.children[k]&&tr.children[k].querySelector('img');i&&i._pede&&i._pede()},perto=k=>{pede(k);pede(k+1);pede(k-1)};
    const i0=tr.children[at]&&tr.children[at].querySelector('img');if(i0){if(i0.complete&&i0.naturalWidth)perto(at);else i0.addEventListener('load',()=>perto(at),{once:true})}
    gal.append(tr,favBtn(GRP?Object.assign({},p,{slug:GRP}):p));
    if(imgs.length>1){
      const pt=h('div','pontos');imgs.forEach((_,k)=>pt.append(h('i',k?'':'on')));gal.append(pt);
      const mover=d=>tr.scrollBy({left:d*pas(),behavior:'smooth'});
      gal.append(h('button',{class:'rb seta e',type:'button','aria-label':'Foto anterior',onclick:()=>mover(-1)},ico('chevl')),h('button',{class:'rb seta d',type:'button','aria-label':'Próxima foto',onclick:()=>mover(1)},ico('chevr')));
      let t=0,anim=false;
      const fim=()=>{if(!tr.isConnected)return;const k=Math.max(0,Math.min(imgs.length-1,Math.round(tr.scrollLeft/pas())));
        if(!anim&&GM2&&SL[k]&&SL[k].vi!==idxAt){const v=GV[SL[k].vi];cur=v.slug;p=v;history.replaceState(history.state,'','?p='+encodeURIComponent(v.slug));desenha(k);return}anim=false};
      tr.onscroll=()=>{const k=Math.round(tr.scrollLeft/pas());kAt=k;perto(k);[...pt.children].forEach((e,j)=>e.className=j===k?'on':'');
        if(GM2){clearTimeout(t);t=setTimeout(fim,140)}};
      tr._anim=()=>{anim=true}}
    /* info */
    const d=h('div','pd'),preco=h('div','preco',precoTxt(p.preco_centavos));
    /* esgotado nao mostra preco (21/12) */
    d.append(h('div','marca',h('span',null,p.marca||p.cat),ehUsado(p)?h('b',null,'Usado'):ehNovo({slug:GRP||p.slug})?h('b',null,'Novidade'):null),h('h1',null,p.curto));if(!esg)d.append(preco);
    /* linha "Aviso:" da descricao: destaque logo abaixo do preco */
    if(partes(p).aviso)d.append(h('p',{class:'aviso',role:'note'},partes(p).aviso));
    const est=h('div','est');d.append(est);
    const mx=()=>{const disp=vsel?vsel.disponivel:p.disponivel;return Math.max(0,Math.min(disp,2-minhaQtd(p)))};
    let q=1;
    const m=h('div','msg',{role:'alert'});
    const minus=h('button',{type:'button','aria-label':'Diminuir quantidade'},ico('minus')),plus=h('button',{type:'button','aria-label':'Aumentar quantidade'},ico('plus')),qs=h('span',{'aria-live':'polite'},'1');
    const qrow=h('div','qtd',h('span',null,'Quantidade'),h('div','step',minus,qs,plus));
    const syncs=[];const sync=()=>{q=Math.max(1,Math.min(q,Math.max(1,mx())));qs.textContent=q;minus.disabled=q<=1;plus.disabled=q>=mx();syncs.forEach(f=>f())};
    minus.onclick=()=>{q--;sync()};plus.onclick=()=>{q++;sync()};
    if(vars.length){const w=h('div','vars',h('h3',null,'Opção'));const cs=h('div','chips');
      for(const v of vars){const c=h('button',{class:'chip',type:'button','aria-pressed':false,disabled:!(v.disponivel>0)},v.nome);
        c.onclick=()=>{vsel=v;[...cs.children].forEach(x=>x.setAttribute('aria-pressed',x===c));if(v.preco_centavos!=null){preco.textContent='';preco.append(...precoTxt(v.preco_centavos).filter(Boolean))}sync()};cs.append(c)}
      w.append(cs);d.append(w)}
    if(GRP&&GV.length>1){const w=h('div','vars',h('h3',null,tam(p)?'Tamanho':opc(p)?'Escolha o '+OPC(p):'Cor'));let cs=h('div','chips'),gen='';
      for(const v of GV){const pt=opc(v)?v.cor.split(', '):null;if(pt&&pt[1]&&pt[1]!==gen){gen=pt[1];if(cs.children.length)w.append(cs);cs=h('div','chips');w.append(h('p','gen',gen[0].toUpperCase()+gen.slice(1)+'s'))}
        const on=v.slug===p.slug,dis=!(v.disponivel>0)&&!meu(v)&&!on&&GV.some(x=>x.estoque>0);
        const c=h('button',{class:'chip',type:'button','aria-pressed':on,'aria-label':(tam(v)?'Tamanho ':pt?'':'Cor ')+v.cor,disabled:dis},(pt?pt[0]:v.cor)+(v.estoque<=0?(tam(v)||pt?' \u00b7 esgotado':' \u00b7 esgotada'):(v.disponivel<=0&&!meu(v)?(pt?' \u00b7 reservado':' \u00b7 reservada'):'')));
        c.setAttribute('aria-pressed',String(on));c.onclick=()=>{if(on)return;cur=v.slug;p=v;history.replaceState(history.state,'','?p='+encodeURIComponent(v.slug));desenha(kAt);const f=R.querySelector('.vars .chip[aria-pressed=true]');f&&f.focus({preventScroll:true})};cs.append(c)}
      w.append(cs);d.append(w)}
    /* status */
    const tag=tagIndisp(p),mq=minhaQtd(p);
    if(ok)est.textContent=p.disponivel===1?'Última unidade':p.disponivel<=3?'Últimas '+p.disponivel+' unidades':'Em estoque';
    else if(esg)est.textContent='Esgotado';
    else if(mq)est.textContent='Reservado para você na sacola';
    else est.textContent=tag;
    if(mq&&ok)est.textContent+=' · '+mq+(mq===1?' na sua sacola':' na sua sacola');
    if(!ok&&!esg&&liberaMs(p)!=null){
      est.classList.add('res2');const lim=new Date(p.libera_em).getTime();let ult=0;const rest=()=>lim-(Date.now()+VOFF);
      const pt=()=>{est.textContent='Reservado por outra pessoa. Pode voltar em até '+fmt(rest())};pt();
      rel=setInterval(()=>{pt();if(rest()<=0&&Date.now()-ult>4000){ult=Date.now();recarrega()}},1000);poll=setInterval(recarrega,25000)}
    if(ok&&mx()>0){d.append(qrow);sync()}
    /* secoes */
    const {origem,desc}=partes(p),dets=h('div','dets');
    const sec=(t,txt,open)=>dets.append(h('details',{class:'sec',open:!!open},h('summary',null,t,ico('chevd',20)),h('div','t',txt)));
    if(desc)sec('Descrição',desc,true);if(origem)sec('Origem',origem);
    const [ret,...ent]=RETIRADA.split('. ');/* esgotado (encomenda) tem o mesmo aviso, so sem a data deste lote */
    d.append(h('div','retira',ico('pin',22),h('div',null,h('b',null,esg?ret.split(' a partir')[0]:ret),h('span',null,ent.join('. ')))));
    d.append(dets);
    /* acoes */
    const ac=h('div','barra');
    if(esg){const e=h('button',{class:'bt neutro bloco',type:'button',onclick:()=>encomendar(p)},'Encomendar');ac.append(e);
      if(sp.get('enc')&&!abriuEnc){abriuEnc=true;setTimeout(()=>encomendar(p),50)}}
    else if(!ok&&!meu(p)){ac.append(h('button',{class:'bt bloco',type:'button',disabled:true},'Reservado'),h('button',{class:'bt sec bloco',type:'button',disabled:true},'Adicionar à sacola'))}
    else if(mx()<=0){m.className='msg ok';m.textContent=mq>=2?'Você já tem o máximo de 2 unidades na sacola.':'Esta unidade já está na sua sacola.';
      ac.append(h('a',{class:'bt bloco go',href:'carrinho.html#dados'},...rot('Ir para o pagamento')),h('a',{class:'bt sec bloco',href:'carrinho.html'},'Ver sacola'))}
    else{
      const unit=()=>vsel&&vsel.preco_centavos!=null?vsel.preco_centavos:p.preco_centavos;
      const now=h('button',{class:'bt bloco go',type:'button'}),pintaNow=()=>{now.textContent='';now.append(...rot('Comprar',unit()*q))};pintaNow();syncs.push(pintaNow),add=h('button',{class:'bt sec bloco sac',type:'button','aria-label':'Adicionar à sacola'},ico('bagplus',22),h('span',null,'Adicionar à sacola'));
      const extra=()=>vsel?{variacao_id:vsel.id}:null;
      const trava=on=>{now.disabled=add.disabled=on};
      async function reserva(sai){
        if(vars.length&&!vsel){m.className='msg';m.textContent='Escolha uma opção.';return false}
        m.textContent='';const tinha=FALHOU?null:minhaQtd(p),pediu=q,j=await reservarN(p,q,extra(),sai);
        if(!j.ok){const txt=msgErro(j.erro);
          /* a internet pode cair aqui: a tela so e refeita se a consulta voltar, e o aviso aparece sempre */
          try{if(j.feitos||j.erro==='falha')await atualiza();
            /* a reserva entrou e so a resposta se perdeu: nao pede de novo, para nao levar em dobro */
            if(j.erro==='falha'&&!FALHOU&&tinha!=null&&minhaQtd(p)-tinha>=pediu)return true;
            await carrega();desenha()}catch(e){m.className='msg';m.textContent=txt}
          toast(txt);return false}return true}
      now.onclick=async()=>{trava(true);now.classList.add('carregando');let foi=false;try{foi=await reserva(true);if(foi)location.href='carrinho.html#dados'}finally{if(!foi){trava(false);now.classList.remove('carregando')}}};
      add.onclick=async()=>{trava(true);add.classList.add('carregando');
        if(await reserva()){toast(FALHOU?'Adicionado à sacola.':'Adicionado à sacola. Reservado por '+fmt(restante())+'.');try{await carrega();desenha();window.scrollTo({top:0,behavior:'smooth'});return}catch(e){}}
        trava(false);add.classList.remove('carregando')};
      ac.append(now,add)}
    d.append(m,h('p','nota-tr','Sem troca ou devolução. ',h('a',{href:'termos.html'},'Veja os termos.')),h('div','espaco'),ac);
    if(!ac.parentNode)d.append(ac);
    R.append(h('div','prod',gal,d));
    if(GM2){tr.setAttribute('aria-label','Fotos por cor: deslize para trocar de cor');const W=pas();
      const alvo=(from!=null&&SL[from]&&SL[from].vi===idxAt)?from:at;kAt=alvo;tr.scrollLeft=(from!=null?from:at)*W;
      if(from!=null&&from!==alvo&&tr._anim){tr._anim();requestAnimationFrame(()=>tr.scrollTo({left:alvo*W,behavior:'smooth'}))}
      if(from!=null&&sy>0)window.scrollTo(0,sy)}
    document.body.classList.add('tem-barra');
  }
  /* veja tambem: ate 4 a venda, da mesma categoria primeiro */
  async function tambem(){try{const ps=await TODOS;if(!ps||!p)return;const eu=GRP||p.slug,tds=agrupa(aVenda(ps));NOVOS=novidades(tds);const mk=R.querySelector('.pd .marca');if(mk&&ehNovo({slug:eu})&&!mk.querySelector('b'))mk.append(h('b',null,'Novidade'));
    const l=tds.filter(x=>x.disponivel>0&&x.slug!==eu),c=enriquece({nome:p.nome,slug:p.slug},0).cat;
    /* cada produto puxa um trecho diferente da categoria */
    const ig=l.filter(x=>x.cat===c),gi=ig.length?[...eu].reduce((a,z)=>(a*31+z.charCodeAt(0))>>>0,7)%ig.length:0;
    const v=[...ig.slice(gi),...ig.slice(0,gi),...l.filter(x=>x.cat!==c)].slice(0,4);if(v.length<2)return;v.length-=v.length%2;
    const s=h('section','secao tambem',h('div','sec-t',titulo('Veja ','também')),h('div','grade',v.map(x=>card(x,()=>{}))));R.after(s)}catch(e){}}
  try{const g=carrega();g.catch(()=>{});await pronto();if(!await g){R.className='vazio';R.textContent='Produto não encontrado.';return}
    desenha();addEventListener('uf-expirou',async()=>{await carrega();desenha()});tambem();
  }catch(e){R.className='vazio';R.textContent='';R.append('Não foi possível carregar o produto.',h('div',null,h('button',{class:'bt sec',type:'button',style:'margin-top:16px',onclick:()=>location.reload()},'Tentar de novo')))}
}

/* ---------- sacola e dados ---------- */
const CAMPOS=['nome','email','telefone'],END=['cep','rua','numero','bairro','cidade','uf','complemento'];
const UFS='AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const ROTF={nome:'nome',email:'e-mail',telefone:'WhatsApp',cep:'CEP',rua:'rua',numero:'número',bairro:'bairro',cidade:'cidade',uf:'UF'};
const ROT={nome:'Nome completo',email:'E-mail',telefone:'WhatsApp com DDD',cep:'CEP',rua:'Rua',numero:'Número',bairro:'Bairro',cidade:'Cidade',uf:'UF',complemento:'Complemento (opcional)'};
const salvos=()=>{try{return JSON.parse(localStorage.getItem('uf_comprador')||'null')}catch(e){return null}};
function valida(d){
  const dig=s=>String(d[s]||'').replace(/\D/g,'');
  if((d.nome||'').trim().length<3)return 'nome';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((d.email||'').trim()))return 'email';
  let t=dig('telefone');if(t.startsWith('55')&&t.length>=12)t=t.slice(2);
  if(!/^[1-9][1-9]9?\d{8}$/.test(t)||(t.length===11&&t[2]!=='9'))return 'telefone';
  return null}
const salvosEnd=()=>{try{return JSON.parse(localStorage.getItem('uf_endereco')||'null')}catch(e){return null}};
/* devolve a lista de campos de endereço inválidos (mesmas regras do servidor) */
function validaEnd(d){const t=k=>String(d[k]||'').replace(/\p{C}/gu,' ').replace(/\s+/g,' ').trim(),r=[];
  if(String(d.cep||'').replace(/\D/g,'').length!==8)r.push('cep');
  if(t('rua').length<2)r.push('rua');if(!t('numero'))r.push('numero');if(t('bairro').length<2)r.push('bairro');if(t('cidade').length<2)r.push('cidade');
  if(!UFS.includes(t('uf').toUpperCase()))r.push('uf');return r}
const FORA='Este produto saiu de venda. Remova-o para continuar.',temVencido=()=>ESTADO.itens.some(venceu);
const retiraBox=()=>h('div','retira',ico('pin',22),h('div',null,RETIRADA));
const entregaBox=()=>h('div','retira',ico('pin',22),h('div',null,'Entrega: você paga agora só os produtos. O frete é cotado à parte, pelo WhatsApp.'));
const resumoLinhas=modo=>[h('div','lns',h('span',null,'Subtotal'),h('span',null,brl(ESTADO.total))),
  ...(modo==='retirada'?[h('div','lns',h('span',null,'Retirada'),h('span',null,'Grátis'))]:modo==='entrega'?[h('div','lns',h('span',null,'Entrega'),h('span',null,'Frete a cotar'))]:[]),
  h('div','lns tot',h('span',null,modo==='entrega'?'Total dos produtos':'Total'),h('span',null,brl(ESTADO.total)))];

async function sacola(){
  chrome('sacola');const R=$('r');iniciaCarrinho('sacola');document.body.classList.add('tem-barra');
  const sp=new URLSearchParams(location.search);
  if(sp.get('obrigado')){
    ENCERRADO=true;ESTADO={itens:[],expira:null,offset:0,total:0};pinta();localStorage.removeItem('uf_carrinho');localStorage.removeItem('uf_exp');
    R.className='pg';R.textContent='';
    const ent=localStorage.getItem('uf_modo')==='entrega';
    R.append(h('div','ok-tela',h('div','ci',ico('check',44)),h('h1',null,'Pagamento em confirmação'),h('p',null,ent?'Obrigado! Assim que for aprovado, entraremos em contato pelo WhatsApp para cotar o frete e combinar a entrega.':'Obrigado! Assim que for aprovado, entraremos em contato pelo WhatsApp para combinar a retirada em Sorocaba.'),h('a',{class:'bt bloco',href:'./',style:'max-width:360px;margin:0 auto'},'Voltar à loja')));
    return}
  let repetiu=false,denovo=0,rascunho=null,endRasc=null,modo=localStorage.getItem('uf_modo')==='entrega'?'entrega':'retirada';
  const etapa2=()=>location.hash==='#dados';
  window.__voltar=()=>{if(etapa2())location.hash='';else voltaOuLoja()};
  function guarda(){const g=R.querySelector('form.f');if(g&&g.elements.nome){rascunho={};for(const k of CAMPOS)rascunho[k]=g.elements[k].value;if(g.elements.cep){endRasc={};for(const k of END)endRasc[k]=g.elements[k].value}}}
  async function desenha(){
    guarda();await atualiza();
    /* a consulta falhou e nao ha nada na tela: diz isso, nunca que esta vazia */
    if(FALHOU&&!ESTADO.itens.length){if(!repetiu){repetiu=true;await new Promise(r=>setTimeout(r,1500));return desenha()}
      R.className='pg';R.textContent='';R.append(h('div','vazio','Não consegui abrir sua sacola. Confira a internet: o que você reservou continua guardado até o tempo acabar.',h('div',null,h('button',{class:'bt',type:'button',style:'padding:0 28px',onclick:e=>{e.target.disabled=true;repetiu=false;desenha()}},'Tentar de novo'))));
      /* e segue tentando sozinha enquanto esta tela estiver aberta */
      clearTimeout(denovo);denovo=setTimeout(()=>{if(FALHOU&&!ESTADO.itens.length)desenha()},6000);return}
    repetiu=false;R.className='pg';R.textContent='';
    if(!ESTADO.itens.length){R.append(h('div','vazio','Sua sacola está vazia.',h('div',null,h('a',{class:'bt',href:'./',style:'padding:0 28px'},'Ver produtos'))));return}
    const tempo=h('div','res','Reservado por ',h('b',{id:'uf-tempo'},fmt(restante())));
    const s1=h('div'),s2=h('div');R.append(tempo,s1,s2);
    /* etapa 1 */
    s1.append(h('h1',null,'Sua sacola'));
    for(const i of ESTADO.itens){
      const dk=ESTADO.itens.length;void dk;
      const mc=enriquece({nome:i.nome,slug:i.slug},0);
      const st=h('div','step'),mn=h('button',{type:'button','aria-label':'Diminuir quantidade',disabled:i.quantidade<=1},ico('minus')),pl=h('button',{type:'button','aria-label':'Aumentar quantidade',disabled:i.quantidade>=2||venceu(i)},ico('plus'));
      st.append(mn,h('span',null,i.quantidade),pl);
      const rm=h('button',{class:'rb',type:'button','aria-label':'Remover '+i.nome},ico('trash'));
      const wrap=h('div',null);
      pl.onclick=async()=>{pl.disabled=mn.disabled=true;const j=await reservarN({id:i.produto_id,slug:i.slug},1);if(!j.ok)toast(msgErro(j.erro));await desenha()};
      mn.onclick=async()=>{pl.disabled=mn.disabled=rm.disabled=true;
        /* a funcao carrinho so remove a linha inteira: remove e reserva de novo (quantidade-1) */
        rastro('sacola_rem',{produto_slug:i.slug,extra:{qtd:1}});await cart('remover',i.produto_id);const j=await reservarN({id:i.produto_id,slug:i.slug,mudo:true},i.quantidade-1);
        if(!j.ok)toast('Não foi possível manter a unidade. Ela pode ter sido reservada por outra pessoa.');await desenha()};
      rm.onclick=async()=>{rm.disabled=true;rastro('sacola_rem',{produto_slug:i.slug,extra:{qtd:i.quantidade}});await cart('remover',i.produto_id);localStorage.removeItem('uf_exp');await desenha();toast('Produto removido da sacola.')};
      wrap.append(h('div','nome',mc.exib),h('div','preco',brl(i.preco_centavos)),h('div','lin',st,rm));
      if(venceu(i))wrap.append(h('div',{class:'msg',role:'alert'},FORA));
      s1.append(h('div','item',h('a',{href:'produto.html?p='+encodeURIComponent(i.slug)},foto(i.imagem,i.nome)),wrap))}
    s1.append(h('div','blk',h('h2',null,'Entrega ou retirada'),h('p','nota','Na próxima etapa você escolhe retirar em Sorocaba (grátis) ou receber em casa, com o frete cotado à parte, pelo WhatsApp.')),
      h('div','blk',h('h2',null,'Resumo do pedido'),...resumoLinhas(''),retiraBox()));
    const fin=h('button',{class:'bt bloco go',type:'button',disabled:temVencido(),onclick:()=>{if(temVencido()){desenha();return}location.hash='dados'}},...rot('Finalizar compra'));
    s1.append(h('div','barra-fix',fin),h('div',{style:'text-align:center;margin-top:8px'},h('a',{class:'link',href:'./'},'Continuar comprando')),h('div','espaco m'));
    /* etapa 2 */
    s2.append(h('h1',null,'Dados e entrega'));
    const f=h('form',{class:'f',id:'fdados',novalidate:true}),m=h('div','msg',{role:'alert'});
    let dados=salvos(),tentou=false,cepRuim='';
    const pagar=h('button',{class:'bt bloco go',type:'submit',form:'fdados'},...rot('Pagar',ESTADO.total));
    const dadosBloco=h('div'),cepMsg=h('div','msg',{role:'alert'}),endBloco=h('div',null,h('h2',{style:'font-size:20px;margin:24px 0 12px'},'Endereço de entrega'));
    f.append(dadosBloco,endBloco);
    function form(v){dadosBloco.textContent='';
      for(const k of CAMPOS){
        const lb=h('label',null,ROT[k]),inp=h('input',{name:k,value:v[k]||'',autocomplete:{nome:'name',email:'email',telefone:'tel'}[k]||'off'});
        if(k==='telefone'){inp.type='tel';inp.inputMode='tel';inp.placeholder='(11) 99999-9999'}
        if(k==='email')inp.type='email';
        lb.append(inp);dadosBloco.append(lb)}}
    /* campos de endereço (só aparecem na entrega) */
    const sv=endRasc||salvosEnd()||{},MAXE={cep:9,rua:100,numero:10,bairro:60,cidade:60,uf:2,complemento:60};
    for(const k of END){
      const lb=h('label',null,ROT[k]),inp=h('input',{name:k,value:sv[k]||'',maxlength:MAXE[k],autocomplete:{cep:'postal-code',rua:'address-line1',cidade:'address-level2',uf:'address-level1'}[k]||'off'});
      if(k==='cep'){inp.inputMode='numeric';inp.placeholder='00000-000';inp.onblur=viacep;inp.addEventListener('input',()=>{cepMsg.textContent='';if(inp.value.replace(/\D/g,'').length===8)viacep()})}
      if(k==='numero')inp.placeholder='Ex.: 1000 (ou s/n)';
      if(k==='uf'){inp.placeholder='SP';inp.style.textTransform='uppercase'}
      lb.append(inp);endBloco.append(lb);if(k==='cep')endBloco.append(cepMsg)}
    async function viacep(){const cep=f.elements.cep.value.replace(/\D/g,'');if(cep.length!==8)return;
      try{const x=await fetch('https://viacep.com.br/ws/'+cep+'/json/'),j=await x.json();
        if(f.elements.cep.value.replace(/\D/g,'')!==cep)return;
        if(j.erro){cepRuim=cep;cepMsg.textContent='CEP não encontrado. Confira os números.';if(tentou)mostraFalta();return}
        cepRuim='';cepMsg.textContent='';
        if(j.logradouro)f.elements.rua.value=j.logradouro;if(j.bairro)f.elements.bairro.value=j.bairro;
        if(j.localidade)f.elements.cidade.value=j.localidade;if(j.uf)f.elements.uf.value=j.uf;
        salvaRasc();if(tentou)mostraFalta()}catch(e){}}
    const endVals=()=>{const o={};for(const k of END)o[k]=f.elements[k].value.trim();return o};
    function resumo(){dadosBloco.textContent='';
      const ed=h('button',{class:'link',type:'button'},'Editar'),es=h('button',{class:'link',type:'button'},'Esquecer meus dados');
      ed.onclick=()=>{form(dados);mostraFalta()};
      es.onclick=()=>{localStorage.removeItem('uf_comprador');localStorage.removeItem('uf_endereco');dados=null;rascunho=null;endRasc=null;for(const k of END)f.elements[k].value='';form({});mostraFalta()};
      dadosBloco.append(h('div','dado',h('b',null,'Seus dados'),h('div',null,dados.nome+' · '+dados.telefone),h('div',null,dados.email),
        h('div',null,ed,es)))}
    if(dados&&!valida(dados))resumo();else form(rascunho||dados||{});
    s2.append(f);
    /* como receber */
    const opR=h('button',{type:'button',class:'opc',role:'radio'},h('span','r'),h('span','ot',h('b',null,'Retirada em Sorocaba')),h('em',null,'Grátis')),
      opE=h('button',{type:'button',class:'opc',role:'radio'},h('span','r'),h('span','ot',h('b',null,'Entrega'),h('small',null,'Frete cotado à parte, pelo WhatsApp')),h('em',null,'A cotar')),
      modoBox=h('div'),resL=h('div');
    function aplicaModo(){
      opR.className='opc'+(modo==='retirada'?' on':'');opE.className='opc'+(modo==='entrega'?' on':'');
      opR.setAttribute('aria-checked',modo==='retirada');opE.setAttribute('aria-checked',modo==='entrega');
      endBloco.hidden=modo!=='entrega';
      modoBox.textContent='';modoBox.append(modo==='entrega'?entregaBox():retiraBox());if(modo!=='entrega')modoBox.append(h('p','nota','Horário a combinar.'));
      resL.textContent='';resL.append(...resumoLinhas(modo));if(tentou)mostraFalta()}
    opR.onclick=()=>{modo='retirada';aplicaModo();salvaRasc()};opE.onclick=()=>{modo='entrega';aplicaModo();salvaRasc()};
    const radios=h('div',{role:'radiogroup','aria-label':'Como quer receber?'},opR,opE);
    f.insertBefore(h('div','blk',h('h2',null,'Como quer receber?'),radios,modoBox),endBloco);
    const rev=h('div','blk',h('h2',null,'Revise seu pedido'));
    for(const i of ESTADO.itens){const mc=enriquece({nome:i.nome,slug:i.slug},0);
      rev.append(h('div','item mini',foto(i.imagem,i.nome),h('div',null,h('div','nome',mc.exib),h('div','marca',i.quantidade+(i.quantidade===1?' unidade':' unidades')),h('div','preco',brl(i.preco_centavos*i.quantidade)))))}
    rev.append(resL);
    const falta=h('div',{class:'nota',id:'falta','aria-live':'polite',style:'text-align:center;margin-top:6px'});
    /* o que falta: [rótulo, campo] */
    function faltas(){
      const g=f.elements&&f.elements.nome?f:null,v=k=>g?g.elements[k].value:((dados||{})[k]||'');
      const d={nome:v('nome'),email:v('email'),telefone:v('telefone')},fl=[],e=valida(d);
      if(d.nome.trim().length<3)fl.push(['nome','nome']);
      if(d.email.trim().length===0||e==='email')fl.push(['e-mail','email']);
      if(d.telefone.replace(/\D/g,'').length===0||e==='telefone')fl.push(['WhatsApp','telefone']);
      if(modo==='entrega'){const ev=endVals(),bad=validaEnd(ev);if(!bad.includes('cep')&&cepRuim&&ev.cep.replace(/\D/g,'')===cepRuim)bad.unshift('cep');for(const k of bad)fl.push([ROTF[k],k])}
      return fl}
    function mostraFalta(){const fl=faltas();falta.textContent=fl.length?'Falta: '+fl.map(x=>x[0]).join(', '):'';return fl}
    f.addEventListener('input',()=>{m.textContent='';if(tentou)mostraFalta()});
    /* guarda o rascunho no aparelho a cada digitação/saída do campo (nunca o aceite dos termos) */
    function salvaRasc(){try{
      if(f.elements.nome){const d={};for(const k of CAMPOS)d[k]=f.elements[k].value.trim();localStorage.setItem('uf_comprador',JSON.stringify(d));dados=d}
      if(f.elements.cep)localStorage.setItem('uf_endereco',JSON.stringify(endVals()));
      localStorage.setItem('uf_modo',modo)}catch(e){}}
    f.addEventListener('input',salvaRasc);f.addEventListener('focusout',salvaRasc);
    aplicaModo();
    s2.append(rev,h('div','pgto',ico('check',20),h('div',null,'Pix ou cartão, na página segura da InfinitePay.')),m,
      h('div','barra-fix',pagar,falta),h('div',{style:'text-align:center;margin-top:8px'},h('button',{class:'link',type:'button',onclick:()=>{location.hash=''}},'Voltar à sacola')),h('div','espaco m'));
    /* aviso dos termos: só aqui a cliente aceita */
    function termosFolha(){
      const ac=h('input',{type:'checkbox',id:'aceite'}),
        go=h('button',{class:'bt bloco go',type:'button',disabled:true},...rot('Continuar para o pagamento')),
        corpo=h('div',null,h('p','ex','Os produtos vêm dos EUA, em poucas unidades, e não fazemos troca nem devolução.'+(modo==='entrega'?' O frete é cotado à parte, pelo WhatsApp.':'')),
          h('label',{class:'aceite',for:'aceite'},ac,h('span',null,'Li e concordo com os ',h('a',{href:'termos.html',target:'_blank',rel:'noopener'},'termos de compra'),'.')));
      const fo=folha('Antes de pagar',corpo,[go]);
      ac.onchange=()=>{go.disabled=!ac.checked};
      go.onclick=()=>{if(!ac.checked)return;if(temVencido()){fo.fechar();m.textContent='Um item da sacola saiu de venda. Volte à sacola e remova-o para continuar.';return}go.disabled=true;go.classList.add('carregando');enviar(fo,go)}}
    async function enviar(fo,go){
      let d=dados;if(f.elements.nome){d={};for(const k of CAMPOS)d[k]=f.elements[k].value.trim()}
      localStorage.setItem('uf_comprador',JSON.stringify(d));dados=d;localStorage.setItem('uf_modo',modo);
      const comp={nome:d.nome,email:d.email,telefone:d.telefone,retirada:modo!=='entrega'};
      if(modo==='entrega'){const a=endVals();localStorage.setItem('uf_endereco',JSON.stringify(a));Object.assign(comp,a)}
      rastro('pagar',{extra:{n:qtdTotal(),total:ESTADO.total}});
      const volta=msg=>{fo.fechar();if(msg){m.textContent=msg;m.scrollIntoView({block:'center'})}};
      try{const x=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({carrinho_id:carrinhoId(),comprador:comp,aceite_termos:true,redirect_url:location.origin+location.pathname.replace(/[^/]*$/,'')+'carrinho.html?obrigado=1'})});
        const j=await x.json().catch(()=>({}));
        if(!j.url){fo.fechar();
          if(j.erro==='carrinho_vazio'){desenha();return}
          if(j.erro==='indisponivel')return volta('Um item acabou de esgotar. Remova-o para continuar.');
          if(j.erro==='limite_pedidos')return volta('Você já abriu vários pagamentos seguidos. Espere uma hora e tente de novo.');
          if(j.erro==='cep_inexistente')return volta('CEP não encontrado. Confira o CEP do endereço.');
          if(j.erro==='endereco_invalido')return volta('Não conseguimos validar o endereço. Confira CEP, rua, número e bairro e tente de novo.');
          if(j.erro==='dados_invalidos'){const el=f.elements[j.campo];if(el)el.focus();return volta('Confira o campo: '+(ROT[j.campo]||'dados').replace(' (opcional)','')+'.')}
          throw 0}
        location.href=j.url;
      }catch(e){volta('Não foi possível iniciar o pagamento. Tente novamente.')}}
    f.onsubmit=ev=>{ev.preventDefault();m.textContent='';tentou=true;
      if(temVencido()){m.textContent='Um item da sacola saiu de venda. Volte à sacola e remova-o para continuar.';return}
      const fl=mostraFalta();
      if(fl.length){const el=f.elements[fl[0][1]];if(el){el.focus();el.scrollIntoView({block:'center'})}return}
      termosFolha()};
    function mostra(){guarda();const e2=etapa2();s1.hidden=e2;s2.hidden=!e2;scrollTo(0,0)}
    window.onhashchange=mostra;s1.hidden=etapa2();s2.hidden=!etapa2();
  }
  await desenha();addEventListener('uf-expirou',desenha);addEventListener('online',()=>{if(FALHOU&&!ESTADO.itens.length)desenha()});
}

function termos(){
  chrome('termos');const R=$('r');R.className='pg';R.textContent='';
  R.append(h('h1',null,'Termos de compra'),h('ul','termos',...['Os produtos são trazidos dos Estados Unidos, em poucas unidades.','Não fazemos troca nem devolução.','Confira o produto na hora da retirada em Sorocaba.','O pagamento é processado pela InfinitePay.',...RETIRADA.split('. ').map(x=>x.replace(/\.?$/,'.'))].map(t=>h('li',null,ico('check',20),h('span',null,t)))),
    h('h2',{id:'privacidade',class:'priv-t'},'Privacidade'),
    h('div','priv-c',...['Registramos, sem identificar você, as páginas e os produtos que abre, as cores que toca, o que coloca e tira da sacola, de onde você chegou (por exemplo, um link do Instagram) e o tipo de aparelho (celular, sistema e navegador).','Não registramos o que você digita (nome, WhatsApp, CEP, busca) nem o seu endereço de IP.','Usamos isso só para entender o que interessa e melhorar a loja.','Os dados ficam no nosso servidor, só a equipe vê e eles são apagados após 90 dias.','Nome, WhatsApp e endereço só são guardados quando você faz um pedido ou uma encomenda, para atender esse pedido.'].map(t=>h('p',null,t))));
  if(location.hash==='#privacidade'){const e=$('privacidade');e&&e.scrollIntoView()}}
