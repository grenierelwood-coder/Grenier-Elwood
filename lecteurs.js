const fichiers = new Set(window.mediasDisponibles);
for (const slot of document.querySelectorAll("[data-audio]")) {
  const src = "audio/" + slot.dataset.audio + ".mp3";
  if (!fichiers.has(src)) {
    slot.hidden = true;
    continue;
  }
  const player = document.createElement("audio");
  player.controls = true;
  player.preload = "none";
  player.src = src;
  player.setAttribute("aria-label", slot.getAttribute("aria-label"));
  slot.append(player);
}
const concerts = document.getElementById("concerts");
const titres = ["Perros-Guirec · It’s Not Unusual", "Perros-Guirec · I Feel Good", "Perros-Guirec · Get Lucky", "Perros-Guirec · Tri Martolod", "Paris · Charly Charly", "Extrait de concert"];
if (concerts) titres.forEach((titre, index) => {
  const src = "concerts/extrait-" + (index + 1) + ".mp4";
  if (!fichiers.has(src)) return;
  const item = document.createElement("figure");
  const clip = document.createElement("video");
  clip.controls = true;
  clip.preload = "none";
  clip.src = src;
  if (index < 5) clip.poster = src.replace(".mp4", ".jpg");
  const caption = document.createElement("figcaption");
  caption.textContent = titre;
  item.append(clip, caption);
  concerts.append(item);
});

document.addEventListener("play", event => {
  if (!(event.target instanceof HTMLMediaElement)) return;
  for (const media of document.querySelectorAll("audio, video")) {
    if (media !== event.target && !media.paused) media.pause();
  }
}, true);

const deck=document.createElement('dialog');
deck.setAttribute('aria-label','Écouter sur Apple Music');
deck.innerHTML='<form method="dialog"><button aria-label="Fermer le lecteur">×</button></form><p class="label">Apple Music</p><h2></h2><div></div><a target="_blank" rel="noopener noreferrer">Ouvrir sur Apple Music</a>';
document.body.append(deck);
deck.onclose=()=>deck.querySelector('div').replaceChildren();
for(const link of document.querySelectorAll('a.play')){
 link.addEventListener('click',e=>{
  if(!deck.showModal||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();
  document.querySelectorAll('audio,video').forEach(m=>m.pause());
  const frame=document.createElement('iframe');
  frame.title=link.dataset.title;
  frame.src=link.href.replace('https://music.apple.com/','https://embed.music.apple.com/');
  frame.allow='autoplay; encrypted-media';
  deck.querySelector('div').replaceChildren(frame);
  deck.querySelector('h2').textContent=frame.title;
  deck.querySelector('a').href=link.href;
  deck.showModal();
 });
}

for(const group of document.querySelectorAll('main .chips')){
 const keys=[...group.querySelectorAll('a')];
 const sections=keys.map(a=>document.getElementById(a.hash.split('!').pop().replace(/^#/,'')));
 if(sections.every(Boolean)){
  const refresh=()=>keys.forEach((key,i)=>{
   const marked=location.hash.split('!').pop().replace(/^#/,'')===sections[i].id;
   key.classList.toggle('active',marked);
   if(marked)key.setAttribute('aria-current','location');else key.removeAttribute('aria-current');
  });
  refresh();
  if(location.protocol!=='file:')window.addEventListener('hashchange',refresh);
 }
}
