// 6 Stufen × 3–4 liebevolle Tangram-Figuren (20 Figuren gesamt)
// Jede Figur wird mathematisch exakt aus den 5 kanonischen Tangram-Formen aufgebaut.

import { S, HS, placeVertex, getWorldVertices, normalizePuzzlePieces } from './shapes.js';

// Hilfsfunktion: Welt-Koordinate einer Ecke eines bereits platzierten Teils abrufen
function vtx(piece, idx) {
  return getWorldVertices(piece.type, piece.x, piece.y, piece.rot, piece.flip)[idx];
}

// Hilfsfunktion: Platziert ein Teil mit lokaler Ecke `myIdx` exakt auf Punkt [px, py]
function at(type, rot, flip, myIdx, pt) {
  return placeVertex(type, rot, flip, myIdx, pt[0], pt[1]);
}

// --- STUFE 1: Erste Formen (3–4 Teile, klare Hilfslinien) ---

function buildHaeuschen() {
  // Quadrat als Hauswand, mittleres Dreieck als Dach, kleines Dreieck als Anbau/Garten-Dach
  const sq = { type: 'sq', x: 0, y: 0, rot: 0, flip: 1 }; // [-HS..HS, -HS..HS]
  // Dach: triM rot=0, Hypotenuse (2S) sitzt genau auf y = -HS, zentriert bei x = 0
  const roof = { type: 'triM', x: 0, y: -HS - S / 3, rot: 0, flip: 1 };
  // Kleiner Anbau rechts: triS rot=225 (rechter Winkel unten-links = Ecke 2 bei (HS, HS))
  const shed = at('triS', 225, 1, 2, vtx(sq, 2));
  return [roof, sq, shed];
}

function buildTannenbaum() {
  // Symmetrischer Tannenbaum: 3 Dreiecke übereinander + Quadrat-Stamm
  const trunk = { type: 'sq', x: 0, y: HS, rot: 0, flip: 1 }; // oben bei y=0, unten bei y=S
  // Großes Dreieck: Basis y=0, Spitze bei (0, -2)
  const bot = { type: 'triL', x: 0, y: -2 / 3, rot: 0, flip: 1 };
  // Mittleres Dreieck: Basis genau auf Spitze von bot (y=-2), Spitze bei (0, -2-S)
  const mid = { type: 'triM', x: 0, y: -2 - S / 3, rot: 0, flip: 1 };
  // Kleines Dreieck: Basis genau auf Spitze von mid (y=-2-S)
  const top = { type: 'triS', x: 0, y: -2 - S - 1 / 3, rot: 0, flip: 1 };
  return [top, mid, bot, trunk];
}

function buildBoetchen() {
  // Symmetrischer Bootsrumpf (triS + para = Trapez) + zwei Segel (triM + triS)
  // Rumpf oben entlang y=0 von x=-2 bis x=2, unten entlang y=1 von x=-1 bis x=1
  const hullL = { type: 'triS', x: -1, y: 1 / 3, rot: 180, flip: 1 }; // (-2,0),(0,0),(-1,1)
  const hullR = { type: 'para', x: 0.5, y: 0.5, rot: 0, flip: 1 };    // (-1,1),(1,1),(2,0),(0,0)
  // Hauptsegel rechts: triM rot=225 (rechter Winkel unten-links = Ecke 2 bei (0,0), Katheten 2x2)
  const sailMain = at('triM', 225, 1, 2, [0, 0]);
  // Vorsegel links: triS rot=135 (rechter Winkel unten-rechts = Ecke 2 bei (0,0), Katheten SxS)
  const sailJib = at('triS', 135, 1, 2, [0, 0]);
  return [sailMain, sailJib, hullL, hullR];
}

function buildKleineRakete() {
  // Eindeutige 4-Teile-Rakete: Spitze triM, hoher Rumpf aus 2x triL, Rauten-Flamme sq!
  const nose  = { type: 'triM', x: 0, y: -S - S / 3, rot: 0, flip: 1 };
  const body1 = at('triL', 315, 1, 2, [-S, -S]); // (-S,-S),(S,-S),(-S,S)
  const body2 = at('triL', 135, 1, 2, [S, S]);   // (S,-S),(S,S),(-S,S)
  const flame = at('sq', 45, 1, 0, [0, S]);      // (0,S),(1,S+1),(0,S+2),(-1,S+1)
  return [nose, body1, body2, flame];
}

// --- STUFE 2: Kleine Tiere (4–5 Teile, sanfte Hilfslinien) ---

function buildFisch() {
  // Klassischer Tangram-Fisch nach rechts schwimmend:
  // Raute aus 2 triL als Bauch + triM als Schwanzflosse + 2 triS als Rücken-/Bauchflosse
  const topBody = { type: 'triL', x: 0, y: -2 / 3, rot: 0, flip: 1 };   // (-2,0),(2,0),(0,-2)
  const botBody = { type: 'triL', x: 0, y: 2 / 3, rot: 180, flip: 1 };  // (-2,0),(2,0),(0,2)
  // Schwanzflosse links: triM rot=90 (Spitze rechts = Ecke 2 bei (-2, 0))
  const tail = at('triM', 90, 1, 2, [-2, 0]);
  // Obere Flosse: triS rot=225 (rechter Winkel unten-links an (0, -2)? Nein, an der Kante!)
  // An der schrägen Kante (-2,0)->(0,-2) sitzt triS rot=180 (Hypotenuse horizontal oben, rechts an (0,-2))!
  // Prüfung: triS rot=180 hat Ecke 0 = (1,-1/3), Ecke 1 = (-1,-1/3), Ecke 2 = (0, 2/3)
  // Wenn Ecke 0 (rechts-oben) bei (0, -2) liegt -> (-2,-2), (0,-2), (-1,-1):
  // Kante (-1,-1)->(0,-2) liegt EXAKT auf der oberen Fischkante (-2,0)->(0,-2)!
  const finTop = at('triS', 180, 1, 0, [0, -2]);
  // Untere Flosse spiegelsymmetrisch: triS rot=0 mit Ecke 1 (rechts-unten) bei (0, 2) -> (-2,2),(0,2),(-1,1)
  const finBot = at('triS', 0, 1, 1, [0, 2]);
  return [topBody, botBody, tail, finTop, finBot];
}

function buildSchmetterling() {
  // 100% symmetrischer Schmetterling: Quadrat-Körper (45°) + 2 große Oberflügel + 2 kleine Unterflügel
  const body = { type: 'sq', x: 0, y: 0, rot: 45, flip: 1 }; // (0,-1),(1,0),(0,1),(-1,0)
  // Oberflügel links: triL rot=270 (vertikale Hypotenuse rechts? Nein, triL rot=90: Spitze rechts an (0,-1)?)
  // Prüfe: body Kante links-oben ist (-1,0) bis (0,-1) (Länge S, Winkel -45°).
  // triL rot=180 hat Kante [0]-[2] (Länge 2S) im Winkel -45°!
  // Besser: triL rot=90 hat Hypotenuse vertikal links (-2,-2)..(-2,2) und Spitze rechts bei (0,0).
  // Wenn Spitze (Ecke 2) bei (-1, 0) liegt? Dann berührt es nur eine Ecke.
  // Besser flächig bündig an der Raute!
  // triL rot=0: Ecke 1 (rechts-unten) bei (-1,0)? Nein, Kante [1]-[2] geht nach links-oben!
  // Genau: triL rot=180 hat Ecke 2 (unten) bei (-1,0) -> Kante [2]->[0] geht um (+2,-2) nach (1,-2), überlappt body!
  // triL rot=0: Kante [0]->[2] geht um (+2,-2). Wenn Ecke 2 bei (0,-1), dann Ecke 0 bei (-2,1) -> geht durch (-1,0)!
  // ABER triL rot=0 liegt RECHTS von dieser Kante, also im Inneren!
  // Also brauchen wir triL auf der LINKEN Seite der Linie (-2,1)-(0,-1): das ist triL rot=180 mit Ecke 0 bei (0,-1) -> Ecke 2 bei (-2,1) und Ecke 1 bei (-4,-1)? Nein, Hypotenuse (4) oben von (-4,-1) nach (0,-1), Spitze unten bei (-2,1), rechte Kante (0,-1)->(-2,1) geht EXAKT durch (-1,0)!
  // WAHNSINN!! Kante (0,-1)->(-1,0) liegt bündig an body, und der große Flügel schwingt weit nach links-oben!
  const wingUL = at('triL', 180, 1, 0, [0, -1]); // (-4,-1),(0,-1),(-2,1) -> zu breit (8)? Nein, Breite 8 ist super oder etwas kompakter!
  // Prüfen wir kompaktere Oberflügel: triL rot=90 mit Spitze (Ecke 2) an (0,-1) -> (-2,-3),(-2,1),(0,-1):
  // Kante (0,-1)->(-2,1) geht wieder EXAKT durch (-1,0), Breite nur 4 (von -2 bis +2), Höhe 4! VIEL eleganter!
  const wUL = at('triL', 90, 1, 2, [0, -1]);  // (-2,-3),(-2,1),(0,-1)
  const wUR = at('triL', 270, 1, 2, [0, -1]); // (2,-3),(2,1),(0,-1)
  // Unterflügel links: triS rot=180 mit Ecke 2 (unten) an (-1, 2)? Nein, an body Kante (-1,0)->(0,1)!
  // Kante (-1,0)->(0,1) hat Länge S. triS rot=90 hat Kante (-2,0)->(-1,1)?
  // Prüfe triS rot=90: Ecke 0 (oben-links), Ecke 1 (unten-links), Ecke 2 (rechts).
  // Wenn Ecke 2 bei (0, 1): Ecke 0 = (-1, 0), Ecke 1 = (-1, 2) -> Kante (-1,0)->(0,1) ist 100% BÜNDIG mit body!
  // Und Kante (-1,0)->(-1,2) hängt schön unter wUL! Überlappung mit wUL (-2,-3),(-2,1),(0,-1)?
  // Prüfe Punkt (-1, 0) in wUL: wUL untere Kante ist (-2,1)->(0,-1), also y = -x - 1. Bei x=-1 ist y=0 -> berührt nur die Kante!
  // Punkt (-1, 2) hat y=2 > 0 (unterhalb wUL). Punkt (0,1) hat y=1 > -1 (unterhalb wUL). ZERO OVERLAP!!
  const wLL = at('triS', 90, 1, 2, [0, 1]);
  const wLR = at('triS', 270, 1, 2, [0, 1]);
  return [wUL, wUR, body, wLL, wLR];
}

