import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const initialStories = [
  { id: 1, child: "Nina", age: 9, universe: "Aventure", chapter: "1 / 12", status: "Lettre à générer", waiting: "Les agents", sent: "—", reminders: 0, finished: 0, level: "CM1" },
  { id: 2, child: "Léo", age: 6, universe: "Médiéval", chapter: "4 / 12", status: "Lettre à générer", waiting: "Les agents", sent: "5 déc.", reminders: 0, finished: 0, level: "CP" },
  { id: 3, child: "Inès", age: 7, universe: "Espace", chapter: "7 / 12", status: "Lettre à générer", waiting: "Les agents", sent: "4 déc.", reminders: 0, finished: 1, level: "CE1" },
  { id: 4, child: "Sacha", age: 7, universe: "Ninja", chapter: "2 / 12", status: "Lettre à générer", waiting: "Les agents", sent: "5 déc.", reminders: 0, finished: 0, level: "CE1" },
  { id: 5, child: "Lou", age: 8, universe: "Médiéval", chapter: "9 / 12", status: "Lettre à relire", waiting: "Le gestionnaire", sent: "4 déc.", reminders: 0, finished: 1, level: "CE2" },
  { id: 6, child: "Adam", age: 6, universe: "Espace", chapter: "1 / 12", status: "Lettre à envoyer", waiting: "Le gestionnaire", sent: "—", reminders: 0, finished: 0, level: "CP" },
  { id: 7, child: "Hugo", age: 8, universe: "Aventure", chapter: "3 / 12", status: "En attente du choix", waiting: "La famille", sent: "9 déc.", reminders: 0, finished: 0, level: "CE2" },
  { id: 8, child: "Jade", age: 9, universe: "Ninja", chapter: "6 / 12", status: "À relancer", waiting: "La famille", sent: "30 nov.", reminders: 0, finished: 0, level: "CM1" },
  { id: 9, child: "Noé", age: 8, universe: "Vie quotidienne", chapter: "5 / 12", status: "En pause", waiting: "La famille", sent: "7 nov.", reminders: 3, finished: 0, level: "CE2" },
  { id: 10, child: "Maya", age: 10, universe: "Aventure", chapter: "12 / 12", status: "Terminée", waiting: "Rien", sent: "2 déc.", reminders: 0, finished: 2, level: "CM2" }
];

const navItems = [
  ["overview", "Vue d’ensemble", "▦"],
  ["stories", "Histoires", "▤"],
  ["generation", "Générations IA", "✳"],
  ["review", "Validation des lettres", "✓"]
];

function Status({ value }) {
  const styles = {
    "Lettre à générer": "blue", "Lettre à relire": "amber", "Lettre à envoyer": "green",
    "En attente du choix": "violet", "À relancer": "orange", "En pause": "gray", "Terminée": "green"
  };
  return <span className={`status ${styles[value] || "gray"}`}><i />{value}</span>;
}

