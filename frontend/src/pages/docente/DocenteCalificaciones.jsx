import { useState, useEffect } from 'react';
import { teacherService } from '../../services/teacher.service';
import { ClipboardList, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DocenteCalificaciones() {
    const [grupos, setGrupos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        teacherService.getMisGrupos()
            .then(data => setGrupos(data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="loading-spinner">Cargando grupos...</div>;

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                    <ClipboardList color="var(--primary)" size={24} /> Registro de Calificaciones
                </h2>
                <p style={{ color: 'var(--text-muted)' }}>Selecciona un grupo para gestionar las notas y cortes evaluativos.</p>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {grupos.map(grupo => (
                    <div key={grupo.id} className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)', backgroundColor: 'var(--surface)' }}>
                        <h4 style={{ fontWeight: '700', marginBottom: '0.5rem', color: 'var(--text-main)' }}>{grupo.nombre}</h4>
                        <p style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: '600', marginBottom: '1.5rem' }}>
                            {grupo.materias?.[0]?.nombre}
                        </p>
                        <Link to={`/dashboard/docente/grupos/${grupo.id}`} state={{ tab: 'notas' }} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                            Ir a Calificaciones <ArrowRight size={16} />
                        </Link>
                    </div>
                ))}
            </div>

            {grupos.length === 0 && (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No tienes grupos asignados actualmente.
                </div>
            )}
            
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </div>
    );
}
