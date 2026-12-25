// Poe o visual (style.css) e o carregador dentro das 4 paginas da loja, para a loja nunca abrir sem estilo.
// Rode sempre que mudar style.css, marca.js, fotos.js ou app.js:  node .ferramentas/montar-paginas.mjs
// So conferir, sem gravar:  node .ferramentas/montar-paginas.mjs --confere
// O ?v= de cada arquivo sai do proprio conteudo: mudou o arquivo, muda o endereco. Nao precisa trocar a mao.
import fs from 'fs';import crypto from 'crypto';
const R=new URL('..',import.meta.url).pathname,ler=f=>fs.readFileSync(R+f,'utf8');
const css=ler('style.css').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*\n/g,'\n').trim();
if(/<\/style/i.test(css))throw new Error('style.css tem </style');
const v=f=>f+'?v='+crypto.createHash('sha256').update(ler(f)).digest('hex').slice(0,10);
const JS=['marca.js','fotos.js','app.js'];
/* Carregador: pede os 3 arquivos juntos; o que falhar ou demorar e pedido de novo; se nao vier, aparece o aviso com botao.
   fotos.js e opcional (sem ele a loja usa as fotos originais). */
const carregador=`(function(){
var F=[].map.call(document.querySelectorAll('link[data-js]'),function(l){return l.getAttribute('href')}),
T=[function(){return typeof MARCA!=='undefined'&&typeof LOGOS!=='undefined'},function(){return typeof FOTOS!=='undefined'},function(){return typeof termos==='function'}],
n=[0,0,0],vez=0,foi=false,prontoEm=0,rel=[];
function tem(i){try{return T[i]()}catch(e){return false}}
function pede(i){if(foi||tem(i))return;var s=document.createElement('script'),k=n[i]++,u=F[i],g=vez;
if(k)u+=(u.indexOf('?')<0?'?':'&')+'r='+k+'-'+Date.now().toString(36);
function deNovo(){if(!tem(i)&&g===vez&&k<3)rel.push(setTimeout(function(){pede(i)},[300,1200,3000][k]))}
s.async=true;s.src=u;s.onload=function(){tem(i)?ve():deNovo()};s.onerror=deNovo;document.head.appendChild(s);
rel.push(setTimeout(function(){if(!tem(i)&&g===vez&&n[i]===k+1&&k<3)pede(i)},6000))}
function ve(){if(foi||!tem(0)||!tem(2))return;
if(!tem(1)){if(!prontoEm){prontoEm=Date.now();setTimeout(ve,2500)}if(Date.now()-prontoEm<2400)return}
foi=true;rel.forEach(clearTimeout);var r=document.getElementById('r');r.className='vazio';r.textContent='Carregando...';window[document.body.getAttribute('data-pagina')]()}
function aviso(){if(foi)return;var r=document.getElementById('r'),b=document.createElement('button'),d=document.createElement('div');
r.className='vazio';r.textContent='A loja não terminou de abrir. Confira a internet e tente de novo.';
b.type='button';b.className='bt';b.style.marginTop='16px';b.textContent='Tentar de novo';b.onclick=comeca;d.appendChild(b);r.appendChild(d)}
function comeca(){if(foi)return;vez++;rel.forEach(clearTimeout);rel=[];if(vez>1)document.getElementById('r').textContent='Carregando...';
for(var i=0;i<3;i++){n[i]=vez>1?1:0;pede(i)}rel.push(setTimeout(aviso,vez>1?9000:14000));ve()}
comeca();addEventListener('online',function(){if(!foi)comeca()})})()`;
const topo=`<!--visual:inicio (gerado por .ferramentas/montar-paginas.mjs a partir do style.css)--><style>${css}</style>
${JS.map(f=>`<link rel="preload" as="script" data-js href="${v(f)}">`).join('')}<!--visual:fim--></head>`;
const PG={'index.html':'home','produto.html':'produto','carrinho.html':'sacola','termos.html':'termos'};
let dif=0;
for(const [f,fn] of Object.entries(PG)){const a=ler(f);
  let s=a.replace(/<!--visual:inicio[\s\S]*?<!--visual:fim-->/,'').replace(/<link rel="stylesheet" href="style\.css[^>]*>/,'').replace(/<script src="marca\.js[^>]*><\/script>/,'');
  const i=s.indexOf('</head>');if(i<0)throw new Error(f+' sem </head>');
  s=s.slice(0,i).trimEnd()+'\n'+topo+`<body data-pagina="${fn}">
<main><div id="r" class="vazio">Carregando...</div></main>
<noscript><p class="vazio">Ligue o JavaScript do navegador para ver a loja.</p></noscript>
<script>${carregador}</script></body></html>
`;
  if(s!==a){dif++;if(!process.argv.includes('--confere'))fs.writeFileSync(R+f,s)}}
console.log(process.argv.includes('--confere')?(dif?dif+' pagina(s) desatualizada(s): rode sem --confere':'paginas em dia'):dif+' pagina(s) refeita(s)');
process.exitCode=process.argv.includes('--confere')&&dif?1:0;