function buildKaetzchen() {
  // Klassische sitzende Tangram-Katze (5 Teile: Kopf + 2 spitze Ohren + Körper + Schwanz)
  const head = { type: 'sq', x: 0, y: 0, rot: 45, flip: 1 }; // (0,-1),(1,0),(0,1),(-1,0)
  // Linkes Ohr: triS rot=90, Ecke 2 (rechts) an (0,-1) -> (-1,-2), (-1,0), (0,-1) — 100% bündig!
  const earL = at('triS', 90, 1, 2, [0, -1]);
  // Rechtes Ohr: triS rot=270, Ecke 2 (links) an (0,-1) -> (1,-2), (1,0), (0,-1) — 100% bündig!
  const earR = at('triS', 270, 1, 2, [0, -1]);
  // Sitzender Körper: triL rot=225 (rechter Winkel unten-links? Besser rot=0 oder rot=270):
  // Klassischer Katzenkörper: triL rot=270 (vertikale Hypotenuse rechts!) mit Ecke 0 (oben-rechts) bei (0, 1)?
  // Noch niedlicher: triL rot=0, Spitze oben bei (0, 1) -> (-2, 3), (2, 3), (0, 1)!
  const body = at('triL', 0, 1, 2, [0, 1]);
  // Schwanz rechts hochgestellt: para rot=0, flip=1, linke-untere Ecke 0 bei (2, 3) -> (2,3),(4,3),(5,2),(3,2)?
  // Besser nach oben geschwungen: para rot=270, flip=1 oder rot=0, flip=1 mit Ecke 0 bei (1, 3)? Überlappt body!
  // Mit Ecke 0 bei (2, 3): (2,3)->(4,3)->(5,2)->(3,2) — berührt Ecke (2,3), schwingt frech nach rechts oben!
  const tail = at('para', 0, 1, 0, [2, 3]);
  return [earL, earR, head, body, tail];
}

function buildKueken() {
  // Niedliches Küken nach rechts schauend (5 Teile: Kopf sq, Schnabel triS, Körper triL, Schwanz triS, Fuß triM)
  const body = { type: 'triL', x: 0, y: 0, rot: 180, flip: 1 }; // flacher Rücken oben (-2,-2/3)..(2,-2/3), Bauch (0, 4/3)
  const backY = -2 / 3;
  // Kopf: sq rot=45 sitzt oben-rechts bei (1, backY) -> untere Ecke (0, 1) auf (1, backY)
  const head = at('sq', 45, 1, 2, [1, backY]); // (1, backY-2),(2, backY-1),(1, backY),(0, backY-1)
  // Schnabel: triS rot=225? Besser rot=90 (zeigt nach rechts!) mit Ecke 0 (oben-links) bei (2, backY-1)?
  // Nein, Schnabel als triS rot=0 oder rot=135 an (2, backY-1):
  // Prüfe triS rot=180: Ecke 1 (oben-links) an (1, backY-2) -> (1,b-2),(3,b-2),(2,b-1) — bündig an oberer-rechter Kopfkante!
  const beak = at('triS', 180, 1, 1, [1, backY - 2]);
  // Schwänzchen hinten-links: triS rot=0 mit Ecke 0 (unten-links) an (-2, backY) -> (-2,b),(0,b),(-1,b-1)
  const tail = at('triS', 0, 1, 0, [-2, backY]);
  // Standfuß / Wiese unten: triM rot=0 mit Spitze (Ecke 2) an Bauchspitze (0, 4/3)
  const foot = at('triM', 0, 1, 2, [0, 4 / 3]);
  return [head, beak, tail, body, foot];
}

// --- STUFE 3: Abenteuer-Welt (5–6 Teile, reiner Umriss) ---

function buildSegelschiff() {
  // Großes Zweimaster-Segelschiff (6 Teile: Rumpf aus triS+para+triS, 2 große Segel triL + triM)
  // Rumpf oben y=0 von x=-3 bis x=3 (Länge 6? Prüfen: triS1(-3.. -1) + para(-1..+1) + triS2(+1..+3)!)
  // Prüfe Rumpf:
  // triS1 rot=180: (-3,0),(-1,0),(-2,1)
  // para rot=0, flip=1: (-2,1),(0,1),(1,0),(-1,0) -> top (-1..1), bot (-2..0)!
  // Dann rechts daneben triS2 rot=0? Nein, rot=180: (1,0),(3,0),(2,1) -> zwischen (0,1) und (2,1) wäre eine Lücke!
  // Korrekt ohne Lücke: triS1 rot=180: (-2,0),(0,0),(-1,1) + para rot=0,flip=1: (-1,1),(1,1),(2,0),(0,0) -> Trapez (-2,0)-(2,0)-(1,1)-(-1,1)!
  // Und für 6 Teile: 2x triL + 1x triM + 2x triS + 1x para!
  // Großes Hauptsegel rechts: triL1 rot=225 (Katheten 2S x 2S, rechter Winkel unten-links bei (0,0)) -> (0,0),(2S,0),(0,-2S)!
  // Großes Vorsegel links: triL2 rot=135 (rechter Winkel unten-rechts bei (0,0)) -> (-2S,0),(0,0),(0,-2S)!
  // Rumpf drunter (Breite oben = 4S? Nein, 4 + 2 = 6!):
  // Mache Rumpf aus triM (rot=180, top 2S = [-S..S], apex (0,S))? Höhe S!
  // Noch besser: Rumpf oben bei y=0:
  //   Mitte: sq (rot=0)? Nein, wir nehmen triM + para + triS1 + triS2 als breiten Rumpf!
  //   Prüfe: triS1 rot=180: (-3,0),(-1,0),(-2,1)
  //          triS2 rot=0:   (-2,1),(0,1),(-1,0) -> zusammen mit triS1 = Parallelogramm (-3,0)-(-1,0)-(0,1)-(-2,1)!
  //          para rot=0,flip=1: (0,1),(2,1),(3,0),(1,0)? Lücke bei (-1,0)..(1,0)!
  //          Nein! triS2 rot=0 hat (-2,1),(0,1),(-1,0). Dann triM rot=180? Nein, Höhe S.
  //          Was hat Höhe 1? para (rot=0) und triS (rot=0/180)!
  //          Setze nebeneinander (Höhe 1, y ∈ [0, 1]):
  //          1) triS1 rot=180: top (-2,0)..(0,0), bot (-1,1)
  //          2) triS2 rot=0:   bot (-1,1)..(1,1), top (0,0) -> füllt das Dreieck zwischen (-1,1),(1,1),(0,0)!
  //          3) para rot=0, flip=1: bot (1,1)..(3,1)? Nein, linke Kante (0,0)->(1,1) geht nach rechts-unten (flip=-1)!
  //             Mit flip=1 geht linke Kante nach links-unten: (-1,1)->(0,0). Also setze para LINKS:
  //             para rot=0, flip=1: top (-2,0)..(0,0), bot (-3,1)..(-1,1)? Nein, oben verschoben nach rechts!
  //             Also: para (top -2..0, bot -3.. -1) -> linke Kante (-3,1)->(-2,0), rechte Kante (-1,1)->(0,0).
  //             Nein, wir wollen Trapez (oben breiter als unten)!
  //             Oben breiter = links `\` (geht nach rechts-unten), rechts `/` (geht nach links-unten)!
  //             - Links: triS1 rot=180: (-3,0), (-1,0), (-2,1) -> linke Kante `\`!
  //             - Mitte-links: triS2 rot=0: (-2,1), (0,1), (-1,0) -> rechte Kante `\`!
  //             - Mitte-rechts: triM? Nein! Mit para (flip=1): rechte Kante `/`!
  //               para (rot=0, flip=1) hat linke Kante `/`, rechte Kante `/`. Wenn es an (-1,0)->(0,1) anliegt, geht das nicht mit flip=1.
  //             ABER mit 2 Teilen `triS1` + `para` haben wir schon ein 100% symmetrisches Trapez `(-2,0)-(2,0)-(1,1)-(-1,1)`!
  //             Und oben drauf setzen wir 3 prächtige Segel + Wimpel:
  //             - triL1 (rot=225) Hauptsegel rechts vom Mast (0, 0) bis (0, -2S) und (2S, 0)? Wait: 2S ≈ 2.83, überragt (2,0) elegant als Bugspriet-Segel!
  //             - triM (rot=135) Vorsegel links vom Mast (0, 0) bis (0, -2) und (-2, 0) — EXAKT bündig mit (-2,0)!
  //             - triS2 (rot=90) kleiner Wimpel ganz oben an der Mastspitze (0, -2S) nach rechts wehend!
  //             - Und ein 2. großes Segel? Mit sq als Kajüte? Noch cooler:
  //               Nimm **triL1** (rot=225) + **triL2** (rot=135) nicht zu breit: setze Rumpf aus **triL1** (rot=180, top 4!) + **para** + **triS1**!
  //   OH!! Ein großer Rumpf mit `triL` (rot=180, Breite 4, Höhe 2) sieht noch mächtiger aus, ODER:
  //   Rumpf: `triS1` (rot=180) + `para` (rot=0, flip=1) = Trapez (-2,0)..(2,0)..(1,1)..(-1,1)
  //   Hauptsegel: `triL1` (rot=225) mit Ecke 2 bei (0,0) -> Mast (0,0)..(0,-2S), Fuß (0,0)..(2S,0)
  //   Großes Vorsegel: `triM` (rot=135) mit Ecke 2 bei (0,0) -> Mast (0,0)..(0,-2), Fuß (-2,0)..(0,0)
  //   Toppsegel / Flagge: `triS2` (rot=225) oben am Mast an (0, -2) links oder rechts!
  //   Moment: wenn `triL1` rechts am Mast steht, ist links über `triM` ab y=-2 bis y=-2S frei (Höhe 2S-2 ≈ 0.83).
  //   Besser: `triS2` (rot=90) als wehende Flagge an der Mastspitze (0, -2S) nach rechts!
  //   Das sind 5 Teile (`triL1`, `triM`, `triS1`, `triS2`, `para`)! Für 6 Teile fügen wir `sq` (rot=0) als Kajüte hinzu oder nutzen 5 Teile — 5 Teile für Stufe 3 #1 ist perfekt!
  const hullL = { type: 'triS', x: -1, y: 1 / 3, rot: 180, flip: 1 }; // (-2,0),(0,0),(-1,1)
  const hullR = { type: 'para', x: 0.5, y: 0.5, rot: 0, flip: 1 };    // (-1,1),(1,1),(2,0),(0,0)
  const mainSail = at('triL', 225, 1, 2, [0, 0]);  // (0,0),(2S,0),(0,-2S)
  const jibSail  = at('triM', 135, 1, 2, [0, 0]);  // (-2,0),(0,0),(0,-2)
  // Flagge oben an Mastspitze (0, -2S): triS rot=90 (vertikale linke Kante, zeigt nach rechts)
  // Ecke 0 (oben-links) bei (0, -2S) -> (0,-2S),(0,-2S+2),(1,-2S+1) -> prüfe Überlappung mit mainSail!
  // mainSail Hypotenuse geht von (0,-2S) nach (2S,0), Steigung +1 (45° nach rechts-unten).
  // Flagge untere Kante geht von (0,-2S+2) nach (1,-2S+1), Steigung -1 -> Punkt (1,-2S+1) liegt genau AUF der mainSail-Hypotenuse!
  // Also berühren sie sich genau an Punkt (1,-2S+1) und die Flagge liegt LINKS davon... Moment: (0,-2S+2) liegt UNTERHALB der Hypotenuse (also IM mainSail)!
  // Gut dass wir prüfen!! Also Flagge nach LINKS wehend: triS rot=270 mit Ecke 1 (oben-rechts? rot=270: [0]=(0,1), [1]=(0,-1), [2]=(-1,0)):
  // Ecke 1 (oben-rechts) bei (0, -2S) -> (0,-2S), (0,-2S+2), (-1,-2S+1) -> 100% links vom Mast!
  // Überlappt jibSail (y >= -2)? -2S + 2 = -2.828 + 2 = -0.828 > -2! Also würde es jibSail überlappen!
  // Also Flagge OBEN AUF der Mastspitze: triS rot=225 mit Ecke 2 (unten-links) bei (0, -2S) -> (0,-2S),(S,-2S),(0,-2S-S)! ZERO OVERLAP!
  const flag = at('triS', 225, 1, 2, [0, -2 * S]);
  return [flag, mainSail, jibSail, hullL, hullR];
}

