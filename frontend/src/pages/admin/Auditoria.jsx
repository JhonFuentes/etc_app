import { useState, useEffect } from 'react';
import { History, Search, Filter, ArrowRight, User, Calendar, Shield } from 'lucide-react';

export default function Auditoria() {
    const [auditLogs, setAuditLogs] = useState([
        { id: 1, usuario: 'admin', accion: 'Modificación de Nota', tabla: 'calificaciones', fecha: '2026-04-23 14:20:05', detalle: 'Cambio de 3.5 a 4.5 para Estudiante: Ana Gómez', ip: '192.168.1.45' },
        { id: 2, usuario: 'director_etc', accion: 'Creación de Sede', tabla: 'sedes', fecha: '2026-04-23 10:15:30', detalle: 'Nueva Sede: Campus Sur', ip: '192.168.1.12' },
        { id: 3, usuario: 'admin', accion: 'Asignación de Rol', tabla: 'usuario_rol', fecha: '2026-04-22 16:45:12', detalle: 'Rol Docente asignado a Laura Castro', ip: '192.168.1.45' },
    ]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Auditoría de Sistema</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Registro histórico de acciones y modificaciones sensibles</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button className="btn" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
                        <Filter size={18} /> Filtros Avanzados
                    </button>
                    <button className="btn btn-primary">
                        Exportar Log
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <div style={{ background: '#fef2f2', padding: '0.5rem', borderRadius: '8px' }}>
                            <Shield size={20} color="#ef4444" />
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)' }}>ACCIONES CRÍTICAS</span>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: '700' }}>12</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <div style={{ background: '#eff6ff', padding: '0.5rem', borderRadius: '8px' }}>
                            <User size={20} color="#3b82f6" />
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)' }}>USUARIOS ACTIVOS</span>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: '700' }}>4</div>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
                <div style={{ position: 'relative' }}>
                    <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                        type="text" 
                        placeholder="Buscar por usuario, acción o tabla..." 
                        className="text-input"
                        style={{ paddingLeft: '2.75rem', marginBottom: 0 }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="glass-panel" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                        <tr>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Fecha y Hora</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Usuario</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Acción</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Módulo/Tabla</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Detalle</th>
                        </tr>
                    </thead>
                    <tbody>
                        {auditLogs.map(log => (
                            <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }} className="table-row-hover">
                                <td style={{ padding: '1rem', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Calendar size={14} color="var(--text-muted)" />
                                        {log.fecha}
                                    </div>
                                </td>
                                <td style={{ padding: '1rem', fontWeight: '600' }}>@{log.usuario}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{ 
                                        padding: '0.25rem 0.6rem', 
                                        borderRadius: '6px', 
                                        fontSize: '0.75rem', 
                                        fontWeight: '600',
                                        backgroundColor: log.accion.includes('Modificación') ? '#fff7ed' : log.accion.includes('Creación') ? '#f0fdf4' : '#f1f5f9',
                                        color: log.accion.includes('Modificación') ? '#c2410c' : log.accion.includes('Creación') ? '#15803d' : 'var(--text-main)'
                                    }}>
                                        {log.accion}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{log.tabla}</td>
                                <td style={{ padding: '1rem', fontSize: '0.85rem' }}>{log.detalle}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .table-row-hover:hover { background-color: #f8fafc; }
            `}</style>
        </div>
    );
}
