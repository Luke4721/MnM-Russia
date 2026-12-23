'use client';
import { FormEvent, useCallback, useEffect, useState } from 'react';

type Img = { id: string; w: number; h: number; c: string };
type Say = (msg: string, error?: boolean) => void;

async function api<T = unknown>(query: string, body?: object): Promise<T> {
  const res = await fetch('/api/admin' + query, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data as T;
}

/** Loads once per key; `reload` fetches again. */
function useLoad<T>(query: string, say: Say) {
  const [data, setData] = useState<T | null>(null);
  const reload = useCallback(() => api<T>(query).then(setData).catch((e) => say(e.message, true)), [query, say]);
  useEffect(() => { reload(); }, [reload]);
  return [data, reload, setData] as const;
}

/** Shrinks a photo in the browser and uploads it as JPEG. */
async function upload(file: File): Promise<{ img: Img; url: string }> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * k); canvas.height = Math.round(bmp.height * k);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const dot = document.createElement('canvas'); dot.width = dot.height = 1;
  const d = dot.getContext('2d')!; d.drawImage(canvas, 0, 0, 1, 1);
  const c = '#' + [...d.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((n) => n.toString(16).padStart(2, '0')).join('');
  const { id, url } = await api<{ id: string; url: string }>('', { action: 'image', data: canvas.toDataURL('image/jpeg', 0.84).split(',')[1] });
  return { img: { id, w: canvas.width, h: canvas.height, c }, url };
}

function Photo({ url, onChange, say }: { url: string; onChange: (img: Img, url: string) => void; say: Say }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="adm-photo">
      {url ? <img src={url} alt="" /> : <span>No photo</span>}
      <label>{busy ? 'Uploading…' : 'Change photo'}
        <input type="file" accept="image/*" disabled={busy} onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          setBusy(true);
          try { const r = await upload(f); onChange(r.img, r.url); say('Photo uploaded. Press Save to use it.'); }
          catch (err) { say((err as Error).message, true); }
          setBusy(false);
        }} />
      </label>
    </div>
  );
}

type TourRow = { slug: string; code: string; title: string; hidden: boolean; edited: boolean };
type Tour = { slug: string; code: string; title: string; tagline: string; intro: string[]; price: { kind: 'usd' | 'rub' | 'request'; from: number; tables: string[][][] }; cover: Img | null; newCover?: Img; coverUrl: string; hidden: boolean; edited: boolean };