function App() {
  const [page, setPage] = useState("overview");
  const [stories, setStories] = useState(initialStories);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Tous");
  const [selected, setSelected] = useState(5);
  const [toast, setToast] = useState("");
  const [comment, setComment] = useState("");
  const [showDetails, setShowDetails] = useState(false);

  const selectedStory = stories.find(s => s.id === selected) || stories[4];
  const pending = stories.filter(s => s.status === "Lettre à relire");
  const filteredStories = useMemo(() => stories.filter(s =>
    (filter === "Tous" || s.status === filter) &&
    `${s.child} ${s.universe} ${s.status}`.toLowerCase().includes(query.toLowerCase())
  ), [stories, filter, query]);

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const updateStatus = (id, status, waiting) => {
    setStories(prev => prev.map(s => s.id === id ? { ...s, status, waiting } : s));
  };

  const validate = () => {
    updateStatus(selectedStory.id, "Lettre à envoyer", "Le gestionnaire");
    notify(`Chapitre de ${selectedStory.child} validé — statut mis à jour.`);
    setPage("stories");
  };

  const requestCorrection = () => {
    if (!comment.trim()) return notify("Ajoutez un commentaire pour demander une correction.");
    updateStatus(selectedStory.id, "Lettre à générer", "Les agents");
    notify("Correction demandée. La génération est remise dans la file des agents.");
    setComment("");
    setPage("stories");
  };

  const title = navItems.find(n => n[0] === page)?.[1] || "Vue d’ensemble";

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">G</div><div><b>G2M</b><small>STORY STUDIO</small></div></div>
      <div className="workspace-label">ESPACE DE TRAVAIL</div>
      <nav>{navItems.map(([id, label, icon]) =>
        <button key={id} className={`nav-item ${page === id ? "active" : ""}`} onClick={() => setPage(id)}>
          <span className="nav-icon">{icon}</span>{label}
          {id === "review" && pending.length > 0 && <em>{pending.length}</em>}
        </button>
      )}</nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon">?</div><b>Besoin d’aide ?</b><p>Consultez le guide de gestion des histoires.</p><button onClick={() => notify("Guide de démonstration — à connecter.")}>Ouvrir le guide ↗</button></div>
        <div className="profile"><div className="avatar">GM</div><div><b>Gestionnaire</b><small>Administrateur</small></div><span>•••</span></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="breadcrumb">G2M Studio <span>/</span> {title}</div><div className="top-actions"><span className="demo-pill">● Environnement démo</span><button className="icon-button" onClick={() => notify("Aucune nouvelle notification.")}>♧</button><div className="avatar small">GM</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">SAMEDI 12 DÉCEMBRE 2026</div><h1>{page === "overview" ? "Bonjour, gestionnaire 👋" : title}</h1><p>{page === "overview" ? "Voici ce qui se passe sur vos histoires aujourd’hui." : page === "stories" ? "Retrouvez et suivez toutes les histoires de votre service." : page === "generation" ? "Surveillez les agents, les itérations et les coûts de génération." : "Relisez les nouveaux chapitres avant leur envoi aux familles."}</p></div>
          {page === "overview" && <button className="primary-button" onClick={() => setPage("stories")}>Voir les histoires <span>→</span></button>}
        </div>

        {page === "overview" && <Overview stories={stories} setPage={setPage} setSelected={setSelected} />}
        {page === "stories" && <Stories stories={filteredStories} query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} onSelect={(id) => {setSelected(id); setShowDetails(true);}} />}
        {page === "generation" && <Generation notify={notify} />}
        {page === "review" && <Review stories={pending} selected={selectedStory} setSelected={setSelected} comment={comment} setComment={setComment} onValidate={validate} onCorrection={requestCorrection} />}
      </div>
    </main>
    {showDetails && <div className="modal-backdrop" onClick={() => setShowDetails(false)}><div className="modal" onClick={e => e.stopPropagation()}><button className="close" onClick={() => setShowDetails(false)}>×</button><div className="eyebrow">FICHE HISTOIRE</div><h2>{selectedStory.child} — {selectedStory.universe}</h2><p>{selectedStory.age} ans · {selectedStory.level} · Chapitre {selectedStory.chapter}</p><Status value={selectedStory.status}/><div className="detail-grid"><div><small>En attente de</small><b>{selectedStory.waiting}</b></div><div><small>Relances</small><b>{selectedStory.reminders}</b></div><div><small>Histoires terminées</small><b>{selectedStory.finished}</b></div></div><p className="muted">Données fictives issues du jeu de données du brief du hackathon.</p></div></div>}
    {toast && <div className="toast">✓ &nbsp;{toast}</div>}
  </div>;
}

