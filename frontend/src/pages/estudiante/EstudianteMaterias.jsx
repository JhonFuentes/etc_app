import { useState, useEffect } from 'react';
import { studentService } from '../../services/student.service';
import { BookOpen, Calendar, Clock, MapPin } from 'lucide-react';

export default function EstudianteMaterias() {
    const [historial, setHistorial] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await studentService.getHistorial();
                setHistorial(data.filter(h => h.grupo?.estado !== 'Finalizado'));
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div style={{ padding: '2rem' }}>Cargando tus materias...</div>;

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>Mis Materias Actuales</h2>
            
            {historial.length === 0 ? (
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No estás inscrito en ninguna materia actualmente.
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {historial.map(insc => (
                        <div key={insc.id} className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div>
                                    <h4 style={{ fontWeight: '700', fontSize: '1.1rem' }}>{insc.grupo?.materias?.[0]?.nombre}</h4>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Grupo: {insc.grupo?.nombre}</p>
                                </div>
                                <span className="tag-badge">{insc.estado_inscripcion}</span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Calendar size={16} color="var(--primary)" />
                                    <span>Módulo: {insc.grupo?.modulo?.nombre}</span>
                                </div>
                                {insc.grupo?.horarios?.map((h, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Clock size={16} color="var(--primary)" />
                                        <span>{h.dia_semana}: {h.hora_inicio} - {h.hora_fin}</span>
                                    </div>
                                ))}
                                {insc.grupo?.docentes?.map((d, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <BookOpen size={16} color="var(--primary)" />
                                        <span>Docente: {d.nombres} {d.apellido_paterno}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
