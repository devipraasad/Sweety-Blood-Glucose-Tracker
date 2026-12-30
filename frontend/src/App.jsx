import { useEffect, useMemo, useState } from 'react';

const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const SLOTS = ['Morning', 'After breakfast', 'After lunch', 'After dinner'];
const EMPTY_READING = { reading_date: '', slot: 'Morning', value: '' };
const today = () => new Date().toISOString().slice(0, 10);
const currentMonth = () => new Date().toISOString().slice(0, 7);

function readStoredAuth() {
  try {
    const stored = localStorage.getItem('sweety_auth');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

async function apiRequest(path, options = {}, token) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.errors?.join(', ') || 'Request failed');
  }
  return data;
}

function Logo() {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">S</span>
      <span>Sweety</span>
    </div>
  );
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(form),
      });
      onAuth(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Logo />
        <div>
          <p className="eyebrow">Your health, clearly understood</p>
          <h1>Small readings.<br />Better decisions.</h1>
          <p className="story-copy">Track your glucose throughout the day and turn daily readings into useful patterns.</p>
        </div>
        <div className="story-stats">
          <div><strong>4</strong><span>daily slots</span></div>
          <div><strong>2</strong><span>report views</span></div>
          <div><strong>1</strong><span>clear picture</span></div>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <p className="eyebrow">{mode === 'login' ? 'Welcome back' : 'Start tracking'}</p>
          <h2>{mode === 'login' ? 'Sign in to Sweety' : 'Create your account'}</h2>
          <p className="muted">{mode === 'login' ? 'Continue building your glucose history.' : 'Set up your private glucose tracker.'}</p>
          <div className="mode-switch">
            <button
              type="button"
              className={mode === 'login' ? 'active' : ''}
              aria-pressed={mode === 'login'}
              onClick={() => changeMode('login')}
            >
              Sign in
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'active' : ''}
              aria-pressed={mode === 'register'}
              onClick={() => changeMode('register')}
            >
              Register
            </button>
          </div>
          <form onSubmit={submit}>
            {mode === 'register' && (
              <label>Full name
                <input required maxLength="100" value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your name" />
              </label>
            )}
            <label>Email address
              <input required type="email" value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" />
            </label>
            <label>Password
              <input required type="password" minLength={mode === 'register' ? 6 : 1} value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'} />
            </label>
            {error && <div className="alert error" role="alert">{error}</div>}
            <button className="primary-button" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

function ReadingForm({ reading, onSave, onCancel, saving }) {
  const [form, setForm] = useState(reading);
  useEffect(() => setForm(reading), [reading]);

  const submit = (event) => {
    event.preventDefault();
    onSave({ ...form, value: Number(form.value) });
  };

  return (
    <form className="reading-form" onSubmit={submit}>
      <label>Date
        <input type="date" required max={today()} value={form.reading_date}
          onChange={(event) => setForm({ ...form, reading_date: event.target.value })} />
      </label>
      <label>Slot
        <select value={form.slot} onChange={(event) => setForm({ ...form, slot: event.target.value })}>
          {SLOTS.map((slot) => <option key={slot}>{slot}</option>)}
        </select>
      </label>
      <label>Glucose (mg/dL)
        <input type="number" required min="40" max="600" step="1" value={form.value}
          onChange={(event) => setForm({ ...form, value: event.target.value })} placeholder="e.g. 110" />
      </label>
      <div className="form-actions">
        {onCancel && <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>}
        <button className="primary-button" disabled={saving}>{saving ? 'Saving...' : reading.id ? 'Update reading' : 'Add reading'}</button>
      </div>
    </form>
  );
}

function StatCard({ label, value, unit, tone }) {
  return (
    <div className={`stat-card ${tone || ''}`}>
      <span>{label}</span>
      <strong>{value ?? '--'}<small>{unit}</small></strong>
    </div>
  );
}

