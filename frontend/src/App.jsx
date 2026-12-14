import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { I, Trophy, Emblem } from './Art';
import './style.css';
const fmt = s => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});
const price = c => c.fee ? 'Rp' + c.fee.toLocaleString('id-ID') : 'Gratis';
const size = c => (c.minimum === c.maximum ? c.minimum : c.minimum + '–' + c.maximum) + ' orang';
const roles = {
  student: 'Mahasiswa',
  org: 'Penyelenggara',
  admin: 'Administrator'
};
const labels = {
  Kompetisi: 'Kompetisi',
  Tim: 'Cari Tim',
  Talenta: 'Cari Talenta',
  PKM: 'PKM Hub',
  Aktivitas: 'Aktivitas Saya',
  Kalender: 'Kalender',
  Tersimpan: 'Tersimpan',
  Profil: 'Profil Saya',
  Kelola: 'Kelola Lomba',
  Admin: 'Moderasi'
};
function Avatar({
  u
}) {
  return <span className={'avatar e' + u.id % 6}>{u.name.split(' ').slice(0, 2).map(x => x[0]).join('')}</span>;
}
function App() {
  const [d, set] = useState(),
    [page, P] = useState('Kompetisi'),
    [modal, M] = useState(null),
    [err, E] = useState(''),
    [toast, T] = useState(''),
    [q, Q] = useState(''),
    [kind, K] = useState('Semua'),
    [f, F] = useState({}),
    [menu, B] = useState(false);
  // Identitas simulasi berlaku per tab.
  const [uid, U] = useState(Number(sessionStorage.user) || 1);
  function show(title, content) {
    E('');
    M(title ? {
      title,
      content
    } : null);
  }
  function go(p) {
    P(p);
    Q('');
    K('Semua');
    F({});
    B(false);
    show();
    window.scrollTo(0, 0);
  }
  async function api(path = 'state', method = 'GET', body, user = uid, after) {
    try {
      const r = await fetch('/api/' + path, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'X-Demo-User': user
        },
        body: JSON.stringify(body)
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      set(data);
      E('');
      if (method !== 'GET') {
        show();
        T(method === 'DELETE' ? 'Data dihapus' : 'Perubahan tersimpan');
        after?.();
      }
    } catch (e) {
      E(e.message);
    }
  }
  useEffect(() => {
    api();
  }, [uid, page]);
  useEffect(() => {
    if (toast) {
      let t = setTimeout(() => T(''), 2600);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    const on = e => {
      if (e.key === 'Escape') {
        M(null);
        B(false);
        E('');
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
  if (!d) return <main>
  {err || 'Memuat TeamUp…'}
  {err && <button onClick={() => {
      sessionStorage.clear();
      location.reload();
    }}>Coba lagi</button>}
</main>;
  const {
    me,
    users,
    competitions: cs,
    teams: ts,
    applications: apps,
    registrations: regs,
    today
  } = d;
  const student = me.role === 'student',
    org = me.role === 'org';
  const user = id => users.find(x => x.id === id),
    comp = id => cs.find(x => x.id === id),
    team = id => ts.find(x => x.id === id);
  const mine = ts.filter(t => t.leader === uid),
    owned = cs.filter(c => c.owner === uid);
  const open = c => c.approved && c.status === 'Open' && c.deadline >= today;
  const match = (...a) => a.join(' ').toLowerCase().includes(q.trim().toLowerCase());
  const list = cs.filter(c => c.approved && c.status !== 'Draft' && (page !== 'Tersimpan' || d.bookmarks.includes(c.id)) && (page !== 'PKM' || c.kind === 'PKM') && (kind === 'Semua' || c.kind === kind) && match(c.title, c.category, user(c.owner).name, c.kind, c.level) && (!f.category || f.category === c.category) && (!f.level || f.level === c.level) && (!f.fee || !!c.fee === (f.fee === 'Berbayar')) && (!f.deadline || c.deadline <= f.deadline) && (!f.status || open(c)));
  const send = (path, body = {}, method = 'POST', after) => api(path, method, body, uid, after);
  const btn = (name, fn, cl = '') => <button type="button" className={cl} onClick={fn}>{name}</button>;
  const remove = (path, title) => show('Konfirmasi', <>
  <p>{title}</p>
  {btn('Ya, lanjutkan', () => send(path, {}, 'DELETE'), 'danger')}
</>);
  function field(name, label, value = '', type = 'text', props = {}) {
    const options = Array.isArray(type);
    return <label>
  {label}
  {options ? <select name={name} defaultValue={value} required {...props}>{type.map(v => <option key={v[0] + String(v)} value={Array.isArray(v) ? v[0] : v}>{Array.isArray(v) ? v[1] : v}</option>)}</select> : type === 'area' ? <textarea name={name} defaultValue={value} required maxLength="500" {...props} /> : <input name={name} defaultValue={value} type={type} required {...props} />}
</label>;
  }
  function form(title, fields, fn, submit = 'Simpan') {
    show(title, <form onSubmit={e => {
      e.preventDefault();
      fn(Object.fromEntries(new FormData(e.currentTarget)));
    }}>
  {fields}
  <button className="primary">{submit}</button>
</form>);
  }
  const profile = u => <>
  <div className="row">
    <Avatar u={u} />
    <div>
      <b>{u.name}</b>
      <small>
        {u.dept}
        {u.year}
      </small>
    </div>
  </div>
  <p>{u.skills}</p>
  <small>{u.interest}</small>
  <p>{u.portfolio}</p>
</>;
  const editProfile = () => form('Edit profil', <>
  {field('name', 'Nama', me.name)}
  {field('dept', student ? 'Departemen' : 'Institusi / lokasi', me.dept)}
  {student && <>
    {field('year', 'Angkatan', me.year, 'number', {
        min: 2000,
        max: 2100
      })}
    {field('skills', 'Kompetensi', me.skills)}
    {field('interest', 'Minat', me.interest)}
  </>}
  {field('portfolio', student ? 'Pengalaman, prestasi dan portofolio' : 'Tentang organisasi', me.portfolio, 'area', {
      required: false
    })}
</>, v => send('profile', v, 'PUT'));
  function switcher() {
    show('Ganti akun demo', <>
  <p>Data simulasi untuk presentasi. Pilih peran atau ketua tim.</p>
  {users.filter(u => u.active).map(u => <button className="account" key={u.id} onClick={() => {
        sessionStorage.user = u.id;
        if (uid !== u.id) {
          U(u.id);
          set(null);
        }
        go(u.role === 'student' ? 'Kompetisi' : u.role === 'org' ? 'Kelola' : 'Admin');
      }}>
    <Avatar u={u} />
    <div>
      {u.name}
      <small>
        {roles[u.role]}
        {ts.some(t => t.leader === u.id) && ' · Ketua tim'}
      </small>
    </div>
    {u.id === uid && '✓'}
  </button>)}
</>);
  }
  // Ketua tim mengatur kebutuhan dan tenggat rekrutmen.
  function editTeam(t, c) {
    const options = cs.filter(x => open(x) && x.maximum > 1);
    const sel = c || options[0];
    if (!sel) return show('Belum ada kompetisi', 'Tidak ada kompetisi tim yang dibuka.');
    form(t ? 'Edit tim' : 'Buat tim', <>
  {t ? <b>{c.title}</b> : field('cid', 'Kompetisi', sel.id, options.map(x => [x.id, x.title + ' (' + size(x) + ')']), {
        onChange: e => {
          const c = comp(Number(e.target.value));
          const inputs = e.target.form.elements;
          inputs.capacity.value = c.maximum;
          inputs.deadline.value = c.deadline;
        }
      })}
  {field('name', 'Nama tim', t?.name)}
  {field('needs', 'Posisi dan keahlian yang dicari', t?.needs, 'area')}
  <div className="pair">
    {field('capacity', 'Kuota termasuk ketua', t?.capacity || sel.maximum, 'number', {
          min: 2,
          max: 50
        })}
    {field('deadline', 'Batas rekrutmen', t?.deadline || sel.deadline, 'date', {
          min: today
        })}
  </div>
  {field('opened', 'Rekrutmen', t?.opened ?? 1, [[1, 'Open'], [0, 'Closed']])}
</>, v => send(t ? 'teams/' + t.id : 'teams', v, t ? 'PUT' : 'POST', () => go('Aktivitas')));
  }
  function register(c, t) {
    form('Daftar kompetisi', <>
  <b>{c.title}</b>
  <p>{t ? t.name + ' · ' + t.people.map(x => user(x).name).join(', ') : me.name}</p>
  <small>{c.rules}</small>
  {field('contact', 'Email penanggung jawab', '', 'email')}
</>, v => send('registrations', {
      ...v,
      cid: c.id,
      tid: t?.id
    }, 'POST', () => go('Aktivitas')), 'Kirim pendaftaran');
  }
  function teamCard(t) {
    const c = comp(t.cid),
      owner = t.leader === uid,
      a = apps.find(x => x.tid === t.id && x.uid === uid);
    return <article key={t.id}>
  <div className="spread">
    <span className="tag">{t.state}</span>
    <small>{t.people.length}/{t.capacity} anggota</small>
  </div>
  <h3>{t.name}</h3>
  <small>{c.title} · {fmt(t.deadline)}</small>
  <p>{t.needs}</p>
  <small>Ketua · {user(t.leader).name}</small>
  <p>{t.people.map(i => user(i).name).join(', ')}</p>
  <div className="actions">{owner && !t.locked ? <>
      {btn('Edit', () => editTeam(t, c))}
      {btn('Hapus', () => remove('teams/' + t.id, 'Hapus tim beserta semua pengajuannya?'), 'danger')}
      {btn('Kelola anggota', () => manage(t), 'light')}
      {open(c) && (c.url ? <a href={c.url} target="_blank">Daftar resmi ↗</a> : btn('Daftarkan tim', () => register(c, t), 'primary'))}
    </> : a ? <b>{a.status}</b> : student && !owner && t.state === 'Open' && btn('Ajukan diri', () => form('Gabung ' + t.name, field('message', 'Perkenalkan diri dan keahlianmu', '', 'area'), v => send('applications', {
          ...v,
          type: 'apply',
          tid: t.id
        }, 'POST', () => go('Aktivitas')), 'Kirim pengajuan'), 'light')}</div>
</article>;
  }
  const decide = (a, status) => send('applications/' + a.id, {
    status
  }, 'PUT');
  function application(a) {
    const t = team(a.tid),
      incoming = a.type === 'invite' ? uid === a.uid : t?.leader === uid;
    return <article key={a.id}>
  <b>{t?.name || 'Tim tidak tersedia'} · {a.type === 'invite' ? 'Undangan' : 'Pengajuan'}</b>
  <p>{a.message}</p>
  <small>{a.status}</small>
  {t && !t.locked && a.status === 'Menunggu' && <div className="actions">{incoming ? <>
      {btn('Terima', () => decide(a, 'Diterima'), 'primary')}
      {btn('Tolak', () => decide(a, 'Ditolak'))}
    </> : btn('Batalkan', () => remove('applications/' + a.id, 'Batalkan permintaan ini?'))}</div>}
</article>;
  }
  function manage(t) {
    show('Anggota ' + t.name, <>
  <p>Ketua · {me.name}</p>
  {btn('Cari talenta', () => go('Talenta'), 'primary')}
  {apps.filter(a => a.tid === t.id).map(a => <section key={a.id}>
    {profile(user(a.uid))}
    {application(a)}
    {a.status === 'Diterima' && btn('Keluarkan', () => show('Keluarkan ' + user(a.uid).name + '?', btn('Konfirmasi', () => decide(a, 'Dikeluarkan'), 'danger')), 'danger')}
  </section>)}
</>);
  }
  function invite(u) {
    const options = mine.filter(t => t.state === 'Open' && !t.people.includes(u.id));
    if (!options.length) return show('Belum ada slot', btn('Buat tim', () => editTeam(), 'primary'));
    form('Undang ' + u.name, <>
  {field('tid', 'Tim', options[0].id, options.map(t => [t.id, t.name]))}
  {field('message', 'Pesan undangan', '', 'area')}
</>, v => send('applications', {
      ...v,
      uid: u.id,
      type: 'invite'
    }), 'Kirim undangan');
  }
  const bookmark = c => {
    const on = d.bookmarks.includes(c.id);
    return student && <button className={'icon ' + (on ? 'blue' : '')} aria-label={on ? 'Hapus dari tersimpan' : 'Simpan kompetisi'} onClick={() => send('bookmarks/' + c.id, {}, on ? 'DELETE' : 'POST')}><I n="Tersimpan" on={on} s={21} /></button>;
  };
  function detail(c) {
    const teams = ts.filter(t => t.cid === c.id && (t.state === 'Open' || t.leader === uid));
    show(c.title, <>
  <div className="row">
    <Emblem id={c.id} />
    <div>
      {user(c.owner).name}
      <small>{c.category} · {c.level} · {c.kind}</small>
    </div>
  </div>
  {c.news && <p className="notice">{c.news}</p>}
  <p>{c.description}</p>
  <b>Persyaratan</b>
  <p>{c.rules}</p>
  <p>{size(c)} · {price(c)} · Kuota {c.quota} pendaftaran</p>
  <small>Pendaftaran sampai {fmt(c.deadline)} WIB<br />Pelaksanaan {fmt(c.event)}</small>
  <div className="actions">
    {c.guide && <a href={c.guide} target="_blank">Panduan ↗</a>}
    {student && open(c) ? <>
      {c.url ? <a href={c.url} target="_blank">Pendaftaran resmi ↗</a> : c.minimum === 1 && btn('Daftar individu', () => register(c), 'primary')}
      {c.maximum > 1 && btn('Buat tim', () => editTeam(null, c), 'primary')}
    </> : !open(c) && 'Pendaftaran ditutup'}
  </div>
  {student && open(c) && c.maximum > 1 && <>
    <h3>Tim untuk kompetisi ini</h3>
    {teams.length ? teams.map(teamCard) : <p>Belum ada rekrutmen.</p>}
  </>}
</>);
  }
  function card(c) {
    const days = Math.round((Date.parse(c.deadline) - Date.parse(today)) / 86400000);
    return <article className="card" key={c.id}>
  <div className="spread">
    <Emblem id={c.id} />
    {bookmark(c)}
  </div>
  <div className="tags">
    <span className={'tag k' + ['Internal ITS', 'Eksternal', 'PKM'].indexOf(c.kind)}>{c.kind}</span>
    <span className="tag neutral">{c.category}</span>
  </div>
  <h3 onClick={() => detail(c)}>{c.title}</h3>
  <small>{user(c.owner).name} · {c.level}</small>
  <div className="meta">
    <span>
      <I n="Kalender" s={16} />
      {fmt(c.deadline)}
      {!open(c) ? <em>Ditutup</em> : days <= 7 && <em>{days ? days + ' hari lagi' : 'Hari ini'}</em>}
    </span>
    <span>
      <I n="Tim" s={16} />
      {size(c)}
      <i />
      <I n="coin" s={16} />
      {price(c)}
    </span>
  </div>
  <button className="detail" onClick={() => detail(c)}>Lihat detail <I n="arrow" s={17} /></button>
</article>;
  }
  // Form pengelolaan lomba milik penyelenggara.
  function editContest(c = {}) {
    form(c.id ? 'Edit kompetisi' : 'Buat kompetisi', <>
  {field('title', 'Nama kompetisi', c.title)}
  <div className="pair">
    {field('category', 'Kategori', c.category, d.categories)}
    {field('kind', 'Jenis', c.kind, ['Internal ITS', 'Eksternal', 'PKM'])}
    {field('level', 'Tingkat', c.level, ['Kampus', 'Regional', 'Nasional', 'Internasional'])}
    {field('fee', 'Biaya (Rp)', c.fee || 0, 'number', {
          min: 0
        })}
    {field('deadline', 'Batas daftar', c.deadline, 'date')}
    {field('event', 'Pelaksanaan', c.event, 'date')}
    {field('minimum', 'Minimal anggota', c.minimum || 1, 'number', {
          min: 1
        })}
    {field('maximum', 'Maksimal anggota', c.maximum || 3, 'number', {
          min: 1
        })}
  </div>
  {field('quota', 'Kuota pendaftaran', c.quota || 30, 'number', {
        min: 1
      })}
  {field('description', 'Deskripsi / skema', c.description, 'area')}
  {field('rules', 'Syarat dan panduan', c.rules, 'area')}
  {field('guide', 'URL panduan (opsional)', c.guide, 'url', {
        required: false
      })}
  {field('url', 'URL daftar (kosong untuk TeamUp)', c.url, 'url', {
        required: false
      })}
  {field('status', 'Status', c.status, ['Draft', 'Open', 'Closed', 'Completed'])}
  <small>Perubahan isi memerlukan persetujuan admin.</small>
</>, v => send(c.id ? 'competitions/' + c.id : 'competitions', v, c.id ? 'PUT' : 'POST'));
  }
  function participants(c) {
    const rows = regs.filter(r => r.cid === c.id);
    const csv = [['Nama', 'Tim', 'Anggota', 'Email', 'Status'], ...rows.map(r => [user(r.uid).name, team(r.tid)?.name || 'Individu', team(r.tid)?.people.map(i => user(i).name).join(', ') || '', r.contact, r.status])].map(row => row.map(x => '"' + x.replace(/^([=+@-])/, "'$1").replaceAll('"', '""') + '"').join(',')).join('\r\n');
    show('Peserta · ' + c.title, <>
  <a download="peserta.csv" href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}>Unduh CSV ({rows.length})</a>
  {rows.map(r => <section key={r.id}>
    <b>{user(r.uid).name} · {team(r.tid)?.name || 'Individu'}</b>
    <p>{r.contact} · {r.status}</p>
    <div className="row">{['Diverifikasi', 'Perlu revisi'].map(s => <button key={s} onClick={() => send('registrations/' + r.id, {
            status: s
          }, 'PUT')}>{s}</button>)}</div>
  </section>)}
</>);
  }
  const filters = () => form('Filter kompetisi', <>
  {field('category', 'Kategori', f.category, [['', 'Semua kategori'], ...d.categories], {
      required: false
    })}
  {field('level', 'Tingkat', f.level, [['', 'Semua tingkat'], 'Kampus', 'Regional', 'Nasional', 'Internasional'], {
      required: false
    })}
  {field('fee', 'Biaya', f.fee, [['', 'Semua biaya'], 'Gratis', 'Berbayar'], {
      required: false
    })}
  {field('deadline', 'Tenggat paling lambat', f.deadline, 'date', {
      required: false
    })}
  {field('status', 'Pendaftaran', f.status, [['', 'Semua status'], 'Masih dibuka'], {
      required: false
    })}
  {btn('Hapus filter', () => {
      F({});
      show();
    })}
</>, v => {
    F(v);
    show();
  }, 'Terapkan');
  const catalog = ['Kompetisi', 'PKM', 'Tersimpan'].includes(page);
  const grid = items => items.length ? <div className="grid">{items}</div> : <article>Belum ada hasil. Coba kata kunci lain atau periksa kembali nanti.</article>;
  const nav = items => items.map(p => <button key={p} className={page === p ? 'selected' : ''} onClick={() => go(p)}>
  <I n={p} />
  {labels[p]}
  {p === 'Tersimpan' && d.bookmarks.length > 0 && <b>{d.bookmarks.length}</b>}
</button>);
  const notes = cs.filter(c => c.news);
  const count = Object.values(f).filter(Boolean).length;
  return <>
  {menu && <div className="shade" onClick={() => B(false)} />}
  <aside className={menu ? 'visible' : ''}>
    <div className="brand"><svg width="37" height="37" viewBox="0 0 40 40">
        <rect width="40" height="40" rx="12" fill="#345aff" />
        <path fill="white" d="M6 11h21l-5 6h-5l-4 13H7l4-13H6Z" />
        <path fill="#9df4ec" d="m19 30 9-12-4-1 9-7-1 13-3-2-6 9Z" />
      </svg>Team<span>Up</span></div>
    <nav>
      <h5>Jelajahi</h5>
      {nav(['Kompetisi', ...(student ? ['Tim', 'Talenta'] : []), 'PKM', 'Kalender'])}
      <h5>Ruang saya</h5>
      {nav(student ? ['Aktivitas', 'Tersimpan', 'Profil'] : [org ? 'Kelola' : 'Admin', 'Profil'])}
    </nav>
    <footer>
      {btn(<><I n="flag" />Laporkan masalah</>, () => form('Laporkan masalah', field('reason', 'Konten dan alasan laporan', '', 'area'), v => send('reports', v), 'Kirim laporan'))}
      <button className="demo" onClick={() => {
          B(false);
          switcher();
        }}><span className="dot" />Mode demo<I n="down" s={15} /></button>
    </footer>
  </aside>
  <div className="shell">
    <header>
      <div className="row">
        <button aria-label="Menu" className="mobile icon" onClick={() => B(true)}><I n="menu" /></button>
        <I n="home" s={17} />
        <span>/</span>
        <b>{labels[page]}</b>
      </div>
      <div className="row">
        <button aria-label="Pengumuman" className="icon" onClick={() => show('Pengumuman', notes.length ? notes.map(c => <section key={c.id}>
            <b>{c.title}</b>
            <p>{c.news}</p>
          </section>) : 'Belum ada pengumuman.')}><I n="bell" s={21} /></button>
        <i />
        <button className="identity" onClick={switcher}>
          <Avatar u={me} />
          <div>
            {me.name}
            <small>{roles[me.role]}</small>
          </div>
          <I n="down" s={15} />
        </button>
      </div>
    </header>
    <main>
      {page === 'Kompetisi' ? <div className="hero">
        <div>
          <div className="eyebrow"><span /> TEAMUP ITS</div>
          <h1>Jelajahi Kompetisi</h1>
          <p>Temukan lomba dan PKM yang sesuai dengan minatmu.</p>
        </div>
        <Trophy />
      </div> : <div className="spread">
        <h1>{labels[page]}</h1>
        {page === 'Tim' && btn(<><I n="plus" />Buat tim</>, () => editTeam(), 'primary')}
        {page === 'Kelola' && btn('Buat kompetisi', () => editContest(), 'primary')}
      </div>}
      {err && !modal && <p className="error">
        {err}
        {btn('Ganti akun', switcher)}
      </p>}
      {page === 'PKM' && <p>Pilih skema Program Kreativitas Mahasiswa untuk membaca syarat proposal dan mencari tim.</p>}
      {(catalog || ['Tim', 'Talenta', 'Kalender'].includes(page)) && <div className="tools">
        <div className="search">
          <I n="search" s={21} />
          <input type="search" value={q} onChange={e => Q(e.target.value)} placeholder={page === 'Tim' ? 'Cari tim, kompetisi, atau keahlian' : page === 'Talenta' ? 'Cari nama, departemen, minat, atau pengalaman' : 'Cari kompetisi, kategori, atau penyelenggara…'} />
        </div>
        {catalog && btn(<><I n="filter" />Filter {count || ''}</>, filters, count ? 'light' : '')}
      </div>}
      {catalog && <>
        {page === 'Kompetisi' && <div className="tabs">
          {['Semua', 'Internal ITS', 'Eksternal', 'PKM'].map(k => <button key={k} className={kind === k ? 'active' : ''} onClick={() => K(k)}>{k}</button>)}
          <small>{list.length} kompetisi</small>
        </div>}
        {grid(list.map(card))}
      </>}
      {page === 'Tim' && grid(ts.filter(t => t.state === 'Open' && match(t.name, t.needs, comp(t.cid).title)).map(teamCard))}
      {page === 'Talenta' && grid(users.filter(u => u.role === 'student' && u.active && u.id !== uid && match(u.name, u.dept, u.skills, u.interest, u.portfolio)).map(u => <article key={u.id}>
        {profile(u)}
        {btn('Undang ke tim', () => invite(u), 'light')}
      </article>))}
      {page === 'Kalender' && list.flatMap(c => [[c.deadline, 'Batas daftar', c], [c.event, 'Pelaksanaan', c]]).sort((a, b) => a[0].localeCompare(b[0])).map(([day, label, c]) => <button className="line" key={c.id + label} onClick={() => detail(c)}><b>{fmt(day)}</b> {label} · {c.title}<I n="arrow" /></button>)}
      {page === 'Profil' && <article>
        {profile(me)}
        {btn('Edit profil', editProfile, 'primary')}
      </article>}
      {page === 'Aktivitas' && <>
        <div className="spread">
          <h2>Tim saya</h2>
          {btn('Buat tim', () => editTeam(), 'primary')}
        </div>
        {grid(ts.filter(t => t.people.includes(uid)).map(teamCard))}
        <h2>Pengajuan dan undangan</h2>
        {grid(apps.map(application))}
        <h2>Pendaftaran</h2>
        {grid(regs.map(r => <article key={r.id}>
          <b>{comp(r.cid)?.title || 'Dalam moderasi'}</b>
          <p>{team(r.tid)?.name || 'Individu'} · {r.status}</p>
        </article>))}
      </>}
      {page === 'Kelola' && org && grid(owned.map(c => <article key={c.id}>
        <b>{c.title}</b>
        <p>{c.status} · {c.approved ? 'Disetujui' : c.status === 'Draft' ? 'Draf' : 'Menunggu persetujuan'}</p>
        <div className="actions">
          {btn('Edit', () => editContest(c))}
          {btn('Hapus', () => remove('competitions/' + c.id, 'Hapus kompetisi?'), 'danger')}
          {btn('Peserta', () => participants(c), 'light')}
          {btn('Pengumuman', () => form('Pengumuman', field('news', 'Isi', c.news, 'area'), v => send('news/' + c.id, v, 'PUT')))}
        </div>
      </article>))}
      {page === 'Admin' && me.role === 'admin' && <>
        <h2>Publikasi</h2>
        {cs.filter(c => c.status !== 'Draft').map(c => <div className="line" key={c.id}>
          {btn(c.title, () => detail(c))}
          {btn(c.approved ? 'Tarik publikasi' : 'Setujui', () => send('approval/' + c.id, {}, 'PUT'), 'light')}
        </div>)}
        <h2>Akun</h2>
        {users.filter(u => u.id !== uid).map(u => <div className="line" key={u.id}>{u.name} · {roles[u.role]}<div className="row">
            {u.role === 'org' && btn(u.verified ? 'Cabut verifikasi' : 'Verifikasi', () => send('users/' + u.id, {
                field: 'verified'
              }, 'PUT'))}
            {btn(u.active ? 'Nonaktifkan' : 'Aktifkan', () => send('users/' + u.id, {
                field: 'active'
              }, 'PUT'))}
          </div></div>)}
        <h2>Kategori</h2>
        <div className="actions">
          {d.categories.map(name => <button key={name} onClick={() => send('categories', {
              name
            }, 'DELETE')}>{name} ×</button>)}
          {btn('Tambah', () => form('Kategori', field('name', 'Nama'), v => send('categories', v)), 'primary')}
        </div>
        <h2>Laporan</h2>
        {d.reports.filter(r => !r.done).map(r => <div className="line" key={r.id}>{user(r.uid).name} · {r.reason}{btn('Selesai', () => send('reports/' + r.id, {}, 'PUT'))}</div>)}
      </>}
    </main>
  </div>
  {modal && <div className="overlay" onMouseDown={e => {
      if (e.target === e.currentTarget) show();
    }}><div role="dialog" aria-modal="true" className="dialog" key={modal.title}>
      <div className="spread">
        <h2>{modal.title}</h2>
        <button aria-label="Tutup" className="icon" onClick={() => show()}><I n="close" /></button>
      </div>
      {modal.content}
      {err && <div className="error">{err}</div>}
    </div></div>}
  {toast && <div className="toast" role="status">✓ {toast}</div>}
</>;
}
createRoot(document.getElementById('root')).render(<App />);