function Overview({ stories, setPage, setSelected }) {
  const count = status => stories.filter(s => s.status === status).length;
  return <>
    <div className="stats-grid">
      <Stat label="Histoires suivies" value={stories.length} note="Toutes les saisons" icon="▤" tone="blue"/>
      <Stat label="Générations en cours" value={count("Lettre à générer")} note="En attente des agents" icon="✳" tone="purple"/>
      <Stat label="À valider" value={count("Lettre à relire")} note="Action requise" icon="✓" tone="amber"/>
      <Stat label="À envoyer" value={count("Lettre à envoyer")} note="Prêtes après validation" icon="↗" tone="green"/>
    </div>
    <div className="overview-grid">
      <section className="panel"><div className="panel-head"><div><h3>Histoires à traiter</h3><p>Les éléments qui nécessitent une attention.</p></div><button className="text-button" onClick={() => setPage("stories")}>Tout voir →</button></div>
        <div className="attention-list">
          {stories.filter(s => ["Lettre à relire", "Lettre à envoyer", "À relancer"].includes(s.status)).map(s => <div className="attention-row" key={s.id}><div className="story-avatar">{s.child[0]}</div><div className="attention-main"><b>{s.child}</b><small>{s.universe} · Chapitre {s.chapter}</small></div><Status value={s.status}/><button className="arrow-button" onClick={() => {setSelected(s.id);setPage(s.status === "Lettre à relire" ? "review" : "stories");}}>→</button></div>)}
        </div>
      </section>
      <section className="panel cost-panel"><div className="panel-head"><div><h3>Coût des générations</h3><p>Simulation de suivi des coûts</p></div><span className="mini-icon">€</span></div><div className="cost-number">2,46 €</div><div className="cost-caption">Coût estimé cumulé · données de démonstration</div><div className="cost-breakdown"><div><span>Appels IA</span><b>18</b></div><div><span>Itérations moyennes</span><b>2,4</b></div><div><span>Temps moyen</span><b>01:42</b></div></div><button className="secondary-button full" onClick={() => setPage("generation")}>Voir le monitoring →</button></section>
    </div>
    <section className="panel table-panel"><div className="panel-head"><div><h3>Activité récente</h3><p>Vue rapide des histoires suivies.</p></div><button className="text-button" onClick={() => setPage("stories")}>Voir toutes les histoires →</button></div><StoryTable stories={stories.slice(0,5)} onSelect={id => {setSelected(id);setPage("stories");}} /></section>
  </>;
}

