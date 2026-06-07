import { useState, useEffect, useRef } from 'react';
import { adminService } from '../../../services/admin.service';
import { Book, Plus, Search, Star, Upload, Download } from 'lucide-react';
import ActionMenu from '../../../components/common/ActionMenu';
import * as XLSX from 'xlsx';

export default function Materias() {
    const [materias, setMaterias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedMateria, setSelectedMateria] = useState(null);
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef(null);

    const [newMateria, setNewMateria] = useState({ codigo: '', nombre: '', creditos: 4 });

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await adminService.getMaterias();
            setMaterias(data);
        } catch (error) {
            console.error('Error fetching materias:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateMateria = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.createMateria({
                codigo: newMateria.codigo || null,
                nombre: newMateria.nombre,
                creditos: parseInt(newMateria.creditos) || 4
            });
            alert('Materia creada exitosamente');
            setShowModal(false);
            setNewMateria({ codigo: '', nombre: '', creditos: 4 });
            fetchData();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDownloadTemplate = () => {
        const data = [
            { codigo: "MAT-101", materia: "Matemáticas I", creditos: 4, carrera: "Ingeniería de Sistemas", semestre: 1 },
            { codigo: "PRG-101", materia: "Programación Básica", creditos: 5, carrera: "Ingeniería de Sistemas", semestre: 1 },
            { codigo: "BDD-201", materia: "Bases de Datos", creditos: 4, carrera: "Ingeniería de Sistemas", semestre: 3 }
        ];
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Plantilla Materias");
        XLSX.writeFile(wb, "plantilla_materias.xlsx");
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                setSaving(true);
                const data = new Uint8Array(event.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const rows = XLSX.utils.sheet_to_json(worksheet);

                const materiasArray = rows.map(row => ({
                    codigo: row.codigo ? String(row.codigo).trim().substring(0, 7) : null,
                    nombre: row.materia ? String(row.materia).trim() : '',
                    creditos: row.creditos ? parseInt(row.creditos) : 4,
                    carrera: row.carrera ? String(row.carrera).trim() : null,
                    semestre: row.semestre ? parseInt(row.semestre) : null
                })).filter(m => m.nombre !== '');

                if (materiasArray.length === 0) {
                    alert('No se encontraron datos válidos en el archivo.');
                    return;
                }

                await adminService.createMateriasBulk(materiasArray);
                alert(`${materiasArray.length} materias importadas exitosamente.`);
                fetchData();
            } catch (error) {
                alert('Error al importar archivo: ' + error.message);
            } finally {
                setSaving(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        };
        reader.readAsArrayBuffer(file);
    };

    const handleUpdateMateria = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await adminService.updateMateria(selectedMateria.id, {
                codigo: selectedMateria.codigo || null,
                nombre: selectedMateria.nombre,
                creditos: parseInt(selectedMateria.creditos) || 4
            });
            alert('Materia actualizada exitosamente');
            setShowEditModal(false);
            fetchData();
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async (materia) => {
        const currentStatus = (materia.estado || 'Activo').toString().trim().toLowerCase();
        const newStatus = currentStatus === 'activo' ? 'Inactivo' : 'Activo';
        try {
            await adminService.updateMateria(materia.id, { estado: newStatus });
            fetchData();
        } catch (error) {
            alert('Error al cambiar estado: ' + error.message);
        }
    };

    const handleDeleteMateria = async (materia) => {
        if (!confirm(`¿Eliminar materia ${materia.nombre}?`)) return;
        try {
            await adminService.deleteMateria(materia.id);
            fetchData();
        } catch (error) {
            alert('Error al eliminar: ' + error.message);
        }
    };

    const filteredMaterias = materias.filter(m => 
        m.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Banco de Materias</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Catálogo general de asignaturas y créditos académicos</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button 
                        className="btn" 
                        onClick={handleDownloadTemplate}
                        style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-color)', color: 'var(--primary)', padding: '0.5rem' }}
                        title="Descargar plantilla de ejemplo"
                    >
                        <Download size={18} />
                    </button>
                    <input 
                        type="file" 
                        accept=".xlsx, .xls" 
                        style={{ display: 'none' }} 
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                    />
                    <button 
                        className="btn" 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={saving}
                        style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-color)' }}
                    >
                        <Upload size={18} /> {saving ? 'Importando...' : 'Importar Excel'}
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={18} /> Nueva Materia
                    </button>
                </div>
            </div>

            {/* Modal Nueva Materia */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '450px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Nueva Materia</h3>
                        <form onSubmit={handleCreateMateria}>
                            <div className="input-group">
                                <label className="input-label">Código</label>
                                <input 
                                    type="text" className="text-input" placeholder="Ej: MAT-101" maxLength="7"
                                    value={newMateria.codigo}
                                    onChange={(e) => setNewMateria({...newMateria, codigo: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Nombre de la Asignatura</label>
                                <input 
                                    type="text" className="text-input" required placeholder="Ej: Bases de Datos I"
                                    value={newMateria.nombre}
                                    onChange={(e) => setNewMateria({...newMateria, nombre: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Número de Créditos</label>
                                <input 
                                    type="number" className="text-input" required min="1" max="10"
                                    value={newMateria.creditos}
                                    onChange={(e) => setNewMateria({...newMateria, creditos: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowModal(false)} style={{ background: 'var(--bg-secondary)' }}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Crear Materia'}</button>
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
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '450px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>Modificar Materia</h3>
                        <form onSubmit={handleUpdateMateria}>
                            <div className="input-group">
                                <label className="input-label">Código</label>
                                <input 
                                    type="text" className="text-input" maxLength="7"
                                    value={selectedMateria?.codigo || ''}
                                    onChange={(e) => setSelectedMateria({...selectedMateria, codigo: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Nombre de la Asignatura</label>
                                <input 
                                    type="text" className="text-input" required
                                    value={selectedMateria?.nombre || ''}
                                    onChange={(e) => setSelectedMateria({...selectedMateria, nombre: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Número de Créditos</label>
                                <input 
                                    type="number" className="text-input" required min="1" max="10"
                                    value={selectedMateria?.creditos || ''}
                                    onChange={(e) => setSelectedMateria({...selectedMateria, creditos: e.target.value})}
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

            <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
                <div style={{ position: 'relative' }}>
                    <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                        type="text" 
                        placeholder="Buscar materia..." 
                        className="text-input"
                        style={{ paddingLeft: '2.75rem', marginBottom: 0 }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <div>Cargando materias...</div>
                ) : filteredMaterias.map(materia => (
                    <div key={materia.id} className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', borderLeft: '4px solid var(--primary)' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                            <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '8px' }}>
                                <Book size={20} color="var(--text-main)" />
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.25rem' }}>{materia.nombre}</h3>
                                        {materia.codigo && <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600', marginBottom: '0.5rem' }}>{materia.codigo}</div>}
                                    </div>
                                    <ActionMenu 
                                        status={materia.estado}
                                        onEdit={() => { setSelectedMateria(materia); setShowEditModal(true); }}
                                        onToggleStatus={() => handleToggleStatus(materia)}
                                        onDelete={() => handleDeleteMateria(materia)}
                                    />
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    <Star size={14} color="#f59e0b" /> {materia.creditos} Créditos
                                </div>
                                {materia.carrera_links && materia.carrera_links.length > 0 && (
                                    <div style={{ marginTop: '0.75rem' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            {materia.carrera_links.map((link, idx) => (
                                                <div key={idx} style={{ 
                                                    fontSize: '0.7rem', 
                                                    background: 'var(--bg-color)', 
                                                    padding: '4px 8px', 
                                                    borderRadius: '6px', 
                                                    border: '1px solid var(--border-color)',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center'
                                                }}>
                                                    <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{link.carrera?.nombre}</span>
                                                    <span style={{ background: 'var(--primary)', color: 'white', padding: '1px 5px', borderRadius: '4px', fontSize: '0.6rem' }}>
                                                        Sem. {link.semestre_o_nivel}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                            <span className="tag-badge" style={{ 
                                backgroundColor: materia.estado === 'Activo' ? 'var(--primary-light)' : '#fee2e2',
                                color: materia.estado === 'Activo' ? 'var(--primary-hover)' : '#ef4444',
                                fontSize: '0.65rem' 
                            }}>{materia.estado}</span>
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
