import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { teacherService } from '../../services/teacher.service';
import { Users, ClipboardList, Settings, Save, Check, X, Plus } from 'lucide-react';

export default function GrupoDetalle() {
    const { id } = useParams();
    const [grupo, setGrupo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('notas');
    const [saving, setSaving] = useState(false);

    // Form states
    const [showEsquemaModal, setShowEsquemaModal] = useState(false);
    const [newEsquema, setNewEsquema] = useState({ nombre_corte: '', porcentaje: 20 });

    const fetchGrupo = async () => {
        try {
            const data = await teacherService.getGrupoDetail(id);
            setGrupo(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGrupo();
    }, [id]);

    const handleCreateEsquema = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await teacherService.createEsquema({ ...newEsquema, grupo_id: parseInt(id) });
            setShowEsquemaModal(false);
            setNewEsquema({ nombre_corte: '', porcentaje: 20 });
            fetchGrupo();
        } catch (error) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSaveNota = async (estudiante_grupo_id, esquema_id, nota) => {
        try {
            await teacherService.registrarNota({
                estudiante_grupo_id,
                esquema_id,
                nota: parseFloat(nota)
            });
            // Opción: No refrescar todo, solo actualizar localmente para velocidad
        } catch (error) {
            alert(error.message);
        }
    };

    const handleSaveAsistencia = async (estudiante_grupo_id, estado) => {
        try {
            await teacherService.registrarAsistencia({
                estudiante_grupo_id,
                fecha: new Date().toISOString().split('T')[0],
                estado
            });
            fetchGrupo(); // Refrescar para ver el cambio
        } catch (error) {
            alert(error.message);
        }
    };

    if (loading) return <div style={{ padding: '2rem' }}>Cargando grupo...</div>;
    if (!grupo) return <div style={{ padding: '2rem' }}>Grupo no encontrado</div>;

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{grupo.nombre}</h2>
                <p style={{ color: 'var(--text-muted)' }}>{grupo.materias?.[0]?.nombre} - {grupo.modulo?.nombre}</p>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid #e2e8f0', marginBottom: '2rem' }}>
                <button 
                    onClick={() => setActiveTab('notas')}
                    style={{ 
                        padding: '0.75rem 1.5rem', border: 'none', background: 'none', cursor: 'pointer',
                        color: activeTab === 'notas' ? 'var(--primary)' : 'var(--text-muted)',
                        fontWeight: '600', borderBottom: activeTab === 'notas' ? '2px solid var(--primary)' : 'none'
                    }}
                >
                    <ClipboardList size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} /> Notas
                </button>
                <button 
                    onClick={() => setActiveTab('asistencia')}
                    style={{ 
                        padding: '0.75rem 1.5rem', border: 'none', background: 'none', cursor: 'pointer',
                        color: activeTab === 'asistencia' ? 'var(--primary)' : 'var(--text-muted)',
                        fontWeight: '600', borderBottom: activeTab === 'asistencia' ? '2px solid var(--primary)' : 'none'
                    }}
                >
                    <Users size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} /> Asistencia
                </button>
                <button 
                    onClick={() => setActiveTab('config')}
                    style={{ 
                        padding: '0.75rem 1.5rem', border: 'none', background: 'none', cursor: 'pointer',
                        color: activeTab === 'config' ? 'var(--primary)' : 'var(--text-muted)',
                        fontWeight: '600', borderBottom: activeTab === 'config' ? '2px solid var(--primary)' : 'none'
                    }}
                >
                    <Settings size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} /> Esquema Evaluativo
                </button>
            </div>

            {/* Tab: NOTAS */}
            {activeTab === 'notas' && (
                <div className="glass-panel" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                                <th style={{ padding: '1rem' }}>Estudiante</th>
                                {grupo.esquemas?.map(e => (
                                    <th key={e.id} style={{ padding: '1rem', textAlign: 'center' }}>
                                        {e.nombre_corte} ({e.porcentaje}%)
                                    </th>
                                ))}
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Definitiva</th>
                            </tr>
                        </thead>
                        <tbody>
                            {grupo.estudiantes_detalle?.map(insc => {
                                let total = 0;
                                return (
                                    <tr key={insc.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: '600' }}>{insc.estudiante.nombres} {insc.estudiante.apellido_paterno}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CI: {insc.estudiante.cedula_identidad}</div>
                                        </td>
                                        {grupo.esquemas?.map(esq => {
                                            const calif = insc.calificaciones?.find(c => c.esquema_id === esq.id);
                                            if (calif) total += (calif.nota * esq.porcentaje / 100);
                                            return (
                                                <td key={esq.id} style={{ padding: '0.5rem', textAlign: 'center' }}>
                                                    <input 
                                                        type="number" 
                                                        step="0.1" min="0" max="5"
                                                        defaultValue={calif?.nota || ''}
                                                        onBlur={(e) => handleSaveNota(insc.id, esq.id, e.target.value)}
                                                        className="text-input"
                                                        style={{ width: '60px', textAlign: 'center', marginBottom: 0, padding: '0.25rem' }}
                                                    />
                                                </td>
                                            );
                                        })}
                                        <td style={{ padding: '1rem', textAlign: 'center', fontWeight: '700', color: total >= 3 ? 'var(--primary)' : '#ef4444' }}>
                                            {total.toFixed(2)}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {(!grupo.esquemas || grupo.esquemas.length === 0) && (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                            No has configurado un esquema de evaluación aún. 
                            <button onClick={() => setActiveTab('config')} style={{ color: 'var(--primary)', border: 'none', background: 'none', cursor: 'pointer', fontWeight: '600' }}>
                                Ir a Configuración
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Tab: ASISTENCIA */}
            {activeTab === 'asistencia' && (
                <div className="glass-panel">
                    <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                        <div style={{ fontWeight: '600' }}>Asistencia de hoy: {new Date().toLocaleDateString()}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Haz clic en los botones para marcar estado</div>
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                                <th style={{ padding: '1rem' }}>Estudiante</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Estado Actual</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {grupo.estudiantes_detalle?.map(insc => {
                                const today = new Date().toISOString().split('T')[0];
                                const asist = insc.asistencias?.find(a => a.fecha === today);
                                return (
                                    <tr key={insc.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                        <td style={{ padding: '1rem' }}>
                                            {insc.estudiante.nombres} {insc.estudiante.apellido_paterno}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                                            <span className="tag-badge" style={{ 
                                                backgroundColor: asist?.estado === 'Presente' ? '#dcfce7' : asist?.estado === 'Ausente' ? '#fee2e2' : '#f1f5f9',
                                                color: asist?.estado === 'Presente' ? '#166534' : asist?.estado === 'Ausente' ? '#991b1b' : '#475569'
                                            }}>
                                                {asist?.estado || 'Sin marcar'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                                                <button onClick={() => handleSaveAsistencia(insc.id, 'Presente')} className="btn" style={{ padding: '0.25rem 0.5rem', background: '#22c55e', color: 'white' }} title="Presente"><Check size={14} /></button>
                                                <button onClick={() => handleSaveAsistencia(insc.id, 'Ausente')} className="btn" style={{ padding: '0.25rem 0.5rem', background: '#ef4444', color: 'white' }} title="Ausente"><X size={14} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Tab: CONFIG */}
            {activeTab === 'config' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h4 style={{ fontWeight: '700' }}>Cortes Evaluativos</h4>
                        <button className="btn btn-primary" onClick={() => setShowEsquemaModal(true)}>
                            <Plus size={16} /> Nuevo Corte
                        </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                        {grupo.esquemas?.map(esq => (
                            <div key={esq.id} className="glass-panel" style={{ padding: '1.25rem' }}>
                                <div style={{ fontWeight: '700', marginBottom: '0.25rem' }}>{esq.nombre_corte}</div>
                                <div style={{ fontSize: '1.25rem', color: 'var(--primary)', fontWeight: '800' }}>{esq.porcentaje}%</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Estado: {esq.estado}</div>
                            </div>
                        ))}
                    </div>

                    {/* Modal Nuevo Esquema */}
                    {showEsquemaModal && (
                        <div style={{
                            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                        }}>
                            <div className="glass-panel" style={{ width: '90%', maxWidth: '400px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Nuevo Corte Evaluativo</h3>
                                <form onSubmit={handleCreateEsquema}>
                                    <div className="input-group">
                                        <label className="input-label">Nombre (Ej: Primer Parcial)</label>
                                        <input 
                                            type="text" className="text-input" required
                                            value={newEsquema.nombre_corte}
                                            onChange={(e) => setNewEsquema({...newEsquema, nombre_corte: e.target.value})}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Porcentaje (1-100)</label>
                                        <input 
                                            type="number" className="text-input" required min="1" max="100"
                                            value={newEsquema.porcentaje}
                                            onChange={(e) => setNewEsquema({...newEsquema, porcentaje: e.target.value})}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                        <button type="button" className="btn" onClick={() => setShowEsquemaModal(false)}>Cancelar</button>
                                        <button type="submit" className="btn btn-primary" disabled={saving}>Crear Corte</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: scale(0.98); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>
    );
}
