import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X, Play, Pause, Printer, CheckCircle, Clock } from "lucide-react";
import {
  FicheAnimation, Bilingue, RITUEL_OUVERTURE, RITUEL_NOUVEAU, RITUEL_ENGAGEMENT_FAIRE,
  PHRASE_FIN, REGLE_DEBORDEMENT, dureeFiche,
} from "../constants/fichesAnimation";
import { ensureLogoLoaded, getLogoDataUrl } from "../lib/logo";

type Lang = "fr" | "dr";

const T = {
  fr: { lire: "À LIRE", faire: "À FAIRE", ou: "Où", materiel: "J'apporte", nouveau: "Nouveau", avant: "Avant de commencer",
        ilsDisent: "Ce qu'ils disent", jeReponds: "Ce que je réponds", personne: "Personne ne répond", chefLance: "Le chef lance",
        equipeRepond: "L'équipe répond", pieges: "Pièges à éviter", piegesSous: "Pour le chef, pas lu à voix haute",
        question: "La question du chantier", engagement: "L'engagement et la phrase de fin", min: "min" },
  dr: { lire: "للقراية", faire: "للدير", ou: "فين", materiel: "كنجيب", nouveau: "الجديد", avant: "قبل ما نبداو",
        ilsDisent: "شنو كيقولو", jeReponds: "شنو كنجاوب", personne: "حتى واحد ما جاوب", chefLance: "الشاف كيبدا",
        equipeRepond: "الفريق كيجاوب", pieges: "الأخطاء لي خاص نتجنبو", piegesSous: "للشاف، ماشي للقراية بصوت عالي",
        question: "سؤال الشانطي", engagement: "الالتزام وجملة الختم", min: "د" },
} as const;

// Les indications entre crochets ([attendre], [frapper]…) sont des gestes, pas du texte à lire : on les distingue.
function Texte({ texte, lang }: { texte: string; lang: Lang }) {
  const parts = texte.split(/(\[[^\]]+\])/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("[") && p.endsWith("]")
          ? <span key={i} className="italic text-amber-300/80 font-semibold">{p}</span>
          : <React.Fragment key={i}>{p}</React.Fragment>
      )}
    </>
  );
}

function Bloc({ type, texte, lang }: { type: "lire" | "faire"; texte: string; lang: Lang }) {
  const lire = type === "lire";
  return (
    <div
      dir={lang === "dr" ? "rtl" : "ltr"}
      className={`rounded-2xl p-5 sm:p-6 ${lire ? "bg-white/10 border-s-4 border-[#D4AF37]" : "bg-slate-800/70 border border-slate-600"}`}
    >
      <p className={`text-[11px] font-black tracking-widest mb-2 ${lire ? "text-[#D4AF37]" : "text-slate-300"}`}>
        {lire ? T[lang].lire : T[lang].faire}
      </p>
      <p className={`${lire ? "text-xl sm:text-2xl font-semibold text-white" : "text-base sm:text-lg text-slate-200"} leading-relaxed`}>
        <Texte texte={texte} lang={lang} />
      </p>
    </div>
  );
}

interface Etape { id: string; numero: string; titre: string; minutes: number; contenu: (lang: Lang) => React.ReactNode; }

