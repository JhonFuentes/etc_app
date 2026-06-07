import { useState, useEffect } from 'react';
import { teacherService } from '../../services/teacher.service';
import { Users, Search, Mail, Phone, BookOpen, UserCheck } from 'lucide-react';

export default function DocenteEstudiantes() {
    const [estudiantes, setEstudiantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchEstudiantes();
    }, []);

    const fetchEstudiantes = async () => {
        try {
            const data = await teacherService.getMisEstudiantes();
            setEstudiantes(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filtered = estudiantes.filter(est => 
        est.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
        est.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
        est.documento.includes(searchTerm)
    );

    if (loading) return <div className="loading-spinner">Cargando lista de estudiantes...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                        <Users size={24} color="var(--primary)" /> Mis Estudiantes
                    </h2>
                    <p style={{ color: 'var(--text-muted)' }}>Lista consolidada de todos los estudiantes inscritos en tus grupos.</p>
                </div>
                <div style={{ position: 'relative', width: '300px' }}>
                    <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre o documento..." 
                        className="text-input"
                        style={{ paddingLeft: '3rem' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
                {filtered.map(est => (
                    <div key={est.id} className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', transition: 'transform 0.2s' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{ 
                                width: '60px', 
                                height: '60px', 
                                borderRadius: '50%', 
                                background: 'var(--primary-light)', 
                                color: 'var(--primary)', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                fontSize: '1.5rem',
                                fontWeight: '700'
                            }}>
                                {est.nombres[0]}{est.apellidos[0]}
                            </div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                                    {est.nombres} {est.apellidos}
                                </h3>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <UserCheck size={14} /> CC: {est.documento}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px solid var(--bg-secondary)', paddingTop: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                <Mail size={16} /> {est.correo || 'Sin correo'}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                <Phone size={16} /> {est.telefono || 'Sin teléfono'}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                <BookOpen size={16} style={{ marginTop: '0.2rem' }} /> 
                                <div>
                                    <div style={{ fontWeight: '600', color: 'var(--text-main)', marginBottom: '0.25rem' }}>Grupos:</div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                                        {est.grupos.map(g => (
                                            <span key={g.id} style={{ 
                                                background: 'var(--bg-secondary)', 
                                                padding: '0.2rem 0.6rem', 
                                                borderRadius: '10px', 
                                                fontSize: '0.75rem',
                                                color: 'var(--primary)',
                                                fontWeight: '600'
                                            }}>
                                                {g.nombre}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filtered.length === 0 && (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No se encontraron estudiantes con ese criterio.
                </div>
            )}
        </div>
    );
}
