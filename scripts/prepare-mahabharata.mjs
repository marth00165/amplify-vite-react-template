// Keep the downloadable source byte-for-byte intact; customize only the embedded reader.
import { readFileSync, writeFileSync } from 'node:fs';
const original = readFileSync(new URL('../public/books/Mahabharata-Offline-Book.html', import.meta.url), 'utf8');
const style = `<style>
:root{--paper:#f8f9fc;--ink:#292637;--muted:#625d73;--accent:#52528c;--line:#dcd9e8}
body.dark{--paper:#211d2d;--ink:#eeeaf6;--muted:#beb5d0;--accent:#b8b5f1;--line:#494057}
.toolbar{font-size:14px}.toolbar button,.pill{min-height:44px}aside{font-size:15px}main{width:100%}a{overflow-wrap:anywhere}.chapter-nav{font-size:14px;flex-wrap:wrap}.note{font-size:15px}#reading{font-size:14px}h2,h3,h4{scroll-margin-top:1rem}
@media(max-width:600px){.toolbar .brand{flex-basis:100%}.toolbar{gap:.35rem}html{scroll-padding-top:10rem}main{padding:1.5rem 1.1rem 4rem}h1{font-size:2.5rem}.chapter-nav a{padding:.5rem 0}aside nav{max-height:35vh}}
</style>`;
const script = `<script>
(()=>{
const get=()=>{try{return JSON.parse(localStorage.getItem('maha-position-v1'))}catch{return null}};
document.querySelectorAll('a[href="#contents"]').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('hide-toc');document.getElementById('toggle').setAttribute('aria-expanded','true')}));
const previous=get();const resume=document.getElementById('resume');
if(previous && Number.isFinite(previous.y) && previous.y>0){resume.hidden=false;resume.href='#'+previous.chapter;resume.onclick=e=>{e.preventDefault();window.scrollTo(0,previous.y)}}
let timer;addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(()=>{try{localStorage.setItem('maha-position-v1',JSON.stringify({y:scrollY,chapter:localStorage.getItem('maha-chapter')||'sec-0'}))}catch{}},150)},{passive:true});
const theme=document.getElementById('theme');const sync=()=>theme.setAttribute('aria-pressed',String(document.body.classList.contains('dark')));sync();theme.addEventListener('click',sync);
if(matchMedia('(max-width:850px)').matches){document.body.classList.add('hide-toc');document.getElementById('toggle').setAttribute('aria-expanded','false')}
})();
</script>`;
writeFileSync(new URL('../public/books/mahabharata-reader.html', import.meta.url), original.replace('</head>', style+'</head>').replace('</body>',script+'</body>'));
