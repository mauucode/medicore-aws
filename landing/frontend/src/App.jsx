import { useState, useEffect } from 'react';

const API = '/api';

// ============================================
// ICONOS SVG PROFESIONALES (estilo Lucide)
// Sin emojis - puro SVG vectorial
// ============================================
const Icons = {
    plus: (props) => (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 5v14M5 12h14" />
        </svg>
    ),
    stethoscope: (props) => (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/>
            <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/>
            <circle cx="20" cy="10" r="2"/>
        </svg>
    ),
    baby: (props) => (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M9 12h.01M15 12h.01M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/>
            <path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/>
        </svg>
    ),
    heart: (props) => (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
            <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>
        </svg>
    ),
    flask: (props) => (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/>
            <path d="M14 9.3a6.5 6.5 0 1 1-4 0"/>
            <path d="M5.58 16.5h12.85"/>
        </svg>
    ),
    apple: (props) => (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/>
            <path d="M10 2c1 .5 2 2 2 5"/>
        </svg>
    ),
    brain: (props) => (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/>
            <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/>
        </svg>
    ),
    medical: (props) => (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/>
        </svg>
    ),
    shield: (props) => (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>
            <path d="m9 12 2 2 4-4"/>
        </svg>
    ),
    clock: (props) => (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
        </svg>
    ),
    award: (props) => (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/>
            <circle cx="12" cy="8" r="6"/>
        </svg>
    ),
    users: (props) => (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
    ),
    phone: (props) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
        </svg>
    ),
    mail: (props) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <rect width="20" height="16" x="2" y="4" rx="2"/>
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
        </svg>
    ),
    mapPin: (props) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
            <circle cx="12" cy="10" r="3"/>
        </svg>
    ),
    arrowRight: (props) => (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M5 12h14M12 5l7 7-7 7"/>
        </svg>
    ),
    check: (props) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M20 6 9 17l-5-5"/>
        </svg>
    ),
    spark: (props) => (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>
        </svg>
    )
};

const ServicioIcon = ({ name, ...props }) => {
    const Map = {
        stethoscope: Icons.stethoscope,
        baby: Icons.baby,
        heart: Icons.heart,
        flask: Icons.flask,
        apple: Icons.apple,
        brain: Icons.brain,
        medical: Icons.medical
    };
    const Comp = Map[name] || Icons.medical;
    return <Comp {...props} />;
};

// ============================================
// HEADER
// ============================================
function Header() {
    return (
        <header className="header">
            <div className="header-content">
                <a href="#" className="logo">
                    <div className="logo-icon"><Icons.plus /></div>
                    <span>MediCore</span>
                </a>
                <nav className="nav">
                    <a href="#servicios">Servicios</a>
                    <a href="#medicos">Médicos</a>
                    <a href="#nosotros">Nosotros</a>
                    <a href="#contacto" className="btn-nav">Agendar cita</a>
                </nav>
            </div>
        </header>
    );
}

// ============================================
// HERO
// ============================================
function Hero() {
    return (
        <section className="hero">
            <div className="hero-content">
                <div>
                    <div className="hero-badge">
                        <Icons.spark />
                        <span>Certificados por COFEPRIS · ISO 9001</span>
                    </div>
                    <h1>
                        Atención médica <span className="accent">excepcional</span> para toda tu familia
                    </h1>
                    <p>
                        Más de 15 años cuidando la salud de las familias de Monterrey. Especialistas
                        certificados, tecnología de vanguardia y la calidez humana que mereces en cada visita.
                    </p>
                    <div className="hero-cta">
                        <a href="#contacto" className="btn btn-primary">
                            Agendar consulta <Icons.arrowRight />
                        </a>
                        <a href="#servicios" className="btn btn-secondary">
                            Conoce nuestros servicios
                        </a>
                    </div>
                    <div className="hero-stats">
                        <div>
                            <div className="hero-stat-value">15+</div>
                            <div className="hero-stat-label">Años de experiencia</div>
                        </div>
                        <div>
                            <div className="hero-stat-value">25K+</div>
                            <div className="hero-stat-label">Pacientes atendidos</div>
                        </div>
                        <div>
                            <div className="hero-stat-value">98%</div>
                            <div className="hero-stat-label">Satisfacción</div>
                        </div>
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="hero-visual-main">
                        <svg width="180" height="180" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.9 }}>
                            <path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/>
                        </svg>
                    </div>
                    <div className="hero-card hero-card-1">
                        <div className="hero-card-icon"><Icons.shield /></div>
                        <div className="hero-card-title">Atención segura</div>
                        <div className="hero-card-text">Protocolos sanitarios certificados</div>
                    </div>
                    <div className="hero-card hero-card-2">
                        <div className="hero-card-icon"><Icons.clock /></div>
                        <div className="hero-card-title">24/7 disponibles</div>
                        <div className="hero-card-text">Urgencias todos los días</div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// ============================================
