import { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import { Calendar, Clock, Plus, Layers, ChevronRight, AlertCircle } from 'lucide-react';

export default function GlobalConfig() {
    const [periodos, setPeriodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPeriodo, setSelectedPeriodo] = useState(null);
    const [modulos, setModulos] = useState([]);
    const [showPeriodoModal, setShowPeriodoModal] = useState(false);
    const [showModuloModal, setShowModuloModal] = useState(false);
    const [saving, setSaving] = useState(false);

    const [newPeriodo, setNewPeriodo] = useState({ nombre: '', fecha_inicio: '', fecha_fin: '' });
    const [newModulo, setNewModulo] = useState({ nombre: '', fecha_inicio: '', fecha_fin: '', periodo_id: '' });

    useEffect(() => {
        fetchPeriodos();
    }, []);

    const fetchPeriodos = async () => {
        setLoading(true);
        try {
            const data = await adminService.getPeriodos();
            setPeriodos(data);
            if (data.length > 0 && !selectedPeriodo) {
                handleSelectPeriodo(data[0]);
            } else if (selectedPeriodo) {
                const updated = data.find(p => p.id === selectedPeriodo.id);
                if (updated) handleSelectPeriodo(updated);
            }
        } catch (error) {
            console.error('Error fetching periodos:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectPeriodo = async (periodo) => {
        setSelectedPeriodo(periodo);
        try {
            const modulosData = await adminService.getModulos(periodo.id);
            setModulos(modulosData);
        } catch (error) {
            console.error('Error fetching modulos:', error);
        }
    };

    const handleCreatePeriodo = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.createPeriodo(newPeriodo);
            setShowPeriodoModal(false);
            setNewPeriodo({ nombre: '', fecha_inicio: '', fecha_fin: '' });
            fetchPeriodos();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleCreateModulo = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.createModulo({ ...newModulo, periodo_id: selectedPeriodo.id });
            setShowModuloModal(false);
            setNewModulo({ nombre: '', fecha_inicio: '', fecha_fin: '', periodo_id: '' });
            handleSelectPeriodo(selectedPeriodo);
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Parámetros Académicos</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Configuración de calendarios, periodos y ciclos formativos</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowPeriodoModal(true)}>
                    <Plus size={18} /> Nuevo Periodo
                </button>
            </div>

            {/* Modal Nuevo Periodo */}
            {showPeriodoModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Nuevo Periodo Lectivo</h3>
                        <form onSubmit={handleCreatePeriodo}>
                            <div className="input-group">
                                <label className="input-label">Nombre del Periodo</label>
                                <input 
                                    type="text" className="text-input" required placeholder="Ej: Año Escolar 2026"
                                    value={newPeriodo.nombre}
                                    onChange={(e) => setNewPeriodo({...newPeriodo, nombre: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="input-group">
                                    <label className="input-label">Fecha Inicio</label>
                                    <input 
                                        type="date" className="text-input" required
                                        value={newPeriodo.fecha_inicio}
                                        onChange={(e) => setNewPeriodo({...newPeriodo, fecha_inicio: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Fecha Fin</label>
                                    <input 
                                        type="date" className="text-input" required
                                        value={newPeriodo.fecha_fin}
                                        onChange={(e) => setNewPeriodo({...newPeriodo, fecha_fin: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowPeriodoModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Crear Periodo'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Nuevo Módulo */}
            {showModuloModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Nuevo Módulo para {selectedPeriodo?.nombre}</h3>
                        <form onSubmit={handleCreateModulo}>
                            <div className="input-group">
                                <label className="input-label">Nombre del Módulo</label>
                                <input 
                                    type="text" className="text-input" required placeholder="Ej: Módulo Abril"
                                    value={newModulo.nombre}
                                    onChange={(e) => setNewModulo({...newModulo, nombre: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="input-group">
                                    <label className="input-label">Fecha Inicio</label>
                                    <input 
                                        type="date" className="text-input" required
                                        value={newModulo.fecha_inicio}
                                        onChange={(e) => setNewModulo({...newModulo, fecha_inicio: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Fecha Fin</label>
                                    <input 
                                        type="date" className="text-input" required
                                        value={newModulo.fecha_fin}
                                        onChange={(e) => setNewModulo({...newModulo, fecha_fin: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowModuloModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Crear Módulo'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '2rem' }}>
                {/* Periodos List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Periodos Lectivos
                    </h3>
                    
                    {loading ? (
                        <div>Cargando periodos...</div>
                    ) : periodos.length === 0 ? (
                        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                            <AlertCircle size={32} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <div>No hay periodos configurados</div>
                        </div>
                    ) : periodos.map(periodo => (
                        <div 
                            key={periodo.id} 
                            onClick={() => handleSelectPeriodo(periodo)}
                            className="glass-panel"
                            style={{ 
                                padding: '1.25rem', 
                                backgroundColor: 'var(--surface)', 
                                cursor: 'pointer',
                                borderLeft: selectedPeriodo?.id === periodo.id ? '4px solid var(--primary)' : '1px solid var(--border-color)',
                                transition: 'var(--transition)',
                                transform: selectedPeriodo?.id === periodo.id ? 'translateX(5px)' : 'none',
                                boxShadow: selectedPeriodo?.id === periodo.id ? 'var(--shadow-md)' : 'none'
                            }}
                        >
                            <div style={{ fontWeight: '700', marginBottom: '0.5rem', color: 'var(--text-main)' }}>{periodo.nombre}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                <Calendar size={14} /> {periodo.fecha_inicio} - {periodo.fecha_fin}
                            </div>
                            <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span className="tag-badge" style={{ fontSize: '0.65rem' }}>{periodo.estado}</span>
                                <ChevronRight size={18} color={selectedPeriodo?.id === periodo.id ? 'var(--primary)' : 'var(--text-muted)'} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Modulos for Selected Periodo */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {selectedPeriodo ? (
                        <>
                            <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--primary-light)', border: '1px solid var(--primary)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <div style={{ color: 'var(--primary-hover)', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Periodo Seleccionado</div>
                                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{selectedPeriodo.nombre}</h3>
                                    </div>
                                    <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => setShowModuloModal(true)}>
                                        <Plus size={16} /> Agregar Módulo
                                    </button>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
                                {modulos.length === 0 ? (
                                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                        No hay módulos registrados para este periodo.
                                    </div>
                                ) : modulos.map(modulo => (
                                    <div key={modulo.id} className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                            <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '8px' }}>
                                                <Layers size={18} color="var(--text-main)" />
                                            </div>
                                            <div style={{ fontWeight: '600' }}>{modulo.nombre}</div>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <Clock size={14} /> Inicio: {modulo.fecha_inicio}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <Clock size={14} /> Fin: {modulo.fecha_fin}
                                            </div>
                                        </div>
                                        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--bg-secondary)' }}>
                                            <span className="tag-badge" style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>{modulo.estado}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                            Selecciona un periodo lectivo para ver sus módulos asociados.
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
            `}</style>
        </div>
    );
}
