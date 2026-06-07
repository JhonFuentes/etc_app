import { useState, useEffect } from 'react';
import { studentService } from '../../services/student.service';
import { Briefcase, Plus, Clock, CheckCircle2, XCircle, Printer, MessageSquare, AlertCircle } from 'lucide-react';

export default function PracticasEstudiante() {
    const [solicitudes, setSolicitudes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [newRequest, setNewRequest] = useState({
        cantidad_horas: '',
        descripcion: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await studentService.getSolicitudesPracticas();
            setSolicitudes(data);
        } catch (error) {
            console.error('Error fetching solicitudes:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await studentService.createSolicitudPracticas({
                cantidad_horas: parseInt(newRequest.cantidad_horas),
                descripcion: newRequest.descripcion
            });
            alert('Solicitud enviada exitosamente');
            setShowModal(false);
            setNewRequest({ cantidad_horas: '', descripcion: '' });
            fetchData();
        } catch (error) {
            alert('Error al enviar solicitud: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handlePrint = () => {
        const approvedHours = solicitudes.filter(s => s.estado === 'Aprobado');
        const total = approvedHours.reduce((acc, curr) => acc + curr.cantidad_horas, 0);
        
        if (total === 0) {
            alert('No tienes horas aprobadas para imprimir un certificado.');
            return;
        }

        // Simulación de impresión (en un sistema real se generaría un PDF)
        window.print();
    };

    const totalAprobadas = solicitudes
        .filter(s => s.estado === 'Aprobado')
        .reduce((sum, s) => sum + s.cantidad_horas, 0);

    return (
        <div style={{ animation: 'slideUp 0.4s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Mis Prácticas Profesionales</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Registro y seguimiento de horas acumuladas</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button className="btn" onClick={handlePrint} style={{ background: 'var(--surface)', border: '1px solid var(--border-color)', color: 'var(--text-main)' }}>
                        <Printer size={18} /> Imprimir Resumen
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={18} /> Nueva Solicitud
                    </button>
                </div>
            </div>

            {/* Total Card */}
            <div className="glass-panel" style={{ 
                padding: '2rem', 
                background: 'linear-gradient(135deg, var(--primary) 0%, #a3e635 100%)',
                color: 'white',
                marginBottom: '2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <div>
                    <div style={{ opacity: 0.9, fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.5rem' }}>TOTAL HORAS APROBADAS</div>
                    <div style={{ fontSize: '3rem', fontWeight: '800' }}>{totalAprobadas} <span style={{ fontSize: '1.25rem', fontWeight: '400' }}>hrs</span></div>
                </div>
                <Briefcase size={64} style={{ opacity: 0.3 }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>Cargando tus solicitudes...</div>
                ) : solicitudes.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                        <AlertCircle size={48} color="var(--text-muted)" style={{ marginBottom: '1rem', margin: '0 auto' }} />
                        <h3 style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>No tienes solicitudes</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Comienza registrando tus horas de prácticas profesionales.</p>
                    </div>
                ) : (
                    solicitudes.map(s => (
                        <div key={s.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                <div style={{ 
                                    width: '48px', height: '48px', borderRadius: '12px', 
                                    background: s.estado === 'Pendiente' ? '#fef3c7' : s.estado === 'Aprobado' ? '#dcfce7' : '#fee2e2',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}>
                                    {s.estado === 'Pendiente' ? <Clock size={24} color="#92400e" /> : 
                                     s.estado === 'Aprobado' ? <CheckCircle2 size={24} color="#166534" /> : 
                                     <XCircle size={24} color="#991b1b" />}
                                </div>
                                <div>
                                    <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-main)' }}>{s.cantidad_horas} Horas Solicitadas</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Enviado el {new Date(s.fecha_solicitud).toLocaleDateString()}</div>
                                    {s.descripcion && <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', marginTop: '0.5rem' }}>{s.descripcion}</div>}
                                </div>
                            </div>
                            
                            <div style={{ textAlign: 'right' }}>
                                <span className="tag-badge" style={{ 
                                    backgroundColor: s.estado === 'Pendiente' ? '#fef3c7' : s.estado === 'Aprobado' ? '#dcfce7' : '#fee2e2',
                                    color: s.estado === 'Pendiente' ? '#92400e' : s.estado === 'Aprobado' ? '#166534' : '#991b1b',
                                    padding: '0.5rem 1rem', borderRadius: '20px', fontWeight: '700'
                                }}>
                                    {s.estado.toUpperCase()}
                                </span>
                                {s.observaciones_director && (
                                    <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '250px', fontStyle: 'italic' }}>
                                        "{s.observaciones_director}"
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal de Nueva Solicitud */}
            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '450px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontWeight: '700' }}>Registrar Horas de Prácticas</h3>
                        <form onSubmit={handleSave}>
                            <div className="input-group">
                                <label className="input-label">Cantidad de Horas</label>
                                <input 
                                    type="number" className="text-input" required min="1"
                                    value={newRequest.cantidad_horas}
                                    onChange={(e) => setNewRequest({...newRequest, cantidad_horas: e.target.value})}
                                    placeholder="Ej: 10"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Descripción / Actividades Realizadas</label>
                                <textarea 
                                    className="text-input" 
                                    style={{ minHeight: '120px', paddingTop: '0.75rem' }}
                                    value={newRequest.descripcion}
                                    onChange={(e) => setNewRequest({...newRequest, descripcion: e.target.value})}
                                    placeholder="Describa brevemente las actividades que realizó..."
                                    required
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" style={{ flex: 1, background: 'var(--bg-secondary)' }} onClick={() => setShowModal(false)} disabled={saving}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={saving}>
                                    {saving ? 'Enviando...' : 'Enviar Solicitud'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @media print {
                    .btn, .input-group, header, aside { display: none !important; }
                    .glass-panel { border: none !important; box-shadow: none !important; }
                }
            `}</style>
        </div>
    );
}