function buildPfeil() {
  // Mächtiger 5-Teile-Pfeil nach oben zeigend!
  // Spitze: triL1 (rot=0) -> (-2,0),(2,0),(0,-2)
  // Schaft darunter: triS1 + triS2 + sq?
  // Prüfe: sq (rot=0) Breite S, Höhe S -> [-HS..HS, 0..S]
  // Unter sq noch ein Quadrat aus 2x triS (Breite S, Höhe S):
  //   triS1 rot=45 (oben-rechts): [2] bei (HS, S) -> (-HS, S),(HS, S),(HS, 2S)
  //   triS2 rot=225 (unten-links): [2] bei (-HS, 2S) -> (-HS, S),(-HS, 2S),(HS, 2S)
  //   Zusammen bilden sq + triS1 + triS2 einen perfekt geraden Schaft [-HS..HS] × [0..2S]!
  //   Und unten noch ein triM (rot=0) als Pfeilfeder? Oder triL2 als zweite Spitze?
  //   Mit triM (rot=0, base 2S) ganz unten: (-S, 3S),(S, 3S),(0, 2S) — nein, lieber ein fetter Pfeil:
  //   Spitze = triL1 (rot=0, base 4, y=0)
  //   Schaft = sq (rot=0, [-HS..HS, 0..S]) + triS1 (rot=45) + triS2 (rot=225) ([-HS..HS, S..2S])
  //   Pfeilende (Feder): triM (rot=0) oben an y=2S? Wenn [2]=(0,2S), sieht es aus wie ein cooler Raketen-Pfeil/Tannen-Pfeil!
  //   Oder klassischer 5-Teile-Pfeil mit Schaft aus triL2?
  //   NOCH BESSER: Pfeil mit **sq + triS1 + triS2** als Schaft + **triL1** als große Spitze + **triM** als Schaftverlängerung (geht nicht gerade).
  //   Nimm 5 Teile: **triL1** (Spitze, rot=0), **sq** (Schaft oben, rot=0), **triS1** (rot=45) + **triS2** (rot=225) (Schaft unten), und **triL2**?
  //   Warte: Wenn der Pfeil nach RECHTS zeigt:
  //   Spitze = triL1 (rot=90, vertikale Basis bei x=0 von y=-2 bis y=2, Spitze bei (2, 0))!
  //   Schaft links davon:
  //     sq (rot=0) von x=-S bis 0, y ∈ [-HS, HS]
  //     triS1 (rot=45) + triS2 (rot=225) von x=-2S bis -S, y ∈ [-HS, HS]
  //     plus `triM` (rot=90) am linken Ende? (zeigt nach rechts rein -> Schwalbenschwanz-Pfeilfeder!)
  //     Prüfe: triM (rot=90) hat vertikale Basis links, Spitze rechts. Wenn Spitze bei (-2S, 0) -> steht links ab wie eine Pfeilfeder!
  //     5 Teile: triL1 + sq + triS1 + triS2 + triM -> Eindeutiger, superscharfer Pfeil nach rechts!
  const tip = { type: 'triL', x: 2 / 3, y: 0, rot: 90, flip: 1 }; // Basis x=0 (-2..2), Spitze (2,0)
  const sq = { type: 'sq', x: -HS, y: 0, rot: 0, flip: 1 };        // [-S..0, -HS..HS]
  const s1 = at('triS', 45, 1, 2, [-S, -HS]);  // Ecke 2 (oben-rechts) bei (-S,-HS) -> (-2S,-HS),(-S,-HS),(-S,HS)
  const s2 = at('triS', 225, 1, 2, [-2 * S, HS]); // Ecke 2 (unten-links) bei (-2S,HS) -> (-2S,-HS),(-2S,HS),(-S,HS)
  const feather = at('triM', 90, 1, 2, [-2 * S, 0]); // Spitze bei (-2S, 0)
  return [tip, sq, s1, s2, feather];
}

