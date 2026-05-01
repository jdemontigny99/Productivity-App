// Focus PWA — Productivity Suite
// Built with Preact + htm (no build step)

import { h, render } from 'https://esm.sh/preact@10.19.3';
import { useState, useEffect, useRef } from 'https://esm.sh/preact@10.19.3/hooks';
import htm from 'https://esm.sh/htm@3.1.1';

const html = htm.bind(h);

// ─── Helpers ────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);
const today = () => new Date().toISOString().slice(0, 10);
const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// ─── localStorage hook ──────────────────────────────────────────────────────
function useStored(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch { return initial; }
  });
  const save = (v) => {
    setVal(v);
    try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
  };
  return [val, save];
}

// ─── Anthropic API ──────────────────────────────────────────────────────────
async function askClaude(prompt, apiKey) {
  if (!apiKey) throw new Error('No API key configured');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }
  const data = await res.json();
  return data.content?.[0]?.text || '';
}

// ─── Icons ──────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 20 }) => html`
  <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d=${d} />
  </svg>
`;

const IC = {
  tasks:    'M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11',
  schedule: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  habits:   'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  notes:    'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8',
  timer:    'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM12 6v6l4 2',
  trash:    'M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2',
  check:    'M20 6L9 17l-5-5',
  brain:    'M9.5 2A2.5 2.5 0 017 4.5A2.5 2.5 0 014.5 7H4a2 2 0 00-2 2 2 2 0 002 2h.09A2.5 2.5 0 017 13.5v.5A2.5 2.5 0 009.5 16 2.5 2.5 0 0012 13.5v0M14.5 2A2.5 2.5 0 0117 4.5 2.5 2.5 0 0119.5 7H20a2 2 0 012 2 2 2 0 01-2 2h-.09A2.5 2.5 0 0117 13.5v.5A2.5 2.5 0 0114.5 16 2.5 2.5 0 0112 13.5v0M12 13.5V22',
  close:    'M18 6L6 18M6 6l12 12',
  play:     'M5 3l14 9-14 9V3z',
  pause:    'M6 4h4v16H6zM14 4h4v16h-4z',
  skip:     'M5 4l10 8-10 8V4zM19 5v14',
  flame:    'M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 01-7 7 7 7 0 01-7-7c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z',
  edit:     'M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z',
  refresh:  'M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15',
  plus:     'M12 5v14M5 12h14',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z',
};

// ─── Modal ──────────────────────────────────────────────────────────────────
const AiModal = ({ title, children, onClose }) => html`
  <div class="modal" onClick=${(e) => e.target === e.currentTarget && onClose()}>
    <div class="modal-box">
      <div class="between" style="margin-bottom: 14px;">
        <span style="font-weight: 500; font-size: 15px;">${title}</span>
        <button class="btn btn-icon" onClick=${onClose}><${Icon} d=${IC.close} size=${18} /></button>
      </div>
      ${children}
    </div>
  </div>
