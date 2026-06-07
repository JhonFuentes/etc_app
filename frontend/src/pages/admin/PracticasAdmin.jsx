import { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import { Briefcase, CheckCircle2, XCircle, Clock, Search, MessageSquare, Printer, User } from 'lucide-react';

export default function PracticasAdmin() {
    const [solicitudes, setSolicitudes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSolicitud, setSelectedSolicitud] = useState(null);
    const [observaciones, setObservaciones] = useState('');
    const [processing, setProcessing] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await adminService.getSolicitudesPracticas();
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

    const handleProcess = async (id, status) => {
        if (!confirm(`¿Está seguro de ${status === 'Aprobado' ? 'aprobar' : 'rechazar'} esta solicitud?`)) return;
        
        setProcessing(true);
        try {
            await adminService.updateSolicitudPracticas(id, {
                estado: status,
                observaciones_director: observaciones
            });
            alert(`Solicitud ${status.toLowerCase()} correctamente`);
            setSelectedSolicitud(null);
            setObservaciones('');
            fetchData();
        } catch (error) {
            alert('Error al procesar: ' + error.message);
        } finally {
            setProcessing(false);
        }
    };

    const filtered = solicitudes.filter(s => 
        s.estudiante?.nombres?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.estudiante?.apellido_paterno?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.estudiante?.cedula_identidad?.includes(searchTerm)
    );

    return (
        <div style={{ animation: 'slideUp 0.4s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Aprobación de Prácticas</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Gestión y validación de horas de prácticas profesionales</p>
                </div>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid #f59e0b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <Clock size={20} color="#f59e0b" />
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)' }}>PENDIENTES</span>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: '700' }}>{solicitudes.filter(s => s.estado === 'Pendiente').length}</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid #10b981' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <CheckCircle2 size={20} color="#10b981" />
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)' }}>APROBADAS</span>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: '700' }}>{solicitudes.filter(s => s.estado === 'Aprobado').length}</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid #ef4444' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <XCircle size={20} color="#ef4444" />
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)' }}>RECHAZADAS</span>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: '700' }}>{solicitudes.filter(s => s.estado === 'Rechazado').length}</div>
                </div>
            </div>

            {/* Search */}
            <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ position: 'relative' }}>
                    <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                        type="text" 
                        placeholder="Buscar por estudiante o CI..." 
                        className="text-input"
                        style={{ paddingLeft: '2.75rem', marginBottom: 0 }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* List */}
            <div className="glass-panel" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: 'var(--bg-color)', borderBottom: '1px solid var(--border-color)' }}>
                        <tr>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Estudiante</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Horas</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Fecha Solicitud</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Estado</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={{ padding: '3rem', textAlign: 'center' }}>Cargando solicitudes...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan="5" style={{ padding: '3rem', textAlign: 'center' }}>No hay solicitudes registradas</td></tr>
                        ) : filtered.map(s => (
                            <tr key={s.id} style={{ borderBottom: '1px solid var(--bg-secondary)' }}>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <User size={16} color="var(--primary)" />
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{s.estudiante?.nombres} {s.estudiante?.apellido_paterno}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CI: {s.estudiante?.cedula_identidad}</div>
                                        </div>
                                    </div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{ fontWeight: '700', color: 'var(--primary)' }}>{s.cantidad_horas} hrs</span>
                                </td>
                                <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    {new Date(s.fecha_solicitud).toLocaleDateString()}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span className="tag-badge" style={{ 
                                        backgroundColor: s.estado === 'Pendiente' ? '#fef3c7' : s.estado === 'Aprobado' ? '#dcfce7' : '#fee2e2',
                                        color: s.estado === 'Pendiente' ? '#92400e' : s.estado === 'Aprobado' ? '#166534' : '#991b1b'
                                    }}>
                                        {s.estado}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    {s.estado === 'Pendiente' ? (
                                        <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setSelectedSolicitud(s)}>
                                            Revisar
                                        </button>
                                    ) : (
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                                            Procesado el {new Date(s.fecha_procesado).toLocaleDateString()}
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal de Revisión */}
            {selectedSolicitud && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1rem', fontWeight: '700' }}>Revisar Solicitud de Horas</h3>
                        
                        <div style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>DETALLES DEL ESTUDIANTE</div>
                            <div style={{ fontWeight: '600' }}>{selectedSolicitud.estudiante?.nombres} {selectedSolicitud.estudiante?.apellido_paterno}</div>
                            <div style={{ marginTop: '0.75rem', fontSize: '0.9rem' }}>
                                <strong>Horas solicitadas:</strong> {selectedSolicitud.cantidad_horas}
                            </div>
                            <div style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                                <strong>Descripción:</strong> {selectedSolicitud.descripcion || 'Sin descripción'}
                            </div>
                        </div>

                        <div className="input-group">
                            <label className="input-label">Observaciones (Opcional)</label>
                            <textarea 
                                className="text-input" 
                                style={{ minHeight: '100px', paddingTop: '0.75rem' }}
                                placeholder="Escriba alguna observación para el estudiante..."
                                value={observaciones}
                                onChange={(e) => setObservaciones(e.target.value)}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                            <button className="btn" style={{ flex: 1, background: 'var(--bg-secondary)' }} onClick={() => setSelectedSolicitud(null)} disabled={processing}>Cerrar</button>
                            <button className="btn" style={{ flex: 1, background: '#ef4444', color: 'white' }} onClick={() => handleProcess(selectedSolicitud.id, 'Rechazado')} disabled={processing}>Rechazar</button>
                            <button className="btn btn-primary" style={{ flex: 1.5 }} onClick={() => handleProcess(selectedSolicitud.id, 'Aprobado')} disabled={processing}>
                                {processing ? 'Procesando...' : 'Aprobar Horas'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
