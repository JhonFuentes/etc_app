import { useState, useEffect } from 'react';
import { studentService } from '../../services/student.service';
import { Clock, Calendar as CalendarIcon, MapPin } from 'lucide-react';

export default function EstudianteHorario() {
    const [horarioSemanal, setHorarioSemanal] = useState({});
    const [loading, setLoading] = useState(true);

    const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await studentService.getHistorial();
                // Filtrar solo los grupos en curso
                const gruposActivos = data.filter(h => h.grupo?.estado !== 'Finalizado' && h.estado_inscripcion === 'Cursando');
                
                const schedule = {};
                diasSemana.forEach(dia => { schedule[dia] = []; });

                gruposActivos.forEach(insc => {
                    const materia = insc.grupo?.materias?.[0]?.nombre || 'Materia';
                    const modulo = insc.grupo?.modulo?.nombre || '';
                    
                    const aulaName = insc.grupo?.aulas?.[0]?.nombre || 'Sin aula asignada';

                    insc.grupo?.horarios?.forEach(h => {
                        if (schedule[h.dia_semana]) {
                            schedule[h.dia_semana].push({
                                materia,
                                modulo,
                                inicio: h.hora_inicio,
                                fin: h.hora_fin,
                                grupo: insc.grupo?.nombre,
                                aula: aulaName
                            });
                        }
                    });
                });

                // Ordenar por hora de inicio
                Object.keys(schedule).forEach(dia => {
                    schedule[dia].sort((a, b) => a.inicio.localeCompare(b.inicio));
                });

                setHorarioSemanal(schedule);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div style={{ padding: '2rem' }}>Cargando tu horario...</div>;

    const hasClasses = Object.values(horarioSemanal).some(dia => dia.length > 0);

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CalendarIcon size={24} color="var(--primary)" /> Mi Horario Semanal
            </h2>

            {!hasClasses ? (
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No tienes clases programadas actualmente.
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {diasSemana.map(dia => {
                        const clases = horarioSemanal[dia];
                        if (!clases || clases.length === 0) return null;

                        return (
                            <div key={dia} className="glass-panel" style={{ overflow: 'hidden' }}>
                                <div style={{ background: 'var(--primary)', color: 'white', padding: '0.75rem 1.5rem', fontWeight: '600' }}>
                                    {dia}
                                </div>
                                <div style={{ padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {clases.map((clase, idx) => (
                                        <div key={idx} style={{ paddingBottom: idx !== clases.length - 1 ? '1rem' : '0', borderBottom: idx !== clases.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                                            <div style={{ fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.25rem' }}>{clase.materia}</div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                                <Clock size={14} /> {clase.inicio.slice(0,5)} - {clase.fin.slice(0,5)}
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '500' }}>
                                                Grupo: {clase.grupo} | {clase.modulo}
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                                                <MapPin size={14} /> Aula: {clase.aula}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
