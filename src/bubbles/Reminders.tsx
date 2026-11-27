import { useRef, useState } from 'react';
import { useApp } from '../lib/context';
import { formatDue, newId, reminderToICS, sortReminders, type Reminder } from '../lib/reminders';
import { haptic } from '../lib/haptics';
import { IconBell, IconCalendar, IconCheck, IconEdit, IconPlus, IconTrash } from '../components/Icons';

/** Valeur pour <input type="datetime-local"> à partir d'un ISO, en heure locale */
const toLocalInput = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
};
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

function Compact() {
  const { reminders } = useApp();
  const active = sortReminders(reminders).filter((r) => !r.done);
  return (
    <div className="b-rem">
      <div className="rem-head">
        <div className="rem-count">{active.length}</div>
        <div className="t-sub">{active.length > 1 ? 'rappels' : 'rappel'}</div>
      </div>
      <ul className="rem-mini">
        {active.slice(0, 3).map((r) => (
          <li key={r.id}>
            <span className="dot-ring" />
            <span className="ellipsis">{r.text}</span>
            {r.due && <span className={'due' + (new Date(r.due) < new Date() ? ' late' : '')}>{formatDue(r.due).replace("Aujourd'hui ", '')}</span>}
          </li>
        ))}
        {active.length === 0 && <li className="muted">Rien de prévu ✨</li>}
      </ul>
    </div>
  );
}

function Row({ r }: { r: Reminder }) {
  const { setReminders, toast } = useApp();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(r.text);
  const [due, setDue] = useState(toLocalInput(r.due));

  const update = (patch: Partial<Reminder>) => setReminders((list) => list.map((x) => (x.id === r.id ? { ...x, ...patch } : x)));

  const save = () => {
    if (!text.trim()) return;
    const newDue = fromLocalInput(due);
    update({ text: text.trim(), due: newDue, notified: newDue !== r.due ? false : r.notified });
    setEditing(false);
    haptic();
  };

  const exportICS = () => {
    haptic();
    const blob = new Blob([reminderToICS(r)], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rappel-arc.ics';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    toast('Fichier calendrier créé : touche « Ajouter » pour recevoir l’alerte iOS');
  };

  if (editing)
    return (
      <li className="rem-row editing">
        <input className="field" value={text} onChange={(e) => setText(e.target.value)} autoFocus onKeyDown={(e) => e.key === 'Enter' && save()} />
        <input className="field" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
        <div className="row-actions">
          <button className="pill" onClick={() => setEditing(false)}>Annuler</button>
          <button className="pill accent" onClick={save}>Enregistrer</button>
        </div>
      </li>
    );

  return (
    <li className={'rem-row' + (r.done ? ' done' : '')}>
      <button
        className={'check' + (r.done ? ' on' : '')}
        aria-label={r.done ? 'Marquer non terminé' : 'Marquer terminé'}
        onClick={() => { haptic(); update({ done: !r.done }); }}
      >
        {r.done && <IconCheck size={14} />}
      </button>
      <div className="grow">
        <div className="rem-text">{r.text}</div>
        {r.due && <div className={'due' + (!r.done && new Date(r.due) < new Date() ? ' late' : '')}>{formatDue(r.due)}</div>}
      </div>
      {r.due && !r.done && (
        <button className="icon-btn" aria-label="Ajouter au Calendrier" onClick={exportICS}><IconCalendar size={18} /></button>
      )}
      <button className="icon-btn" aria-label="Modifier" onClick={() => { haptic(); setEditing(true); }}><IconEdit size={18} /></button>
      <button
        className="icon-btn danger"
        aria-label="Supprimer"
        onClick={() => { haptic(); setReminders((l) => l.filter((x) => x.id !== r.id)); }}
      >
        <IconTrash size={18} />
      </button>
    </li>
  );
}

function Detail() {
  const { reminders, setReminders, toast } = useApp();
  const [text, setText] = useState('');
  const [due, setDue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    'Notification' in window ? Notification.permission : 'unsupported'
  );

  const add = () => {
    if (!text.trim()) return;
    haptic();
    setReminders((l) => [
      ...l,
      { id: newId(), text: text.trim(), due: fromLocalInput(due), done: false, notified: false, createdAt: Date.now() },
    ]);
    setText('');
    setDue('');
    inputRef.current?.focus();
  };

  const askNotif = async () => {
    haptic();
    if (!('Notification' in window)) return;
    const p = await Notification.requestPermission();
    setPerm(p);
    toast(p === 'granted' ? 'Notifications autorisées' : 'Notifications refusées');
  };

  const sorted = sortReminders(reminders);
  const doneCount = reminders.filter((r) => r.done).length;

  return (
    <div className="detail-rem">
      <div className="add-box glass-section">
        <input
          ref={inputRef}
          className="field"
          placeholder="Nouveau rappel…"
          value={text}
          enterKeyHint="done"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <input className="field date" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Date et heure" />
        <button className="glass-btn round main" aria-label="Ajouter" onClick={add}><IconPlus size={22} /></button>
      </div>

      <ul className="rem-list">
        {sorted.map((r) => <Row key={r.id} r={r} />)}
        {sorted.length === 0 && <li className="muted empty">Aucun rappel. Écris-en un ci-dessus.</li>}
      </ul>
      {doneCount > 0 && (
        <button className="link-btn" onClick={() => { haptic(); setReminders((l) => l.filter((r) => !r.done)); }}>
          Effacer les {doneCount} rappel{doneCount > 1 ? 's' : ''} terminé{doneCount > 1 ? 's' : ''}
        </button>
      )}

      <section className="glass-section">
        <h3><IconBell size={16} /> Notifications : ce que permet iOS</h3>
        <ul className="steps">
          <li>Les rappels sont sauvegardés <b>uniquement sur ton iPhone</b> (stockage local, aucun serveur).</li>
          <li>Quand ARC est <b>ouverte</b>, une alerte s'affiche à l'heure prévue.</li>
          <li>Quand ARC est <b>fermée</b>, iOS n'autorise pas une app web à programmer une alerte locale (il faudrait un serveur de notifications push). Pour une alerte garantie, touche <IconCalendar size={13} /> : le rappel est ajouté à l'app <b>Calendrier</b> avec son alerte.</li>
        </ul>
        {perm === 'default' && <button className="pill accent" onClick={askNotif}>Autoriser les notifications d'ARC</button>}
        {perm === 'granted' && <p className="ok small">Notifications autorisées ✓</p>}
        {perm === 'denied' && <p className="warn small">Notifications refusées — modifiable dans Réglages iOS → Notifications → ARC.</p>}
        {perm === 'unsupported' && <p className="muted small">Notifications disponibles uniquement une fois ARC installée sur l'écran d'accueil.</p>}
      </section>
    </div>
  );
}

export const Reminders = { Compact, Detail };