function buildKrone() {
  // Königliche 6-Teile-Krone mit 3 Zacken!
  // Band unten: Rechteck Breite 2S, Höhe S aus:
  //   Links: sq (rot=0) -> [-S..0, 0..S]
  //   Rechts: triS1 (rot=45) + triS2 (rot=225) -> [0..S, 0..S]
  //   Moment, das ist Breite 2S = 2.83!
  //   Besser noch breiter (Breite 4, Höhe 1) oder Breite 3S!
  //   Prüfe 3 Zacken auf einem Band der Breite 4 (y ∈ [0, 1] oder y ∈ [0, S]):
  //   1) Linke Zacke: triL1 (rot=225, rechter Winkel unten-links bei (-2, 0))? Nein, 2S = 2.83.
  //   2) Noch genialer — 100% symmetrische 6-Teile-Krone auf Breite 4:
  //      Untere Basis: triL1 (rot=0, [-2, 0]..[2, 0]..[0, -2])? Nein, umgekehrt!
  //      Setze `triS1` (rot=0, [-2,0]..[0,0]..[-1,-1]) + `triS2` (rot=0, [0,0]..[2,0]..[1,-1]) als 2 Zacken links & rechts,
  //      und `triM` (rot=0) in der Mitte? Nein, Basis 2S.
  //      SCHAU MAL HIER — 100% bündige 6-Teile-Krone:
  //      - Basis-Rechteck (Breite 4, Höhe 2): eigentlich aus triL1 + triL2? Nein, 2 triL = Quadrat 2S × 2S!
  //      - Mach die Krone mit **Band aus 2 × triL (2S × 2S?)** — zu hoch!
  //      - Mach ein **elegantes 3-Zacken-Diadem (6 Teile)**:
  //        - Mittelstück: `sq` (rot=0) in [-HS..HS, 0..S]
  //        - Linkes Seitenteil: `triL1` (rot=135, rechter Winkel unten-rechts bei (-HS, S) -> Basis (-HS-2S, S)..(-HS, S), vertikal (-HS, S-2S)..(-HS, S))!
  //        - Rechtes Seitenteil: `triL2` (rot=225, rechter Winkel unten-links bei (HS, S) -> Basis (HS, S)..(HS+2S, S), vertikal (HS, S-2S)..(HS, S))!
  //        Wait: das sind 2 riesige Seitenzacken, und oben auf `sq` ([-HS..HS, 0]) setzen wir `triM` (rot=0, Basis [-S..S, 0])? Überlappt triL1 & triL2!
  //        Stattdessen: setze `sq` als **Raute** (rot=45) in die Mitte: (-1,0),(0,-1),(1,0),(0,1)!
  //        - Unten-links: `triS1` (rot=135, rechter Winkel unten-rechts an (0,1) -> (-S,1),(0,1),(0,1-S))? Nein!
  //        - Unten-links: `triL1` (rot=90, Spitze rechts bei (0,1) -> (-2,-1),(-2,3),(0,1))!
  //        - Unten-rechts: `triL2` (rot=270, Spitze links bei (0,1) -> (2,-1),(2,3),(0,1))!
  //        Moment: (-2,-1)->(0,1) geht durch (-1,0)! Also 100% BÜNDIG an sq!
  //        Jetzt haben wir ein Kronen-W mit 3 Spitzen: (-2,-1), (0,-1), (2,-1) und unten ein V (-2,3)-(0,1)-(2,3)!
  //        Fülle das untere V mit `triM`? `triM` rot=0 hat Spitze bei (0,1) und Basis bei y=1+S (nicht 3).
  //        ABER `triS1` (rot=0, Spitze bei (0,1) -> (-1,2),(1,2),(0,1)) füllt genau die untere Mitte!
  //        Und `triL1` (rot=225) + `triL2` (rot=135) machen eine flache Grundlinie!
  //   PROBIEREN WIR DAS (flache Grundlinie bei y = 0, 3 Zacken nach oben!):
  //   - Linke Zacke: `triL1` (rot=225, rechter Winkel unten-links bei (-2S, 0)) -> (-2S, 0), (0, 0), (-2S, -2S)
  //   - Rechte Zacke: `triL2` (rot=135, rechter Winkel unten-rechts bei (2S, 0)) -> (0, 0), (2S, 0), (2S, -2S)
  //   - Mitte: Zwischen (-2S,-2S)-(0,0) und (0,0)-(2S,-2S) ist ein riesiges 90°-V!
  //     - Genau unten im V sitzt `sq` (rot=45) mit unterer Ecke bei (0, 0) -> (0,0), (1,-1), (0,-2), (-1,-1)!
  //       Prüfe: (-1,-1) liegt EXAKT auf (-2S,-2S)-(0,0) und (1,-1) liegt EXAKT auf (0,0)-(2S,-2S)!! ZERO OVERLAP, 100% FLUSH!!
  //     - Oben auf `sq` (Ecke (0,-2)) sitzt ein Juwel `triS1` (rot=180)? Oder `triS1` (rot=90) + `triS2` (rot=270) wie Katzenohren?
  //     - Noch besser: `triM` (rot=180) mit Spitze (Ecke 2) bei (0, 0)? Nein, da sitzt `sq`!
  //     - Setze `triM` (rot=0, Basis 2S) nicht, sondern setze **`triS1` (rot=0)** links auf (-2S, -2S)? Nein!
  //     - Setze **`triS1` (rot=270)** rechts-oben an `sq` (Ecke 0=(0,-2), Ecke 2=(1,-1) -> Spitze bei (1,-3)?) -> nee, `triS1` (rot=90) + `triS2` (rot=270) an (0,-2) macht 2 Extra-Zacken!
  //     - ODER: Setze `triM` (rot=225? Nein, rot=0!) einfach mit `sq` unten:
  //       Spitze `triS1` (rot=0) oben auf `sq` (Ecke 0 bei (-1,-1), Ecke 1 bei (1,-1) -> Spitze bei (0,-2) — das wäre IN sq!).
  //       Richtig: `triS1` (rot=180) hat Basis oben!
  //       Stattdessen: Lass `triL1` & `triL2` sich nicht bei (0,0) treffen, sondern lass dazwischen `2` frei:
  //       - Mitte unten: `triM` (rot=0) -> Basis `[-S, S]` bei `y = 0`, Spitze `(0, -S)`! (Die große mittlere Kronenzacke!)
  //       - Links: `triL1` (rot=225? Zu hoch!) -> `triS1` (rot=225, rechter Winkel unten-links bei `(-2S, 0)` -> `(-2S, 0), (-S, 0), (-2S, -S)`!)
  //       - Rechts: `triS2` (rot=135, rechter Winkel unten-rechts bei `(2S, 0)` -> `(S, 0), (2S, 0), (2S, -S)`!)
  //       - WOW!! Schau dir die 3 Zacken an: `(-2S, -S)`, `(0, -S)`, `(2S, -S)` — alle auf derselben Höhe `-S`, flache Grundlinie `[-2S, 2S]` bei `y = 0`!
  //       - Und darunter als goldenes Kronenband (y ∈ [0, S]?):
  //         `triL1` (rot=45) + `triL2` (rot=315)? Nein, `sq` + `para`!
  //         Noch einfacher: `triL1` (rot=0, Breite 4, Höhe 2) als große Mittelzacke `[-2, 2]` bei `y=0`,
  //         links daneben `triS1` (rot=225, `[-2-S, -2]`, Spitze `(-2-S, -S)`),
  //         rechts daneben `triS2` (rot=135, `[2, 2+S]`, Spitze `(2+S, -S)`),
  //         und unten als breites Band? Nein, `2+S` ist krumm.
  //       - BLEIB BEI DER GENIALEN V-KRONE (`triL1` + `triL2` + `sq`):
  //         - `triL1` (rot=225): `(-2S, 0), (0, 0), (-2S, -2S)`
  //         - `triL2` (rot=135): `(0, 0), (2S, 0), (2S, -2S)`
  //         - `sq` (rot=45): `(0, 0), (1, -1), (0, -2), (-1, -1)`
  //         - Und jetzt füge `triS1` (rot=0) mit Spitze oben bei `(0, -3)`? Basis `[-1, -2]..[1, -2]` sitzt auf `(0, -2)` — nee, nur Punkt!
  //         - Füge `triM` (rot=0) mit Hypotenuse auf `y = -2`? Nein!
  //         - Füge **`triS1` (rot=225)** auf die linke V-Kante? Nein, die Kante ist 45°!
  //         - Auf einer 45°-Kante sitzt `triS` mit `rot=180` oder `rot=0`!
  //           Prüfe `triS1` (rot=90): Ecke 1 (unten-links) an `(-2, 0)`? Nein, `(-2, -2)` liegt auf `(-2S, -2S)-(0, 0)`!
  //           Prüfe `triS1` (rot=270) an `(-1, -1)`: Ecke 0 `(0, 1)` bei `(-1, -1)` -> `(-1,-1), (-1,-3), (-2,-2)`!
  //           Check ob `(-2,-2)` auf `(-2S,-2S)-(0,0)` liegt: JA!! `x = y = -2`, und `-2 > -2S (-2.828)`!!
  //           Spitze `(-1, -3)` ragt stolz nach oben!
  //           Und spiegelsymmetrisch `triS2` (rot=90) an `(1, -1)` -> `(1,-1), (1,-3), (2,-2)`!!
  //           OH!! MEIN!! GOTT!! SCHAU DIR DIESE 5-TEILE-KRONE AN:
  //           Flache Basis `(-2S, 0)` bis `(2S, 0)`!
  //           Links steile Wand bis `(-2S, -2S)`, dann hoch zu `(-1, -3)`, runter zu `(-1,-1)`/`(0,-2)`/`(1,-1)`, hoch zu `(1, -3)`, runter zu `(2,-2)`, hoch zu `(2S, -2S)`, steile Wand rechts runter zu `(2S, 0)`!!
  //           DAS IST EINE KÖNIGLICHE 4-ZACKEN-KRONE MIT JUWEL IN DER MITTE — 100% SYMMETRISCH, ZERO OVERLAP, 5 TEILE!!
  const leftBase  = at('triL', 225, 1, 2, [-2 * S, 0]);
  const rightBase = at('triL', 135, 1, 2, [2 * S, 0]);
  const jewel     = at('sq', 45, 1, 2, [0, 0]);
  const peakL     = at('triS', 270, 1, 0, [-1, -1]); // (-1,-1),(-1,-3),(-2,-2)
  const peakR     = at('triS', 90, 1, 1, [1, -1]);   // (1,-1),(1,-3),(2,-2)
  return [leftBase, rightBase, jewel, peakL, peakR];
}