`;

// Color helper for badges
const badgeStyle = (color, small = false) =>
  `background: var(--bg-${color}); color: var(--text-${color}); ${small ? 'font-size: 10px; padding: 1px 6px;' : ''}`;

// ─── Tasks ──────────────────────────────────────────────────────────────────
function TasksSection({ apiKey }) {
  const [tasks, setTasks] = useStored('focus.tasks', []);
  const [text, setText] = useState('');
  const [priority, setPriority] = useState('medium');
  const [filter, setFilter] = useState('all');
  const [modal, setModal] = useState(false);
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiMsg, setAiMsg] = useState('');

  const add = () => {
    if (!text.trim()) return;
    setTasks([{ id: uid(), text: text.trim(), priority, done: false, date: today() }, ...tasks]);
    setText('');
  };
  const toggle = (id) => setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const remove = (id) => setTasks(tasks.filter(t => t.id !== id));

  const breakdown = async () => {
    if (!goal.trim()) return;
    setLoading(true); setAiMsg('');
    try {
      const res = await askClaude(
        `Break down this goal into 5-7 specific, actionable tasks. Return ONLY a JSON array of strings, no markdown fences, no preamble: "${goal}"`,
        apiKey
      );
      const items = JSON.parse(res.replace(/```json|```/g, '').trim());
      setTasks([
        ...items.map(t => ({ id: uid(), text: t, priority: 'medium', done: false, date: today() })),
        ...tasks,
      ]);
      setAiMsg(`✓ Added ${items.length} tasks from your goal`);
      setGoal('');
    } catch (e) {
      setAiMsg('Error: ' + e.message);
    }
    setLoading(false);
  };

  const pc = { high: 'danger', medium: 'warning', low: 'success' };
  const counts = { all: tasks.length, active: tasks.filter(t => !t.done).length, done: tasks.filter(t => t.done).length };
  const shown = tasks.filter(t => filter === 'all' ? true : filter === 'active' ? !t.done : t.done);

  return html`
    <div class="section">
      <div class="card">
        <input class="input-full" placeholder="New task..." value=${text}
          onInput=${(e) => setText(e.target.value)}
          onKeyDown=${(e) => e.key === 'Enter' && add()} />
        <div class="row" style="margin-top: 10px; justify-content: space-between; flex-wrap: wrap; gap: 6px;">
          <div class="row">
            ${['high', 'medium', 'low'].map(p => html`
              <button key=${p} class="badge"
                style="${badgeStyle(pc[p])}; border: 1.5px solid ${priority === p ? `var(--border-${pc[p]})` : 'transparent'}; cursor: pointer;"
                onClick=${() => setPriority(p)}>${p}</button>
            `)}
          </div>
          <button class="btn btn-primary" onClick=${add}><${Icon} d=${IC.plus} size=${13} /> Add</button>
        </div>
      </div>

      <button class="btn btn-ghost" style="width: 100%; justify-content: center; margin-bottom: 12px;"
              onClick=${() => setModal(true)}>
        <${Icon} d=${IC.brain} size=${13} /> AI: Break down a goal into tasks
      </button>

      ${tasks.length > 0 && html`
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 14px;">
          ${[['All', 'all', 'secondary'], ['Active', 'active', 'warning'], ['Done', 'done', 'success']].map(([lbl, f, c]) => html`
            <button key=${f}
              style="background: ${filter === f ? `var(--bg-${c})` : 'var(--bg-primary)'};
                     border: 0.5px solid ${filter === f && c !== 'secondary' ? `var(--border-${c})` : 'var(--border)'};
                     border-radius: var(--radius-md); padding: 8px 4px; text-align: center; cursor: pointer;"
              onClick=${() => setFilter(f)}>
              <div style="font-size: 18px; font-weight: 600; color: ${filter === f && c !== 'secondary' ? `var(--text-${c})` : 'var(--text-primary)'};">${counts[f]}</div>
              <div style="font-size: 10px; font-weight: 500; letter-spacing: 0.05em; color: ${filter === f && c !== 'secondary' ? `var(--text-${c})` : 'var(--text-tertiary)'};">${lbl.toUpperCase()}</div>
            </button>
          `)}
        </div>
      `}

      ${shown.length === 0 && html`
        <div class="empty">${tasks.length === 0 ? "No tasks yet — add one above or use AI to generate from a goal!" : "No tasks in this view."}</div>
      `}

      ${shown.map(t => html`
        <div key=${t.id} class="card" style="border-left: ${!t.done ? `2px solid var(--border-${pc[t.priority]})` : '0.5px solid var(--border)'}; opacity: ${t.done ? 0.55 : 1};">
          <div class="between">
            <div class="row" style="flex: 1; min-width: 0;">
              <button onClick=${() => toggle(t.id)}
                style="width: 22px; height: 22px; border-radius: 5px;
                       border: ${t.done ? 'none' : '1.5px solid var(--border-strong)'};
                       background: ${t.done ? 'var(--border-success)' : 'transparent'};
                       cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: white;">
                ${t.done && html`<${Icon} d=${IC.check} size=${13} />`}
              </button>
              <span style="font-size: 14px; ${t.done ? 'text-decoration: line-through; color: var(--text-tertiary);' : ''} overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${t.text}</span>
            </div>
            <div class="row">
              <span class="badge badge-sm" style=${badgeStyle(pc[t.priority], true)}>${t.priority}</span>
              <button class="btn btn-danger" onClick=${() => remove(t.id)}><${Icon} d=${IC.trash} size=${13} /></button>
            </div>
          </div>
        </div>
      `)}

      ${modal && html`
        <${AiModal} title="AI Goal Breakdown" onClose=${() => { setModal(false); setAiMsg(''); }}>
          <textarea class="textarea" placeholder="Describe your goal... e.g. 'Launch my portfolio website this month'"
                    value=${goal} onInput=${(e) => setGoal(e.target.value)}></textarea>
          <button class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 10px;"
                  onClick=${breakdown} disabled=${loading || !apiKey}>
            ${loading ? html`<span class="spinner"></span> Generating...` : 'Break Down Goal'}
          </button>
          ${!apiKey && html`<div style="margin-top: 10px; font-size: 12px; color: var(--text-secondary);">Add an API key in Settings to use AI features.</div>`}
          ${aiMsg && html`
            <div style="margin-top: 10px; font-size: 13px; padding: 8px 12px; border-radius: var(--radius-md);
                        background: ${aiMsg.startsWith('Error') ? 'var(--bg-danger)' : 'var(--bg-success)'};
                        color: ${aiMsg.startsWith('Error') ? 'var(--text-danger)' : 'var(--text-success)'};">
              ${aiMsg}
            </div>
          `}
        <//>
      `}
    </div>
  `;
}

// ─── Schedule ───────────────────────────────────────────────────────────────
function ScheduleSection({ apiKey }) {
  const [events, setEvents] = useStored('focus.events', []);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [dur, setDur] = useState(30);
  const [modal, setModal] = useState(false);
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiMsg, setAiMsg] = useState('');
  const [, force] = useState(0);

  // Re-render every minute to update "now" indicator
  useEffect(() => {
    const i = setInterval(() => force(x => x + 1), 60000);
    return () => clearInterval(i);
  }, []);

  const timeToMins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();

  const add = () => {
    if (!title.trim()) return;
    const ev = { id: uid(), title: title.trim(), time, duration: dur, date: today() };
    setEvents([...events, ev].sort((a, b) => a.time.localeCompare(b.time)));
    setTitle('');
  };
  const remove = (id) => setEvents(events.filter(e => e.id !== id));
  const todayEvs = events.filter(e => e.date === today()).sort((a, b) => a.time.localeCompare(b.time));

  const generate = async () => {
    if (!goal.trim()) return;
    setLoading(true); setAiMsg('');
    try {
      const res = await askClaude(
        `Generate a productive daily schedule for someone who wants to: "${goal}". Return ONLY a JSON array of objects with: title (string), time (HH:MM 24h format), duration (integer minutes). 6-8 items. No markdown.`,
        apiKey
      );
      const items = JSON.parse(res.replace(/```json|```/g, '').trim());
      const newEvs = items.map(e => ({ ...e, id: uid(), date: today() }));
      setEvents([...events.filter(e => e.date !== today()), ...newEvs].sort((a, b) => a.time.localeCompare(b.time)));
      setAiMsg(`✓ Created ${newEvs.length} time blocks`);
      setGoal('');
    } catch (e) {
      setAiMsg('Error: ' + e.message);
    }
    setLoading(false);
  };

  const totalMins = todayEvs.reduce((s, e) => s + e.duration, 0);

  return html`
    <div class="section">
      <div class="card">
        <input class="input-full" placeholder="Event title..." value=${title}
          onInput=${(e) => setTitle(e.target.value)} onKeyDown=${(e) => e.key === 'Enter' && add()} />
        <div class="row" style="margin-top: 10px; flex-wrap: wrap; gap: 6px;">
          <input type="time" value=${time} onInput=${(e) => setTime(e.target.value)} style="flex: 1 1 80px;" />
          <select value=${dur} onChange=${(e) => setDur(Number(e.target.value))}>
            ${[15, 30, 45, 60, 90, 120].map(d => html`<option key=${d} value=${d}>${d} min</option>`)}
          </select>
          <button class="btn btn-primary" onClick=${add}><${Icon} d=${IC.plus} size=${13} /> Add</button>
        </div>
      </div>

      <button class="btn btn-ghost" style="width: 100%; justify-content: center; margin-bottom: 12px;"
              onClick=${() => setModal(true)}>
        <${Icon} d=${IC.brain} size=${13} /> AI: Build today's schedule
      </button>

      ${todayEvs.length > 0 && html`
        <div style="font-size: 12px; color: var(--text-tertiary); margin-bottom: 8px;">
          ${todayEvs.length} events · ${totalMins} min scheduled
        </div>
      `}

      ${todayEvs.length === 0 ? html`
        <div class="empty">No events today — add one or let AI build your schedule!</div>
      ` : todayEvs.map(ev => {
        const sm = timeToMins(ev.time);
        const em = sm + ev.duration;
        const isNow = nowMins >= sm && nowMins < em;
        const isPast = nowMins >= em;
        const pct = isNow ? Math.round(((nowMins - sm) / ev.duration) * 100) : 0;
        return html`
          <div key=${ev.id} class="card" style="opacity: ${isPast ? 0.45 : 1}; border-left: ${isNow ? '2.5px solid var(--border-info)' : '0.5px solid var(--border)'};">
            <div class="between">
              <div style="flex: 1;">
                <div class="row" style="margin-bottom: 2px;">
                  ${isNow && html`<span class="badge badge-sm" style=${badgeStyle('info', true)}>NOW</span>`}
                  <span style="font-size: 14px; font-weight: ${isNow ? 500 : 400};">${ev.title}</span>
                </div>
                <div style="font-size: 11px; color: var(--text-tertiary);">${ev.time} · ${ev.duration} min</div>
                ${isNow && html`
                  <div style="height: 3px; background: var(--border); border-radius: 2px; margin-top: 6px;">
                    <div style="height: 3px; border-radius: 2px; background: var(--border-info); width: ${pct}%; transition: width 1s;"></div>
                  </div>
                `}
              </div>
              <button class="btn btn-danger" onClick=${() => remove(ev.id)}><${Icon} d=${IC.trash} size=${13} /></button>
            </div>
          </div>
        `;
      })}

      ${modal && html`
        <${AiModal} title="AI Schedule Builder" onClose=${() => { setModal(false); setAiMsg(''); }}>
          <textarea class="textarea" placeholder="What do you want to accomplish today?"
                    value=${goal} onInput=${(e) => setGoal(e.target.value)}></textarea>
          <button class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 10px;"
                  onClick=${generate} disabled=${loading || !apiKey}>
            ${loading ? html`<span class="spinner"></span> Building...` : 'Generate My Schedule'}
          </button>
          ${!apiKey && html`<div style="margin-top: 10px; font-size: 12px; color: var(--text-secondary);">Add an API key in Settings to use AI features.</div>`}
          ${aiMsg && html`
            <div style="margin-top: 10px; font-size: 12px; padding: 8px 12px; border-radius: var(--radius-md);
                        background: ${aiMsg.startsWith('Error') ? 'var(--bg-danger)' : 'var(--bg-success)'};
                        color: ${aiMsg.startsWith('Error') ? 'var(--text-danger)' : 'var(--text-success)'};">
              ${aiMsg}
            </div>
          `}
        <//>
      `}
    </div>
  `;
}

// ─── Habits ─────────────────────────────────────────────────────────────────
function HabitsSection({ apiKey }) {
  const [habits, setHabits] = useStored('focus.habits', []);
  const [text, setText] = useState('');
  const [modal, setModal] = useState(null);
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');

  const add = () => {
    if (!text.trim()) return;
    setHabits([...habits, { id: uid(), name: text.trim(), completedDates: [] }]);
    setText('');
  };
  const toggle = (id) => {
    setHabits(habits.map(h => {
      if (h.id !== id) return h;
      const has = h.completedDates.includes(today());
      return { ...h, completedDates: has ? h.completedDates.filter(d => d !== today()) : [...h.completedDates, today()] };
    }));
  };
  const remove = (id) => setHabits(habits.filter(h => h.id !== id));

  const streak = (h) => {
    let n = 0;
    const d = new Date();
    while (true) {
      if (!h.completedDates.includes(d.toISOString().slice(0, 10))) break;
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  };
  const rate = (h) => {
    if (!h.completedDates.length) return 0;
    const first = new Date(Math.min(...h.completedDates.map(d => +new Date(d))));
    const days = Math.max(1, Math.ceil((Date.now() - first) / 86400000));
    return Math.round((h.completedDates.length / days) * 100);
  };

  const todayDone = habits.filter(h => h.completedDates.includes(today())).length;
  const todayPct = habits.length ? Math.round((todayDone / habits.length) * 100) : 0;

  const suggest = async () => {
    if (!goal.trim()) return;
    setLoading(true); setAiResult('');
    try {
      const res = await askClaude(
        `Suggest 5 daily habits for someone who wants to: "${goal}". Return ONLY a JSON array of habit name strings. No markdown.`,
        apiKey
      );
      const items = JSON.parse(res.replace(/```json|```/g, '').trim());
      setHabits([...habits, ...items.map(n => ({ id: uid(), name: n, completedDates: [] }))]);
      setAiResult(`✓ Added ${items.length} habits`);
      setGoal('');
    } catch (e) {
      setAiResult('Error: ' + e.message);
    }
    setLoading(false);
  };

  const insights = async () => {
    setLoading(true); setAiResult('');
    try {
      const data = habits.map(h => ({ name: h.name, streak: streak(h), total: h.completedDates.length, rate: rate(h) }));
      const res = await askClaude(
        `Analyze these habits and give 2-3 encouraging, specific insights and tips: ${JSON.stringify(data)}. Keep it warm and practical. Plain text only.`,
        apiKey
      );
      setAiResult(res);
    } catch (e) {
      setAiResult('Error: ' + e.message);
    }
    setLoading(false);
  };

  return html`
    <div class="section">
      <div class="card">
        <div class="row">
          <input class="input-full" style="flex: 1;" placeholder="New habit..."
                 value=${text} onInput=${(e) => setText(e.target.value)}
                 onKeyDown=${(e) => e.key === 'Enter' && add()} />
          <button class="btn btn-primary" onClick=${add}><${Icon} d=${IC.plus} size=${13} /> Add</button>
        </div>
      </div>

      ${habits.length > 0 && html`
        <div class="card" style="background: var(--bg-secondary); margin-bottom: 10px;">
          <div class="between">
            <span style="font-size: 13px; font-weight: 500;">Today — ${todayDone}/${habits.length} done</span>
            <span style="font-size: 16px; font-weight: 600; color: ${todayPct === 100 ? 'var(--text-success)' : 'var(--text-primary)'};">${todayPct}%</span>
          </div>
          <div style="height: 5px; background: var(--border); border-radius: 3px; margin-top: 8px;">
            <div style="height: 5px; border-radius: 3px; background: ${todayPct === 100 ? 'var(--border-success)' : 'var(--border-info)'}; width: ${todayPct}%; transition: width 0.4s;"></div>
          </div>
        </div>
      `}

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 12px;">
        <button class="btn btn-ghost" style="justify-content: center;"
                onClick=${() => { setModal('suggest'); setAiResult(''); }}>
          <${Icon} d=${IC.brain} size=${13} /> Suggest habits
        </button>
        ${habits.length > 0 && html`
          <button class="btn btn-ghost" style="justify-content: center;"
                  onClick=${() => { setModal('insights'); setAiResult(''); insights(); }}>
            <${Icon} d=${IC.refresh} size=${13} /> AI insights
          </button>
        `}
      </div>

      ${habits.length === 0 && html`
        <div class="empty">No habits yet — add one or let AI suggest some!</div>
      `}

      ${habits.map(h => {
        const done = h.completedDates.includes(today());
        const st = streak(h);
        const rt = rate(h);
        return html`
          <div key=${h.id} class="card" style="border-left: ${done ? '2.5px solid var(--border-success)' : '0.5px solid var(--border)'};">
            <div class="between">
              <div class="row" style="flex: 1; min-width: 0;">
                <button onClick=${() => toggle(h.id)}
                  style="width: 26px; height: 26px; border-radius: 50%;
                         border: ${done ? 'none' : '1.5px solid var(--border-strong)'};
                         background: ${done ? 'var(--border-success)' : 'transparent'};
                         cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: white;">
                  ${done && html`<${Icon} d=${IC.check} size=${13} />`}
                </button>
                <div style="min-width: 0;">
                  <div style="font-size: 14px; font-weight: ${done ? 500 : 400}; color: ${done ? 'var(--text-success)' : 'var(--text-primary)'}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${h.name}</div>
                  <div style="font-size: 11px; color: var(--text-tertiary); margin-top: 1px;">${rt}% completion · ${h.completedDates.length} days logged</div>
                </div>
              </div>
              <div class="row" style="flex-shrink: 0; margin-left: 6px;">
                ${st > 0 && html`
                  <span class="badge badge-sm" style="${badgeStyle('warning', true)}; display: flex; align-items: center; gap: 2px;">
                    <${Icon} d=${IC.flame} size=${10} /> ${st}
                  </span>
                `}
                <button class="btn btn-danger" onClick=${() => remove(h.id)}><${Icon} d=${IC.trash} size=${13} /></button>
              </div>
            </div>
          </div>
        `;
      })}

      ${modal && html`
        <${AiModal}
          title=${modal === 'insights' ? 'AI Habit Insights' : 'AI Habit Suggestions'}
          onClose=${() => { setModal(null); setAiResult(''); }}>
          ${modal === 'suggest' && html`
            <textarea class="textarea" placeholder="What's your goal?"
                      value=${goal} onInput=${(e) => setGoal(e.target.value)}></textarea>
            <button class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 10px;"
                    onClick=${suggest} disabled=${loading || !apiKey}>
              ${loading ? html`<span class="spinner"></span> Generating...` : 'Suggest Habits'}
            </button>
            ${!apiKey && html`<div style="margin-top: 10px; font-size: 12px; color: var(--text-secondary);">Add an API key in Settings to use AI features.</div>`}
          `}
          ${loading && modal === 'insights' && html`<div style="color: var(--text-secondary); font-size: 13px; padding: 8px 0;"><span class="spinner"></span> Analyzing...</div>`}
          ${aiResult && html`
            <div style="margin-top: ${modal === 'suggest' ? '10px' : '0'}; font-size: 13px; line-height: 1.7; white-space: pre-wrap;
                        color: ${aiResult.startsWith('Error') ? 'var(--text-danger)' : modal === 'suggest' ? 'var(--text-success)' : 'var(--text-primary)'};">
              ${aiResult}
            </div>
          `}
        <//>
      `}
    </div>
  `;
}

// ─── Notes ──────────────────────────────────────────────────────────────────
function NotesSection({ apiKey }) {
  const [notes, setNotes] = useStored('focus.notes', []);
  const [editing, setEditing] = useState(null);
  const [titleV, setTitleV] = useState('');
  const [contentV, setContentV] = useState('');
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [aiMode, setAiMode] = useState('summarize');
  const [search, setSearch] = useState('');

  const save = () => {
    if (!titleV.trim() && !contentV.trim()) return;
    const now = new Date().toISOString();
    if (editing) {
      setNotes(notes.map(n => n.id === editing ? { ...n, title: titleV || 'Untitled', content: contentV, updatedAt: now } : n));
    } else {
      setNotes([{ id: uid(), title: titleV || 'Untitled', content: contentV, createdAt: now, updatedAt: now }, ...notes]);
    }
    setEditing(null); setTitleV(''); setContentV('');
  };
  const startEdit = (n) => { setEditing(n.id); setTitleV(n.title); setContentV(n.content); window.scrollTo(0, 0); };
  const remove = (id) => {
    setNotes(notes.filter(n => n.id !== id));
    if (editing === id) { setEditing(null); setTitleV(''); setContentV(''); }
  };

  const aiAction = async (note, mode) => {
    setAiMode(mode);
    setModal(note);
    setLoading(true);
    setAiResult('');
    const prompts = {
      summarize: `Summarize this note in 2-3 clear sentences:\n\n${note.content}`,
      actions: `Extract all action items and todos from this note as a numbered list:\n\n${note.content}`,
      expand: `Improve and expand this note with better structure and additional relevant details. Keep the same tone:\n\n${note.title}\n\n${note.content}`,
    };
    try {
      const res = await askClaude(prompts[mode], apiKey);
      setAiResult(res);
    } catch (e) {
      setAiResult('Error: ' + e.message);
    }
    setLoading(false);
  };

  const fmtDate = (iso) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const shown = notes.filter(n => !search || n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()));

  return html`
    <div class="section">
      <div class="card">
        <input class="input-full" placeholder="Note title..." value=${titleV} onInput=${(e) => setTitleV(e.target.value)} />
        <textarea class="textarea" style="margin-top: 8px;" placeholder="Start writing..."
                  value=${contentV} onInput=${(e) => setContentV(e.target.value)}></textarea>
        <div class="row" style="margin-top: 10px; justify-content: flex-end;">
          ${editing && html`<button class="btn btn-ghost" style="margin-right: 6px;" onClick=${() => { setEditing(null); setTitleV(''); setContentV(''); }}>Cancel</button>`}
          <button class="btn btn-primary" onClick=${save}>${editing ? 'Update' : 'Save Note'}</button>
        </div>
      </div>

      ${notes.length > 1 && html`
        <input class="input-full card" style="margin-bottom: 8px; padding: 10px 14px;"
               placeholder="Search notes..." value=${search} onInput=${(e) => setSearch(e.target.value)} />
      `}

      ${shown.length === 0 && html`
        <div class="empty">${notes.length === 0 ? "No notes yet — start writing above!" : "No notes match your search."}</div>
      `}

      ${shown.map(n => html`
        <div key=${n.id} class="card">
          <div class="between">
            <div style="flex: 1; min-width: 0;">
              <div style="font-size: 14px; font-weight: 500; margin-bottom: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${n.title}</div>
              <div style="font-size: 12px; color: var(--text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-bottom: 4px;">${n.content.slice(0, 70)}${n.content.length > 70 ? '...' : ''}</div>
              <div style="font-size: 11px; color: var(--text-tertiary);">${fmtDate(n.updatedAt)}</div>
            </div>
            <div class="row" style="flex-shrink: 0; margin-left: 8px;">
              <button class="btn btn-ghost" onClick=${() => aiAction(n, 'summarize')}>
                <${Icon} d=${IC.brain} size=${12} /> AI
              </button>
              <button class="btn btn-icon" onClick=${() => startEdit(n)}><${Icon} d=${IC.edit} size=${14} /></button>
              <button class="btn btn-danger" onClick=${() => remove(n.id)}><${Icon} d=${IC.trash} size=${13} /></button>
            </div>
          </div>
        </div>
      `)}

      ${modal && html`
        <${AiModal} title=${`AI — ${modal.title.slice(0, 30)}`} onClose=${() => { setModal(null); setAiResult(''); }}>
          <div class="row" style="margin-bottom: 12px; flex-wrap: wrap; gap: 6px;">
            ${['summarize', 'actions', 'expand'].map(m => html`
              <button key=${m} class="badge"
                style="${badgeStyle(aiMode === m ? 'info' : 'secondary')}; border: 1px solid ${aiMode === m ? 'var(--border-info)' : 'transparent'}; cursor: pointer; ${aiMode !== m ? 'background: var(--bg-secondary); color: var(--text-secondary);' : ''}"
                onClick=${() => aiAction(modal, m)}>${m}</button>
            `)}
          </div>
          ${loading ? html`<div style="color: var(--text-secondary); font-size: 13px; padding: 12px 0;"><span class="spinner"></span> Processing...</div>` :
            html`<div style="font-size: 13px; line-height: 1.7; white-space: pre-wrap; color: ${aiResult.startsWith('Error') ? 'var(--text-danger)' : 'var(--text-primary)'};">${aiResult}</div>`
          }
        <//>
      `}
    </div>
  `;
}

// ─── Timer ──────────────────────────────────────────────────────────────────
function TimerSection({ apiKey }) {
  const [agenda, setAgenda] = useStored('focus.agenda', []);
  const [cur, setCur] = useState(0);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [itemTitle, setItemTitle] = useState('');
  const [itemDur, setItemDur] = useState(5);
  const [modal, setModal] = useState(false);
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiMsg, setAiMsg] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (running) {
      ref.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      clearInterval(ref.current);
    }
    return () => clearInterval(ref.current);
  }, [running]);

  const item = agenda[cur];
  const totalSecs = item ? item.duration * 60 : 0;
  const remaining = Math.max(0, totalSecs - elapsed);
  const pct = totalSecs ? Math.min(100, (elapsed / totalSecs) * 100) : 0;
  const over = elapsed > totalSecs && totalSecs > 0;

  const next = () => {
    if (cur < agenda.length - 1) { setCur(c => c + 1); setElapsed(0); }
    else { setRunning(false); }
  };
  const reset = () => { setCur(0); setElapsed(0); setRunning(false); };
  const addItem = () => {
    if (!itemTitle.trim()) return;
    setAgenda([...agenda, { id: uid(), title: itemTitle.trim(), duration: itemDur }]);
    setItemTitle('');
  };
  const removeItem = (id, i) => {
    setAgenda(agenda.filter(a => a.id !== id));
    if (i <= cur && cur > 0) setCur(c => c - 1);
  };
  const totalMins = agenda.reduce((s, a) => s + a.duration, 0);

  const generate = async () => {
    if (!topic.trim()) return;
    setLoading(true); setAiMsg('');
    try {
      const res = await askClaude(
        `Create a structured meeting agenda for: "${topic}". Return ONLY a JSON array of objects with "title" (string) and "duration" (integer minutes). 5-7 items with realistic time allocations. No markdown.`,
        apiKey
      );
      const items = JSON.parse(res.replace(/```json|```/g, '').trim());
      setAgenda(items.map(i => ({ ...i, id: uid() })));
      setAiMsg(`✓ Created ${items.length}-item agenda`);
      setTopic('');
      reset();
    } catch (e) {
      setAiMsg('Error: ' + e.message);
    }
    setLoading(false);
  };

  return html`
    <div class="section">
      ${agenda.length > 0 && html`
        <div class="card" style="text-align: center; padding: 20px 16px; margin-bottom: 12px;">
          ${item ? html`
            <div style="font-size: 11px; color: var(--text-tertiary); letter-spacing: 0.05em; margin-bottom: 6px;">ITEM ${cur + 1} OF ${agenda.length}</div>
            <div style="font-size: 15px; font-weight: 500; margin-bottom: 14px;">${item.title}</div>
            <div class="tabular" style="font-size: 42px; font-weight: 600; letter-spacing: -0.02em; color: ${over ? 'var(--text-danger)' : 'var(--text-primary)'};">
              ${over ? '+' : ''}${fmtTime(over ? elapsed - totalSecs : remaining)}
            </div>
            <div style="height: 4px; background: var(--border); border-radius: 3px; margin: 14px 0;">
              <div style="height: 4px; border-radius: 3px; background: ${over ? 'var(--border-danger)' : pct > 80 ? 'var(--border-warning)' : 'var(--border-info)'}; width: ${pct}%; transition: width 0.8s;"></div>
            </div>
            <div class="row" style="justify-content: center; gap: 8px;">
              <button class="btn btn-ghost" onClick=${() => setRunning(r => !r)}>
                <${Icon} d=${running ? IC.pause : IC.play} size=${15} />
                ${running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}
              </button>
              <button class="btn btn-ghost" onClick=${next} disabled=${cur >= agenda.length - 1}>
                <${Icon} d=${IC.skip} size=${15} /> Next
              </button>
              <button class="btn btn-ghost" style="padding: 6px 8px;" onClick=${reset}><${Icon} d=${IC.close} size=${15} /></button>
            </div>
          ` : html`
            <div>
              <div style="font-size: 22px; margin-bottom: 4px;">Done!</div>
              <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 10px;">Meeting complete · ${totalMins} min total</div>
              <button class="btn btn-ghost" onClick=${reset}>Start Again</button>
            </div>
          `}
        </div>
      `}

      <div class="card">
        <div class="row">
          <input class="input-full" style="flex: 1;" placeholder="Agenda item..."
                 value=${itemTitle} onInput=${(e) => setItemTitle(e.target.value)}
                 onKeyDown=${(e) => e.key === 'Enter' && addItem()} />
          <select value=${itemDur} onChange=${(e) => setItemDur(Number(e.target.value))}>
            ${[3, 5, 10, 15, 20, 30, 45, 60].map(d => html`<option key=${d} value=${d}>${d}m</option>`)}
          </select>
          <button class="btn btn-primary" onClick=${addItem}><${Icon} d=${IC.plus} size=${13} /> Add</button>
        </div>
      </div>

      <button class="btn btn-ghost" style="width: 100%; justify-content: center; margin-bottom: 12px;"
              onClick=${() => setModal(true)}>
        <${Icon} d=${IC.brain} size=${13} /> AI: Generate meeting agenda
      </button>

      ${agenda.length > 0 && html`
        <div style="font-size: 12px; color: var(--text-tertiary); margin-bottom: 6px;">
          ${agenda.length} items · ${totalMins} min total
        </div>
      `}

      ${agenda.length === 0 && html`<div class="empty">No agenda items — add one or generate with AI!</div>`}

      ${agenda.map((ag, i) => html`
        <div key=${ag.id} class="card" style="opacity: ${i < cur ? 0.35 : 1}; border-left: ${i === cur ? '2.5px solid var(--border-info)' : '0.5px solid var(--border)'};">
          <div class="between">
            <div class="row">
              <span style="font-size: 11px; color: var(--text-tertiary); min-width: 18px;">${i + 1}.</span>
              <span style="font-size: 14px; ${i < cur ? 'text-decoration: line-through; color: var(--text-tertiary);' : ''}">${ag.title}</span>
              ${i === cur && running && html`<span class="badge badge-sm" style=${badgeStyle('info', true)}>Live</span>`}
            </div>
            <div class="row">
              <span style="font-size: 12px; color: var(--text-tertiary);">${ag.duration}m</span>
              <button class="btn btn-danger" onClick=${() => removeItem(ag.id, i)}><${Icon} d=${IC.trash} size=${13} /></button>
            </div>
          </div>
        </div>
      `)}

      ${modal && html`
        <${AiModal} title="AI Agenda Builder" onClose=${() => { setModal(false); setAiMsg(''); }}>
          <textarea class="textarea" placeholder="What's the meeting about?"
                    value=${topic} onInput=${(e) => setTopic(e.target.value)}></textarea>
          <button class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 10px;"
                  onClick=${generate} disabled=${loading || !apiKey}>
            ${loading ? html`<span class="spinner"></span> Building...` : 'Generate Agenda'}
          </button>
          ${!apiKey && html`<div style="margin-top: 10px; font-size: 12px; color: var(--text-secondary);">Add an API key in Settings to use AI features.</div>`}
          ${aiMsg && html`
            <div style="margin-top: 10px; font-size: 12px; padding: 8px 12px; border-radius: var(--radius-md);
                        background: ${aiMsg.startsWith('Error') ? 'var(--bg-danger)' : 'var(--bg-success)'};
                        color: ${aiMsg.startsWith('Error') ? 'var(--text-danger)' : 'var(--text-success)'};">
              ${aiMsg}
            </div>
          `}
        <//>
      `}
    </div>
  `;
}

// ─── Settings ───────────────────────────────────────────────────────────────
function SettingsSection({ apiKey, setApiKey }) {
  const [keyInput, setKeyInput] = useState(apiKey || '');
  const [saved, setSaved] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const save = () => {
    setApiKey(keyInput.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };
  const clearAll = () => {
    if (!confirm('Delete all your data? This cannot be undone.')) return;
    ['focus.tasks', 'focus.events', 'focus.habits', 'focus.notes', 'focus.agenda'].forEach(k => localStorage.removeItem(k));
    location.reload();
  };

  return html`
    <div class="section">
      <div class="card">
        <h3 style="margin: 0 0 8px; font-size: 15px; font-weight: 600;">Anthropic API Key</h3>
        <p style="font-size: 12px; color: var(--text-secondary); margin: 0 0 12px; line-height: 1.5;">
          Required for AI features. Stored only on your device.
          Get one at <a href="https://console.anthropic.com/settings/keys" target="_blank" style="color: var(--text-info);">console.anthropic.com</a>.
        </p>
        <div class="row">
          <input class="input-full" style="flex: 1; font-family: ui-monospace, monospace;"
                 type=${showKey ? 'text' : 'password'}
                 placeholder="sk-ant-..."
                 value=${keyInput} onInput=${(e) => setKeyInput(e.target.value)} />
          <button class="btn btn-ghost" onClick=${() => setShowKey(!showKey)}>${showKey ? 'Hide' : 'Show'}</button>
        </div>
        <button class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 10px;" onClick=${save}>
          ${saved ? '✓ Saved' : 'Save Key'}
        </button>
      </div>

      <div class="card">
        <h3 style="margin: 0 0 8px; font-size: 15px; font-weight: 600;">About</h3>
        <p style="font-size: 12px; color: var(--text-secondary); margin: 0 0 4px; line-height: 1.5;">
          Focus is a personal productivity suite that runs entirely in your browser. Your data stays on your device.
        </p>
        <p style="font-size: 12px; color: var(--text-secondary); margin: 0; line-height: 1.5;">
          Add to home screen for the best experience.
        </p>
      </div>

      <div class="card">
        <h3 style="margin: 0 0 8px; font-size: 15px; font-weight: 600; color: var(--text-danger);">Danger Zone</h3>
        <button class="btn"
                style="background: var(--bg-danger); color: var(--text-danger); width: 100%; justify-content: center; padding: 8px;"
                onClick=${clearAll}>
          Clear all data
        </button>
      </div>
    </div>
  `;
}

// ─── Onboarding ─────────────────────────────────────────────────────────────
function Onboarding({ onContinue }) {
  const [keyInput, setKeyInput] = useState('');

  return html`
    <div class="onboarding">
      <h1>Welcome to Focus</h1>
      <p class="sub">Tasks, schedule, habits, notes, and a meeting timer — all in one place, with AI to help you go faster.</p>

      <div class="info">
        <strong>Optional:</strong> Add an Anthropic API key to enable AI features (goal breakdown, schedule generation, habit insights, etc.). You can also skip this and add it later in Settings.
      </div>

      <label>Anthropic API Key</label>
      <input class="input-full" type="password" placeholder="sk-ant-... (optional)"
             style="margin-bottom: 14px; font-family: ui-monospace, monospace;"
             value=${keyInput} onInput=${(e) => setKeyInput(e.target.value)} />

      <button class="btn btn-primary" style="width: 100%; justify-content: center; padding: 12px;"
              onClick=${() => onContinue(keyInput.trim())}>
        ${keyInput.trim() ? 'Save & Continue' : 'Skip for now'}
      </button>

      <p style="font-size: 11px; color: var(--text-tertiary); margin-top: 16px; line-height: 1.5; text-align: center;">
        Your API key is stored only in your browser's local storage. It is sent directly to Anthropic when you use AI features.
      </p>
    </div>
  `;
}

// ─── Root ───────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'tasks',    label: 'Tasks',    icon: IC.tasks },
  { id: 'schedule', label: 'Schedule', icon: IC.schedule },
  { id: 'habits',   label: 'Habits',   icon: IC.habits },
  { id: 'notes',    label: 'Notes',    icon: IC.notes },
  { id: 'timer',    label: 'Timer',    icon: IC.timer },
];

const TITLES = {
  tasks: 'My Tasks',
  schedule: 'Today',
  habits: 'Habits',
  notes: 'Notes',
  timer: 'Meeting Timer',
  settings: 'Settings',
};

function App() {
  const [tab, setTab] = useState('tasks');
  const [apiKey, setApiKey] = useStored('focus.apiKey', '');
  const [onboarded, setOnboarded] = useStored('focus.onboarded', false);
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  if (!onboarded) {
    return html`<${Onboarding} onContinue=${(key) => { if (key) setApiKey(key); setOnboarded(true); }} />`;
  }

  return html`
    <div class="app">
      <div class="header">
        <div class="between">
          <div>
            <h1 class="h-title">${TITLES[tab]}</h1>
            <p class="h-sub">${date}</p>
          </div>
          <button class="btn btn-icon" style="padding: 8px;" onClick=${() => setTab('settings')}
                  aria-label="Settings">
            <${Icon} d=${IC.settings} size=${20} />
          </button>
        </div>
      </div>

      <div class="content">
        ${tab === 'tasks'    && html`<${TasksSection} apiKey=${apiKey} />`}
        ${tab === 'schedule' && html`<${ScheduleSection} apiKey=${apiKey} />`}
        ${tab === 'habits'   && html`<${HabitsSection} apiKey=${apiKey} />`}
        ${tab === 'notes'    && html`<${NotesSection} apiKey=${apiKey} />`}
        ${tab === 'timer'    && html`<${TimerSection} apiKey=${apiKey} />`}
        ${tab === 'settings' && html`<${SettingsSection} apiKey=${apiKey} setApiKey=${setApiKey} />`}
      </div>

      <nav class="nav">
        ${TABS.map(t => html`
          <button key=${t.id} class="nav-btn ${tab === t.id ? 'active' : ''}" onClick=${() => setTab(t.id)}>
            <${Icon} d=${t.icon} size=${20} />
            <span class="nav-lbl">${t.label}</span>
          </button>
        `)}
      </nav>
    </div>
  `;
}

render(html`<${App} />`, document.getElementById('app'));
