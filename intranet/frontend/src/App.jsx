import { useState, useEffect } from 'react';

const API = '/api';

// =========================================
// API helpers
// =========================================
const api = {
    token: () => localStorage.getItem('mc_token'),
    user: () => {
        const u = localStorage.getItem('mc_user');
        return u ? JSON.parse(u) : null;
    },
    setSession: (token, user) => {
        localStorage.setItem('mc_token', token);
        localStorage.setItem('mc_user', JSON.stringify(user));
    },
    logout: () => {
        localStorage.removeItem('mc_token');
        localStorage.removeItem('mc_user');
        location.reload();
    },
    fetch: async (path, options = {}) => {
        const res = await fetch(`${API}${path}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${api.token()}`,
                ...(options.headers || {})
            }
        });
        if (res.status === 401) {
            api.logout();
            return;
        }
        return res.json();
    }
};

// =========================================
// LOGIN
// =========================================
function Login({ onLogin }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch(`${API}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();

            if (res.ok) {
                api.setSession(data.token, data.user);
                onLogin(data.user);
            } else {
                setError(data.error || 'Error al iniciar sesión');
            }
        } catch (err) {
            setError('No se pudo conectar con el servidor');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <div className="login-logo">
                    <div className="login-logo-icon">+</div>
                    <h1>MediCore Intranet</h1>
                    <p>Sistema de gestión clínica</p>
                </div>

                <div className="demo-hint">
                    <strong>Demo:</strong> usuario <code>admin</code> · contraseña <code>admin123</code>
                </div>

                <form onSubmit={submit}>
                    {error && <div className="alert alert-error">{error}</div>}

                    <div className="form-group">
                        <label>Usuario</label>
                        <input
                            type="text"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            required
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label>Contraseña</label>
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                        {loading ? 'Iniciando sesión...' : 'Ingresar'}
                    </button>
                </form>
            </div>
        </div>
    );
}

// =========================================
// SIDEBAR
// =========================================
function Sidebar({ active, onChange, user }) {
    const items = [
        { id: 'dashboard', label: 'Dashboard', icon: '📊' },
        { id: 'pacientes', label: 'Pacientes', icon: '👥' },
        { id: 'consultas', label: 'Consultas', icon: '📋' },
        { id: 'contactos', label: 'Contactos web', icon: '📧' },
    ];

    if (user.rol === 'admin') {
        items.push({ id: 'bitacora', label: 'Bitácora', icon: '🔍' });
    }

    const iniciales = user.nombre.split(' ').map(p => p[0]).slice(0, 2).join('');

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">+</div>
                    <span>MediCore</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                {items.map(item => (
                    <button
                        key={item.id}
                        className={`sidebar-nav-item ${active === item.id ? 'active' : ''}`}
                        onClick={() => onChange(item.id)}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <span>{item.label}</span>
                    </button>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="user-avatar">{iniciales}</div>
                    <div>
                        <div className="user-name">{user.nombre}</div>
                        <div className="user-rol">{user.rol}</div>
                    </div>
                </div>
                <button className="logout-btn" onClick={api.logout}>Cerrar sesión</button>
            </div>
        </aside>
    );
}

// =========================================
// DASHBOARD
// =========================================
function Dashboard() {
    const [data, setData] = useState(null);

    useEffect(() => {
        api.fetch('/dashboard').then(setData);
    }, []);

    if (!data) return <div className="loading">Cargando métricas...</div>;

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-subtitle">Resumen general de la operación</p>
            </div>

            <div className="metrics-grid">
                <div className="metric-card">
                    <div className="metric-label">Pacientes totales</div>
                    <div className="metric-value">{data.pacientes}</div>
                </div>
                <div className="metric-card">
                    <div className="metric-label">Consultas hoy</div>
                    <div className="metric-value">{data.consultas_hoy}</div>
                </div>
                <div className="metric-card">
                    <div className="metric-label">Pendientes</div>
                    <div className="metric-value">{data.pendientes}</div>
                </div>
                <div className="metric-card">
                    <div className="metric-label">Contactos web hoy</div>
                    <div className="metric-value">{data.contactos_hoy}</div>
                </div>
            </div>
        </>
    );
}

// =========================================
// PACIENTES
// =========================================
function Pacientes() {
    const [pacientes, setPacientes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    const load = () => {
        setLoading(true);
        api.fetch('/pacientes').then(data => {
            setPacientes(data || []);
            setLoading(false);
        });
    };

    useEffect(load, []);

    const calcularEdad = (fecha) => {
        const f = new Date(fecha);
        const hoy = new Date();
        return hoy.getFullYear() - f.getFullYear();
    };

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">Pacientes</h1>
                <p className="page-subtitle">Gestión de expedientes</p>
            </div>

            {showForm && <PacienteForm onCreated={() => { setShowForm(false); load(); }} onCancel={() => setShowForm(false)} />}

            <div className="table-card">
                <div className="table-header">
                    <h3>Listado ({pacientes.length})</h3>
                    <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                        + Nuevo paciente
                    </button>
                </div>

                {loading ? <div className="loading">Cargando...</div> : (
                    <table>
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Edad</th>
                                <th>Género</th>
                                <th>Tipo sangre</th>
                                <th>Teléfono</th>
                                <th>Email</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pacientes.map(p => (
                                <tr key={p.id}>
                                    <td><strong>{p.nombre}</strong></td>
                                    <td>{calcularEdad(p.fecha_nacimiento)} años</td>
                                    <td>{p.genero}</td>
                                    <td>{p.tipo_sangre || '—'}</td>
                                    <td>{p.telefono || '—'}</td>
                                    <td>{p.email || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}

function PacienteForm({ onCreated, onCancel }) {
    const [form, setForm] = useState({
        nombre: '', fecha_nacimiento: '', genero: 'M',
        telefono: '', email: '', tipo_sangre: '', alergias: ''
    });
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        const data = await api.fetch('/pacientes', {
            method: 'POST',
            body: JSON.stringify(form)
        });

        if (data?.ok) {
            onCreated();
        } else {
            setError(data?.error || 'Error al guardar');
        }
        setSaving(false);
    };

    return (
        <div className="table-card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Nuevo paciente</h3>
            <form onSubmit={submit}>
                {error && <div className="alert alert-error">{error}</div>}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Nombre *</label>
                        <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required />
                    </div>
                    <div className="form-group">
                        <label>Fecha de nacimiento *</label>
                        <input type="date" value={form.fecha_nacimiento} onChange={e => setForm({...form, fecha_nacimiento: e.target.value})} required />
                    </div>
                    <div className="form-group">
                        <label>Género *</label>
                        <select value={form.genero} onChange={e => setForm({...form, genero: e.target.value})}>
                            <option value="M">Masculino</option>
                            <option value="F">Femenino</option>
                            <option value="Otro">Otro</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Tipo de sangre</label>
                        <input value={form.tipo_sangre} onChange={e => setForm({...form, tipo_sangre: e.target.value})} placeholder="O+, A-, etc" />
                    </div>
                    <div className="form-group">
                        <label>Teléfono</label>
                        <input value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                    </div>
                </div>

                <div className="form-group">
                    <label>Alergias</label>
                    <textarea value={form.alergias} onChange={e => setForm({...form, alergias: e.target.value})} rows="2"></textarea>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        {saving ? 'Guardando...' : 'Guardar paciente'}
                    </button>
                    <button type="button" className="btn" onClick={onCancel} style={{ background: '#e2e8f0' }}>
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    );
}

// =========================================
// CONSULTAS
// =========================================
function Consultas() {
    const [consultas, setConsultas] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.fetch('/consultas').then(data => {
            setConsultas(data || []);
            setLoading(false);
        });
    }, []);

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">Consultas</h1>
                <p className="page-subtitle">Historial de consultas médicas</p>
            </div>

            <div className="table-card">
                <div className="table-header">
                    <h3>Últimas consultas ({consultas.length})</h3>
                </div>
                {loading ? <div className="loading">Cargando...</div> : (
                    <table>
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Paciente</th>
                                <th>Médico</th>
                                <th>Motivo</th>
                                <th>Estatus</th>
                            </tr>
                        </thead>
                        <tbody>
                            {consultas.map(c => (
                                <tr key={c.id}>
                                    <td>{new Date(c.fecha).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</td>
                                    <td>{c.paciente}</td>
                                    <td>{c.medico}<br /><small style={{ color: '#64748b' }}>{c.especialidad}</small></td>
                                    <td>{c.motivo}</td>
                                    <td><span className={`badge badge-${c.estatus}`}>{c.estatus}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}

// =========================================
// CONTACTOS
// =========================================
function Contactos() {
    const [contactos, setContactos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.fetch('/contactos').then(data => {
            setContactos(data || []);
            setLoading(false);
        });
    }, []);

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">Mensajes de contacto</h1>
                <p className="page-subtitle">Recibidos desde la landing pública</p>
            </div>

            <div className="table-card">
                <div className="table-header">
                    <h3>Bandeja ({contactos.length})</h3>
                </div>
                {loading ? <div className="loading">Cargando...</div> : (
                    <table>
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Nombre</th>
                                <th>Email</th>
                                <th>Asunto</th>
                                <th>Mensaje</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contactos.map(c => (
                                <tr key={c.id}>
                                    <td>{new Date(c.creado_en).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</td>
                                    <td>{c.nombre}</td>
                                    <td>{c.email}</td>
                                    <td>{c.asunto || '—'}</td>
                                    <td style={{ maxWidth: '300px' }}>{c.mensaje}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}

// =========================================
// BITÁCORA
// =========================================
function Bitacora() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.fetch('/bitacora').then(data => {
            setLogs(data || []);
            setLoading(false);
        });
    }, []);

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">Bitácora de auditoría</h1>
                <p className="page-subtitle">Registro de todas las acciones del sistema</p>
            </div>

            <div className="table-card">
                <div className="table-header">
                    <h3>Eventos recientes ({logs.length})</h3>
                </div>
                {loading ? <div className="loading">Cargando...</div> : (
                    <table>
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Usuario</th>
                                <th>Acción</th>
                                <th>Entidad</th>
                                <th>IP</th>
                                <th>Detalle</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map(log => (
                                <tr key={log.id}>
                                    <td>{new Date(log.creado_en).toLocaleString('es-MX')}</td>
                                    <td>{log.username || '—'}</td>
                                    <td><code style={{ fontSize: '0.8rem' }}>{log.accion}</code></td>
                                    <td>{log.entidad} #{log.entidad_id}</td>
                                    <td><code style={{ fontSize: '0.8rem' }}>{log.ip_origen}</code></td>
                                    <td>{log.detalle || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}

// =========================================
// APP ROOT
// =========================================
export default function App() {
    const [user, setUser] = useState(api.user());
    const [page, setPage] = useState('dashboard');

    if (!user) {
        return <Login onLogin={setUser} />;
    }

    return (
        <div className="app-layout">
            <Sidebar active={page} onChange={setPage} user={user} />
            <main className="main">
                {page === 'dashboard' && <Dashboard />}
                {page === 'pacientes' && <Pacientes />}
                {page === 'consultas' && <Consultas />}
                {page === 'contactos' && <Contactos />}
                {page === 'bitacora' && <Bitacora />}
            </main>
        </div>
    );
}