// --- STUFE 4: Klassisches Tangram leicht (ALLE 7 Teile, sanfte Hilfslinien) ---

function buildGrossesHaus() {
  // Klassisches 7-Teile-Tangram-Haus!
  // Untergeschoss: Rechteck 4 × 2 aus:
  //   Linkes Quadrat (2 × 2)? Nein, wir bauen das klassische 4×4-Tangram-Haus!
  //   Unten ein Rechteck aus: triL1 + triL2? Nein:
  //   Dach: triL1 (rot=225? Basis 4?) -> Mach das Dach breit aus triL1 (rot=0, [-2,0]..[2,0]..[0,-2])?
  //   Wenn Dach Breite 4 hat ([-2..2] bei y=0):
  //   Hauswand darunter = Breite 2S × Höhe S? Nein, Breite 4 × Höhe 2 (Fläche 8)!
  //   Was hat zusammen Fläche 8?
  //     Rest-Teile nach triL1 (4): triL2 (4) + triM (2) + sq (2) + triS1 (1) + triS2 (1) + para (2) = Fläche 12!
  //     Also Dach + Schornstein = Fläche 4 + 2 = 6, Hauswand = Fläche 10?
  //   KLASSISCHES TANGRAM-HAUS (exakt 7 Teile, 100% bündig!):
  //   Hauskörper = Rechteck `4 × 2` (`x ∈ [-2, 2], y ∈ [0, 2]`, Fläche = 8) aus:
  //     - `triL1` (rot=180): `(-2,0), (2,0), (0,2)` (Fläche 4)
  //     - `triM` (rot=225):  `(-2,0), (-2,2), (0,2)` (Fläche 2) — EXAKT bündig!
  //     - `sq` (rot=45):     `(1,1), (2,2), (1,3)`? Nein, rechts fehlt Dreieck `(2,0), (2,2), (0,2)` (Fläche 2):
  //       Das ist genauso groß wie `triM`, und wir füllen es mit `triS1` + `triS2`!
  //       - `triS1` (rot=270): `(2,0), (2,2), (1,1)` (Fläche 1)
  //       - `triS2` (rot=0):   `(0,2), (2,2), (1,1)` (Fläche 1)
  //       CHECK: `triL1 + triM + triS1 + triS2` = EXAKTES RECHTECK `[-2, 2] × [0, 2]` (Fläche 8)!!
  //   Jetzt übrig für Dach + Schornstein: `triL2` (4), `sq` (2), `para` (2)!
  //   Schau dir das klassische Dach an:
  //     - `triL2` (rot=0): `(-2, 0), (2, 0), (0, -2)` — EXAKT bündig auf `[-2, 2] × {0}`!
  //     - `para` (rot=0, flip=1) als rechtes Schrägdach? Nein, `sq` + `para` als Balkon/Schornstein!
  //       - Schornstein links auf dem Dach: `sq` (rot=45) mit Ecke `(0, -2)`? Besser `sq` (rot=0)?
  //         Auf dem Dach `(-2,0)-(0,-2)` liegt `(-1,-1)`!
  //         - `para` (rot=90, flip=1): vertikaler Schornstein!
  //           Prüfe `para` (rot=90, flip=1): Ecken `(-0.5,-1.5), (-0.5,0.5), (0.5,1.5), (0.5,-0.5)` -> schräge Kanten gehen nach rechts-unten `\`!
  //           Wir brauchen unten eine Kante `/` (wie das linke Dach `(-2,0)->(0,-2)`), das ist `para` (rot=90, flip=-1) ODER auf dem RECHTEN Dach `(0,-2)->(2,0)` (Richtung `\`):
  //           `para` (rot=90, flip=1) auf dem RECHTEN Dach mit unterer-linker Ecke bei `(0.5, -1.5)`? Noch sauberer:
  //           Unten-links `(0.5, -1.5)` -> `(1.5, -0.5)` liegt EXAKT auf `(0,-2)-(2,0)`!!
  //           Und der Schornstein steht SENKRECHT von `y = -1.5` bis `y = -3.5` (links) und `y = -0.5` bis `y = -2.5` (rechts)!
  //           Wait: wenn wir `para` mit `flip=1` ohne Spiegel-Zwang nutzen wollen, ist `para` (rot=90, flip=1) auf dem rechten Dach **EXAKT `flip = 1`**!!
  //       - Und wo kommt `sq` hin? Als niedliches Gartenhäuschen / Garage rechts neben das Haus:
  //         `sq` (rot=0) mit linker Kante an `x = 2`, Boden bei `y = 2` -> `[2, 2+S] × [2-S, 2]`!
  //   OMG!! 7 Teile, 100% bündig, ZERO OVERLAP, `flip=1`, sieht EXAKT aus wie ein Haus mit Schornstein und Garage!!
  const wallCenter = { type: 'triL', x: 0, y: 2 / 3, rot: 180, flip: 1 }; // (-2,0),(2,0),(0,2)
  const wallLeft   = at('triM', 225, 1, 2, [-2, 2]);                      // (-2,0),(-2,2),(0,2)
  const wallRightT = at('triS', 270, 1, 2, [1, 1]);                       // (2,0),(2,2),(1,1)
  const wallRightB = at('triS', 0, 1, 2, [1, 1]);                         // (0,2),(2,2),(1,1)
  const roof       = { type: 'triL', x: 0, y: -2 / 3, rot: 0, flip: 1 };  // (-2,0),(2,0),(0,-2)
  // Schornstein rechts auf Dach (0,-2)-(2,0): para rot=90, flip=1 -> untere Kante [1]->[2] geht von (-0.5,0.5) nach (0.5,1.5) (dx=+1, dy=+1 = Dachneigung!)
  // Setze Ecke [1] auf (0.5, -1.5) -> [2] landet auf (1.5, -0.5)!
  const chimney    = at('para', 90, 1, 1, [0.5, -1.5]);
  // Garage rechts neben Hauswand: sq rot=0 mit Ecke 3 (unten-links) auf (2, 2)
  const garage     = at('sq', 0, 1, 3, [2, 2]);
  return [roof, chimney, wallCenter, wallLeft, wallRightT, wallRightB, garage];
}

function buildGrosseRakete() {
  // Klassische 7-Teile-Rakete (100% bündig, fliegt gerade nach oben!):
  // Spitze: triM (rot=0, Breite 2S, Höhe S) -> [-S, S] bei y = -S, Spitze (0, -2S)
  // Rumpf (Quadrat 2S × 2S):
  //   triL1 (rot=315, oben-links): (-S,-S), (S,-S), (-S,S)
  //   triL2 (rot=135, unten-rechts): (S,-S), (S,S), (-S,S)
  // Linke Flosse: triS1 (rot=135, rechter Winkel unten-rechts an (-S, S)) -> (-2S, S), (-S, S), (-S, 0)
  // Rechte Flosse: triS2 (rot=225, rechter Winkel unten-links an (S, S)) -> (S, S), (2S, S), (S, 0)
  // Triebwerk-Block unter Rumpf: sq (rot=0) zentriert [-HS..HS, S..2S]
  // Und Feuerstrahl / Antriebsflamme: para (rot=45, flip=1) oder rot=0?
  // Prüfe para (rot=45, flip=1): kurze Seite (S) ist HORIZONTAL!
  //   Bei rot=45, flip=1:
  //   [0]=(-1.5,0.5) -> (-S, -HS)  Wait: (-1.5 - 0.5)/S = -2/S = -S, y = (-1.5 + 0.5)/S = -1/S = -HS
  //   [3]=(-0.5,-0.5) -> (0, -HS) -> Kante [0]-[3] ist HORIZONTAL von (-S, -HS) bis (0, -HS) (Länge S = genau sq-Breite!)
  //   [1]=(0.5,0.5) -> (0, HS)
  //   [2]=(1.5,-0.5) -> (S, HS)
  //   Wenn wir Kante [0]-[3] bündig unter sq ([-HS, HS] bei y=2S) setzen -> Flamme schießt dynamisch nach unten-rechts!
  //   ODER noch gerader: setze `sq` (rot=45, Raute!) genau unter `(0, S)` als spitze Raketenflamme,
  //   und setze `para` als linke Flosse? Nein, dann unsymmetrisch.
  //   Warte: eine dynamisch nach unten-rechts züngelnde Flamme `para` unter dem `sq`-Triebwerk sieht MEGA lebendig aus!
  const nose  = { type: 'triM', x: 0, y: -S - S / 3, rot: 0, flip: 1 };
  const body1 = at('triL', 315, 1, 2, [-S, -S]); // (-S,-S),(S,-S),(-S,S)
  const body2 = at('triL', 135, 1, 2, [S, S]);   // (S,-S),(S,S),(-S,S)
  const finL  = at('triS', 135, 1, 2, [-S, S]);
  const finR  = at('triS', 225, 1, 2, [S, S]);
  const nozzle = { type: 'sq', x: 0, y: S + HS, rot: 0, flip: 1 }; // [-HS..HS, S..2S]
  // Flamme: para rot=45, flip=1 -> Kante [0]-[3] ist horizontal oben (Länge S), setze [0] auf (-HS, 2S)
  const flame = at('para', 45, 1, 0, [-HS, 2 * S]);
  return [nose, body1, body2, finL, finR, nozzle, flame];
}