function construireEtapes(fiche: FicheAnimation): Etape[] {
  const etapes: Etape[] = [];

  etapes.push({
    id: "ouverture", numero: "0", titre: "Avant de commencer", minutes: RITUEL_OUVERTURE.minutes,
    contenu: (lang) => (
      <div className="space-y-4">
        <div dir={lang === "dr" ? "rtl" : "ltr"} className="rounded-2xl bg-slate-800/70 border border-slate-600 p-5 space-y-3">
          <p className="text-base text-slate-200"><span className="font-black text-[#D4AF37]">{T[lang].ou} : </span>{fiche.ou[lang]}</p>
          <p className="text-base text-slate-200"><span className="font-black text-[#D4AF37]">{T[lang].materiel} : </span>{fiche.materiel[lang]}</p>
          <p className="text-base text-slate-200"><span className="font-black text-[#D4AF37]">{T[lang].nouveau} : </span>{RITUEL_NOUVEAU[lang]}</p>
        </div>
        <div dir={lang === "dr" ? "rtl" : "ltr"} className="rounded-2xl bg-white/10 border-s-4 border-[#D4AF37] p-5 sm:p-6">
          <p className="text-[11px] font-black tracking-widest text-[#D4AF37] mb-3">{T[lang].avant}</p>
          <ol className="space-y-3 text-xl sm:text-2xl font-semibold text-white leading-relaxed list-decimal ms-6">
            {RITUEL_OUVERTURE.gestes.map((g, i) => <li key={i}>{g[lang]}</li>)}
          </ol>
        </div>
      </div>
    ),
  });

  fiche.blocs.forEach((bl) => {
    etapes.push({
      id: bl.numero, numero: bl.numero, titre: bl.titre, minutes: bl.minutes,
      contenu: (lang) => (
        <div className="space-y-4">
          {/* Pour la démonstration, le geste vient avant le texte ; pour les autres blocs, le texte vient en premier. */}
          {bl.aFaire && bl.titre.toLowerCase().includes("démonstration") && <Bloc type="faire" texte={bl.aFaire[lang]} lang={lang} />}
          {bl.aLire && <Bloc type="lire" texte={bl.aLire[lang]} lang={lang} />}
          {bl.aFaire && !bl.titre.toLowerCase().includes("démonstration") && <Bloc type="faire" texte={bl.aFaire[lang]} lang={lang} />}
          {bl.numero === "③" && (
            <p dir={lang === "dr" ? "rtl" : "ltr"} className="text-sm text-slate-400 italic">{REGLE_DEBORDEMENT[lang]}</p>
          )}
        </div>
      ),
    });
  });

  etapes.push({
    id: "question", numero: "⑤", titre: "La question du chantier", minutes: fiche.question.minutes,
    contenu: (lang) => (
      <div className="space-y-4">
        <Bloc type="lire" texte={lang === "fr" ? fiche.question.fr : fiche.question.dr} lang={lang} />
        <div dir={lang === "dr" ? "rtl" : "ltr"} className="rounded-2xl border border-slate-600 overflow-hidden">
          <div className="grid grid-cols-2 bg-slate-800 text-[11px] font-black tracking-widest text-[#D4AF37]">
            <div className="p-3">{T[lang].ilsDisent}</div>
            <div className="p-3">{T[lang].jeReponds}</div>
          </div>
          {fiche.question.reponses.map((r, i) => (
            <div key={i} className="grid grid-cols-2 border-t border-slate-700 text-base text-slate-100">
              <div className="p-3 italic text-slate-300">{r.disent[lang]}</div>
              <div className="p-3 font-semibold">{r.repondre[lang]}</div>
            </div>
          ))}
          <div className="grid grid-cols-2 border-t border-slate-700 bg-red-950/40 text-base text-slate-100">
            <div className="p-3 font-black text-red-300">{T[lang].personne}</div>
            <div className="p-3 font-semibold"><Texte texte={fiche.question.siPersonneNeRepond[lang]} lang={lang} /></div>
          </div>
        </div>
      </div>
    ),
  });

  etapes.push({
    id: "engagement", numero: "⑥", titre: "L'engagement et la phrase de fin", minutes: 1,
    contenu: (lang) => (
      <div className="space-y-4">
        <Bloc type="lire" texte={fiche.engagement[lang]} lang={lang} />
        <Bloc type="faire" texte={RITUEL_ENGAGEMENT_FAIRE[lang]} lang={lang} />
        <div dir={lang === "dr" ? "rtl" : "ltr"} className="rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/50 p-5 sm:p-6 space-y-3">
          <p className="text-xl sm:text-2xl font-black text-white"><span className="text-[11px] tracking-widest text-[#D4AF37] block mb-1">{T[lang].chefLance}</span>{PHRASE_FIN.chef[lang]}</p>
          <p className="text-xl sm:text-2xl font-black text-white"><span className="text-[11px] tracking-widest text-[#D4AF37] block mb-1">{T[lang].equipeRepond}</span>{PHRASE_FIN.equipe[lang]}</p>
        </div>
      </div>
    ),
  });

  etapes.push({
    id: "pieges", numero: "!", titre: "Pièges à éviter", minutes: 0,
    contenu: (lang) => (
      <div dir={lang === "dr" ? "rtl" : "ltr"} className="rounded-2xl bg-red-950/40 border border-red-800/60 p-5 sm:p-6">
        <p className="text-[11px] font-black tracking-widest text-red-300 mb-3">{T[lang].piegesSous}</p>
        <ul className="space-y-3 text-lg text-slate-100 leading-relaxed list-disc ms-6">
          {fiche.pieges.map((p, i) => <li key={i}>{p[lang]}</li>)}
        </ul>
      </div>
    ),
  });

  return etapes;
}

