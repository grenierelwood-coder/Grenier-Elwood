const fichiers = new Set(window.mediasDisponibles);
for (const slot of document.querySelectorAll("[data-audio]")) {
  const src = "audio/" + slot.dataset.audio + ".mp3";
  if (!fichiers.has(src)) {
    slot.textContent = "Extrait MP3 à venir";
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
