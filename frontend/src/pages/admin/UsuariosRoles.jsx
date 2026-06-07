import { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import { Users, Shield, UserPlus, Search, Mail, Phone, BadgeCheck, MoreHorizontal, FileSpreadsheet, Download } from 'lucide-react';
import ActionMenu from '../../components/common/ActionMenu';
import * as XLSX from 'xlsx';

export default function UsuariosRoles() {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [personas, setPersonas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(12);
    const [total, setTotal] = useState(0);
    const [showModal, setShowModal] = useState(false);
    const [showRolesModal, setShowRolesModal] = useState(false);
    const [newPersona, setNewPersona] = useState({
        nombres: '',
        apellido_paterno: '',
        apellido_materno: '',
        cedula_identidad: '',
        correo: '',
        fecha_nacimiento: '',
        telefono_1: '',
        telefono_2: ''
    });
    const [editUserData, setEditUserData] = useState({
        username: '',
        password: ''
    });
    const [editingUser, setEditingUser] = useState(null);
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [selectedPersonaId, setSelectedPersonaId] = useState('');
    const [saving, setSaving] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const skip = (page - 1) * limit;
            const [usersRes, rolesData, personasData] = await Promise.all([
                adminService.getUsers(skip, limit),
                adminService.getRoles(),
                adminService.getPersonas()
            ]);
            setUsers(usersRes.items || []);
            setTotal(usersRes.total || 0);
            setRoles(rolesData || []);
            setPersonas(personasData || []);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [page, limit]);

    const handleSavePersona = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingUser) {
                const updatePayload = {
                    username: editUserData.username,
                    roles: selectedRoles
                };
                if (editUserData.password) {
                    updatePayload.password = editUserData.password;
                }
                await adminService.updateUser(editingUser.id, updatePayload);
            } else {
                if (!selectedPersonaId) throw new Error("Debe seleccionar una persona");
                await adminService.createUserFromPersona(selectedPersonaId, selectedRoles);
            }
            setShowModal(false);
            setEditingUser(null);
            setNewPersona({
                nombres: '',
                apellido_paterno: '',
                apellido_materno: '',
                cedula_identidad: '',
                correo: '',
                fecha_nacimiento: '',
                telefono_1: '',
                telefono_2: ''
            });
            setSelectedRoles([]);
            setSelectedPersonaId('');
            fetchData();
        } catch (error) {
            alert('Error al guardar: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setEditUserData({
            username: user.username || '',
            password: ''
        });
        setSelectedRoles(user.roles?.map(r => r.id) || []);
        setShowModal(true);
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('¿Está seguro de eliminar este usuario?')) return;
        try {
            await adminService.deleteUser(userId);
            if (users.length === 1 && page > 1) {
                setPage(page - 1);
            } else {
                fetchData();
            }
        } catch (error) {
            alert('Error al eliminar usuario: ' + error.message);
        }
    };

    const handleToggleStatus = async (user) => {
        try {
            const newStatus = user.estado === 'Activo' ? 'Inactivo' : 'Activo';
            await adminService.updateUser(user.id, { estado: newStatus });
            fetchData();
        } catch (error) {
            alert('Error al cambiar estado: ' + error.message);
        }
    };

    const handleDownloadTemplate = () => {
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet([{
            nombres: "Juan",
            apellido_paterno: "Perez",
            apellido_materno: "Silva",
            cedula_identidad: "12345678",
            correo: "juan@example.com",
            fecha_nacimiento: "2000-01-15",
            telefono_1: "70012345",
            telefono_2: "",
            username: "jperez123",
            password: "mipasswordseguro",
            rol: "Estudiante"
        }]);
        XLSX.utils.book_append_sheet(wb, ws, "Usuarios");
        XLSX.writeFile(wb, "Plantilla_Usuarios.xlsx");
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setLoading(true);
        const reader = new FileReader();
        reader.onload = async (evt) => {
            try {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);
                
                if (data.length === 0) {
                    alert("El archivo está vacío");
                    return;
                }

                // Add create_user flag to all rows so that backend autogenerates User for Persona
                // Also ensure numbers from Excel are treated as strings
                const formattedData = data.map(row => ({
                    ...row,
                    cedula_identidad: row.cedula_identidad ? String(row.cedula_identidad) : '',
                    telefono_1: row.telefono_1 ? String(row.telefono_1) : '',
                    telefono_2: row.telefono_2 ? String(row.telefono_2) : '',
                    create_user: true
                }));

                const result = await adminService.createPersonasBulk(formattedData);
                let msj = `Importación completada:\n✅ Creados: ${result.creados}\n⚠️ Omitidos (Duplicados): ${result.omitidos}`;
                if (result.detalles && result.detalles.length > 0) {
                    msj += `\n\nDetalles:\n${result.detalles.slice(0,5).join('\n')}${result.detalles.length > 5 ? '\n...' : ''}`;
                }
                alert(msj);
                fetchData();
            } catch (error) {
                alert("Error procesando Excel: " + error.message);
            } finally {
                setLoading(false);
                e.target.value = ''; // Reset
            }
        };
        reader.readAsBinaryString(file);
    };

    const filteredUsers = users.filter(user => 
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.persona?.nombres?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.persona?.apellido_paterno?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ animation: 'slideUp 0.4s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Usuarios y Accesos</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Control de personal, roles y permisos del sistema</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button className="btn" onClick={handleDownloadTemplate} style={{ background: 'var(--surface)', border: '1px solid var(--border-color)', color: 'var(--text-main)' }} title="Descargar Plantilla">
                        <Download size={18} /> Plantilla
                    </button>
                    <label className="btn" style={{ background: 'var(--surface)', border: '1px solid var(--border-color)', color: 'var(--text-main)', cursor: 'pointer', margin: 0 }} title="Importar Excel">
                        <FileSpreadsheet size={18} /> Importar
                        <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} style={{ display: 'none' }} />
                    </label>
                    <button className="btn" onClick={() => setShowRolesModal(true)} style={{ background: 'var(--surface)', border: '1px solid var(--border-color)', color: 'var(--text-main)' }}>
                        <Shield size={18} /> Ver Roles
                    </button>
                    <button className="btn btn-primary" onClick={() => {
                        setEditingUser(null);
                        setNewPersona({
                            nombres: '',
                            apellido_paterno: '',
                            apellido_materno: '',
                            cedula_identidad: '',
                            correo: '',
                            fecha_nacimiento: '',
                            telefono_1: '',
                            telefono_2: ''
                        });
                        setSelectedRoles([]);
                        setSelectedPersonaId('');
                        setShowModal(true);
                    }}>
                        <UserPlus size={18} /> Nuevo Usuario
                    </button>
                </div>
            </div>

            {/* Modal de Nuevo Usuario */}
            {showModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ 
                        width: '90%', 
                        maxWidth: '600px', 
                        padding: '2rem', 
                        backgroundColor: 'var(--surface)',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>
                            {editingUser ? 'Editar Usuario' : 'Crear Usuario'}
                        </h3>
                        {!editingUser && (
                            <p style={{ marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                Seleccione una persona existente para crearle un usuario en el sistema.
                            </p>
                        )}
                        
                        <form onSubmit={handleSavePersona}>
                            {!editingUser ? (
                                <div className="input-group">
                                    <label className="input-label">Seleccionar Persona</label>
                                    <select 
                                        className="text-input" 
                                        value={selectedPersonaId}
                                        onChange={(e) => setSelectedPersonaId(e.target.value)}
                                        required
                                    >
                                        <option value="">-- Seleccione una persona sin usuario --</option>
                                        {personas.filter(p => !users.some(u => u.persona?.id === p.id)).map(p => (
                                            <option key={p.id} value={p.id}>
                                                {p.nombres} {p.apellido_paterno} ({p.cedula_identidad})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                                    <div className="input-group">
                                        <label className="input-label">Nombre de Usuario</label>
                                        <input 
                                            type="text" 
                                            className="text-input" 
                                            value={editUserData.username}
                                            onChange={(e) => setEditUserData({...editUserData, username: e.target.value})}
                                            required 
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Nueva Contraseña (Dejar en blanco para no cambiar)</label>
                                        <input 
                                            type="password" 
                                            className="text-input" 
                                            value={editUserData.password}
                                            onChange={(e) => setEditUserData({...editUserData, password: e.target.value})}
                                        />
                                    </div>
                                </div>
                            )}

                            <div style={{ marginTop: '1.5rem' }}>
                                    <label className="input-label" style={{ marginBottom: '0.75rem', display: 'block' }}>Roles Asignados</label>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                                        {roles.map(role => (
                                            <label key={role.id} style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.5rem',
                                                padding: '0.5rem 1rem',
                                                background: selectedRoles.includes(role.id) ? 'var(--primary-light)' : 'var(--surface)',
                                                border: `1px solid ${selectedRoles.includes(role.id) ? 'var(--primary)' : 'var(--border-color)'}`,
                                                borderRadius: 'var(--radius-sm)',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                                fontSize: '0.85rem',
                                                color: selectedRoles.includes(role.id) ? 'var(--primary)' : 'var(--text-main)'
                                            }}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={selectedRoles.includes(role.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedRoles([...selectedRoles, role.id]);
                                                        } else {
                                                            setSelectedRoles(selectedRoles.filter(id => id !== role.id));
                                                        }
                                                    }}
                                                    style={{ display: 'none' }}
                                                />
                                                <BadgeCheck size={16} /> {role.nombre}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                                <button 
                                    type="button" 
                                    className="btn" 
                                    onClick={() => setShowModal(false)}
                                    style={{ background: 'var(--bg-secondary)' }}
                                >
                                    Cancelar
                                </button>
                                <button 
                                    type="submit" 
                                    className="btn btn-primary"
                                    disabled={saving}
                                >
                                    {saving ? 'Guardando...' : (editingUser ? 'Actualizar Usuario' : 'Crear Usuario')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Ver Roles */}
            {showRolesModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ 
                        width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)',
                        maxHeight: '90vh', overflowY: 'auto'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Shield size={20} color="var(--primary)" /> Roles del Sistema
                            </h3>
                            <button onClick={() => setShowRolesModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: 'var(--text-muted)' }}>&times;</button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {roles.map(role => (
                                <div key={role.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <BadgeCheck size={18} color="var(--primary)" />
                                        <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{role.nombre}</span>
                                    </div>
                                    <span className="tag-badge" style={{ backgroundColor: role.estado === 'Activo' ? 'var(--primary-light)' : '#fee2e2', color: role.estado === 'Activo' ? 'var(--primary-hover)' : '#ef4444' }}>
                                        {role.estado}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                            <button className="btn btn-primary" onClick={() => setShowRolesModal(false)}>Cerrar</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Stats Summary */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>TOTAL USUARIOS</div>
                    <div style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--primary-hover)' }}>{users.length}</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>ROLES ACTIVOS</div>
                    <div style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-main)' }}>{roles.length}</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>PERSONAL ACTIVO</div>
                    <div style={{ fontSize: '1.75rem', fontWeight: '700', color: '#3b82f6' }}>{users.filter(u => u.estado === 'Activo').length}</div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ position: 'relative' }}>
                    <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre, apellido o usuario..." 
                        className="text-input"
                        style={{ paddingLeft: '2.75rem', marginBottom: 0 }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Users Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem' }}>Cargando usuarios...</div>
                ) : filteredUsers.length === 0 ? (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem' }}>No se encontraron usuarios</div>
                ) : filteredUsers.map(user => (
                    <div key={user.id} className="glass-panel user-card" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', position: 'relative' }}>
                        <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
                            <ActionMenu 
                                status={user.estado}
                                onEdit={() => handleEditUser(user)}
                                onDelete={() => handleDeleteUser(user.id)}
                                onToggleStatus={() => handleToggleStatus(user)}
                            />
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                            <div style={{ 
                                width: '64px', 
                                height: '64px', 
                                borderRadius: '18px', 
                                background: 'linear-gradient(135deg, var(--primary) 0%, #a3e635 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'var(--surface)',
                                position: 'relative',
                                boxShadow: '0 4px 12px rgba(132, 204, 22, 0.2)'
                            }}>
                                <span style={{ fontWeight: '700', fontSize: '1.25rem' }}>
                                    {user.persona?.nombres?.[0]}{user.persona?.apellido_paterno?.[0]}
                                </span>
                                <div style={{ 
                                    position: 'absolute', 
                                    bottom: '-4px', 
                                    right: '-4px', 
                                    background: 'var(--surface)', 
                                    borderRadius: '50%', 
                                    padding: '4px',
                                    display: 'flex',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                                }}>
                                    <Users size={14} color="var(--primary-hover)" />
                                </div>
                            </div>
                            <div>
                                <div style={{ fontWeight: '700', fontSize: '1.15rem', color: 'var(--text-main)' }}>
                                    {user.persona?.nombres} {user.persona?.apellido_paterno}
                                </div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <BadgeCheck size={14} color="var(--primary)" /> @{user.username}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem', padding: '1rem', background: 'var(--bg-color)', borderRadius: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                <Mail size={16} color="var(--primary-hover)" /> 
                                <span style={{ fontWeight: '500' }}>{user.persona?.correo}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                <Phone size={16} color="var(--primary-hover)" /> 
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{ fontWeight: '500' }}>{user.persona?.telefono_1}</span>
                                    {user.persona?.telefono_2 && (
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.persona?.telefono_2} (Alt.)</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '1rem', borderTop: '1px solid var(--bg-secondary)' }}>
                            {user.roles?.map(role => (
                                <span key={role.id} className="tag-badge" style={{ fontSize: '0.7rem' }}>
                                    <BadgeCheck size={12} style={{ marginRight: '0.25rem' }} />
                                    {role.nombre}
                                </span>
                            ))}
                            <span style={{ 
                                marginLeft: 'auto', 
                                fontSize: '0.75rem', 
                                fontWeight: '700',
                                color: user.estado === 'Activo' ? '#22c55e' : '#ef4444'
                            }}>
                                ● {user.estado}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination Controls */}
            {!loading && total > limit && (
                <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    gap: '1rem', 
                    marginTop: '2.5rem',
                    padding: '1rem',
                    background: 'var(--surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)'
                }}>
                    <button 
                        className="btn" 
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        style={{ background: page === 1 ? 'var(--bg-secondary)' : 'var(--surface)' }}
                    >
                        Anterior
                    </button>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                        Página {page} de {Math.ceil(total / limit)}
                    </span>
                    <button 
                        className="btn" 
                        onClick={() => setPage(p => p + 1)}
                        disabled={page * limit >= total}
                        style={{ background: page * limit >= total ? 'var(--bg-secondary)' : 'var(--surface)' }}
                    >
                        Siguiente
                    </button>
                </div>
            )}

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .user-card {
                    transition: var(--transition);
                }
                .user-card:hover {
                    transform: translateY(-4px);
                    box-shadow: var(--shadow-lg);
                    border-color: var(--primary);
                }
            `}</style>
        </div>
    );
}