function Stat({ label, value, note, icon, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}

function Stories({ stories, query, setQuery, filter, setFilter, onSelect }) {
  const filters = ["Tous", "Lettre à générer", "Lettre à relire", "Lettre à envoyer", "En attente du choix", "À relancer", "En pause", "Terminée"];
  return <section className="panel table-panel"><div className="toolbar"><div className="searchbox"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher un enfant, un univers..." /></div><select value={filter} onChange={e => setFilter(e.target.value)}>{filters.map(f => <option key={f}>{f}</option>)}</select></div><StoryTable stories={stories} onSelect={onSelect}/><div className="table-footer">{stories.length} histoire(s) affichée(s) <span>Jeu de données fictif · 10 histoires</span></div></section>;
}

function StoryTable({ stories, onSelect }) {
  return <div className="table-wrap"><table><thead><tr><th>ENFANT</th><th>UNIVERS</th><th>CHAPITRE</th><th>STATUT</th><th>EN ATTENTE DE</th><th></th></tr></thead><tbody>
    {stories.map(s => <tr key={s.id} onClick={() => onSelect(s.id)}><td><div className="child-cell"><div className="story-avatar">{s.child[0]}</div><div><b>{s.child}</b><small>{s.age} ans · {s.level}</small></div></div></td><td>{s.universe}</td><td><b>{s.chapter}</b></td><td><Status value={s.status}/></td><td className="muted">{s.waiting}</td><td><button className="arrow-button">→</button></td></tr>)}
    {stories.length === 0 && <tr><td colSpan="6" className="empty">Aucune histoire ne correspond à votre recherche.</td></tr>}
  </tbody></table></div>;
}

function Generation({ notify }) {
  const [iteration, setIteration] = useState(3);
  const [running, setRunning] = useState(true);
  const steps = [
    ["Scénariste", "Chapitre structuré selon le choix de l’enfant", "Terminé", "100%"],
    ["Rédacteur", "Dialogue et narration à plusieurs voix", "Terminé", "100%"],
    ["Adaptateur", "Ajustement du vocabulaire et de la longueur", running ? "En cours" : "En pause", "72%"],
    ["Dessinateur", "Illustrations cohérentes avec le héros", "En attente", "0%"],
    ["Relecteur", "Évaluation de la qualité finale", "En attente", "0%"]
  ];
  return <div className="generation-layout"><section className="panel"><div className="panel-head"><div><h3>Génération en cours — Léo</h3><p>Chapitre 4 · Univers médiéval · Démo simulée</p></div><span className="live-tag"><i/> {running ? "EN COURS" : "EN PAUSE"}</span></div><div className="generation-progress"><div><b>Progression du workflow</b><strong>{running ? "60%" : "En pause"}</strong></div><div className="progress"><span style={{width: running ? "60%" : "40%"}}/></div><small>Étape 3 sur 5 · Itération {iteration}/5</small></div><div className="agent-list">{steps.map((s,i)=><div className="agent-row" key={s[0]}><div className={`agent-symbol ${i < 2 ? "done" : i === 2 && running ? "active" : ""}`}>{["✎","Aa","文","✧","✓"][i]}</div><div className="agent-info"><b>{s[0]}</b><small>{s[1]}</small><div className="agent-progress"><span style={{width:s[3]}}/></div></div><span className={`step-state ${s[2] === "Terminé" ? "complete" : s[2] === "En cours" ? "working" : ""}`}>{s[2]}</span></div>)}</div><div className="panel-actions"><button className="secondary-button" onClick={() => {setRunning(!running);notify(running ? "Génération mise en pause." : "Génération reprise.");}}>{running ? "Ⅱ Mettre en pause" : "▶ Reprendre"}</button><button className="primary-button" onClick={() => {setIteration(Math.min(5,iteration+1));notify("Itération de démonstration ajoutée.");}}>Simuler une itération ↗</button></div></section>
    <aside className="panel metrics-panel"><h3>Mesures de génération</h3><p>Valeurs de démonstration</p><div className="metric"><small>Score du relecteur</small><b>82<span>/100</span></b><div className="progress"><span style={{width:"82%"}}/></div><em>Objectif : 90/100</em></div><div className="metric-pair"><div><small>Itération</small><b>{iteration}/5</b></div><div><small>Appels IA</small><b>12</b></div></div><div className="metric-pair"><div><small>Durée</small><b>01:42</b></div><div><small>Coût estimé</small><b>0,18 €</b></div></div><div className="review-note"><b>Dernière remarque du relecteur</b><p>« Le dialogue est vivant. Simplifier quelques mots pour mieux correspondre au niveau CP. »</p></div></aside></div>;
}

function Review({ stories, selected, setSelected, comment, setComment, onValidate, onCorrection }) {
  const current = stories.find(s => s.id === selected.id) || stories[0];
  return <div className="review-layout"><section className="panel review-content"><div className="panel-head"><div><div className="eyebrow">FILE DE VALIDATION</div><h3>{current ? `Chapitre de ${current.child}` : "Aucune lettre à relire"}</h3><p>{current ? `${current.universe} · Chapitre ${current.chapter}` : "Les nouveaux chapitres apparaîtront ici."}</p></div>{current && <span className="score-badge">93 / 100</span>}</div>
    {current ? <><div className="letter-preview"><div className="letter-kicker">UNE NOUVELLE AVENTURE COMMENCE...</div><h2>Le secret de la porte oubliée</h2><div className="illustration-placeholder"><div className="illustration-scene"><span>🏰</span><span>🧒🏻</span><span>🐈</span><span>✨</span></div><small>Illustration du chapitre · aperçu de démonstration</small></div><p className="story-text">Léo posa doucement la main sur la vieille pierre. Moustache, son fidèle chat, avançait devant lui dans le tunnel sombre.</p><p className="story-text child-line">— Regarde ! Il y a une lumière tout au fond ! chuchota Léo.</p><p className="story-text">Un petit bruit résonna derrière la porte. Quelqu’un semblait attendre de l’autre côté...</p><div className="choice-box"><b>Et maintenant, que va-t-il se passer ?</b><p>1. Léo pousse doucement la porte.</p><p>2. Moustache explore un passage secret.</p></div></div><div className="review-feedback"><b>Retour du relecteur IA</b><p>Histoire cohérente, suspense adapté à l’âge et héros reconnaissable. Le vocabulaire est globalement adapté au niveau indiqué.</p></div><div className="correction-box"><label>Commentaire si une correction est nécessaire</label><textarea value={comment} onChange={e=>setComment(e.target.value)} placeholder="Ex. : simplifier le vocabulaire du deuxième paragraphe..." /></div><div className="review-actions"><button className="secondary-button" onClick={onCorrection}>↻ Demander une correction</button><button className="primary-button" onClick={onValidate}>✓ Valider le chapitre</button></div></> : <div className="empty large">Aucune lettre n’attend de validation pour le moment.</div>}
  </section><aside className="panel queue-panel"><h3>À relire <span>{stories.length}</span></h3><p>Chapitres en attente de validation</p>{stories.map(s=><button key={s.id} className={`queue-item ${s.id===current?.id?"selected":""}`} onClick={()=>setSelected(s.id)}><div className="story-avatar">{s.child[0]}</div><div><b>{s.child}</b><small>{s.universe} · {s.chapter}</small></div><span>›</span></button>)}{stories.length===0&&<p className="muted">La file est vide.</p>}</aside></div>;
}

createRoot(document.getElementById("root")).render(<App />);