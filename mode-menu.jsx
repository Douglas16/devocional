/*
 * Componente único do menu de "tipo de devocional" (React).
 * Usado por app.jsx (Provérbios) e por app-pedro.jsx (Apocalipse, Daniel —
 * qualquer STUDY que declare hasCartaMode: true). Não duplicar este
 * componente nem a lista de modos em nenhum outro arquivo.
 * Depende de window.LectioMode (devotional-mode.js), carregado antes deste arquivo.
 */
(function () {
  function icon(name) {
    if (name === 'letter') {
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>;
    }
    if (name === 'cross') {
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18"/><path d="M6 8.5h12"/></svg>;
    }
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>;
  }

  const iconFor = (id) => id === 'carta' ? 'letter' : id === 'teologico' ? 'cross' : 'book';

  // props.teologico: a jornada tem o modo Teológico (opcional por livro).
  // Fora dele, um modo opcional escolhido em outro livro aparece como Clássico.
  function ModeMenu(props) {
    const onSetMode = props.onSetMode;
    const available = props.available;
    const MODES = window.LectioMode.MODES.filter(m => !m.optional || (m.id === 'teologico' && props.teologico));
    const mode = MODES.some(m => m.id === props.mode) ? props.mode : 'classico';
    const openState = React.useState(false);
    const isOpen = openState[0];
    const setOpen = openState[1];
    const ref = React.useRef(null);

    React.useEffect(() => {
      if (!isOpen) return;
      const onDocClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
      const onEsc = (e) => { if (e.key === 'Escape') setOpen(false); };
      document.addEventListener('mousedown', onDocClick);
      document.addEventListener('keydown', onEsc);
      return () => {
        document.removeEventListener('mousedown', onDocClick);
        document.removeEventListener('keydown', onEsc);
      };
    }, [isOpen]);

    if (!available) return null;

    return (
      <div className="mode-menu" ref={ref}>
        <button
          className="icon-btn"
          onClick={() => setOpen(o => !o)}
          title="Mudar tipo de devocional"
          aria-expanded={isOpen}
        >
          {icon(iconFor(mode))}
        </button>
        {isOpen && (
          <div className="mode-menu-panel">
            {MODES.map(m => (
              <button
                key={m.id}
                className={`mode-menu-item ${m.id === mode ? 'active' : ''}`}
                onClick={() => { onSetMode(m.id); setOpen(false); }}
              >
                <span className="mode-menu-item-icon">{icon(iconFor(m.id))}</span>
                <span className="mode-menu-item-text">
                  <span className="mode-menu-item-label">{m.label}</span>
                  <span className="mode-menu-item-desc">{m.desc}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  window.LectioModeMenu = ModeMenu;

  // Seção "Doutrinas na passagem" do modo Teológico: cada item tem topic
  // (chave de LectioMode.DOCTRINES), title, verses, text e refs [{ref, text}].
  function DoctrinesSection(props) {
    const items = props.items || [];
    const D = window.LectioMode.DOCTRINES;
    const topics = [];
    items.forEach(it => { if (topics.indexOf(it.topic) < 0) topics.push(it.topic); });
    return (
      <section className="section">
        <div className="section-title">Doutrinas na passagem</div>
        <div className="doctrine-topics">
          {topics.map(t => <span key={t} className="doctrine-tag">{(D[t] || { label: t }).label}</span>)}
        </div>
        <div className="doctrine-list">
          {items.map((it, i) => {
            const meta = D[it.topic] || { label: it.topic, area: '' };
            return (
              <article key={i} className="doctrine-card">
                <div className="doctrine-card-head">
                  <span className="doctrine-tag">{meta.label}</span>
                  {meta.area && <span className="doctrine-area mono">{meta.area}</span>}
                </div>
                <h3 className="doctrine-title serif">{it.title}</h3>
                {it.verses && <div className="doctrine-verses mono">{it.verses}</div>}
                <p className="doctrine-text">{it.text}</p>
                {it.refs && it.refs.length > 0 && (
                  <ul className="doctrine-refs">
                    {it.refs.map((r, j) => (
                      <li key={j}>
                        <span className="doctrine-ref-text serif">“{r.text}”</span>
                        <span className="doctrine-ref-ref mono">{r.ref}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  window.LectioDoctrines = DoctrinesSection;
})();
