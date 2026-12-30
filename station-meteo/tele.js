// Programme commun aux deux ecrans : tele.html (dedans) et tele-exterieur.html (dehors)
(function(){
// Dehors, la page donne LIEU={nom,lat,lon} et la meteo vient d'Open-Meteo. Dedans, c'est la station.
var LIEU=window.LIEU||null, meteo='', ciel='', soleil=null;
var CANAL='3632753', H=36e5, J=24*H, NB='\u00a0', points=[], ancien=[], gardes=[], erreur='', decal=0, ouvert=Date.now(), noir=false, actif=false, leger=false, decor='', minuteur=0;
// ?heure=13 dans l'adresse montre le decor de 13 h
var essai=/[?&]heure=([\d.]+)/.exec(location.search);essai=essai?parseFloat(essai[1]):null;
try{noir=localStorage.getItem('tele-noir')==='1'}catch(e){}
// ?temps=pluie montre un temps : nuages, couvert, pluie, forte, neige, orage, brouillard
var essaiTemps=/[?&]temps=(\w+)/.exec(location.search);essaiTemps=essaiTemps?essaiTemps[1]:null;
var PAYSAGE=[
'<div id="etoiles" class="nuitseul"></div>',
'<div id="filante-c" class="nuitseul" style="left:0;top:0"><div id="filante" style="position:absolute"></div><div id="filante2" style="position:absolute"></div></div>',
'<div id="soleil" class="jourseul">',
'<svg id="rayons" viewBox="0 0 200 200"><g stroke="#ffd43b" stroke-width="7" stroke-linecap="round" opacity=".75"><path d="M100 14V30M100 170V186M14 100H30M170 100H186M39 39 50.5 50.5M149.5 149.5 161 161M161 39 149.5 50.5M50.5 149.5 39 161"/></g></svg>',
'<svg class="halo" viewBox="0 0 200 200"><circle cx="100" cy="100" r="64" fill="#fff3b8" opacity=".4"/></svg>',
'<svg viewBox="0 0 200 200"><circle id="disque" cx="100" cy="100" r="50" fill="#ffd43b"/></svg></div>',
'<div id="lune" class="nuitseul">',
'<svg class="halo" viewBox="0 0 200 200"><circle cx="100" cy="100" r="82" fill="#f4f1dc" opacity=".06"/><circle cx="100" cy="100" r="65" fill="#f4f1dc" opacity=".09"/></svg>',
'<svg viewBox="0 0 200 200"><defs>',
'<radialGradient id="ml" cx=".42" cy=".38" r=".66"><stop offset="0" stop-color="#fffdf0"/><stop offset=".6" stop-color="#ebe6d2"/><stop offset="1" stop-color="#bdb69d"/></radialGradient>',
'<clipPath id="mc"><circle cx="100" cy="100" r="50"/></clipPath></defs>',
'<g clip-path="url(#mc)"><g transform="rotate(-14 100 100)">',
'<path d="M50 50H150V150H50z" fill="url(#ml)"/>',
'<g fill="#a9a48f" opacity=".62">',
'<path d="M66 68C74 56 92 56 97 66C101 76 93 87 81 87C69 88 60 79 66 68z"/>',
'<path d="M100 68C106 62 117 64 119 72C120 80 112 86 105 83C99 80 96 73 100 68z"/>',
'<path d="M112 84C121 79 132 84 132 93C132 102 121 105 114 100C107 96 106 88 112 84z"/>',
'<path d="M131 72C136 69 142 73 142 79C141 85 134 86 131 82C128 79 128 74 131 72z"/>',
'<path d="M129 99C136 97 142 103 140 111C137 118 129 116 127 110C125 106 125 101 129 99z"/>',
'<path d="M54 84C60 80 67 88 72 95C80 101 84 110 78 118C70 124 60 116 55 107C50 99 49 88 54 84z"/>',
'<path d="M85 114C93 110 101 114 100 121C99 128 89 130 84 125C80 121 81 116 85 114z"/></g>',
'<g stroke="#fffef4" stroke-width=".9" stroke-linecap="round" opacity=".55"><path d="M104 137 92 108M104 137 112 104M104 137 128 118M104 137 76 126M104 137 84 143M104 137 126 140"/><path d="M80 97 71 91M80 97 89 93M80 97 78 107M80 97 88 103"/></g>',
'<g fill="#c9c3ab"><circle cx="104" cy="137" r="4.6"/><circle cx="80" cy="97" r="3.4"/><circle cx="68" cy="99" r="2.2"/><circle cx="118" cy="126" r="3.4"/><circle cx="127" cy="131" r="2.6"/><circle cx="110" cy="120" r="2.4"/><circle cx="92" cy="139" r="2.8"/><circle cx="88" cy="59" r="2.6"/><circle cx="112" cy="56" r="2.4"/><circle cx="124" cy="62" r="2"/><circle cx="101" cy="97" r="1.8"/><circle cx="116" cy="112" r="1.7"/><circle cx="72" cy="131" r="2.4"/><circle cx="136" cy="123" r="2"/></g>',
'<g fill="none" stroke="#8d8873" stroke-width="1" stroke-linecap="round"><path d="M100.5 134.5A4.6 4.6 0 0 1 107 133.5M77.3 95A3.4 3.4 0 0 1 82 94.3M115.2 124A3.4 3.4 0 0 1 120 123.3M89.8 137.2A2.8 2.8 0 0 1 93.6 136.7M86 57.4A2.6 2.6 0 0 1 89.5 57M125 129.4A2.6 2.6 0 0 1 128.5 128.9"/></g>',
'<g fill="none" stroke="#fffef4" stroke-width="1" stroke-linecap="round"><path d="M101 140.4A4.6 4.6 0 0 0 107.8 139.5M78.5 99.9A3.4 3.4 0 0 0 82.8 98.9M116.7 129A3.4 3.4 0 0 0 121 127.7M91 141.5A2.8 2.8 0 0 0 94.4 140.4M87 61.3A2.6 2.6 0 0 0 90 60.5"/></g></g>',
'<g id="ombre" fill="#0b1730"></g></g></svg></div>',
'<div class="soirseul" style="left:0;top:0"><div id="lueur" style="position:absolute"></div></div>',
'<div id="nuages"></div>',
'<div class="soirseul" style="left:0;top:0"><div id="vol" style="position:absolute"></div>',
'<div id="ballon" style="position:absolute"><svg viewBox="0 0 130 190"><path d="M65 4C104 4 124 32 124 62C124 94 96 112 82 136H48C34 112 6 94 6 62C6 32 26 4 65 4z" fill="#e4572e"/><path d="M65 4C84 4 95 32 95 62C95 94 82 114 76 136H54C48 114 35 94 35 62C35 32 46 4 65 4z" fill="#ffe3a3"/><path d="M65 4C71 4 77 32 77 62C77 94 72 114 69 136H61C58 114 53 94 53 62C53 32 59 4 65 4z" fill="#e4572e"/><path d="M65 4C104 4 124 32 124 62C124 94 96 112 82 136H72C98 98 100 34 65 4z" fill="#7a1f2b" opacity=".22"/><path d="M50 136 55 160M80 136 75 160" stroke="#5a3a28" stroke-width="2"/><path d="M52 160H78V176Q78 182 72 182H58Q52 182 52 176z" fill="#8c5a35"/><path d="M52 160H78V165H52z" fill="#6b4226"/></svg></div></div>',
'<div id="oiseaux-c" class="jourseul" style="left:0;top:0"><div id="oiseaux" style="position:absolute">',
'<svg viewBox="0 0 60 30" style="left:0;top:2rem;width:3rem"><path d="M4 8Q18 2 30 18Q42 2 56 8"/></svg>',
'<svg viewBox="0 0 60 30" style="left:3.6rem;top:.4rem;width:2.4rem;animation-delay:-.3s"><path d="M4 8Q18 2 30 18Q42 2 56 8"/></svg>',
'<svg viewBox="0 0 60 30" style="left:4.4rem;top:3.6rem;width:2.1rem;animation-delay:-.6s"><path d="M4 8Q18 2 30 18Q42 2 56 8"/></svg></div></div>',
'<svg id="collines" viewBox="0 0 1600 616" aria-hidden="true">',
'<path class="h1" d="M-900 520Q-100 440 360 505T1000 470T1700 480T2500 500V640H-900z"/>',
'<path class="h2" d="M-900 560Q250 480 640 550T1300 505T2500 530V640H-900z"/>',
'<path class="h3" d="M-900 600Q500 530 900 582T1600 555T2500 580V640H-900z"/></svg>',
'<div class="arbre a1" style="left:46rem;top:26.6rem"><svg viewBox="0 0 120 180"><path class="tronc" d="M54 100H66V180H54z"/><path class="feuille" d="M60 8C96 8 108 44 100 72C114 104 92 130 60 130S6 104 20 72C12 44 24 8 60 8z"/><path class="ombre" d="M60 8C96 8 108 44 100 72C114 104 92 130 60 130C84 104 84 40 60 8z"/></svg></div>',
'<div class="arbre a2" style="left:51.2rem;top:29.4rem;width:4.4rem;height:6.6rem;animation-delay:-3s"><svg viewBox="0 0 120 180"><path class="tronc" d="M54 100H66V180H54z"/><path class="feuille" d="M60 8C96 8 108 44 100 72C114 104 92 130 60 130S6 104 20 72C12 44 24 8 60 8z"/><path class="ombre" d="M60 8C96 8 108 44 100 72C114 104 92 130 60 130C84 104 84 40 60 8z"/></svg></div>',
'<div class="arbre a3" style="left:40.6rem;top:28.2rem;width:4.8rem;height:7.2rem;animation-delay:-5s"><svg viewBox="0 0 120 180"><path class="tronc" d="M54 130H66V180H54z"/><path class="feuille" d="M60 4 88 58H76L100 100H84L110 146H10L36 100H20L44 58H32z"/><path class="ombre" d="M60 4 88 58H76L100 100H84L110 146H60z"/></svg></div>',
'<div class="brume" style="top:27rem"></div><div class="brume" style="top:31rem;animation-delay:-20s;animation-duration:64s"></div>',
'<div id="poussieres" class="soirseul"></div>',
'<div id="lucioles" class="nuitseul"></div>'
].join('');
var M=[{k:'t',f:'field1',u:'°C',d:1,c:'#e05a22',min:2},{k:'h',f:'field2',u:'%',d:0,c:'#3585da',min:10},{k:'p',f:'field3',u:'hPa',d:1,c:'#8a66de',min:4}];
var JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'], MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function $(i){return document.getElementById(i)}
function nb(v,d){return v.toFixed(d).replace('.',',').replace('-','\u2212').replace(/(\d)(\d{3})(?=,|$)/,'$1'+NB+'$2')}
function hm(t){var d=new Date(t);return d.getHours()+NB+'h'+NB+('0'+d.getMinutes()).slice(-2)}
function dernier(k,avant,apres){for(var i=points.length-1;i>=0;i--){var e=points[i];if(e.x<apres)break;if(e.x<=avant&&e[k]!==null)return e[k]}return null}

function heures(x){var d=new Date(x);return d.getHours()+d.getMinutes()/60}
function horloge(){
  var d=new Date(), h=d.getHours(), m=d.getMonth();
  $('heure').textContent=('0'+h).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
  $('date').textContent=JOURS[d.getDay()]+' '+d.getDate()+' '+MOIS[m];
  // Lever et coucher du soleil approximatifs, selon le mois
  var lever=[8.2,7.7,6.9,6.9,6.2,6,6.2,6.7,7.3,7.9,7.6,8.1][m], coucher=[17.5,18.2,18.9,20.5,21.1,21.5,21.3,20.7,19.7,18.8,17.3,17.1][m];
  if(soleil){lever=heures(soleil[0]);coucher=heures(soleil[1])}
  var t=essai===null?h+d.getMinutes()/60:essai, jour=t>=lever-.3&&t<coucher+.3, doux=jour&&(t<lever+.7||t>coucher-.8);
  decor=noir?'nuit noir':!jour?'nuit':doux?'soir':'';
  // Matin et soir, le soleil descend derriere les collines (ou en sort)
  var bas=!doux?0:t<12?(lever+.7-t):(t-coucher+.8);
  $('soleil').style.transform=decor==='soir'?'translate(-17.5rem,'+(9+Math.min(1,bas)*13).toFixed(1)+'rem) scale(1.45)':'';
  lune();habiller();
}
// Dessine l'ombre de la vraie phase de la lune (hemisphere nord)
function lune(){
  var p=((Date.now()-Date.UTC(2000,0,6,18,14))/864e5/29.530589)%1, croit=p<.5, q=croit?p:1-p, s='';
  for(var i=0;i<3;i++){
    var c=Math.cos(2*Math.PI*q)-(i-1)*.05;c=Math.max(-1,Math.min(1,c));
    s+='<path opacity=".5" d="M100 49A51 51 0 0 0 100 151A'+Math.max(.01,Math.abs(c)*51).toFixed(2)+' 51 0 0 '+(c>0?0:1)+' 100 49z"/>';
  }
  $('ombre').setAttribute('transform',croit?'':'translate(200 0) scale(-1 1)');
  if($('ombre').innerHTML!==s)$('ombre').innerHTML=s;
}
function habiller(){document.body.className=(LIEU?'dehors ':'dedans ')+decor+' '+meteo+(actif?' actif':'')+(leger?' leger':'')}
// Le bouton apparait quand on bouge la souris ou qu'on touche la telecommande
function reveiller(){actif=true;habiller();clearTimeout(minuteur);minuteur=setTimeout(function(){actif=false;habiller()},8e3)}
function changerMode(){
  noir=!noir;try{localStorage.setItem('tele-noir',noir?'1':'')}catch(e){}
  $('mode').textContent=noir?'Version couleur':'Version noire';horloge();reveiller();
}
function nuage(y,l,o,d,a){return '<svg viewBox="0 0 150 80" style="top:'+y+'rem;width:'+l+'rem;opacity:'+o+';animation-duration:'+d+'s;animation-delay:'+a+'s"><path d="M30 76a30 30 0 0 1 7-59 46 46 0 0 1 66-2 37 37 0 0 1 30 23 19 19 0 0 1-4 38z"/></svg>'}
function dehors(){
  var i, j, k, s='';
  for(i=0;i<9;i++)s+=nuage([-3,1,-5,4,-2,7,0,-4,3][i],[30,22,34,18,26,14,24,30,20][i],[.8,.7,.85,.6,.75,.55,.7,.8,.6][i],170+i*17,-(i*41+9));
  $('nuages2').innerHTML=s;
  // Deux couches qui descendent en boucle : la moitie du haut est la copie de celle du bas
  for(k=0;k<2;k++){s='';
    for(i=0;i<46;i++)for(j=0;j<2;j++){var x=(i*(k?29.3:37.7)%100).toFixed(1), y=(i*i*(k?2.3:3.7)%36+j*38.5);s+='<path d="M'+x+' '+y.toFixed(1)+'l-.35 '+(k?1.5:2.3)+'"/>'}
    $('pluie').innerHTML+='<svg viewBox="0 0 100 77">'+s+'</svg>';s='';
    for(i=0;i<40;i++)for(j=0;j<2;j++)s+='<circle cx="'+(i*(k?31.7:23.9)%100).toFixed(1)+'" cy="'+(i*i*(k?1.9:3.1)%37+.7+j*38.5).toFixed(1)+'" r="'+[.22,.32,.42][i%3]+'"/>';
    $('neige').innerHTML+='<svg viewBox="0 0 100 77">'+s+'</svg>';
  }
}
function dedans(){
  var s='',i;for(i=0;i<9;i++)s+='<i style="left:'+(56+i*3.7)+'rem;top:'+(18+i*i*1.7%16).toFixed(1)+'rem;animation-delay:-'+(i*2.9%16).toFixed(1)+'s"></i>';
  $('grains').innerHTML=s;
}
function decorer(){
  $('paysage').innerHTML=PAYSAGE;
  if(LIEU)dehors();else dedans();
  var i,s='',N=[[9,5.2,10],[24,3.1,-90],[15,9.5,-140],[7,1.5,-40]];
  for(i=0;i<N.length;i++)s+='<svg viewBox="0 0 150 80" style="top:'+(N[i][1]-1)+'rem;width:'+N[i][0]+'rem;opacity:'+[.85,.95,.7,.6][i]+';animation-duration:'+[190,240,160,210][i]+'s;animation-delay:'+(N[i][2]-60)+'s"><path d="M30 76a30 30 0 0 1 7-59 46 46 0 0 1 66-2 37 37 0 0 1 30 23 19 19 0 0 1-4 38z"/></svg>';
  $('nuages').innerHTML=s;s='';
  for(i=0;i<46;i++){var g=[.24,.34,.46][i%3];s+='<i style="left:'+(i*37.7%98+1).toFixed(1)+'rem;top:'+(i*i*3.7%28+1).toFixed(1)+'rem;width:'+g+'rem;height:'+g+'rem;animation-delay:-'+(i*1.7%5).toFixed(1)+'s;animation-duration:'+(1.8+i%5*.7).toFixed(1)+'s"></i>'}
  var E=[[31,1.5,1.9],[49,8.5,2.3],[54,2,1.6],[73,7,2],[76,17,1.5],[96,17,2.1],[51.5,20,1.5],[2,8.8,1.6],[43,12,1.3]];
  for(i=0;i<E.length;i++)s+='<svg viewBox="0 0 40 40" style="left:'+E[i][0]+'rem;top:'+E[i][1]+'rem;width:'+E[i][2]+'rem;height:'+E[i][2]+'rem;animation-delay:-'+(i*1.3).toFixed(1)+'s;animation-duration:'+(3+i%4*.8).toFixed(1)+'s"><path d="M20 0 23 17 40 20 23 23 20 40 17 23 0 20 17 17z"/></svg>';
  $('etoiles').innerHTML=s;s='';
  for(i=0;i<9;i++)s+='<i style="left:'+(6+i*9.3)+'rem;top:'+(33+i*i*1.9%4)+'rem;animation-delay:-'+(i*3.1%11)+'s;animation-duration:'+(9+i%4*2)+'s"></i>';
  $('lucioles').innerHTML=s;s='';
  for(i=0;i<16;i++)s+='<i style="left:'+(i*23.3%96+1).toFixed(1)+'rem;top:'+(27+i*i*1.7%10).toFixed(1)+'rem;animation-delay:-'+(i*2.3%14).toFixed(1)+'s;animation-duration:'+(11+i%5*2)+'s"></i>';
  $('poussieres').innerHTML=s;s='';
  for(i=0;i<9;i++){var k=i-4;s+='<svg viewBox="0 0 60 30" style="left:'+Math.abs(k)*2.1+'rem;top:'+(4+k*.9).toFixed(1)+'rem;animation-delay:-'+(i*.23).toFixed(2)+'s"><path d="M4 8Q18 2 30 18Q42 2 56 8"/></svg>'}
  $('vol').innerHTML=s;
}
// Ecart avec la meme heure hier, a 30 min pres
function ecartHier(fin,t){
  var but=fin.x-J, mieux=null, i, e;
  for(i=0;i<points.length;i++){e=points[i];if(e.t!==null&&Math.abs(e.x-but)<=18e5&&(!mieux||Math.abs(e.x-but)<Math.abs(mieux.x-but)))mieux=e}
  return mieux?t-mieux.t:null;
}
function records(){
  var a=gardes.concat(ancien,points), hi=null, lo=null, i, e;
  for(i=0;i<a.length;i++){e=a[i];if(e.t===null)continue;if(!hi||e.t>hi.t)hi=e;if(!lo||e.t<lo.t)lo=e}
  function jour(x){var d=new Date(x);return d.toDateString()===new Date().toDateString()?'aujourd’hui':'le '+d.getDate()+'/'+(d.getMonth()+1)}
  if(hi){$('rmax').textContent=nb(hi.t,1)+NB+'°C';$('dmax').textContent=jour(hi.x);$('rmin').textContent=nb(lo.t,1)+NB+'°C';$('dmin').textContent=jour(lo.x)}
}
function afficher(){
  var fin=points[points.length-1], E=$('etat');
  if(!fin){E.className='vieux';E.textContent=erreur||'Aucune mesure reçue';return}
  var t=dernier('t',fin.x,fin.x-9e5), h=dernier('h',fin.x,fin.x-9e5), p=dernier('p',fin.x,fin.x-9e5);
  $('temp').innerHTML=t===null?'–':nb(t,1)+'<span>°C</span>';
  $('hum').textContent=h===null?'–':nb(h,0)+NB+'%';
  $('pres').textContent=p===null?'–':nb(p,0)+NB+'hPa';
  var a=dernier('p',fin.x-3*H,fin.x-4*H);
  $('tend').textContent=p===null||a===null?'':p-a>1?'en hausse':p-a<-1?'en baisse':'stable';
  var age=Date.now()-fin.x, vieux=age>(LIEU?90:25)*6e4;
  var ec=t===null?null:ecartHier(fin,t);
  $('titre').textContent=vieux?'Dernière mesure':(LIEU?'Dehors':'Dedans')+(ec===null?'':Math.abs(ec)<.5?', comme hier':', '+nb(Math.abs(ec),1)+NB+'°C de '+(ec>0?'plus':'moins')+' qu’hier');
  E.className=vieux||erreur?'vieux':'';
  var j=new Date(fin.x), auj=j.toDateString()===new Date().toDateString();
  E.textContent=erreur||(vieux?(LIEU?'La météo n’arrive plus depuis ':'La station n’envoie plus depuis ')+(auj?'':'le '+j.getDate()+' '+MOIS[j.getMonth()]+' à ')+hm(fin.x):ciel);
}
function tracer(m){
  var svg=$('g'+m.k), box=svg.getBoundingClientRect(), W=box.width, Ht=box.height, r=W/21, x1=Date.now(), x0=x1-J, pts=[], i, s='';
  for(i=0;i<points.length;i++)if(points[i].x>=x0&&points[i][m.k]!==null)pts.push(points[i]);
  if(!pts.length){$('m'+m.k).textContent='Aucune mesure en 24 h';svg.innerHTML='';return}
  var lo=1/0, hi=-1/0;for(i=0;i<pts.length;i++){lo=Math.min(lo,pts[i][m.k]);hi=Math.max(hi,pts[i][m.k])}
  $('m'+m.k).textContent=nb(lo,m.d)+' à '+nb(hi,m.d)+NB+m.u;
  var marge=Math.max(m.min-(hi-lo),(hi-lo)*.15)/2, y0=lo-marge, y1=hi+marge, bas=Ht-2.3*r, haut=.4*r;
  function X(t){return (t-x0)/J*W} function Y(v){return haut+(y1-v)/(y1-y0)*(bas-haut)}
  s+='<line x1="0" x2="'+W+'" y1="'+bas+'" y2="'+bas+'" stroke-width="'+(.12*r)+'"/>';
  var d=new Date(x0);d.setMinutes(0,0,0);
  for(i=0;i<26;i++){d.setHours(d.getHours()+1);if(+d>x1)break;if(d.getHours()%6)continue;var x=X(+d);if(x<1.8*r||x>W-1.8*r)continue;
    s+='<text x="'+x+'" y="'+(Ht-.4*r)+'" text-anchor="middle">'+d.getHours()+' h</text>'}
  // Un trou dans les mesures coupe la courbe
  var bout=[], trou=(LIEU?90:30)*6e4;
  function fermer(){
    if(!bout.length)return;
    if(bout.length===1){s+='<circle cx="'+X(bout[0].x)+'" cy="'+Y(bout[0][m.k])+'" r="'+(.35*r)+'" fill="'+m.c+'"/>'}
    else{var l=[];for(var q=0;q<bout.length;q++)l.push(X(bout[q].x).toFixed(1)+' '+Y(bout[q][m.k]).toFixed(1));l=l.join('L');
      s+='<path d="M'+l+'L'+X(bout[bout.length-1].x)+' '+bas+'L'+X(bout[0].x)+' '+bas+'z" fill="'+m.c+'" opacity=".18"/><path d="M'+l+'" fill="none" stroke="'+m.c+'" stroke-width="'+(.32*r)+'" stroke-linejoin="round" stroke-linecap="round"/>'}
    bout=[];
  }
  for(i=0;i<pts.length;i++){if(bout.length&&pts[i].x-bout[bout.length-1].x>trou)fermer();bout.push(pts[i])}
  fermer();
  var z=pts[pts.length-1];s+='<circle class="bout" cx="'+X(z.x)+'" cy="'+Y(z[m.k])+'" r="'+(.6*r)+'" fill="'+m.c+'"/>';
  svg.innerHTML=s;
}
function tout(){afficher();records();for(var i=0;i<M.length;i++)tracer(M[i])}
function lire(quoi,bien,rate){
  var q=new XMLHttpRequest();
  q.open('GET','https://api.thingspeak.com/channels/'+CANAL+'/feeds.json?'+quoi+'&_='+Date.now());
  q.timeout=2e4;
  q.onload=function(){
    var j=null, liste=[];try{j=JSON.parse(q.responseText)}catch(e){}
    if(q.status!==200||!j||!j.feeds)return rate('ThingSpeak ne répond pas bien');
    for(var i=0;i<j.feeds.length;i++){var e=j.feeds[i], o={x:Date.parse(e.created_at)};
      for(var n=0;n<M.length;n++){var v=parseFloat(e[M[n].f]);o[M[n].k]=isFinite(v)?v:null}
      // 0 % d'humidité = lecture ratée du DHT11
      if(o.h!==null&&o.h<=0)o.h=null;
      liste.push(o)}
    bien(liste);
  };
  q.onerror=q.ontimeout=function(){rate('Pas de connexion internet')};
  q.send();
}
// Codes meteo WMO : texte affiche et decor
var TEMPS={0:['Ciel dégagé',''],1:['Ciel presque dégagé',''],2:['Quelques nuages','nuages'],3:['Ciel couvert','couvert'],45:['Brouillard','couvert brouillard'],48:['Brouillard givrant','couvert brouillard'],
51:['Bruine','couvert pluie'],53:['Bruine','couvert pluie'],55:['Forte bruine','couvert pluie'],56:['Bruine verglaçante','couvert pluie'],57:['Bruine verglaçante','couvert pluie'],
61:['Pluie faible','couvert pluie'],63:['Pluie','couvert pluie'],65:['Forte pluie','couvert pluie forte'],66:['Pluie verglaçante','couvert pluie'],67:['Pluie verglaçante','couvert pluie forte'],
71:['Neige faible','couvert neige'],73:['Neige','couvert neige'],75:['Forte neige','couvert neige'],77:['Neige en grains','couvert neige'],80:['Averses','couvert pluie'],81:['Averses','couvert pluie'],82:['Fortes averses','couvert pluie forte'],
85:['Averses de neige','couvert neige'],86:['Averses de neige','couvert neige'],95:['Orage','couvert pluie forte orage'],96:['Orage et grêle','couvert pluie forte orage'],99:['Orage et grêle','couvert pluie forte orage']};
var CODES={nuages:2,couvert:3,brouillard:45,pluie:63,forte:65,neige:73,orage:95};
function chargerDehors(){
  var q=new XMLHttpRequest();
  function rate(m){erreur=m;tout()}
  q.open('GET','https://api.open-meteo.com/v1/forecast?latitude='+LIEU.lat+'&longitude='+LIEU.lon+'&current=temperature_2m,relative_humidity_2m,pressure_msl,weather_code,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m,pressure_msl&daily=sunrise,sunset&past_days=92&forecast_days=1&timeformat=unixtime&timezone=auto');
  q.timeout=2e4;
  q.onload=function(){
    var j=null, l=[], i;try{j=JSON.parse(q.responseText)}catch(e){}
    if(q.status!==200||!j||!j.current||!j.hourly)return rate('La météo ne répond pas bien');
    var c=j.current, h=j.hourly, x=c.time*1e3;
    // Les heures a venir sont des previsions : on ne garde que le passe
    for(i=0;i<h.time.length;i++)if(h.time[i]*1e3<x)l.push({x:h.time[i]*1e3,t:h.temperature_2m[i],h:h.relative_humidity_2m[i],p:h.pressure_msl[i]});
    l.push({x:x,t:c.temperature_2m,h:c.relative_humidity_2m,p:c.pressure_msl});
    i=j.daily.sunrise.length-1;soleil=[j.daily.sunrise[i]*1e3,j.daily.sunset[i]*1e3];
    var T=TEMPS[essaiTemps?CODES[essaiTemps]:c.weather_code]||['',''];
    ciel=T[0];meteo=T[1];
    // L'helice tourne plus vite quand il y a du vent
    $('helice').style.animationDuration=Math.max(.6,Math.min(6,24/Math.max(1,c.wind_speed_10m))).toFixed(1)+'s';
    erreur='';points=l;horloge();tout();
  };
  q.onerror=q.ontimeout=function(){rate('Pas de connexion internet')};
  q.send();
}
function charger(){lire('results=1500',function(l){erreur='';points=l;tout()},function(m){erreur=m;tout()})}
// Les derniers jours (ThingSpeak limite la durée), puis les records enregistres par alertes.py
function chargerHistorique(){
  lire('days=30&average=10',function(l){ancien=l;records()},function(){});
  var q=new XMLHttpRequest();
  q.open('GET','https://raw.githubusercontent.com/noebouisson/noebouisson.github.io/main/station-meteo/records.json?_='+Date.now());
  q.onload=function(){try{var j=JSON.parse(q.responseText);gardes=[{x:Date.parse(j.max.x),t:j.max.t},{x:Date.parse(j.min.x),t:j.min.t}];records()}catch(e){}};
  q.send();
}
decorer();$('mode').textContent=noir?'Version couleur':'Version noire';
$('mode').onclick=changerMode;
// Fleches de la telecommande : passe d'un bouton a l'autre
$('mode').onkeydown=$('autre').onkeydown=function(e){if(e.keyCode>36&&e.keyCode<41){$(this.id==='mode'?'autre':'mode').focus();e.preventDefault()}};
$('mode').focus();
document.onmousemove=document.onkeydown=document.ontouchstart=reveiller;reveiller();
horloge();setInterval(horloge,5e3);
// Compte les images par seconde : trop peu, on allege les animations
setTimeout(function(){
  if(document.hidden||!window.requestAnimationFrame)return;
  var n=0, debut=Date.now();
  (function image(){n++;if(Date.now()-debut<4e3)return requestAnimationFrame(image);if(!document.hidden&&n/4<18){leger=true;habiller()}})();
},8e3);
if(!LIEU){chargerHistorique();setInterval(chargerHistorique,H)}
var tours=0;
function actualiser(){if(!LIEU)charger();else if(tours++%10===0||erreur)chargerDehors()}
actualiser();setInterval(function(){
  actualiser();
  // Bouge de quelques pixels pour ne pas marquer la dalle
  decal=(decal+1)%8;$('infos').style.left=[0,2,4,6,8,6,4,2][decal]+'px';
  if(!erreur&&points.length&&Date.now()-ouvert>12*H)location.reload();
},6e4);
window.onresize=tout;
// Demande à l'écran de rester allumé, si la télé sait le faire
function rester(){if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen')['catch'](function(){})}
rester();document.addEventListener('visibilitychange',rester);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(tout);
})();