// SERVICIOS
// ============================================
function Servicios() {
    const [servicios, setServicios] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${API}/servicios`)
            .then(r => r.json())
            .then(data => {
                setServicios(data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    return (
        <section id="servicios" className="section">
            <div className="section-content">
                <div className="section-header">
                    <span className="section-eyebrow">Nuestros servicios</span>
                    <h2 className="section-title">
                        Cuidado integral de <span className="italic">la salud</span>
                    </h2>
                    <p className="section-subtitle">
                        Ofrecemos una amplia gama de especialidades médicas para cubrir
                        todas las necesidades de tu familia bajo un mismo techo.
                    </p>
                </div>

                {loading ? (
                    <div className="loading"><div className="spinner"></div></div>
                ) : (
                    <div className="servicios-grid">
                        {servicios.map(s => (
                            <div key={s.id} className="servicio-card">
                                <div className="servicio-icon">
                                    <ServicioIcon name={s.icono} />
                                </div>
                                <h3>{s.nombre}</h3>
                                <p>{s.descripcion}</p>
                                <div className="servicio-precio">
                                    <span className="servicio-precio-label">Desde</span>
                                    <span className="servicio-precio-valor">${parseFloat(s.precio_desde).toFixed(0)} MXN</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

// ============================================
// POR QUÉ ELEGIRNOS
// ============================================
function Nosotros() {
    const features = [
        {
            icon: <Icons.award />,
            title: 'Especialistas certificados',
            desc: 'Todos nuestros médicos cuentan con cédula profesional vigente y certificaciones de consejos mexicanos.'
        },
        {
            icon: <Icons.shield />,
            title: 'Equipo de vanguardia',
            desc: 'Tecnología médica de última generación para diagnósticos precisos y tratamientos efectivos.'
        },
        {
            icon: <Icons.clock />,
            title: 'Atención sin demoras',
            desc: 'Citas con disponibilidad inmediata y atención de urgencias las 24 horas del día, todo el año.'
        },
        {
            icon: <Icons.users />,
            title: 'Trato humano',
            desc: 'Nos comprometemos a brindarte un trato cercano, empático y respetuoso en cada visita.'
        }
    ];

    return (
        <section id="nosotros" className="section section-bg">
            <div className="section-content">
                <div className="section-header">
                    <span className="section-eyebrow">¿Por qué MediCore?</span>
                    <h2 className="section-title">
                        Comprometidos con <span className="italic">tu bienestar</span>
                    </h2>
                    <p className="section-subtitle">
                        En MediCore no solo tratamos enfermedades, cuidamos a las personas.
                        Cada paciente es único y merece atención personalizada.
                    </p>
                </div>

                <div className="features-grid">
                    {features.map((f, i) => (
                        <div key={i} className="feature-item">
                            <div className="feature-icon">{f.icon}</div>
                            <h3>{f.title}</h3>
                            <p>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ============================================
// MÉDICOS
// ============================================
function Medicos() {
    const [medicos, setMedicos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${API}/medicos`)
            .then(r => r.json())
            .then(data => {
                setMedicos(data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const iniciales = (nombre) => {
        const partes = nombre.replace(/^(Dr\.|Dra\.)\s*/, '').split(' ');
        return (partes[0]?.[0] || '') + (partes[1]?.[0] || '');
    };

    return (
        <section id="medicos" className="section">
            <div className="section-content">
                <div className="section-header">
                    <span className="section-eyebrow">Nuestro equipo</span>
                    <h2 className="section-title">
                        Médicos que <span className="italic">marcan la diferencia</span>
                    </h2>
                    <p className="section-subtitle">
                        Profesionales con amplia trayectoria y vocación de servicio,
                        dedicados a brindarte la mejor atención médica.
                    </p>
                </div>

                {loading ? (
                    <div className="loading"><div className="spinner"></div></div>
                ) : (
                    <div className="medicos-grid">
                        {medicos.map(m => (
                            <div key={m.id} className="medico-card">
                                <div className="medico-avatar">{iniciales(m.nombre)}</div>
                                <h3>{m.nombre}</h3>
                                <div className="medico-especialidad">{m.especialidad}</div>
                                <p className="medico-bio">{m.bio}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

// ============================================
// CONTACTO
// ============================================
function Contacto() {
    const [form, setForm] = useState({
        nombre: '', email: '', telefono: '', asunto: '', mensaje: ''
    });
    const [status, setStatus] = useState(null);
    const [sending, setSending] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSending(true);
        setStatus(null);

        try {
            const res = await fetch(`${API}/contacto`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await res.json();
            if (res.ok) {
                setStatus({ type: 'success', msg: data.mensaje });
                setForm({ nombre: '', email: '', telefono: '', asunto: '', mensaje: '' });
            } else {
                setStatus({ type: 'error', msg: data.error || 'Error al enviar' });
            }
        } catch {
            setStatus({ type: 'error', msg: 'No se pudo conectar con el servidor' });
        } finally {
            setSending(false);
        }
    };

    return (
        <section id="contacto" className="section section-bg">
            <div className="section-content">
                <div className="section-header">
                    <span className="section-eyebrow">Contáctanos</span>
                    <h2 className="section-title">
                        Agenda tu <span className="italic">consulta</span>
                    </h2>
                    <p className="section-subtitle">
                        Estamos a un mensaje de distancia. Cuéntanos cómo podemos ayudarte
                        y te contactaremos a la brevedad.
                    </p>
                </div>

                <div className="contact-container">
                    <div className="contact-info">
                        <h3>Visítanos o llámanos</h3>
                        <p>
                            Nuestras instalaciones están equipadas para brindarte la mejor experiencia.
                            Ven a conocernos o agenda tu consulta por cualquiera de estos medios.
                        </p>

                        <div className="contact-item">
                            <div className="contact-item-icon"><Icons.mapPin /></div>
                            <div className="contact-item-text">
                                <strong>Visítanos</strong>
                                <span>Av. Constitución 1234, Centro<br />Monterrey, NL · CP 64000</span>
                            </div>
                        </div>

                        <div className="contact-item">
                            <div className="contact-item-icon"><Icons.phone /></div>
                            <div className="contact-item-text">
                                <strong>Llámanos</strong>
                                <span>(81) 8000-1234<br />Lunes a sábado · 7:00 a 21:00</span>
                            </div>
                        </div>

                        <div className="contact-item">
                            <div className="contact-item-icon"><Icons.mail /></div>
                            <div className="contact-item-text">
                                <strong>Escríbenos</strong>
                                <span>contacto@medicore.mx<br />citas@medicore.mx</span>
                            </div>
                        </div>
                    </div>

                    <form className="contact-form" onSubmit={handleSubmit}>
                        {status && (
                            <div className={`alert alert-${status.type}`}>
                                {status.type === 'success' ? <Icons.check /> : null}
                                <span>{status.msg}</span>
                            </div>
                        )}

                        <div className="form-grid">
                            <div className="form-group">
                                <label>Nombre completo *</label>
                                <input
                                    type="text" name="nombre" value={form.nombre}
                                    onChange={handleChange} required
                                    placeholder="Juan Pérez"
                                />
                            </div>
                            <div className="form-group">
                                <label>Teléfono</label>
                                <input
                                    type="tel" name="telefono" value={form.telefono}
                                    onChange={handleChange}
                                    placeholder="81 1234 5678"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Correo electrónico *</label>
                            <input
                                type="email" name="email" value={form.email}
                                onChange={handleChange} required
                                placeholder="tu@email.com"
                            />
                        </div>

                        <div className="form-group">
                            <label>Asunto</label>
                            <input
                                type="text" name="asunto" value={form.asunto}
                                onChange={handleChange}
                                placeholder="Quiero agendar una consulta"
                            />
                        </div>

                        <div className="form-group">
                            <label>Mensaje *</label>
                            <textarea
                                name="mensaje" value={form.mensaje}
                                onChange={handleChange} required
                                placeholder="Cuéntanos cómo podemos ayudarte..."
                            ></textarea>
                        </div>

                        <button type="submit" className="btn btn-submit" disabled={sending}>
                            {sending ? 'Enviando...' : <>Enviar mensaje <Icons.arrowRight /></>}
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
}

// ============================================
// FOOTER
// ============================================
function Footer() {
    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-brand">
                    <div className="logo">
                        <div className="logo-icon"><Icons.plus /></div>
                        <span>MediCore</span>
                    </div>
                    <p>
                        Clínica médica integral comprometida con la salud y bienestar
                        de las familias de Monterrey desde 2010.
                    </p>
                </div>

                <div className="footer-col">
                    <h4>Servicios</h4>
                    <ul>
                        <li><a href="#servicios">Medicina General</a></li>
                        <li><a href="#servicios">Pediatría</a></li>
                        <li><a href="#servicios">Cardiología</a></li>
                        <li><a href="#servicios">Laboratorio</a></li>
                    </ul>
                </div>

                <div className="footer-col">
                    <h4>Clínica</h4>
                    <ul>
                        <li><a href="#nosotros">Sobre nosotros</a></li>
                        <li><a href="#medicos">Nuestros médicos</a></li>
                        <li><a href="#contacto">Contacto</a></li>
                        <li><a href="#">Aviso de privacidad</a></li>
                    </ul>
                </div>

                <div className="footer-col">
                    <h4>Contacto</h4>
                    <ul>
                        <li>Av. Constitución 1234</li>
                        <li>Monterrey, NL</li>
                        <li>(81) 8000-1234</li>
                        <li>contacto@medicore.mx</li>
                    </ul>
                </div>
            </div>

            <div className="footer-bottom">
                © 2026 MediCore Clínica Médica · Todos los derechos reservados · Hecho con cuidado en Monterrey
            </div>
        </footer>
    );
}

// ============================================
// APP
// ============================================
export default function App() {
    return (
        <>
            <Header />
            <Hero />
            <Servicios />
            <Nosotros />
            <Medicos />
            <Contacto />
            <Footer />
        </>
    );
}