function Dashboard({ auth, onLogout }) {
  const [readings, setReadings] = useState([]);
  const [filterDate, setFilterDate] = useState('');
  const [editing, setEditing] = useState(null);
  const [report, setReport] = useState(null);
  const [reportMode, setReportMode] = useState('daily');
  const [reportDate, setReportDate] = useState(today());
  const [reportMonth, setReportMonth] = useState(currentMonth());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadReadings = async (date = filterDate) => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/readings${date ? `?date=${date}` : ''}`, {}, auth.token);
      setReadings(data.readings || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const loadReport = async (mode = reportMode) => {
    setError('');
    try {
      const query = mode === 'daily' ? `date=${reportDate}` : `month=${reportMonth}`;
      const data = await apiRequest(`/reports/${mode}?${query}`, {}, auth.token);
      setReport(data.report);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  useEffect(() => {
    loadReadings();
    loadReport();
  }, []);

  const saveReading = async (form) => {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      if (editing) {
        await apiRequest(`/readings/${editing.id}`, { method: 'PUT', body: JSON.stringify(form) }, auth.token);
        setNotice('Reading updated.');
      } else {
        await apiRequest('/readings', { method: 'POST', body: JSON.stringify(form) }, auth.token);
        setNotice('Reading added.');
      }
      setEditing(null);
      await loadReadings();
      await loadReport();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteReading = async (reading) => {
    if (!window.confirm(`Delete the ${reading.slot} reading?`)) return;
    setError('');
    try {
      await apiRequest(`/readings/${reading.id}`, { method: 'DELETE' }, auth.token);
      setNotice('Reading deleted.');
      await loadReadings();
      await loadReport();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const reportSummary = useMemo(() => {
    if (!report) return null;
    return reportMode === 'daily'
      ? { total: report.totalReadings, average: report.average, minimum: report.minimum, maximum: report.maximum }
      : {
          total: report.summary?.total_readings,
          average: report.summary?.average,
          minimum: report.summary?.minimum,
          maximum: report.summary?.maximum,
        };
  }, [report, reportMode]);

  return (
    <div className="app-shell">
      <header>
        <Logo />
        <div className="user-menu">
          <div><span>Signed in as</span><strong>{auth.user.name}</strong></div>
          <button className="logout-button" onClick={onLogout}>Sign out</button>
        </div>
      </header>
      <main className="dashboard">
        <section className="welcome">
          <div>
            <p className="eyebrow">Your glucose overview</p>
            <h1>Good {new Date().getHours() < 12 ? 'morning' : 'day'}, {auth.user.name.split(' ')[0]}.</h1>
            <p>Keep your readings current and spot patterns over time.</p>
          </div>
          <div className="today-pill"><span /> Today: {today()}</div>
        </section>
        {error && <div className="alert error" role="alert">{error}</div>}
        {notice && <div className="alert success" role="status">{notice}</div>}
        <section className="dashboard-grid">
          <div className="panel">
            <div className="panel-heading">
              <div><p className="eyebrow">{editing ? 'Edit entry' : 'New entry'}</p><h2>{editing ? 'Update reading' : 'Add a glucose reading'}</h2></div>
              {editing && <span className="edit-badge">Editing #{editing.id}</span>}
            </div>
            <ReadingForm reading={editing || { ...EMPTY_READING, reading_date: today() }} onSave={saveReading}
              onCancel={editing ? () => setEditing(null) : null} saving={saving} />
          </div>
          <div className="panel">
            <div className="panel-heading report-heading">
              <div><p className="eyebrow">Reports</p><h2>{reportMode === 'daily' ? 'Daily summary' : 'Monthly summary'}</h2></div>
              <div className="report-tabs">
                <button className={reportMode === 'daily' ? 'active' : ''} onClick={() => {
                  setReportMode('daily'); setReport(null); setTimeout(() => loadReport('daily'), 0);
                }}>Daily</button>
                <button className={reportMode === 'monthly' ? 'active' : ''} onClick={() => {
                  setReportMode('monthly'); setReport(null); setTimeout(() => loadReport('monthly'), 0);
                }}>Monthly</button>
              </div>
            </div>
            <div className="report-controls">
              {reportMode === 'daily'
                ? <input type="date" max={today()} value={reportDate} onChange={(event) => setReportDate(event.target.value)} />
                : <input type="month" max={currentMonth()} value={reportMonth} onChange={(event) => setReportMonth(event.target.value)} />}
              <button className="secondary-button" onClick={() => loadReport()}>Generate</button>
            </div>
            {reportSummary ? (
              <div className="stats-grid">
                <StatCard label="Readings" value={reportSummary.total} />
                <StatCard label="Average" value={reportSummary.average} unit="mg/dL" tone="peach" />
                <StatCard label="Minimum" value={reportSummary.minimum} unit="mg/dL" tone="mint" />
                <StatCard label="Maximum" value={reportSummary.maximum} unit="mg/dL" tone="pink" />
              </div>
            ) : <div className="report-empty">Choose a date or month to view your summary.</div>}
          </div>
        </section>
        <section className="panel history-panel">
          <div className="panel-heading history-heading">
            <div><p className="eyebrow">History</p><h2>Your readings</h2></div>
            <label className="filter-control">Filter by date
              <input type="date" value={filterDate} onChange={(event) => {
                setFilterDate(event.target.value); loadReadings(event.target.value);
              }} />
            </label>
          </div>
          {loading ? <div className="empty-state">Loading readings...</div>
            : readings.length === 0 ? <div className="empty-state"><span className="empty-icon">+</span><strong>No readings found</strong><p>Add your first glucose reading above.</p></div>
            : <div className="table-wrap"><table><thead><tr><th>Date</th><th>Slot</th><th>Reading</th><th>Actions</th></tr></thead>
              <tbody>{readings.map((reading) => (
                <tr key={reading.id}>
                  <td>{reading.reading_date}</td><td><span className="slot-pill">{reading.slot}</span></td>
                  <td><strong>{reading.value}</strong> <small>mg/dL</small></td>
                  <td><div className="row-actions"><button onClick={() => setEditing(reading)}>Edit</button>
                    <button className="delete" onClick={() => deleteReading(reading)}>Delete</button></div></td>
                </tr>
              ))}</tbody></table></div>}
        </section>
      </main>
      <footer>Sweety • Blood glucose tracking made simple</footer>
    </div>
  );
}

export default function App() {
  const [auth, setAuth] = useState(() => readStoredAuth());
  const saveAuth = (data) => {
    const nextAuth = { token: data.token, user: data.user };
    localStorage.setItem('sweety_auth', JSON.stringify(nextAuth));
    setAuth(nextAuth);
  };
  const logout = () => {
    localStorage.removeItem('sweety_auth');
    setAuth(null);
  };
  return auth ? <Dashboard auth={auth} onLogout={logout} /> : <AuthScreen onAuth={saveAuth} />;
}