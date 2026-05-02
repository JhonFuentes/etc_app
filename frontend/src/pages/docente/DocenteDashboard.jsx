import { useState, useEffect } from 'react';
import { teacherService } from '../../services/teacher.service';
import { BookOpen, Users, Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DocenteDashboard() {
    const [stats, setStats] = useState({
        gruposCount: 0,
        proximasClases: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const grupos = await teacherService.getMisGrupos();
                setStats({
                    gruposCount: grupos.length,
                    grupos: grupos
                });
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div>Cargando panel de docente...</div>;

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Panel del Docente</h2>
                <p style={{ color: 'var(--text-muted)' }}>Bienvenido. Aquí puedes gestionar tus clases, notas y asistencia.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'var(--primary-light)', padding: '0.75rem', borderRadius: '12px' }}>
                        <BookOpen size={24} color="var(--primary)" />
                    </div>
                    <div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stats.gruposCount}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Grupos Asignados</div>
                    </div>
                </div>
            </div>

            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.25rem' }}>Mis Grupos Actuales</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {stats.grupos?.map(grupo => (
                    <div key={grupo.id} className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
                        <h4 style={{ fontWeight: '700', marginBottom: '0.5rem' }}>{grupo.nombre}</h4>
                        <p style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: '600', marginBottom: '1rem' }}>
                            {grupo.materias?.[0]?.nombre}
                        </p>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Users size={14} /> {grupo.cupo_maximo} estudiantes
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Calendar size={14} /> {grupo.modulo?.nombre}
                            </div>
                        </div>

                        <Link to={`/dashboard/docente/grupos/${grupo.id}`} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                            Gestionar Grupo <ArrowRight size={16} />
                        </Link>
                    </div>
                ))}
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