const mmss = (s: number) => {
  const a = Math.abs(s);
  return `${s < 0 ? "-" : ""}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
};

/** Mode « J'anime » : un bloc par écran, gros caractères, bascule FR / Darija, minuteur par bloc. */
export function FicheAnimateur({
  fiche, titre, onClose, onEnregistrer,
}: {
  fiche: FicheAnimation; titre: string; onClose: () => void; onEnregistrer?: () => void;
}) {
  const etapes = useMemo(() => construireEtapes(fiche), [fiche]);
  const [i, setI] = useState(0);
  const [lang, setLang] = useState<Lang>("fr");
  const [reste, setReste] = useState(etapes[0].minutes * 60);
  const [marche, setMarche] = useState(false);
  const haut = useRef<HTMLDivElement>(null);
  const etape = etapes[i];

  useEffect(() => {
    setReste(etape.minutes * 60);
    setMarche(false);
    haut.current?.scrollTo({ top: 0 });
  }, [i]);

  useEffect(() => {
    if (!marche) return;
    const id = window.setInterval(() => setReste((r) => r - 1), 1000);
    return () => window.clearInterval(id);
  }, [marche]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((x) => Math.min(x + 1, etapes.length - 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(x - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [etapes.length, onClose]);

  const dernier = i === etapes.length - 1;
  const depasse = etape.minutes > 0 && reste < 0;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 text-white flex flex-col" role="dialog" aria-label={`Causerie ${titre}`}>
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800">
        <div className="min-w-0">
          <p className="text-[10px] font-black tracking-widest text-[#D4AF37]">CAUSERIE HYDROMINES · {dureeFiche(fiche)} {T.fr.min.toUpperCase()}</p>
          <h2 className="text-base sm:text-lg font-black uppercase truncate">{titre}</h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex rounded-xl overflow-hidden border border-slate-700">
            <button onClick={() => setLang("fr")} className={`px-3 py-2 text-xs font-black ${lang === "fr" ? "bg-[#D4AF37] text-slate-950" : "bg-slate-900 text-slate-300"}`}>FR</button>
            <button onClick={() => setLang("dr")} className={`px-3 py-2 text-xs font-black ${lang === "dr" ? "bg-[#D4AF37] text-slate-950" : "bg-slate-900 text-slate-300"}`}>دارجة</button>
          </div>
          <button onClick={onClose} aria-label="Fermer" className="p-2 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800"><X className="w-5 h-5" /></button>
        </div>
      </div>

      <div className="h-1 bg-slate-800 flex">
        {etapes.map((e, k) => (
          <button key={e.id} onClick={() => setI(k)} aria-label={`Bloc ${e.numero}`}
            className={`flex-1 border-e border-slate-950 ${k < i ? "bg-[#D4AF37]" : k === i ? "bg-[#E82127]" : "bg-slate-700"}`} />
        ))}
      </div>

      <div ref={haut} className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-2xl sm:text-3xl font-black">
              <span className="text-[#D4AF37]">{etape.numero}</span> {etape.titre}
            </h3>
            {etape.minutes > 0 && (
              <button onClick={() => setMarche((m) => !m)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-black tabular-nums ${depasse ? "bg-red-900/60 border-red-500 text-red-200" : "bg-slate-900 border-slate-700 text-slate-100"}`}>
                {marche ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <Clock className="w-4 h-4 opacity-70" /> {mmss(reste)}
              </button>
            )}
          </div>
          {etape.contenu(lang)}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-slate-800">
        <button onClick={() => setI((x) => Math.max(x - 1, 0))} disabled={i === 0}
          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm font-black disabled:opacity-30">
          <ArrowLeft className="w-4 h-4" /> Précédent
        </button>
        <span className="text-xs font-bold text-slate-400">{i + 1} / {etapes.length}</span>
        {dernier ? (
          <div className="flex gap-2">
            {onEnregistrer && (
              <button onClick={onEnregistrer} className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-black">
                <CheckCircle className="w-4 h-4" /> Enregistrer la séance
              </button>
            )}
            <button onClick={onClose} className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm font-black">Terminer</button>
          </div>
        ) : (
          <button onClick={() => setI((x) => Math.min(x + 1, etapes.length - 1))}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#D4AF37] text-slate-950 text-sm font-black">
            Suivant <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ── Impression : le français d'abord, puis la Darija. À plastifier et ranger dans la pochette du chantier. ──
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const gestes = (s: string) => esc(s).replace(/(\[[^\]]+\])/g, "<em>$1</em>");

function faceHtml(fiche: FicheAnimation, titre: string, lang: Lang, logo: string): string {
  const t = T[lang];
  const rtl = lang === "dr";
  const lire = (x?: Bilingue) => x ? `<div class="lire"><b>${t.lire}</b><p>${gestes(x[lang])}</p></div>` : "";
  const faire = (x?: Bilingue) => x ? `<div class="faire"><b>${t.faire}</b><p>${gestes(x[lang])}</p></div>` : "";
  const blocs = fiche.blocs.map((bl) => {
    const demo = bl.titre.toLowerCase().includes("démonstration");
    return `<section${bl.numero === "③" ? ' class="saut"' : ""}><h3><span>${bl.numero}</span> ${esc(bl.titre)} · ${bl.minutes} ${t.min}</h3>${demo ? faire(bl.aFaire) + lire(bl.aLire) : lire(bl.aLire) + faire(bl.aFaire)}</section>`;
  }).join("");
  const reponses = fiche.question.reponses.map((r) =>
    `<tr><td class="dit">${esc(r.disent[lang])}</td><td>${esc(r.repondre[lang])}</td></tr>`).join("");
  return `
  <div class="langue" dir="${rtl ? "rtl" : "ltr"}">
    <header>
      ${logo ? `<img src="${logo}" alt="Hydromines" />` : ""}
      <div><small>CAUSERIE HYDROMINES · ${dureeFiche(fiche)} ${t.min}</small><h1>${esc(titre)}</h1></div>
    </header>
    <div class="cadre"><p><b>${t.ou} :</b> ${esc(fiche.ou[lang])}</p><p><b>${t.materiel} :</b> ${esc(fiche.materiel[lang])}</p><p><b>${t.nouveau} :</b> ${esc(RITUEL_NOUVEAU[lang])}</p></div>
    <section><h3><span>0</span> ${t.avant} · ${RITUEL_OUVERTURE.minutes} ${t.min}</h3><ol>${RITUEL_OUVERTURE.gestes.map((g) => `<li>${esc(g[lang])}</li>`).join("")}</ol></section>
    ${blocs}
    <section class="saut"><h3><span>⑤</span> ${t.question} · ${fiche.question.minutes} ${t.min}</h3>
      <div class="lire"><b>${t.lire}</b><p>${gestes(lang === "fr" ? fiche.question.fr : fiche.question.dr)}</p></div>
      <table><thead><tr><th>${t.ilsDisent}</th><th>${t.jeReponds}</th></tr></thead><tbody>${reponses}
      <tr class="personne"><td class="dit"><b>${t.personne}</b></td><td>${gestes(fiche.question.siPersonneNeRepond[lang])}</td></tr></tbody></table>
    </section>
    <section class="saut"><h3><span>⑥</span> ${t.engagement} · 1 ${t.min}</h3>${lire(fiche.engagement)}${faire(RITUEL_ENGAGEMENT_FAIRE)}
      <div class="fin"><p><small>${t.chefLance}</small>${esc(PHRASE_FIN.chef[lang])}</p><p><small>${t.equipeRepond}</small>${esc(PHRASE_FIN.equipe[lang])}</p></div>
    </section>
    <section class="pieges"><h3><span>!</span> ${t.pieges} <small>(${t.piegesSous})</small></h3><ul>${fiche.pieges.map((p) => `<li>${esc(p[lang])}</li>`).join("")}</ul></section>
  </div>`;
}

const CSS_BASE = `
* { box-sizing: border-box; }
body { margin: 0; font-family: "Segoe UI", Tahoma, "Noto Naskh Arabic", Arial, sans-serif; color: #0f172a; font-size: 11pt; line-height: 1.36; }
.langue { break-before: page; }
.langue:first-child { break-before: auto; }
.langue[dir=rtl] { font-size: 12pt; line-height: 1.5; }
header { display: flex; align-items: center; gap: 10px; border-bottom: 3px solid #D4AF37; padding-bottom: 4px; margin-bottom: 6px; }
header img { height: 32px; }
header small { color: #B8960C; font-weight: 800; letter-spacing: .08em; font-size: 8pt; }
h1 { font-size: 15pt; margin: 0; text-transform: uppercase; }
h3 { font-size: 12pt; margin: 7px 0 3px; break-after: avoid; }

h3 span { color: #E82127; }
h3 small { font-weight: 400; color: #475569; }
section { margin-bottom: 2px; }
.cadre { background: #f1f5f9; border-radius: 6px; padding: 4px 8px; font-size: 10.5pt; }
.cadre p { margin: 1px 0; }
.lire { border-inline-start: 4px solid #D4AF37; background: #fffbeb; padding: 3px 8px; margin: 3px 0; font-weight: 600; break-inside: avoid; }
.faire { border: 1px solid #94a3b8; background: #f8fafc; padding: 3px 8px; margin: 3px 0; font-size: 10.5pt; break-inside: avoid; }
.lire b, .faire b { display: block; font-size: 8pt; letter-spacing: .1em; color: #B8960C; }
.faire b { color: #475569; }
.lire p, .faire p { margin: 2px 0 0; }
em { color: #92400e; font-weight: 700; }
ol, ul { margin: 4px 0; padding-inline-start: 20px; }
table { width: 100%; border-collapse: collapse; margin-top: 4px; font-size: 11pt; }
tr { break-inside: avoid; }
th, td { border: 1px solid #94a3b8; padding: 4px 6px; vertical-align: top; text-align: start; }
th { background: #0f172a; color: #fff; font-size: 9pt; }
td.dit { font-style: italic; background: #f8fafc; width: 40%; }
tr.personne td { background: #fef2f2; }
.fin { background: #0f172a; color: #fff; border-radius: 6px; padding: 6px 10px; margin-top: 5px; font-weight: 800; font-size: 14pt; break-inside: avoid; }
.fin p { margin: 3px 0; }
.fin small { display: block; font-size: 8pt; letter-spacing: .1em; color: #D4AF37; }
.pieges { font-size: 11pt; }
`;

export type FormatPapier = "A4" | "A5";
const CSS_FORMAT: Record<FormatPapier, string> = {
  A4: `@page { size: A4; margin: 10mm; } body { font-size: 11pt; } .langue[dir=rtl] { font-size: 12pt; }`,
  A5: `@page { size: A5; margin: 7mm; } .saut { break-before: page; } .saut h3:first-child { margin-top: 0; }`,
};


/** Document complet à imprimer : français puis Darija. A4 : 2 faces par langue. A5 : faces plus petites, plus nombreuses. */
export function htmlImpression(fiche: FicheAnimation, titre: string, logo: string, format: FormatPapier = "A4"): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>Causerie Hydromines · ${esc(titre)}</title><style>${CSS_BASE}${CSS_FORMAT[format]}</style></head><body>${faceHtml(fiche, titre, "fr", logo)}${faceHtml(fiche, titre, "dr", logo)}</body></html>`;
}

export async function imprimerFiche(fiche: FicheAnimation, titre: string, format: FormatPapier = "A4") {
  // La fenêtre est ouverte tout de suite (clic de l'utilisateur) pour ne pas être bloquée, puis remplie.
  const w = window.open("", "_blank");
  if (!w) { alert("Autorisez les fenêtres pop-up pour imprimer la fiche."); return; }
  await ensureLogoLoaded();
  const logo = getLogoDataUrl();
  w.document.write(htmlImpression(fiche, titre, logo, format));
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 400);
}