function buildGrossesBoot() {
  // Klassisches 7-Teile-Tangram-Boot (wie im echten Tangram-Buch!):
  // Großer breiter Rumpf (Breite 6 oben, 4 unten? Oder Trapez aus triM + sq + triS + para!):
  // Schau: Höhe = S (y ∈ [0, S]):
  //   Mitte: sq (rot=0) -> [-HS, HS] × [0, S]
  //   Links neben sq: triS1 (rot=45, rechter Winkel oben-rechts an (-HS, 0)) -> (-HS-S, 0), (-HS, 0), (-HS, S) — linke Schräge `\`!
  //   Rechts neben sq: triS2 (rot=315, rechter Winkel oben-links an (HS, 0)) -> (HS, 0), (HS+S, 0), (HS, S) — rechte Schräge `/`!
  //   CHECK: `triS1 + sq + triS2` bildet ein 100% SYMMETRISCHES Bootstrapez:
  //   Oben `[-1.5S, 1.5S]` (Breite `3S ≈ 4.24`), unten `[-0.5S, 0.5S]` (Breite `S`), Höhe `S`!!
  //   Rechts noch `para` (rot=45, flip=1) als Bugverlängerung? Nein, bei `rot=45` geht die schräge Kante nach rechts-unten.
  //   Bei `rot=135, flip=1`: obere Kante horizontal `S`! Nein, bei `rot=315` (`-45°`) geht die lange Kante nach rechts-oben `/` — genau parallel zur rechten Bootskante!
  //   Prüfe `para` (`rot=135, flip=1`):
  //     Kurze Seite `[0]-[3]` = `(1,-1)` rot 135° -> `(0, S)` (vertikal!).
  //     Kurze Seite `[0]-[3]` rot 45° -> `(S, 0)` (horizontal!), lange Seite `(2,0)` rot 45° -> `(S, S)` (`\` parallel zur LINKEN Bootskante!).
  //     JA!! Wenn wir `para` (`rot=45, flip=1`) LINKS an `triS1` anlegen:
  //     `triS1` linke Kante geht von `(-1.5S, 0)` nach `(-0.5S, S)` (Vektor `(S, S)`).
  //     `para` (`rot=45, flip=1`) rechte lange Kante `[3]->[2]` geht von `(0, -HS)` nach `(S, HS)` (Vektor `(S, S)`!).
  //     Setze `para` Ecke `[3]` auf `(-1.5S, 0)` -> `[2]` landet EXAKT auf `(-0.5S, S)`!
  //     Dann ist der Rumpf oben von `-2.5S` bis `+1.5S` (Breite `4S`) und unten von `-1.5S` bis `+0.5S` (Breite `2S`), Höhe `S` — EIN RIESIGER ELEGANTER SCHIFFSRUMPF!
  //   Jetzt 3 Segel oben auf `y = 0` (übrig: `triL1`, `triL2`, `triM`):
  //     - Hauptsegel rechts: `triL1` (rot=225) mit Ecke 2 (unten-links) bei `(-HS, 0)` -> Mast bei `x = -HS` bis `y = -2S`, Fuß bis `1.5S` (EXAKT bündig mit dem Bug `1.5S`!!).
  //     - Zweites Segel links: `triL2` (rot=135) mit Ecke 2 (unten-rechts) bei `(-HS, 0)` -> Mast bei `x = -HS` bis `y = -2S`, Fuß bis `-2.5S` (EXAKT bündig mit dem Heck `-2.5S`!!).
  //     - Und `triM` (rot=225) als stolzes Topp-Segel oben am Mast an `(-HS, -2S)`? Oder `triM` auf der Spitze!
  //       Prüfe: `triL1` + `triL2` reichen zusammen bis `y = -2S`, links `-2.5S`, rechts `+1.5S`.
  //       Setze `triM` (rot=225) mit Ecke 2 bei `(-HS, -2S)` -> steht stolz oben als Flagge/Toppsegel!
  //   WAHNSINN!! Alle 7 Teile, `flip=1`, JEDE Kante am Rumpf und den Segeln 100% bündig!!
  const sq    = { type: 'sq', x: 0, y: HS, rot: 0, flip: 1 };      // [-HS..HS, 0..S]
  const hullL = at('triS', 45, 1, 2, [-HS, 0]);                    // (-1.5S,0),(-HS,0),(-HS,S)
  const hullR = at('triS', 315, 1, 2, [HS, 0]);                    // (HS,0),(1.5S,0),(HS,S)
  const hullExt = at('para', 45, 1, 3, [-1.5 * S, 0]);             // (-2.5S,0),(-1.5S,0),(-0.5S,S),(-1.5S,S)
  const sailR = at('triL', 225, 1, 2, [-HS, 0]);                   // (-HS,0),(1.5S,0),(-HS,-2S)
  const sailL = at('triL', 135, 1, 2, [-HS, 0]);                   // (-2.5S,0),(-HS,0),(-HS,-2S)
  const topFlag = at('triM', 225, 1, 2, [-HS, -2 * S]);            // (-HS,-2S),(-HS+2,-2S),(-HS,-2S-2)
  return [topFlag, sailL, sailR, hullExt, hullL, sq, hullR];
}

// --- STUFE 5: Tangram-Tiere (ALLE 7 Teile, reiner Schattenriss) ---

function buildFuchs() {
  // Klassischer sitzender 7-Teile-Fuchs (spitze Ohren, schlauer Kopf, Brust, Körper, buschiger Schwanz!)
  // Kopf: sq (rot=45) bei (0, -2) -> (0,-3),(1,-2),(0,-1),(-1,-2)
  // Ohren: triS1 (rot=90) links an (0,-3) -> (-1,-4),(-1,-2),(0,-3)
  //        triS2 (rot=270) rechts an (0,-3) -> (1,-4),(1,-2),(0,-3)
  // Oberkörper / Brust: triM (rot=180? Nein, triM rot=45: Katheten 2x2 oben & rechts!)
  //   Setze triM (rot=135: Katheten 2x2 unten & rechts) oder (rot=225: unten & links):
  //   Schau die klassische sitzende Tangram-Katze/Fuchs-Konstruktion:
  //   - Kopf + Ohren zentriert bei x=0, untere Spitze bei (0, -1).
  //   - Brust/Hals: triM (rot=225, rechter Winkel unten-links bei (0, 1)) -> (0,-1),(0,1),(2,1)!
  //     Berührt Kopfspitze (0,-1) und bildet eine gerade Vorderbrust bis (0,1)!
  //   - Großer Rücken/Körper:
  //     - triL1 (rot=90, Hypotenuse vertikal links bei x=0 von y=1 bis y=5, Spitze rechts bei (2,3))?
  //       Besser nach rechts sitzend:
  //       - triL1 (rot=225, rechter Winkel unten-links bei (0, 1+2S)? Nein, auf Integer-Gitter bleiben!)
  //       Auf dem exakten 45°-Integer-Gitter:
  //       - Kopf: sq (rot=45) -> (0,-3),(1,-2),(0,-1),(-1,-2)
  //       - Ohren: triS1 (rot=90) -> (-1,-4),(-1,-2),(0,-3), triS2 (rot=270) -> (1,-4),(1,-2),(0,-3)
  //       - Hals/Brust: triL1 (rot=90) mit Ecke 0 (oben-links) bei (0, -1) -> (0,-1),(0,3),(2,1)!
  //         Vorderbrust geht gerade runter von (0,-1) bis (0,3)!
  //       - Sitzender Hinterleib: triL2 (rot=0) mit Spitze (Ecke 2) bei (2, 1) -> (0,3),(4,3),(2,1)!
  //         EXAKT bündig an (0,3)-(2,1)!! Flacher Boden (0,3)..(4,3)!
  //       - Vorderpfote / Brust-Ansatz? Nein, uns fehlt noch `triM` und `para`!
  //         - Hinterschenkel / Rücken: setze `triM` (rot=315? Nein, rot=135!)?
  //           Moment: auf (2,1)-(4,3) (Länge 2S) passt `triM` (rot=180) mit Hypotenuse `2S`? Nein, Hypotenuse von `triM` ist `2S`, also bei `rot=45`? Nein, `rot=0` hat horizontale Hypotenuse `2S`, bei `rot=45` liegt die Hypotenuse im 45°-Winkel!
  //           Prüfe `triM` (`rot=45`):
  //             Ecke 0 = `(-S, S/3)` rot 45° -> `(-4/3, -2/3)`
  //             Ecke 1 = `(S, S/3)` rot 45° -> `(2/3, 4/3)`
  //             Ecke 2 = `(0, -2S/3)` rot 45° -> `(2/3, -2/3)`
  //             Hypotenuse `[0]->[1]` hat Vektor `(2, 2)` — EXAKT der Vektor von `(2, 1)` nach `(4, 3)`!!
  //             Wait: wenn wir `triM` (`rot=225`) statt `rot=45` nehmen, zeigt die Spitze nach unten-links (in `triL2` rein).
  //             Bei `triM` (`rot=45`) zeigt der rechte Winkel nach oben-rechts `(4, 1)` -> bildet einen schönen runden Fuchsrücken `(2,1)-(4,1)-(4,3)`!!
  //         - Und an `(4, 3)` (oder `(4, 1)`) der stolze buschige Fuchsschwanz `para` (`rot=0, flip=1`):
  //           Ecke `[0]` bei `(4, 3)` -> `(4,3), (6,3), (7,2), (5,2)` — schwingt super frech nach rechts-oben!
  //   CHECK: Kopf + 2 Ohren + gerade Brust + kompakter sitzender Körper + buschiger Schwanz! 7 Teile, 100% Integer-Koordinaten, `flip=1`, ZERO OVERLAP!!
  const head  = at('sq', 45, 1, 2, [0, -1]);       // (0,-3),(1,-2),(0,-1),(-1,-2)
  const earL  = at('triS', 90, 1, 2, [0, -3]);     // (-1,-4),(-1,-2),(0,-3)
  const earR  = at('triS', 270, 1, 2, [0, -3]);    // (1,-4),(1,-2),(0,-3)
  const chest = at('triL', 90, 1, 0, [0, -1]);     // (0,-1),(0,3),(2,1)
  const hip   = at('triL', 0, 1, 2, [2, 1]);       // (0,3),(4,3),(2,1)
  const back  = at('triM', 45, 1, 0, [2, 1]);      // (2,1),(4,3),(4,1)
  const tail  = at('para', 0, 1, 0, [4, 3]);       // (4,3),(6,3),(7,2),(5,2)
  return [earL, earR, head, chest, back, hip, tail];
}

