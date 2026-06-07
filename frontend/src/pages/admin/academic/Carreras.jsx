import { useState, useEffect } from 'react';
import { adminService } from '../../../services/admin.service';
import { BookOpen, Plus, Search, GraduationCap, Layers } from 'lucide-react';
import ActionMenu from '../../../components/common/ActionMenu';

export default function Carreras() {
    const [carreras, setCarreras] = useState([]);
    const [materias, setMaterias] = useState([]); // Todas las materias para asignar
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedCarrera, setSelectedCarrera] = useState(null);
    const [saving, setSaving] = useState(false);

    const [newCarrera, setNewCarrera] = useState({ nombre: '', total_creditos: '' });
    const [assignment, setAssignment] = useState({ materia_id: '', semestre: 1 });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [cData, mData] = await Promise.all([
                adminService.getCarreras(),
                adminService.getMaterias()
            ]);
            setCarreras(cData);
            setMaterias(mData);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateCarrera = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const data = {
                ...newCarrera,
                total_creditos: newCarrera.total_creditos === '' ? null : Number(newCarrera.total_creditos)
            };
            await adminService.createCarrera(data);
            alert('Carrera creada exitosamente');
            setShowModal(false);
            setNewCarrera({ nombre: '', total_creditos: '' });
            fetchData();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateCarrera = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const data = {
                nombre: selectedCarrera.nombre,
                total_creditos: selectedCarrera.total_creditos === '' ? null : Number(selectedCarrera.total_creditos)
            };
            await adminService.updateCarrera(selectedCarrera.id, data);
            alert('Carrera actualizada exitosamente');
            setShowEditModal(false);
            fetchData();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async (carrera) => {
        const currentStatus = (carrera.estado || 'Activo').toString().trim().toLowerCase();
        const newStatus = currentStatus === 'activo' ? 'Inactivo' : 'Activo';
        try {
            await adminService.updateCarrera(carrera.id, { estado: newStatus });
            fetchData();
        } catch (error) {
            alert('Error al cambiar estado: ' + error.message);
        }
    };

    const handleDeleteCarrera = async (carrera) => {
        if (!confirm(`¿Eliminar carrera ${carrera.nombre}?`)) return;
        try {
            await adminService.deleteCarrera(carrera.id);
            fetchData();
        } catch (error) {
            alert('Error al eliminar: ' + error.message);
        }
    };

    const handleAssignMateria = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.assignMateriaToCarrera(selectedCarrera.id, assignment.materia_id, assignment.semestre);
            alert('Materia asignada exitosamente a la carrera');
            setShowAssignModal(false);
            setAssignment({ materia_id: '', semestre: 1 });
            fetchData();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const filteredCarreras = carreras.filter(c => 
        c.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Gestión de Carreras</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Administración de programas académicos y mallas curriculares</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={18} /> Nueva Carrera
                </button>
            </div>

            {/* Modal Nueva Carrera */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Registrar Nueva Carrera</h3>
                        <form onSubmit={handleCreateCarrera}>
                            <div className="input-group">
                                <label className="input-label">Nombre de la Carrera</label>
                                <input 
                                    type="text" className="text-input" required placeholder="Ej: Ingeniería de Sistemas"
                                    value={newCarrera.nombre}
                                    onChange={(e) => setNewCarrera({...newCarrera, nombre: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Total Créditos</label>
                                <input 
                                    type="number" className="text-input" placeholder="Ej: 160"
                                    value={newCarrera.total_creditos}
                                    onChange={(e) => setNewCarrera({...newCarrera, total_creditos: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Crear Carrera'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Edición */}
            {showEditModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Modificar Carrera</h3>
                        <form onSubmit={handleUpdateCarrera}>
                            <div className="input-group">
                                <label className="input-label">Nombre de la Carrera</label>
                                <input 
                                    type="text" className="text-input" required
                                    value={selectedCarrera?.nombre || ''}
                                    onChange={(e) => setSelectedCarrera({...selectedCarrera, nombre: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Total Créditos</label>
                                <input 
                                    type="number" className="text-input"
                                    value={selectedCarrera?.total_creditos || ''}
                                    onChange={(e) => setSelectedCarrera({...selectedCarrera, total_creditos: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowEditModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar Cambios'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Asignar Materia */}
            {showAssignModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Asignar Materia a {selectedCarrera?.nombre}</h3>
                        <form onSubmit={handleAssignMateria}>
                            <div className="input-group">
                                <label className="input-label">Seleccionar Materia</label>
                                <select 
                                    className="text-input" required
                                    value={assignment.materia_id}
                                    onChange={(e) => setAssignment({...assignment, materia_id: e.target.value})}
                                >
                                    <option value="">Seleccione una materia...</option>
                                    {materias.map(m => (
                                        <option key={m.id} value={m.id}>{m.nombre} ({m.creditos} créd.)</option>
                                    ))}
                                </select>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Semestre / Nivel</label>
                                <input 
                                    type="number" className="text-input" required min="1" max="12"
                                    value={assignment.semestre}
                                    onChange={(e) => setAssignment({...assignment, semestre: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowAssignModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Asignar' : 'Confirmar Asignación'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
                <div style={{ position: 'relative' }}>
                    <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre de carrera..." 
                        className="text-input"
                        style={{ paddingLeft: '2.75rem', marginBottom: 0 }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <div>Cargando carreras...</div>
                ) : filteredCarreras.map(carrera => (
                    <div key={carrera.id} className="glass-panel" style={{ padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ background: 'var(--primary-light)', padding: '0.75rem', borderRadius: '12px' }}>
                                    <GraduationCap size={24} color="var(--primary-hover)" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>{carrera.nombre}</h3>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{carrera.total_creditos || 0} Créditos Totales</span>
                                </div>
                            </div>
                            <ActionMenu 
                                status={carrera.estado || 'Activo'}
                                onEdit={() => { setSelectedCarrera(carrera); setShowEditModal(true); }}
                                onToggleStatus={() => handleToggleStatus(carrera)}
                                onDelete={() => handleDeleteCarrera(carrera)}
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
                                <span>MATERIAS EN LA MALLA</span>
                                <span>{carrera.materias?.length || 0} Materias</span>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                {carrera.materias?.slice(0, 5).map(m => (
                                    <span key={m.id} className="tag-badge" style={{ fontSize: '0.7rem' }}>{m.nombre}</span>
                                ))}
                                {carrera.materias?.length > 5 && (
                                    <span className="tag-badge" style={{ fontSize: '0.7rem', background: 'var(--bg-secondary)' }}>+{carrera.materias.length - 5} más</span>
                                )}
                            </div>
                        </div>

                        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => {
                            setSelectedCarrera(carrera);
                            setShowAssignModal(true);
                        }}>
                            <Layers size={18} /> Gestionar Malla Curricular
                        </button>
                    </div>
                ))}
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