function Tours({ say }: { say: Say }) {
  const [rows, reload] = useLoad<TourRow[]>('?r=tours', say);
  const [q, setQ] = useState('');
  const [t, setT] = useState<Tour | null>(null);
  const open = (slug: string) => api<Tour>(`?r=tour&slug=${encodeURIComponent(slug)}`).then(setT).catch((e) => say(e.message, true));
  if (t) {
    const set = (p: Partial<Tour>) => setT({ ...t, ...p });
    const cell = (i: number, r: number, c: number, v: string) => set({ price: { ...t.price, tables: t.price.tables.map((tb, a) => a !== i ? tb : tb.map((row, b) => b !== r ? row : row.map((x, d) => d !== c ? x : v))) } });
    const save = async (reset?: boolean) => {
      try {
        // A photo already saved earlier must be sent again, or it would be dropped.
        await api('', { action: 'tour', reset, ...t, cover: t.newCover || t.cover });
        say(reset ? 'Original restored.' : 'Saved.'); reload(); open(t.slug);
      } catch (e) { say((e as Error).message, true); }
    };
    return (
      <form onSubmit={(e) => { e.preventDefault(); save(); }}>
        <button type="button" className="adm-link" onClick={() => setT(null)}>← All tours</button>
        <h1>{t.code}</h1>
        <label>Title<input value={t.title} onChange={(e) => set({ title: e.target.value })} required /></label>
        <label>Tagline<input value={t.tagline} onChange={(e) => set({ tagline: e.target.value })} /></label>
        <label>Introduction (empty line between paragraphs)<textarea rows={8} value={t.intro.join('\n\n')} onChange={(e) => set({ intro: e.target.value.split('\n\n') })} /></label>
        <Photo say={say} url={t.coverUrl} onChange={(img, url) => set({ newCover: img, coverUrl: url })} />
        <div className="adm-row">
          <label>Price type
            <select value={t.price.kind} onChange={(e) => set({ price: { ...t.price, kind: e.target.value as Tour['price']['kind'] } })}>
              <option value="usd">US dollars</option><option value="rub">Roubles</option><option value="request">On request</option>
            </select>
          </label>
          {t.price.kind !== 'request' && <label>Price from<input type="number" min="1" value={t.price.from || ''} onChange={(e) => set({ price: { ...t.price, from: Number(e.target.value) } })} /></label>}
        </div>
        {t.price.tables.map((tb, i) => (
          <div key={i} className="adm-scroll"><p>Price table {i + 1}</p>
            <table><tbody>{tb.map((row, r) => <tr key={r}>{row.map((v, c) => <td key={c}><input aria-label={`Table ${i + 1}, row ${r + 1}, column ${c + 1}`} value={v} onChange={(e) => cell(i, r, c, e.target.value)} /></td>)}</tr>)}</tbody></table>
          </div>
        ))}
        <label className="adm-check"><input type="checkbox" checked={t.hidden} onChange={(e) => set({ hidden: e.target.checked })} /> Hide this tour from the website</label>
        <div className="adm-row">
          <button>Save</button>
          {t.edited && <button type="button" className="adm-ghost" onClick={() => confirm('Discard all your changes to this tour?') && save(true)}>Restore original</button>}
        </div>
      </form>
    );
  }
  const found = rows?.filter((r) => `${r.code} ${r.title}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <h1>Tours {rows && <small>{rows.length}</small>}</h1>
      <input aria-label="Search tours" placeholder="Search by code or title" value={q} onChange={(e) => setQ(e.target.value)} />
      {!found ? <p>Loading…</p> : <ul className="adm-list">{found.map((r) => (
        <li key={r.slug}><button type="button" onClick={() => open(r.slug)}><b>{r.code}</b><span>{r.title}</span>{r.hidden ? <i>hidden</i> : r.edited ? <i>edited</i> : null}</button></li>
      ))}</ul>}
    </>
  );
}

type Article = { slug: string; title: string; lede: string; tag: string; body: string; cover: Img | null; coverUrl: string; updated?: string };
const blank: Article = { slug: '', title: '', lede: '', tag: '', body: '', cover: null, coverUrl: '' };

function Blog({ say }: { say: Say }) {
  const [rows, reload] = useLoad<Article[]>('?r=articles', say);
  const [a, setA] = useState<Article | null>(null);
  const send = async (art: Article, remove?: boolean) => {
    try { await api('', { action: 'article', ...art, remove }); say(remove ? 'Deleted.' : 'Saved.'); setA(null); reload(); }
    catch (e) { say((e as Error).message, true); }
  };
  if (a) {
    const set = (p: Partial<Article>) => setA({ ...a, ...p });
    return (
      <form onSubmit={(e) => { e.preventDefault(); send(a); }}>
        <button type="button" className="adm-link" onClick={() => setA(null)}>← All articles</button>
        <h1>{a.slug ? 'Edit article' : 'New article'}</h1>
        <label>Title<input value={a.title} onChange={(e) => set({ title: e.target.value })} required /></label>
        <label>Summary<textarea rows={3} value={a.lede} onChange={(e) => set({ lede: e.target.value })} required /></label>
        <label>Label (for example: Документы)<input value={a.tag} onChange={(e) => set({ tag: e.target.value })} /></label>
        {!a.updated && <label>Page address, optional (a-z, 0-9, -)<input value={a.slug} pattern="[a-z0-9\-]*" onChange={(e) => set({ slug: e.target.value })} /></label>}
        <Photo say={say} url={a.coverUrl} onChange={(cover, coverUrl) => set({ cover, coverUrl })} />
        <label>Text. Empty line between blocks. Start a heading with “## ”, a list line with “- ”, a highlighted note with “&gt; ”.<textarea rows={18} value={a.body} onChange={(e) => set({ body: e.target.value })} required /></label>
        <div className="adm-row">
          <button>Save</button>
          {a.updated && <button type="button" className="adm-ghost" onClick={() => confirm('Delete this article?') && send(a, true)}>Delete</button>}
        </div>
      </form>
    );
  }
  return (
    <>
      <h1>Blog</h1>
      <p>Articles added here appear first on the blog. The built-in articles are not editable here.</p>
      <button type="button" onClick={() => setA(blank)}>New article</button>
      <ul className="adm-list">{rows?.map((r) => <li key={r.slug}><button type="button" onClick={() => setA(r)}><b>{r.updated}</b><span>{r.title}</span></button></li>)}</ul>
    </>
  );
}

function Settings({ say }: { say: Say }) {
  const [data, , setData] = useLoad<Record<string, string>>('?r=settings', say);
  if (!data) return <p>Loading…</p>;
  return (
    <form onSubmit={async (e) => { e.preventDefault(); try { await api('', { action: 'settings', data }); say('Saved.'); } catch (err) { say((err as Error).message, true); } }}>
      <h1>Contacts and social links</h1>
      {Object.entries(data).map(([k, v]) => <label key={k} className="adm-cap">{k}<input value={v} onChange={(e) => setData({ ...data, [k]: e.target.value })} required /></label>)}
      <p>The email here is shown on the site and receives enquiries, unless LEAD_EMAIL is set in Vercel.</p>
      <button>Save</button>
    </form>
  );
}

type Lead = { at: string; who?: string; org?: string; name: string; contact: string; tour: string; people: number; message: string };

function Inbox({ say }: { say: Say }) {
  const [rows, reload] = useLoad<Lead[]>('?r=inbox', say);
  return (
    <>
      <h1>Enquiries {rows && <small>{rows.length}</small>}</h1>
      <button type="button" className="adm-ghost" onClick={reload}>Refresh</button>
      {!rows ? <p>Loading…</p> : !rows.length ? <p>No enquiries saved yet.</p> : (
        <div className="adm-scroll"><table className="adm-leads">
          <thead><tr><th>Date</th><th>Type</th><th>Name</th><th>Contact</th><th>Tour</th><th>People</th><th>Message</th></tr></thead>
          <tbody>{rows.map((l) => <tr key={l.at}><td>{new Date(l.at).toLocaleString('en-IN')}</td><td>{l.who || "Турист"}{l.org ? ", " + l.org : ""}</td><td>{l.name}</td><td>{l.contact}</td><td>{l.tour}</td><td>{l.people}</td><td>{l.message}</td></tr>)}</tbody>
        </table></div>
      )}
    </>
  );
}

const TABS = { Enquiries: Inbox, Tours, Blog, Settings };

export function Admin() {
  const [state, setState] = useState<'check' | 'out' | 'in'>('check');
  const [tab, setTab] = useState<keyof typeof TABS>('Enquiries');
  const [note, setNote] = useState<{ msg: string; error?: boolean } | null>(null);
  const [canPublish, setCanPublish] = useState(false);
  const say = useCallback<Say>((msg, error) => { if (msg === 'login') setState('out'); else setNote({ msg, error }); }, []);
  const check = useCallback(() => api<{ canPublish: boolean }>('?r=me').then((r) => { setCanPublish(r.canPublish); setState('in'); }).catch((e) => { setState('out'); if (e.message !== 'login') setNote({ msg: e.message, error: true }); }), []);
  useEffect(() => { check(); }, [check]);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try { await api('', { action: 'login', password: new FormData(e.currentTarget).get('password') }); setNote(null); check(); }
    catch (err) { setNote({ msg: (err as Error).message, error: true }); }
  }
  async function publish() {
    try { await api('', { action: 'publish' }); say('Publishing. The website updates in about 2 minutes.'); }
    catch (err) { say((err as Error).message, true); }
  }

  const Tab = TABS[tab];
  return (
    <div className="adm" data-lenis-prevent lang="en">
      {state === 'check' ? <p className="adm-login">Loading…</p> : state === 'out' ? (
        <form className="adm-login" onSubmit={login}>
          <h1>MnM Russia admin</h1>
          <label>Password<input type="password" name="password" autoComplete="current-password" required /></label>
          <button>Sign in</button>
          {note && <p role="alert" className="adm-err">{note.msg}</p>}
        </form>
      ) : (
        <>
          <nav>
            <strong>MnM Russia</strong>
            {(Object.keys(TABS) as (keyof typeof TABS)[]).map((k) => <button type="button" key={k} aria-current={k === tab} onClick={() => { setTab(k); setNote(null); }}>{k}</button>)}
            <button type="button" className="adm-publish" onClick={publish} disabled={!canPublish} title={canPublish ? '' : 'Set DEPLOY_HOOK in Vercel to enable'}>Publish changes</button>
            <button type="button" onClick={() => api('', { action: 'logout' }).then(() => setState('out'))}>Sign out</button>
          </nav>
          <section>
            {note && <p role="status" className={note.error ? 'adm-err' : 'adm-ok'}>{note.msg}</p>}
            <Tab say={say} />
          </section>
        </>
      )}
    </div>
  );
}
