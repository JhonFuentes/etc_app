import { useState, useEffect } from 'react';
import { adminService } from '../../../services/admin.service';
import { Users, Plus, Search, MapPin, Calendar, BookOpen, UserCheck, ArrowRight, MoreHorizontal, Eye } from 'lucide-react';
import ActionMenu from '../../../components/common/ActionMenu';
import { useAuth } from '../../../hooks/useAuth';

export default function Grupos() {
    const { activeRole } = useAuth();
    const isDirector = activeRole?.nombre === 'Director';
    const [grupos, setGrupos] = useState([]);
    const [materias, setMaterias] = useState([]);
    const [modulos, setModulos] = useState([]);
    const [aulas, setAulas] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showDocenteModal, setShowDocenteModal] = useState(false);
    const [showEstudianteModal, setShowEstudianteModal] = useState(false);
    const [showAulaModal, setShowAulaModal] = useState(false);
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [showMembersModal, setShowMembersModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedGrupo, setSelectedGrupo] = useState(null);
    const [selectedEstudiante, setSelectedEstudiante] = useState(null);
    const [saving, setSaving] = useState(false);

    const [newGrupo, setNewGrupo] = useState({ 
        nombre: '', 
        codigo_cohorte: '',
        modulo_id: '', 
        cupo_maximo: 30,
        materia_id: '',
        aula_id: '',
        horarios: [{ dia_semana: 'Lunes', hora_inicio: '08:00', hora_fin: '10:00' }]
    });

    const [assignment, setAssignment] = useState({ id: '' });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [gData, mData, modData, aData, uRes] = await Promise.all([
                adminService.getGrupos(),
                adminService.getMaterias(),
                adminService.getModulos(),
                adminService.getAulas(),
                adminService.getUsers(0, 1000) // Límite alto para selects de asignación
            ]);
            setGrupos(gData);
            setMaterias(mData);
            setModulos(modData);
            setAulas(aData);
            setUsuarios(uRes.items || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateGrupo = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { materia_id, ...grupoData } = newGrupo;
            const data = {
                ...grupoData,
                modulo_id: Number(grupoData.modulo_id),
                cupo_maximo: Number(grupoData.cupo_maximo),
                aula_id: grupoData.aula_id ? Number(grupoData.aula_id) : null
            };
            await adminService.createGrupo(data, materia_id);
            alert('Grupo creado exitosamente');
            setShowModal(false);
            setNewGrupo({ 
                nombre: '', codigo_cohorte: '', modulo_id: '', cupo_maximo: 30, 
                materia_id: '', aula_id: '', 
                horarios: [{ dia_semana: 'Lunes', hora_inicio: '08:00', hora_fin: '10:00' }] 
            });
            fetchData();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateGrupo = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const data = {
                nombre: selectedGrupo.nombre,
                codigo_cohorte: selectedGrupo.codigo_cohorte,
                cupo_maximo: Number(selectedGrupo.cupo_maximo),
                modulo_id: Number(selectedGrupo.modulo_id),
                aula_id: selectedGrupo.aula_id ? Number(selectedGrupo.aula_id) : null,
                horarios: selectedGrupo.horarios
            };
            await adminService.updateGrupo(selectedGrupo.id, data);
            alert('Grupo actualizado exitosamente');
            setShowEditModal(false);
            fetchData();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async (grupo) => {
        const currentStatus = (grupo.estado || 'Activo').toString().trim().toLowerCase();
        const newStatus = currentStatus === 'activo' ? 'Inactivo' : 'Activo';
        try {
            await adminService.updateGrupo(grupo.id, { estado: newStatus });
            fetchData();
        } catch (error) {
            alert('Error al cambiar estado: ' + error.message);
        }
    };

    const handleDeleteGrupo = async (grupo) => {
        if (!confirm(`¿Eliminar grupo ${grupo.nombre}?`)) return;
        try {
            await adminService.deleteGrupo(grupo.id);
            fetchData();
        } catch (error) {
            alert('Error al eliminar: ' + error.message);
        }
    };

    const handleAssignDocente = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.assignDocente(selectedGrupo.id, assignment.id);
            alert('Docente asignado exitosamente');
            setShowDocenteModal(false);
            setAssignment({ id: '' });
            fetchData();
        } catch (error) { alert(error.message); } finally { setSaving(false); }
    };

    const handleAssignEstudiante = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.assignEstudiante(selectedGrupo.id, assignment.id);
            alert('Estudiante inscrito exitosamente');
            setShowEstudianteModal(false);
            setAssignment({ id: '' });
            fetchData();
        } catch (error) { alert(error.message); } finally { setSaving(false); }
    };

    const handleAssignAula = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.assignAula(selectedGrupo.id, assignment.id);
            alert('Aula asignada exitosamente');
            setShowAulaModal(false);
            setAssignment({ id: '' });
            fetchData();
        } catch (error) { alert(error.message); } finally { setSaving(false); }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.transferStudent(selectedEstudiante.id, selectedGrupo.id, assignment.id);
            alert('Traslado de estudiante realizado con éxito');
            setShowTransferModal(false);
            setSelectedEstudiante(null);
            setAssignment({ id: '' });
            fetchData();
        } catch (error) { alert(error.message); } finally { setSaving(false); }
    };

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Grupos y Oferta Académica</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Gestión de clases, cupos y asignación de recursos</p>
                </div>
                {!isDirector && (
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={18} /> Nuevo Grupo
                    </button>
                )}
            </div>

            {/* Modal Nuevo Grupo */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '600px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Registrar Nuevo Grupo</h3>
                        <form onSubmit={handleCreateGrupo}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="input-group">
                                    <label className="input-label">Nombre del Grupo</label>
                                    <input 
                                        type="text" className="text-input" required placeholder="Ej: G1 - Mañana"
                                        value={newGrupo.nombre}
                                        onChange={(e) => setNewGrupo({...newGrupo, nombre: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Código de Cohorte</label>
                                    <input 
                                        type="text" className="text-input" placeholder="Ej: ING-SIS-M1"
                                        value={newGrupo.codigo_cohorte}
                                        onChange={(e) => setNewGrupo({...newGrupo, codigo_cohorte: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Cupo Máximo</label>
                                    <input 
                                        type="number" className="text-input" required
                                        value={newGrupo.cupo_maximo}
                                        onChange={(e) => setNewGrupo({...newGrupo, cupo_maximo: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Módulo / Periodo</label>
                                    <select 
                                        className="text-input" required
                                        value={newGrupo.modulo_id}
                                        onChange={(e) => setNewGrupo({...newGrupo, modulo_id: e.target.value})}
                                    >
                                        <option value="">Seleccione módulo...</option>
                                        {modulos.map(mod => (
                                            <option key={mod.id} value={mod.id}>{mod.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Materia Principal</label>
                                    <select 
                                        className="text-input" required
                                        value={newGrupo.materia_id}
                                        onChange={(e) => setNewGrupo({...newGrupo, materia_id: e.target.value})}
                                    >
                                        <option value="">Seleccione materia...</option>
                                        {materias.map(m => (
                                            <option key={m.id} value={m.id}>{m.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Aula Designada</label>
                                    <select 
                                        className="text-input"
                                        value={newGrupo.aula_id}
                                        onChange={(e) => setNewGrupo({...newGrupo, aula_id: e.target.value})}
                                    >
                                        <option value="">Por asignar...</option>
                                        {aulas.map(a => (
                                            <option key={a.id} value={a.id}>{a.nombre} (Cap: {a.capacidad})</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--bg-secondary)', paddingTop: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>Horarios del Grupo</h4>
                                    <button type="button" className="btn" style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }} 
                                        onClick={() => setNewGrupo({...newGrupo, horarios: [...newGrupo.horarios, { dia_semana: 'Lunes', hora_inicio: '08:00', hora_fin: '10:00' }]})}>
                                        + Agregar Día
                                    </button>
                                </div>
                                {newGrupo.horarios.map((h, index) => (
                                    <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1.5fr auto', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'end' }}>
                                        <div className="input-group" style={{ marginBottom: 0 }}>
                                            <select className="text-input" value={h.dia_semana} onChange={(e) => {
                                                const newH = [...newGrupo.horarios];
                                                newH[index].dia_semana = e.target.value;
                                                setNewGrupo({...newGrupo, horarios: newH});
                                            }}>
                                                {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map(d => <option key={d} value={d}>{d}</option>)}
                                            </select>
                                        </div>
                                        <div className="input-group" style={{ marginBottom: 0 }}>
                                            <input type="time" className="text-input" value={h.hora_inicio} onChange={(e) => {
                                                const newH = [...newGrupo.horarios];
                                                newH[index].hora_inicio = e.target.value;
                                                setNewGrupo({...newGrupo, horarios: newH});
                                            }} />
                                        </div>
                                        <div className="input-group" style={{ marginBottom: 0 }}>
                                            <input type="time" className="text-input" value={h.hora_fin} onChange={(e) => {
                                                const newH = [...newGrupo.horarios];
                                                newH[index].hora_fin = e.target.value;
                                                setNewGrupo({...newGrupo, horarios: newH});
                                            }} />
                                        </div>
                                        <button type="button" onClick={() => {
                                            const newH = newGrupo.horarios.filter((_, i) => i !== index);
                                            setNewGrupo({...newGrupo, horarios: newH});
                                        }} style={{ padding: '0.5rem', color: '#ef4444' }}>×</button>
                                    </div>
                                ))}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Crear Grupo'}</button>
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
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '600px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Modificar Grupo</h3>
                        <form onSubmit={handleUpdateGrupo}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="input-group">
                                    <label className="input-label">Nombre del Grupo</label>
                                    <input 
                                        type="text" className="text-input" required
                                        value={selectedGrupo?.nombre || ''}
                                        onChange={(e) => setSelectedGrupo({...selectedGrupo, nombre: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Código de Cohorte</label>
                                    <input 
                                        type="text" className="text-input"
                                        value={selectedGrupo?.codigo_cohorte || ''}
                                        onChange={(e) => setSelectedGrupo({...selectedGrupo, codigo_cohorte: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Cupo Máximo</label>
                                    <input 
                                        type="number" className="text-input" required
                                        value={selectedGrupo?.cupo_maximo || ''}
                                        onChange={(e) => setSelectedGrupo({...selectedGrupo, cupo_maximo: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Módulo / Periodo</label>
                                    <select 
                                        className="text-input" required
                                        value={selectedGrupo?.modulo_id || ''}
                                        onChange={(e) => setSelectedGrupo({...selectedGrupo, modulo_id: e.target.value})}
                                    >
                                        <option value="">Seleccione módulo...</option>
                                        {modulos.map(mod => (
                                            <option key={mod.id} value={mod.id}>{mod.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Aula Designada</label>
                                    <select 
                                        className="text-input"
                                        value={selectedGrupo?.aulas?.[0]?.id || selectedGrupo?.aula_id || ''}
                                        onChange={(e) => setSelectedGrupo({...selectedGrupo, aula_id: e.target.value})}
                                    >
                                        <option value="">Por asignar...</option>
                                        {aulas.map(a => (
                                            <option key={a.id} value={a.id}>{a.nombre} (Cap: {a.capacidad})</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--bg-secondary)', paddingTop: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>Horarios del Grupo</h4>
                                    <button type="button" className="btn" style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }} 
                                        onClick={() => {
                                            const currentH = selectedGrupo.horarios || [];
                                            setSelectedGrupo({...selectedGrupo, horarios: [...currentH, { dia_semana: 'Lunes', hora_inicio: '08:00', hora_fin: '10:00' }]});
                                        }}>
                                        + Agregar Día
                                    </button>
                                </div>
                                {selectedGrupo?.horarios?.map((h, index) => (
                                    <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1.5fr auto', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'end' }}>
                                        <div className="input-group" style={{ marginBottom: 0 }}>
                                            <select className="text-input" value={h.dia_semana} onChange={(e) => {
                                                const newH = [...selectedGrupo.horarios];
                                                newH[index].dia_semana = e.target.value;
                                                setSelectedGrupo({...selectedGrupo, horarios: newH});
                                            }}>
                                                {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map(d => <option key={d} value={d}>{d}</option>)}
                                            </select>
                                        </div>
                                        <div className="input-group" style={{ marginBottom: 0 }}>
                                            <input type="time" className="text-input" value={h.hora_inicio} onChange={(e) => {
                                                const newH = [...selectedGrupo.horarios];
                                                newH[index].hora_inicio = e.target.value;
                                                setSelectedGrupo({...selectedGrupo, horarios: newH});
                                            }} />
                                        </div>
                                        <div className="input-group" style={{ marginBottom: 0 }}>
                                            <input type="time" className="text-input" value={h.hora_fin} onChange={(e) => {
                                                const newH = [...selectedGrupo.horarios];
                                                newH[index].hora_fin = e.target.value;
                                                setSelectedGrupo({...selectedGrupo, horarios: newH});
                                            }} />
                                        </div>
                                        <button type="button" onClick={() => {
                                            const newH = selectedGrupo.horarios.filter((_, i) => i !== index);
                                            setSelectedGrupo({...selectedGrupo, horarios: newH});
                                        }} style={{ padding: '0.5rem', color: '#ef4444' }}>×</button>
                                    </div>
                                ))}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowEditModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar Cambios'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Asignar Docente */}
            {showDocenteModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '450px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Asignar Docente a {selectedGrupo?.nombre}</h3>
                        <form onSubmit={handleAssignDocente}>
                            <div className="input-group">
                                <label className="input-label">Seleccionar Docente</label>
                                <select className="text-input" required value={assignment.id} onChange={(e) => setAssignment({id: e.target.value})}>
                                    <option value="">Seleccione...</option>
                                    {usuarios.filter(u => u.roles?.some(r => r.nombre === 'Docente') && u.persona).map(u => (
                                        <option key={u.persona.id} value={u.persona.id}>{u.persona.nombres} {u.persona.apellido_paterno}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowDocenteModal(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>Asignar Docente</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Asignar Aula */}
            {showAulaModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '450px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Asignar Aula a {selectedGrupo?.nombre}</h3>
                        <form onSubmit={handleAssignAula}>
                            <div className="input-group">
                                <label className="input-label">Seleccionar Aula</label>
                                <select className="text-input" required value={assignment.id} onChange={(e) => setAssignment({id: e.target.value})}>
                                    <option value="">Seleccione...</option>
                                    {aulas.map(a => <option key={a.id} value={a.id}>{a.nombre} (Cap: {a.capacidad})</option>)}
                                </select>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowAulaModal(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>Asignar Aula</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Asignar Estudiante */}
            {showEstudianteModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '450px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Inscribir Estudiante en {selectedGrupo?.nombre}</h3>
                        <form onSubmit={handleAssignEstudiante}>
                            <div className="input-group">
                                <label className="input-label">Seleccionar Estudiante</label>
                                <select className="text-input" required value={assignment.id} onChange={(e) => setAssignment({id: e.target.value})}>
                                    <option value="">Seleccione...</option>
                                    {usuarios.filter(u => u.roles?.some(r => r.nombre === 'Estudiante') && u.persona).map(u => (
                                        <option key={u.persona.id} value={u.persona.id}>{u.persona.nombres} {u.persona.apellido_paterno}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowEstudianteModal(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>Inscribir Alumno</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Trasladar Estudiante */}
            {showTransferModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Trasladar Alumno</h3>
                        <form onSubmit={handleTransfer}>
                            <div className="input-group">
                                <label className="input-label">Alumno a Trasladar</label>
                                <select className="text-input" required value={selectedEstudiante?.id || ''} onChange={(e) => setSelectedEstudiante(selectedGrupo.estudiantes.find(est => est.id == e.target.value))}>
                                    <option value="">Seleccione...</option>
                                    {selectedGrupo?.estudiantes?.map(est => <option key={est.id} value={est.id}>{est.nombres} {est.apellido_paterno}</option>)}
                                </select>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Grupo de Destino</label>
                                <select className="text-input" required value={assignment.id} onChange={(e) => setAssignment({id: e.target.value})}>
                                    <option value="">Seleccione...</option>
                                    {grupos.filter(g => g.id !== selectedGrupo.id).map(g => (
                                        <option key={g.id} value={g.id}>{g.nombre} ({g.modulo?.nombre})</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowTransferModal(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>Confirmar Traslado</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Ver Miembros */}
            {showMembersModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '600px', padding: '2rem', backgroundColor: 'var(--surface)', maxHeight: '80vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Miembros: {selectedGrupo?.nombre}</h3>
                            <button className="btn" onClick={() => setShowMembersModal(false)}>Cerrar</button>
                        </div>
                        
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--primary)' }}>Docentes ({selectedGrupo?.docentes?.length || 0})</h4>
                            {selectedGrupo?.docentes?.length > 0 ? (
                                <ul style={{ listStyle: 'none', padding: 0 }}>
                                    {selectedGrupo.docentes.map(d => (
                                        <li key={d.id} style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                                            {d.nombres} {d.apellido_paterno}
                                        </li>
                                    ))}
                                </ul>
                            ) : <p style={{ color: 'var(--text-muted)' }}>No hay docentes asignados.</p>}
                        </div>

                        <div>
                            <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--primary)' }}>Estudiantes ({selectedGrupo?.estudiantes?.length || 0})</h4>
                            {selectedGrupo?.estudiantes?.length > 0 ? (
                                <ul style={{ listStyle: 'none', padding: 0 }}>
                                    {selectedGrupo.estudiantes.map(e => (
                                        <li key={e.id} style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                                            {e.nombres} {e.apellido_paterno}
                                        </li>
                                    ))}
                                </ul>
                            ) : <p style={{ color: 'var(--text-muted)' }}>No hay estudiantes inscritos.</p>}
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <div>Cargando oferta académica...</div>
                ) : grupos.map(grupo => (
                    <div key={grupo.id} className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-main)' }}>{grupo.nombre}</h3>
                                    {grupo.codigo_cohorte && <span style={{ fontSize: '0.65rem', background: 'var(--border-color)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>{grupo.codigo_cohorte}</span>}
                                </div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '600' }}>
                                    {grupo.materias?.[0]?.nombre || 'Sin materia asignada'}
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div className="tag-badge" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                                    {grupo.modulo?.nombre}
                                </div>
                                {!isDirector ? (
                                    <ActionMenu 
                                        status={grupo.estado}
                                        onEdit={() => { setSelectedGrupo(grupo); setShowEditModal(true); }}
                                        onToggleStatus={() => handleToggleStatus(grupo)}
                                        onDelete={() => handleDeleteGrupo(grupo)}
                                        customActions={[
                                            { label: 'Ver Miembros', icon: Users, onClick: () => { setSelectedGrupo(grupo); setShowMembersModal(true); } }
                                        ]}
                                    />
                                ) : (
                                    <button 
                                        className="btn" 
                                        style={{ background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '50%' }}
                                        title="Ver Miembros"
                                        onClick={() => { setSelectedGrupo(grupo); setShowMembersModal(true); }}
                                    >
                                        <Eye size={18} color="var(--primary)" />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                <Users size={16} /> Cupo: {grupo.estudiantes?.length || 0} / {grupo.cupo_maximo} estudiantes
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => { setSelectedGrupo(grupo); setShowAulaModal(true); }}>
                                <MapPin size={16} /> Aula: {grupo.aulas?.[0]?.nombre || 'Por asignar'}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                <Calendar size={16} /> Horario: {grupo.horarios?.[0] ? `${grupo.horarios[0].dia_semana} ${grupo.horarios[0].hora_inicio}` : 'Sin horario'}
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            {!isDirector && (
                                <>
                                    <button className="btn" style={{ flex: '1 1 calc(50% - 0.25rem)', fontSize: '0.8rem', background: 'var(--bg-secondary)', color: 'var(--text-main)', padding: '0.5rem' }} onClick={() => { setSelectedGrupo(grupo); setShowDocenteModal(true); }}>
                                        <UserCheck size={14} /> Docentes
                                    </button>
                                    <button className="btn" style={{ flex: '1 1 calc(50% - 0.25rem)', fontSize: '0.8rem', background: 'var(--bg-secondary)', color: 'var(--text-main)', padding: '0.5rem' }} onClick={() => { setSelectedGrupo(grupo); setShowEstudianteModal(true); }}>
                                        <Users size={14} /> Inscribir
                                    </button>
                                    <button className="btn" style={{ flex: '1 1 calc(50% - 0.25rem)', fontSize: '0.8rem', background: 'var(--bg-secondary)', color: 'var(--text-main)', padding: '0.5rem' }} onClick={() => { setSelectedGrupo(grupo); setShowTransferModal(true); }}>
                                        <ArrowRight size={14} /> Traslados
                                    </button>
                                    <button className="btn" style={{ flex: '1 1 calc(50% - 0.25rem)', fontSize: '0.8rem', background: 'var(--primary-light)', color: 'var(--primary-hover)', padding: '0.5rem' }} onClick={async () => {
                                        const targetModulo = prompt('ID del Módulo destino:');
                                        if (targetModulo) {
                                            try {
                                                await adminService.createContinuity(grupo.id, targetModulo);
                                                alert('Continuidad creada con éxito');
                                                fetchData();
                                            } catch (e) { alert(e.message); }
                                        }
                                    }}>
                                        <ArrowRight size={14} /> Continuidad
                                    </button>
                                </>
                            )}
                        </div>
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
