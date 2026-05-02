import { useState, useEffect } from 'react';
import { teacherService } from '../../services/teacher.service';
import { Calendar, Clock, MapPin, BookOpen } from 'lucide-react';

export default function DocenteHorario() {
    const [schedule, setSchedule] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

    useEffect(() => {
        fetchSchedule();
    }, []);

    const fetchSchedule = async () => {
        try {
            const groups = await teacherService.getMisGrupos();
            const organized = {};
            
            days.forEach(day => organized[day] = []);

            groups.forEach(group => {
                group.horarios?.forEach(h => {
                    if (organized[h.dia_semana]) {
                        organized[h.dia_semana].push({
                            ...h,
                            materia: group.materias?.[0]?.nombre || 'Sin nombre',
                            grupo: group.nombre,
                            aula: group.aulas?.[0]?.nombre || 'Por asignar'
                        });
                    }
                });
            });

            // Sort by start time
            days.forEach(day => {
                organized[day].sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));
            });

            setSchedule(organized);
        } catch (err) {
            setError("No se pudo cargar el horario");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading-spinner">Cargando horario...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                    <Calendar size={24} color="var(--primary)" /> Mi Horario Semanal
                </h2>
                <p style={{ color: 'var(--text-muted)' }}>Visualiza tus clases programadas para el periodo lectivo actual.</p>
            </div>

            {error && <div className="error-msg">{error}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {days.map(day => (
                    <div key={day} className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h3 style={{ 
                            fontSize: '1.1rem', 
                            color: 'var(--primary)', 
                            borderBottom: '2px solid var(--primary-light)', 
                            paddingBottom: '0.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            {day}
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>
                                {schedule[day]?.length || 0} clases
                            </span>
                        </h3>

                        {schedule[day]?.length === 0 ? (
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '1rem', fontStyle: 'italic' }}>
                                Sin clases programadas
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {schedule[day].map((item, idx) => (
                                    <div key={idx} style={{ 
                                        padding: '1rem', 
                                        background: 'var(--primary-light)', 
                                        borderRadius: 'var(--radius-md)',
                                        borderLeft: '4px solid var(--primary)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '0.5rem'
                                    }}>
                                        <div style={{ fontWeight: '700', color: 'var(--text-main)', fontSize: '1rem' }}>
                                            {item.materia}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                            <Clock size={14} /> {item.hora_inicio.substring(0, 5)} - {item.hora_fin.substring(0, 5)}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                            <BookOpen size={14} /> Grupo: {item.grupo}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                            <MapPin size={14} /> Aula: {item.aula}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
