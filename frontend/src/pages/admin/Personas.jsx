import { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import { UserCircle, UserPlus, Search, Mail, Phone, MoreHorizontal, Fingerprint } from 'lucide-react';
import ActionMenu from '../../components/common/ActionMenu';
import { useAuth } from '../../hooks/useAuth';

export default function Personas() {
    const { activeRole } = useAuth();
    const isDirector = activeRole?.nombre === 'Director';
    const [personas, setPersonas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [roles, setRoles] = useState([]);
    const [createUser, setCreateUser] = useState(false);
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [editingPersona, setEditingPersona] = useState(null);
    
    const [newPersona, setNewPersona] = useState({
        nombres: '',
        apellido_paterno: '',
        apellido_materno: '',
        cedula_identidad: '',
        correo: '',
        fecha_nacimiento: '',
        horas_practicas: 0,
        telefono_1: '',
        telefono_2: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [personasData, rolesData] = await Promise.all([
                adminService.getPersonas(),
                adminService.getRoles()
            ]);
            setPersonas(personasData);
            setRoles(rolesData);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSavePersona = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingPersona) {
                await adminService.updatePersona(editingPersona.id, newPersona);
                alert('Persona actualizada exitosamente');
            } else {
                await adminService.createPersona({
                    ...newPersona,
                    create_user: createUser,
                    roles: createUser ? selectedRoles : undefined
                });
                alert('Persona registrada exitosamente' + (createUser ? ' y cuenta de usuario generada.' : '.'));
            }
            setShowModal(false);
            setEditingPersona(null);
            setNewPersona({
                nombres: '',
                apellido_paterno: '',
                apellido_materno: '',
                cedula_identidad: '',
                correo: '',
                fecha_nacimiento: '',
                horas_practicas: 0,
                telefono_1: '',
                telefono_2: ''
            });
            setCreateUser(false);
            setSelectedRoles([]);
            fetchData();
        } catch (error) {
            alert('No se pudo guardar: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleEditPersona = (persona) => {
        setEditingPersona(persona);
        setNewPersona({
            nombres: persona.nombres || '',
            apellido_paterno: persona.apellido_paterno || '',
            apellido_materno: persona.apellido_materno || '',
            cedula_identidad: persona.cedula_identidad || '',
            correo: persona.correo || '',
            fecha_nacimiento: persona.fecha_nacimiento || '',
            horas_practicas: persona.horas_practicas || 0,
            telefono_1: persona.telefono_1 || '',
            telefono_2: persona.telefono_2 || ''
        });
        setCreateUser(false);
        setShowModal(true);
    };

    const handleToggleStatus = async (persona) => {
        const currentStatus = (persona.estado || 'Activo').toString().trim().toLowerCase();
        const newStatus = currentStatus === 'activo' ? 'Inactivo' : 'Activo';
        
        if (!confirm(`¿Está seguro de que desea ${newStatus === 'Activo' ? 'activar' : 'desactivar'} a ${persona.nombres}? ${newStatus === 'Inactivo' ? 'Esto también desactivará su cuenta de usuario.' : ''}`)) {
            return;
        }

        try {
            await adminService.updatePersona(persona.id, { estado: newStatus });
            fetchData();
        } catch (error) {
            alert('Error al cambiar el estado: ' + error.message);
        }
    };

    const handleDeletePersona = async (persona) => {
        if (!confirm(`¿Está seguro de que desea eliminar permanentemente a ${persona.nombres} ${persona.apellido_paterno}? Esta acción no se puede deshacer.`)) {
            return;
        }

        try {
            await adminService.deletePersona(persona.id);
            fetchData();
        } catch (error) {
            alert('Error al eliminar: ' + error.message);
        }
    };

    const filteredPersonas = personas.filter(p => {
        const nombres = p.nombres || '';
        const apellido = p.apellido_paterno || '';
        const ci = p.cedula_identidad || '';
        return nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
               apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
               ci.includes(searchTerm);
    });

    return (
        <div style={{ animation: 'slideUp 0.4s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Gestión de Personas</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Directorio general de estudiantes, docentes y personal</p>
                </div>
                {!isDirector && (
                    <button className="btn btn-primary" onClick={() => {
                        setEditingPersona(null);
                        setNewPersona({
                            nombres: '',
                            apellido_paterno: '',
                            apellido_materno: '',
                            cedula_identidad: '',
                            correo: '',
                            fecha_nacimiento: '',
                            horas_practicas: 0,
                            telefono_1: '',
                            telefono_2: ''
                        });
                        setCreateUser(false);
                        setShowModal(true);
                    }}>
                        <UserPlus size={18} /> Nueva Persona
                    </button>
                )}
            </div>

            {/* Modal de Nueva Persona */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ 
                        width: '90%', maxWidth: '600px', padding: '2rem', backgroundColor: 'var(--surface)',
                        maxHeight: '90vh', overflowY: 'auto'
                    }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>
                            {editingPersona ? 'Editar Persona' : 'Registrar Nueva Persona'}
                        </h3>
                        <form onSubmit={handleSavePersona}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="input-group">
                                    <label className="input-label">Nombres</label>
                                    <input 
                                        type="text" className="text-input" required 
                                        value={newPersona.nombres}
                                        onChange={(e) => setNewPersona({...newPersona, nombres: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Apellido Paterno</label>
                                    <input 
                                        type="text" className="text-input" required 
                                        value={newPersona.apellido_paterno}
                                        onChange={(e) => setNewPersona({...newPersona, apellido_paterno: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Apellido Materno</label>
                                    <input 
                                        type="text" className="text-input" 
                                        value={newPersona.apellido_materno}
                                        onChange={(e) => setNewPersona({...newPersona, apellido_materno: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Cédula Identidad</label>
                                    <input 
                                        type="text" className="text-input" required 
                                        value={newPersona.cedula_identidad}
                                        onChange={(e) => setNewPersona({...newPersona, cedula_identidad: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Fecha de Nacimiento</label>
                                    <input 
                                        type="date" className="text-input" 
                                        value={newPersona.fecha_nacimiento}
                                        onChange={(e) => setNewPersona({...newPersona, fecha_nacimiento: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Horas de Prácticas</label>
                                    <input 
                                        type="number" className="text-input" 
                                        value={newPersona.horas_practicas}
                                        onChange={(e) => setNewPersona({...newPersona, horas_practicas: parseInt(e.target.value) || 0})}
                                    />
                                </div>
                                <div className="input-group" style={{ gridColumn: 'span 2' }}>
                                    <label className="input-label">Correo Electrónico</label>
                                    <input 
                                        type="email" className="text-input" required 
                                        value={newPersona.correo}
                                        onChange={(e) => setNewPersona({...newPersona, correo: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Teléfono Principal</label>
                                    <input 
                                        type="text" className="text-input" required 
                                        value={newPersona.telefono_1}
                                        onChange={(e) => setNewPersona({...newPersona, telefono_1: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Teléfono Secundario (Opcional)</label>
                                    <input 
                                        type="text" className="text-input" 
                                        value={newPersona.telefono_2 || ''}
                                        onChange={(e) => setNewPersona({...newPersona, telefono_2: e.target.value})}
                                    />
                                </div>
                            </div>

                            {!editingPersona && (
                                <>
                                    <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--bg-secondary)' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: '600', color: 'var(--text-main)' }}>
                                            <input 
                                                type="checkbox" 
                                                checked={createUser}
                                                onChange={(e) => setCreateUser(e.target.checked)}
                                                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                                            />
                                            Crear usuario automáticamente para esta persona
                                        </label>
                                    </div>

                                    {createUser && (
                                        <div style={{ marginTop: '1.5rem', animation: 'slideUp 0.3s ease-out' }}>
                                            <p style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                                Se autogenerará un nombre de usuario y la contraseña por defecto será su CI. Seleccione los roles:
                                            </p>
                                            <label className="input-label" style={{ marginBottom: '0.75rem', display: 'block' }}>Roles Asignados</label>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                                                {roles.map(role => (
                                                    <label key={role.id} style={{
                                                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                                                        padding: '0.5rem 1rem',
                                                        background: selectedRoles.includes(role.id) ? 'var(--primary-light)' : 'var(--surface)',
                                                        border: `1px solid ${selectedRoles.includes(role.id) ? 'var(--primary)' : 'var(--border-color)'}`,
                                                        borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'all 0.2s',
                                                        fontSize: '0.85rem', color: selectedRoles.includes(role.id) ? 'var(--primary)' : 'var(--text-main)'
                                                    }}>
                                                        <input 
                                                            type="checkbox" 
                                                            checked={selectedRoles.includes(role.id)}
                                                            onChange={(e) => {
                                                                if (e.target.checked) setSelectedRoles([...selectedRoles, role.id]);
                                                                else setSelectedRoles(selectedRoles.filter(id => id !== role.id));
                                                            }}
                                                            style={{ display: 'none' }}
                                                        />
                                                        <UserCircle size={16} /> {role.nombre}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" className="btn" onClick={() => setShowModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar Persona'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Search Bar */}
            <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ position: 'relative' }}>
                    <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre, apellido o CI..." 
                        className="text-input"
                        style={{ paddingLeft: '2.75rem', marginBottom: 0 }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Personas Table */}
            <div className="glass-panel" style={{ overflow: 'visible' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                        <tr>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Persona</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Identificación</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Contacto</th>
                            <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>Estado</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={{ padding: '3rem', textAlign: 'center' }}>Cargando personas...</td></tr>
                        ) : filteredPersonas.length === 0 ? (
                            <tr><td colSpan="5" style={{ padding: '3rem', textAlign: 'center' }}>No se encontraron resultados</td></tr>
                        ) : filteredPersonas.map(persona => (
                            <tr key={persona.id} style={{ borderBottom: '1px solid var(--bg-secondary)' }}>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{ 
                                            width: '40px', height: '40px', borderRadius: '12px', 
                                            background: 'var(--primary-light)', color: 'var(--primary-hover)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontWeight: '700'
                                        }}>
                                            {persona.nombres[0]}{persona.apellido_paterno[0]}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                {persona.nombres} {persona.apellido_paterno}
                                                {persona.usuario_persona && (
                                                    <span style={{ 
                                                        fontSize: '0.65rem', 
                                                        background: 'var(--primary)', 
                                                        color: 'white', 
                                                        padding: '1px 5px', 
                                                        borderRadius: '4px',
                                                        fontWeight: '400'
                                                    }}>
                                                        Login
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{persona.apellido_materno || ''}</div>
                                        </div>
                                    </div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                                        <Fingerprint size={14} color="var(--text-muted)" />
                                        {persona.cedula_identidad}
                                    </div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Mail size={12} /> {persona.correo}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Phone size={12} /> {persona.telefono_1}
                                        </div>
                                    </div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span className="tag-badge" style={{ 
                                        backgroundColor: persona.estado === 'Activo' ? 'var(--primary-light)' : '#fee2e2',
                                        color: persona.estado === 'Activo' ? 'var(--primary-hover)' : '#ef4444'
                                    }}>
                                        {persona.estado}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    {!isDirector && (
                                        <ActionMenu 
                                            status={persona.estado}
                                            onEdit={() => handleEditPersona(persona)}
                                            onToggleStatus={() => handleToggleStatus(persona)}
                                            onDelete={() => handleDeletePersona(persona)}
                                        />
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