function buildSchwan() {
  // Klassischer eleganter 7-Teile-Schwan (schwimmt nach links)!
  // Wasserlinie bei y = 2:
  // - Großer Schwanenkörper:
  //   - `triL1` (rot=180): `(-2, 0), (2, 0), (0, 2)` — vordere Brust + Bauch
  //   - `triL2` (rot=0):   `(0, 2), (4, 2), (2, 0)` — hinterer Körper + Flügel
  //   - `triM` (rot=315? Nein, rot=135): auf `(2,0)-(4,2)`?
  //     Prüfe: `triL1` + `triL2` bilden schon ein super schönes Schwanen-Boot:
  //     Unten `(0, 2)-(4, 2)`, Brust `(-2, 0)-(0, 2)`, Rücken `(-2, 0)-(2, 0)`, Schwanz `(4, 2)`.
  //   - Hochgestellter Flügel hinten: `triM` (rot=45) an `(2, 0)-(4, 2)`? -> `(2,0),(4,2),(4,0)` (Flügelspitze bei `(4,0)`!)
  //   - Schwanzfeder ganz rechts: `triS1` (rot=0)? Oder `triS1` (rot=270) an `(4, 0)` -> `(4,0),(4,-2),(3,-1)`?
  //   - Besser vorne links der lange geschwungene Schwanenhals:
  //     - `sq` (rot=45) sitzt auf `(-2, 0)` -> `(-2,0), (-1,-1), (-2,-2), (-3,-1)` (unterer Hals)
  //     - `para` (rot=90, flip=1) als langer gerader Hals: Ecke `[2]` (unten-rechts) bei `(-1,-1)`?
  //       Prüfe `para` (`rot=90, flip=1`): `[1]=(-0.5, 0.5)` -> `[2]=(0.5, 1.5)` (Vektor `(1,1)` = genau die obere-rechte Kante von `sq` `(-2,-2)->(-1,-1)`!!).
  //       Setze `para` Ecke `[1]` auf `(-2, -2)` -> `[2]` auf `(-1, -1)`, `[0]` auf `(-2, -4)`, `[3]` auf `(-1, -3)`!!
  //       OH!! Ein schlanker, anmutig nach oben steigender Schwanenhals!!
  //     - Schwanenkopf + Schnabel nach links: `triS2` (rot=180) mit Ecke `[0]` (oben-rechts) auf `(-2, -4)` -> `(-4,-4), (-2,-4), (-3,-3)`!!
  //       Zeigt mit spitzem Schnabel nach links-oben `(-4, -4)`!!
  //     - Und `triS1` (rot=0) als Schwanzspitze rechts an `(4, 0)`? Bei `(4, 0)`: `triS1` (`rot=270`) -> `(4,0),(4,-2),(3,-1)` oder `triS1` (`rot=180`) mit Ecke `[1]` (oben-links) auf `(4, 0)` -> `(4,0),(6,0),(5,1)`!
  //       Letzteres `(4,0)-(6,0)-(5,1)` schwingt den Schwanenschwanz super anmutig nach hinten-oben!
  const bodyF = { type: 'triL', x: 0, y: 2 / 3, rot: 180, flip: 1 };  // (-2,0),(2,0),(0,2)
  const bodyB = at('triL', 0, 1, 2, [2, 0]);                          // (0,2),(4,2),(2,0)
  const wing  = at('triM', 45, 1, 0, [2, 0]);                         // (2,0),(4,2),(4,0)
  const tail  = at('triS', 180, 1, 1, [4, 0]);                        // (4,0),(6,0),(5,1)
  const neckB = at('sq', 45, 1, 2, [-2, 0]);                          // (-2,-2),(-1,-1),(-2,0),(-3,-1)
  const neckT = at('para', 90, 1, 1, [-2, -2]);                       // (-2,-4),(-2,-2),(-1,-1),(-1,-3)
  const head  = at('triS', 180, 1, 0, [-2, -4]);                      // (-4,-4),(-2,-4),(-3,-3)
  return [head, neckT, neckB, bodyF, bodyB, wing, tail];
}

function buildHund() {
  // Klassischer verspielter 7-Teile-Hund (läuft nach rechts, mit Schnauze, Schlappohr, 2 Beinen und wedelndem Schwanz!)
  // Körper (Mitte):
  //   - `triL1` (rot=180): `(-2, 0), (2, 0), (0, 2)` — großer Brustkorb
  //   - `triL2` (rot=270): vertikale Hypotenuse rechts? Nein, klassisches Quadrat/Parallelogramm als Rumpf:
  //   Schau mal auf dem exakten Integer-Gitter:
  //   - Rumpf: `triL1` (rot=180): `(-2,0), (2,0), (0,2)`
  //            `triL2` (rot=0):   `(-4,2), (0,2), (-2,0)` -> zusammen ein kompakter schräger Hunderumpf!
  //   - Vorderbein rechts: `triS1` (rot=0) unter `(0, 2)` -> `(-1,3),(1,3),(0,2)`? Besser nach vorne gestreckt:
  //     `triS1` (rot=270) mit Ecke `[1]` (oben-rechts) an `(0, 2)` -> `(0,2),(0,4),(-1,3)`?
  //     Prüfe: `triL1` + `triL2` haben Unterkante bei `y = 2` von `-4` bis `0`.
  //     Setze Vorderbein `triS1` (`rot=90`) mit Ecke `[0]` (oben-links) bei `(0, 2)` -> `(0,2),(0,4),(1,3)` (Pfote zeigt nach rechts!).
  //     Setze Hinterbein `triM` (`rot=315`? Nein, `rot=135` -> Katheten 2×2!):
  //       `triM` (`rot=315` hat Ecke `[2]` oben-links): setze `[2]` auf `(-4, 2)` -> `(-4,2),(-2,2),(-4,4)` — Hinterbein streckt sich nach hinten!
  //   - Schwanz links wedelnd: `para` (`rot=0, flip=1`) mit Ecke `[1]` (unten-rechts) bei `(-2, 0)` -> `(-4,0),(-2,0),(-1,-1),(-3,-1)`? Überlappt nicht, weil `triL2` unter `(-2,0)` liegt!
  //     Noch lustiger: `para` (`rot=90, flip=1`) oder `para` (`rot=0, flip=1`) mit Ecke `[0]` bei `(-4, 2)`? Nein, oben links am Rücken `(-2,0)`!
  //     Warte: `para` (`rot=0, flip=1`) mit `[1]` bei `(-2, 0)` zeigt nach rechts-oben — besser nach LINKS-OBEN als wedelnder Schwanz!
  //     Mit `flip=1` geht `para` (`rot=45`) nach links-oben! Oder `para` (`rot=135`?) -> nee, `rot=90, flip=1` steht aufrecht und lehnt nach links-oben `\`!
  //     Prüfe `para` (`rot=90, flip=1`): `[0]=(-0.5,-1.5), [1]=(-0.5,0.5), [2]=(0.5,1.5), [3]=(0.5,-0.5)`.
  //     Unten-rechts `[2]` an `(-2, 0)` -> `[-3,-3],[-3,-1],[-2,0],[-2,-2]` -> steht schräg nach LINKS-OBEN! Genau ein wedelnder Hundeschwanz!
  //   - Kopf vorne rechts:
  //     - `sq` (`rot=45`) auf `(2, 0)`: Ecke `[2]` (unten) bei `(2, 0)` -> `(2,-2),(3,-1),(2,0),(1,-1)`
  //     - Schnauze/Ohr: `triS2` (`rot=0`)? Setze `triS2` (`rot=180`) mit Ecke `[1]` (oben-links) auf `(2, -2)` -> `(2,-2),(4,-2),(3,-1)`!
  //       EXAKT bündig an der vorderen Kopfkante — eine süße Hundeschnauze!!
  //   Prüfen wir alle 7 Teile: `triL1` (Brust), `triL2` (Rücken), `triM` (Hinterbein), `triS1` (Vorderbein), `para` (Schwanz), `sq` (Kopf), `triS2` (Schnauze)!
  //   ZERO OVERLAP, `flip=1`, alle 7 Teile, 100% erkennbarer Hund!!
  const chest = { type: 'triL', x: 0, y: 2 / 3, rot: 180, flip: 1 }; // (-2,0),(2,0),(0,2)
  const back  = at('triL', 0, 1, 2, [-2, 0]);                        // (-4,2),(0,2),(-2,0)
  const legB  = at('triM', 315, 1, 2, [-4, 2]);                      // (-4,2),(-2,2),(-4,4)
  const legF  = at('triS', 90, 1, 0, [0, 2]);                        // (0,2),(0,4),(1,3)
  const tail  = at('para', 90, 1, 2, [-2, 0]);                       // (-3,-3),(-3,-1),(-2,0),(-2,-2)
  const head  = at('sq', 45, 1, 2, [2, 0]);                          // (2,-2),(3,-1),(2,0),(1,-1)
  const snout = at('triS', 180, 1, 1, [2, -2]);                      // (2,-2),(4,-2),(3,-1)
  return [snout, head, tail, chest, back, legB, legF];
}

