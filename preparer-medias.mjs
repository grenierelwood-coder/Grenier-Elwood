import { existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = new URL("./", import.meta.url);
const candidates = [
  "audio/a-call-we-must-share.mp3",
  "audio/claire-obscure.mp3",
  "audio/le-parfum-de-la-vie.mp3",
  "audio/la-beer-road.mp3",
  "audio/cap-a-louest.mp3",
  "audio/le-laride-de-judicael.mp3",
  "concerts/extrait-1.mp4",
  "concerts/extrait-2.mp4",
  "concerts/extrait-3.mp4",
  "concerts/extrait-4.mp4",
  "concerts/extrait-5.mp4",
  "concerts/extrait-6.mp4"
];
const present = candidates.filter(path => existsSync(fileURLToPath(new URL(path, root))));
writeFileSync(new URL("medias.js", root), "window.mediasDisponibles = " + JSON.stringify(present) + ";\n");
