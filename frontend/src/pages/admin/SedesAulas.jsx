import { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import { MapPin, Building2, Plus, Search, MoreVertical, Trash2, Edit } from 'lucide-react';
import ActionMenu from '../../components/common/ActionMenu';

export default function SedesAulas() {
    const [activeTab, setActiveTab] = useState('sedes');
    const [sedes, setSedes] = useState([]);
    const [aulas, setAulas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showSedeModal, setShowSedeModal] = useState(false);
    const [showAulaModal, setShowAulaModal] = useState(false);
    const [showEditSedeModal, setShowEditSedeModal] = useState(false);
    const [showEditAulaModal, setShowEditAulaModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [saving, setSaving] = useState(false);

    const [newSede, setNewSede] = useState({ nombre: '', direccion: '' });
    const [newAula, setNewAula] = useState({ nombre: '', capacidad: 30, sede_id: '' });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [sedesData, aulasData] = await Promise.all([
                adminService.getSedes(),
                adminService.getAulas()
            ]);
            setSedes(sedesData);
            setAulas(aulasData);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateSede = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.createSede(newSede);
            alert('Sede creada exitosamente');
            setShowSedeModal(false);
            setNewSede({ nombre: '', direccion: '' });
            fetchData();
        } catch (error) {
            alert('Error al crear sede: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateSede = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.updateSede(selectedItem.id, {
                nombre: selectedItem.nombre,
                direccion: selectedItem.direccion
            });
            alert('Sede actualizada exitosamente');
            setShowEditSedeModal(false);
            fetchData();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggleSedeStatus = async (sede) => {
        const currentStatus = (sede.estado || 'Activo').toString().trim().toLowerCase();
        const newStatus = currentStatus === 'activo' ? 'Inactivo' : 'Activo';
        try {
            await adminService.updateSede(sede.id, { estado: newStatus });
            fetchData();
        } catch (error) {
            alert('Error al cambiar estado: ' + error.message);
        }
    };

    const handleCreateAula = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { sede_id, ...aulaData } = newAula;
            await adminService.createAula(aulaData, sede_id);
            alert('Aula creada exitosamente');
            setShowAulaModal(false);
            setNewAula({ nombre: '', capacidad: 30, sede_id: '' });
            fetchData();
        } catch (error) {
            alert('Error al crear aula: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateAula = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.updateAula(selectedItem.id, {
                nombre: selectedItem.nombre,
                capacidad: selectedItem.capacidad
            });
            alert('Aula actualizada exitosamente');
            setShowEditAulaModal(false);
            fetchData();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggleAulaStatus = async (aula) => {
        const currentStatus = (aula.estado || 'Activo').toString().trim().toLowerCase();
        const newStatus = currentStatus === 'activo' ? 'Inactivo' : 'Activo';
        try {
            await adminService.updateAula(aula.id, { estado: newStatus });
            fetchData();
        } catch (error) {
            alert('Error al cambiar estado: ' + error.message);
        }
    };

    const handleDeleteSede = async (sede) => {
        if (!confirm(`¿Eliminar sede ${sede.nombre}? Se perderán todas las vinculaciones.`)) return;
        try {
            await adminService.deleteSede(sede.id);
            fetchData();
        } catch (error) {
            alert('Error al eliminar sede: ' + error.message);
        }
    };

    const handleDeleteAula = async (aula) => {
        if (!confirm(`¿Eliminar aula ${aula.nombre}?`)) return;
        try {
            await adminService.deleteAula(aula.id);
            fetchData();
        } catch (error) {
            alert('Error al eliminar aula: ' + error.message);
        }
    };

    const filteredSedes = sedes.filter(sede => 
        sede.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sede.direccion?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredAulas = aulas.filter(aula => 
        aula.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Gestión de Infraestructura</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Administra las sedes físicas y aulas del instituto</p>
                </div>
                <button 
                    className="btn btn-primary"
                    onClick={() => activeTab === 'sedes' ? setShowSedeModal(true) : setShowAulaModal(true)}
                >
                    <Plus size={18} /> Nueva {activeTab === 'sedes' ? 'Sede' : 'Aula'}
                </button>
            </div>

            {/* Modals de Creación */}
            {showSedeModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Nueva Sede</h3>
                        <form onSubmit={handleCreateSede}>
                            <div className="input-group">
                                <label className="input-label">Nombre de la Sede</label>
                                <input 
                                    type="text" className="text-input" required
                                    value={newSede.nombre}
                                    onChange={(e) => setNewSede({...newSede, nombre: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Dirección</label>
                                <input 
                                    type="text" className="text-input" required
                                    value={newSede.direccion}
                                    onChange={(e) => setNewSede({...newSede, direccion: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowSedeModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Crear Sede'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showAulaModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Nueva Aula</h3>
                        <form onSubmit={handleCreateAula}>
                            <div className="input-group">
                                <label className="input-label">Nombre del Aula</label>
                                <input 
                                    type="text" className="text-input" required
                                    value={newAula.nombre}
                                    onChange={(e) => setNewAula({...newAula, nombre: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Capacidad (Estudiantes)</label>
                                <input 
                                    type="number" className="text-input" required min="1"
                                    value={newAula.capacidad}
                                    onChange={(e) => setNewAula({...newAula, capacidad: parseInt(e.target.value)})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Sede Asignada</label>
                                <select 
                                    className="text-input" required
                                    value={newAula.sede_id}
                                    onChange={(e) => setNewAula({...newAula, sede_id: e.target.value})}
                                >
                                    <option value="">Selecciona una sede...</option>
                                    {sedes.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                                </select>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowAulaModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Crear Aula'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modals de Edición */}
            {showEditSedeModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Modificar Sede</h3>
                        <form onSubmit={handleUpdateSede}>
                            <div className="input-group">
                                <label className="input-label">Nombre de la Sede</label>
                                <input 
                                    type="text" className="text-input" required
                                    value={selectedItem?.nombre || ''}
                                    onChange={(e) => setSelectedItem({...selectedItem, nombre: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Dirección</label>
                                <input 
                                    type="text" className="text-input" required
                                    value={selectedItem?.direccion || ''}
                                    onChange={(e) => setSelectedItem({...selectedItem, direccion: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowEditSedeModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar Cambios'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showEditAulaModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Modificar Aula</h3>
                        <form onSubmit={handleUpdateAula}>
                            <div className="input-group">
                                <label className="input-label">Nombre del Aula</label>
                                <input 
                                    type="text" className="text-input" required
                                    value={selectedItem?.nombre || ''}
                                    onChange={(e) => setSelectedItem({...selectedItem, nombre: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Capacidad</label>
                                <input 
                                    type="number" className="text-input" required
                                    value={selectedItem?.capacidad || ''}
                                    onChange={(e) => setSelectedItem({...selectedItem, capacidad: parseInt(e.target.value)})}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowEditAulaModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar Cambios'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                <button 
                    onClick={() => setActiveTab('sedes')}
                    style={{ 
                        padding: '1rem 1.5rem', 
                        background: 'transparent', 
                        border: 'none', 
                        borderBottom: activeTab === 'sedes' ? '2px solid var(--primary)' : '2px solid transparent',
                        color: activeTab === 'sedes' ? 'var(--primary-hover)' : 'var(--text-muted)',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'var(--transition)'
                    }}
                >
                    Sedes
                </button>
                <button 
                    onClick={() => setActiveTab('aulas')}
                    style={{ 
                        padding: '1rem 1.5rem', 
                        background: 'transparent', 
                        border: 'none', 
                        borderBottom: activeTab === 'aulas' ? '2px solid var(--primary)' : '2px solid transparent',
                        color: activeTab === 'aulas' ? 'var(--primary-hover)' : 'var(--text-muted)',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'var(--transition)'
                    }}
                >
                    Aulas
                </button>
            </div>

            {/* Search and Filters */}
            <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre o dirección..." 
                        className="text-input"
                        style={{ paddingLeft: '2.75rem', marginBottom: 0 }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Content Table */}
            <div className="glass-panel" style={{ overflow: 'visible' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                        <tr>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{activeTab === 'sedes' ? 'Nombre de Sede' : 'Nombre de Aula'}</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{activeTab === 'sedes' ? 'Dirección' : 'Capacidad'}</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Estado</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Cargando datos...</td>
                            </tr>
                        ) : (activeTab === 'sedes' ? filteredSedes : filteredAulas).length === 0 ? (
                            <tr>
                                <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>No se encontraron resultados</td>
                            </tr>
                        ) : (activeTab === 'sedes' ? filteredSedes : filteredAulas).map((item) => (
                            <tr key={item.id} style={{ borderBottom: '1px solid var(--bg-secondary)', transition: 'background 0.2s' }} className="table-row-hover">
                                 <td style={{ padding: '1rem' }}>
                                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                         <div style={{ background: 'var(--primary-light)', padding: '0.5rem', borderRadius: '10px', color: 'var(--primary-hover)' }}>
                                             {activeTab === 'sedes' ? <Building2 size={18} /> : <MapPin size={18} />}
                                         </div>
                                         <div style={{ display: 'flex', flexDirection: 'column' }}>
                                             <span style={{ fontWeight: '600' }}>{item.nombre}</span>
                                             {activeTab === 'sedes' && item.aulas && item.aulas.length > 0 && (
                                                 <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                     <span style={{ fontWeight: '600' }}>Aulas: </span>
                                                     {item.aulas.map(a => a.nombre).join(', ')}
                                                 </div>
                                             )}
                                         </div>
                                     </div>
                                 </td>
                                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                                    {activeTab === 'sedes' ? item.direccion : `${item.capacidad} Estudiantes`}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span className="tag-badge" style={{ 
                                        backgroundColor: item.estado === 'Activo' ? 'var(--primary-light)' : '#fee2e2',
                                        color: item.estado === 'Activo' ? 'var(--primary-hover)' : '#ef4444'
                                    }}>
                                        {item.estado}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    <ActionMenu 
                                        status={item.estado}
                                        onEdit={() => {
                                            setSelectedItem(item);
                                            if (activeTab === 'sedes') setShowEditSedeModal(true);
                                            else setShowEditAulaModal(true);
                                        }}
                                        onToggleStatus={() => {
                                            if (activeTab === 'sedes') handleToggleSedeStatus(item);
                                            else handleToggleAulaStatus(item);
                                        }}
                                        onDelete={() => {
                                            if (activeTab === 'sedes') handleDeleteSede(item);
                                            else handleDeleteAula(item);
                                        }}
                                    />
                                </td>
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
                .table-row-hover:hover {
                    background-color: var(--bg-color);
                }
            `}</style>
        </div>
    );
}