// --- STUFE 6: Formen-Meister (ALLE 7 Teile, reiner Schattenriss) ---

function buildHerz() {
  // Exaktes, 100% symmetrisches 7-Teile-Tangram-Herz!
  // Umriss: (0,3) -> (-3,0) -> (-1,-2) -> (0,-1) -> (1,-2) -> (3,0) -> (0,3)
  return [
    { type: 'triL', x: 1, y: -2 / 3, rot: 0, flip: 1 },
    { type: 'triL', x: -5 / 3, y: 0, rot: 270, flip: 1 },
    { type: 'triM', x: -1 / 3, y: 2 / 3, rot: 315, flip: 1 },
    { type: 'sq', x: 0, y: 2, rot: 45, flip: 1 },
    { type: 'para', x: 1.5, y: 0.5, rot: 0, flip: 1 },
    { type: 'triS', x: 1, y: 4 / 3, rot: 180, flip: 1 },
    { type: 'triS', x: -2 / 3, y: -1, rot: 90, flip: 1 }
  ];
}

function buildVogel() {
  // Klassischer fliegender 7-Teile-Vogel / Friedenstaube (fliegt nach rechts, hohe Flügel!)
  const body    = { type: 'triL', x: 0, y: 2 / 3, rot: 180, flip: 1 }; // (-2,0),(2,0),(0,2)
  const chest   = at('triM', 225, 1, 2, [0, 0]);                        // (0,-2),(0,0),(2,0)
  const wing    = at('triL', 270, 1, 0, [0, 0]);                        // (0,-4),(0,0),(-2,-2)
  const wingTip = at('triS', 180, 1, 0, [0, -4]);                       // (-2,-4),(0,-4),(-1,-3)
  const head    = at('sq', 45, 1, 2, [2, 0]);                           // (2,-2),(3,-1),(2,0),(1,-1)
  const beak    = at('triS', 180, 1, 1, [2, -2]);                       // (2,-2),(4,-2),(3,-1)
  const tail    = at('para', 0, 1, 2, [-2, 0]);                         // (-5,1),(-3,1),(-2,0),(-4,0)
  return [wingTip, wing, chest, head, beak, body, tail];
}

function buildRitterburg() {
  // Mächtige 7-Teile-Ritterburg mit 2 hohen Ecktürmen, Burgmauer, Bastion und Wachturm!
  const towerL  = at('triL', 90, 1, 2, [0, 0]);       // (-2,-2),(-2,2),(0,0)
  const towerR  = at('triL', 270, 1, 2, [0, 0]);      // (2,-2),(2,2),(0,0)
  const gate    = at('sq', 45, 1, 0, [0, 0]);         // (0,0),(1,1),(0,2),(-1,1)
  const wallL   = at('triS', 0, 1, 2, [-1, 1]);       // (-2,2),(0,2),(-1,1)
  const wallR   = at('triS', 0, 1, 2, [1, 1]);        // (0,2),(2,2),(1,1)
  const bastion = at('triM', 135, 1, 2, [-2, 2]);     // (-4,2),(-2,2),(-2,0)
  const watch   = at('para', 90, 1, 0, [2, -2]);      // (2,-2),(2,0),(3,1),(3,-1)
  return [towerL, towerR, gate, wallL, wallR, bastion, watch];
}

export const LEVELS = [
  {
    id: 1,
    title: 'Erste Formen',
    subtitle: '3–4 Teile · Mit Hilfslinien',
    badge: '🏠',
    guide: 'full',
    tip: 'Ziehe die Teile auf die Form · Tippen dreht!',
    sticker: { emoji: '🏠', name: 'Traum-Häuschen' },
    puzzles: [
      { id: 'haeuschen', name: 'Häuschen', emoji: '🏠', pieces: normalizePuzzlePieces(buildHaeuschen()) },
      { id: 'tannenbaum', name: 'Tannenbaum', emoji: '🌲', pieces: normalizePuzzlePieces(buildTannenbaum()) },
      { id: 'boetchen', name: 'Bötchen', emoji: '⛵', pieces: normalizePuzzlePieces(buildBoetchen()) },
      { id: 'kleine-rakete', name: 'Kleine Rakete', emoji: '🚀', pieces: normalizePuzzlePieces(buildKleineRakete()) }
    ]
  },
  {
    id: 2,
    title: 'Kleine Tiere',
    subtitle: '5 Teile · Sanfte Hilfslinien',
    badge: '🐠',
    guide: 'soft',
    tip: 'Welches Tier versteckt sich hier? Tippen dreht!',
    sticker: { emoji: '🐠', name: 'Bunter Fisch' },
    puzzles: [
      { id: 'fisch', name: 'Fisch', emoji: '🐠', pieces: normalizePuzzlePieces(buildFisch()) },
      { id: 'schmetterling', name: 'Schmetterling', emoji: '🦋', pieces: normalizePuzzlePieces(buildSchmetterling()) },
      { id: 'kaetzchen', name: 'Kätzchen', emoji: '🐱', pieces: normalizePuzzlePieces(buildKaetzchen()) },
      { id: 'kueken', name: 'Küken', emoji: '🐥', pieces: normalizePuzzlePieces(buildKueken()) }
    ]
  },
  {
    id: 3,
    title: 'Abenteuer-Welt',
    subtitle: '5 Teile · Reiner Umriss',
    badge: '⛵',
    guide: 'none',
    tip: 'Ohne Linien! Der Tipp-Knopf 💡 hilft jederzeit.',
    sticker: { emoji: '⛵', name: 'Abenteuer-Schiff' },
    puzzles: [
      { id: 'segelschiff', name: 'Segelschiff', emoji: '⛵', pieces: normalizePuzzlePieces(buildSegelschiff()) },
      { id: 'pfeil', name: 'Schatz-Pfeil', emoji: '➡️', pieces: normalizePuzzlePieces(buildPfeil()) },
      { id: 'krone', name: 'Königskrone', emoji: '👑', pieces: normalizePuzzlePieces(buildKrone()) }
    ]
  },
  {
    id: 4,
    title: 'Großes Tangram',
    subtitle: 'Alle 7 Teile · Mit sanfter Hilfe',
    badge: '🚀',
    guide: 'soft',
    tip: 'Alle 7 Teile! Starte mit den großen Dreiecken.',
    sticker: { emoji: '🚀', name: 'Sternen-Rakete' },
    puzzles: [
      { id: 'grosses-haus', name: 'Großes Haus', emoji: '🏡', pieces: normalizePuzzlePieces(buildGrossesHaus()) },
      { id: 'grosse-rakete', name: 'Große Rakete', emoji: '🚀', pieces: normalizePuzzlePieces(buildGrosseRakete()) },
      { id: 'grosses-boot', name: 'Großes Boot', emoji: '⛵', pieces: normalizePuzzlePieces(buildGrossesBoot()) }
    ]
  },
  {
    id: 5,
    title: 'Tangram-Tiere',
    subtitle: 'Alle 7 Teile · Schattenriss',
    badge: '🦊',
    guide: 'none',
    tip: 'Schattenrätsel! Finde Platz für die großen Teile.',
    sticker: { emoji: '🦊', name: 'Schlauer Fuchs' },
    puzzles: [
      { id: 'fuchs', name: 'Fuchs', emoji: '🦊', pieces: normalizePuzzlePieces(buildFuchs()) },
      { id: 'schwan', name: 'Schwan', emoji: '🦢', pieces: normalizePuzzlePieces(buildSchwan()) },
      { id: 'hund', name: 'Hund', emoji: '🐶', pieces: normalizePuzzlePieces(buildHund()) }
    ]
  },
  {
    id: 6,
    title: 'Formen-Meister',
    subtitle: 'Alle 7 Teile · Meister-Rätsel',
    badge: '👑',
    guide: 'none',
    tip: 'Meister-Stufe! Zaubere Figuren aus allen 7 Teilen.',
    sticker: { emoji: '👑', name: 'Formen-Krone' },
    puzzles: [
      { id: 'herz', name: 'Zauber-Herz', emoji: '❤️', pieces: normalizePuzzlePieces(buildHerz()) },
      { id: 'vogel', name: 'Vogel im Flug', emoji: '🕊️', pieces: normalizePuzzlePieces(buildVogel()) },
      { id: 'ritterburg', name: 'Ritterburg', emoji: '🏰', pieces: normalizePuzzlePieces(buildRitterburg()) }
    ]
  }
];
