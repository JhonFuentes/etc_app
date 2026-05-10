import { useState, useEffect } from 'react';
import { LayoutDashboard, Users, BookOpen, GraduationCap, MapPin, Calendar } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { teacherService } from '../../services/teacher.service';

export default function DashboardInicio({ roleName }) {
    const [metrics, setMetrics] = useState({
        estudiantes: 0,
        docentes: 0,
        gruposActivos: 0,
        carreras: 0,
        sedes: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (roleName === 'Administrador' || roleName === 'Director' || roleName === 'Docente' || roleName === 'Estudiante') {
            fetchMetrics();
        } else {
            setLoading(false);
        }
    }, [roleName]);

    const fetchMetrics = async () => {
        try {
            if (roleName === 'Docente') {
                const [groups, students] = await Promise.all([
                    teacherService.getMisGrupos(),
                    teacherService.getMisEstudiantes()
                ]);
                setMetrics({
                    estudiantes: students.length,
                    docentes: 0,
                    gruposActivos: groups.length,
                    carreras: 0,
                    sedes: 0
                });
            } else if (roleName === 'Estudiante') {
                // To avoid circular dependency with studentService inside components, we can fetch from it dynamically or just import
                const { studentService } = await import('../../services/student.service');
                const historial = await studentService.getHistorial();
                const cursando = historial.filter(h => h.grupo?.estado !== 'Finalizado' && h.estado_inscripcion === 'Cursando');
                setMetrics({
                    estudiantes: 0,
                    docentes: 0,
                    gruposActivos: cursando.length,
                    carreras: historial.length, // use carreras to store total history
                    sedes: 0
                });
            } else {
                const [usersRes, grupos, carreras, sedes] = await Promise.all([
                    adminService.getUsers(0, 1000), // Usar un límite alto para métricas
                    adminService.getGrupos(),
                    adminService.getCarreras(),
                    adminService.getSedes()
                ]);

                const users = usersRes.items || [];

                let studentCount = 0;
                let teacherCount = 0;
                users.forEach(user => {
                    if (user.roles?.some(r => r.nombre === 'Estudiante')) studentCount++;
                    if (user.roles?.some(r => r.nombre === 'Docente')) teacherCount++;
                });

                setMetrics({
                    estudiantes: studentCount,
                    docentes: teacherCount,
                    gruposActivos: grupos.filter(g => g.estado === 'Activo' || g.estado === 'En Curso').length,
                    carreras: carreras.length,
                    sedes: sedes.length
                });
            }
        } catch (error) {
            console.error("Error al obtener métricas", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', gridColumn: '1 / -1' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <LayoutDashboard size={20} color="var(--primary)" /> 
                    Resumen General
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    Has ingresado como <strong>{roleName}</strong>. Tu vista y accesos están adaptados automáticamente a tus responsabilidades. 
                </p>
            </div>

            {(roleName === 'Administrador' || roleName === 'Director') && (
                <>
                    <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', borderLeft: '4px solid var(--primary)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Estudiantes Totales</h3>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-main)' }}>
                                    {loading ? '...' : metrics.estudiantes}
                                </div>
                            </div>
                            <GraduationCap size={40} color="var(--primary-light)" style={{ opacity: 0.5 }} />
                        </div>
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', borderLeft: '4px solid #3b82f6' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Docentes Registrados</h3>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-main)' }}>
                                    {loading ? '...' : metrics.docentes}
                                </div>
                            </div>
                            <Users size={40} color="#bfdbfe" style={{ opacity: 0.5 }} />
                        </div>
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', borderLeft: '4px solid #10b981' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Grupos Activos</h3>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-main)' }}>
                                    {loading ? '...' : metrics.gruposActivos}
                                </div>
                            </div>
                            <BookOpen size={40} color="#a7f3d0" style={{ opacity: 0.5 }} />
                        </div>
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', borderLeft: '4px solid #f59e0b' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Sedes Activas</h3>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-main)' }}>
                                    {loading ? '...' : metrics.sedes}
                                </div>
                            </div>
                            <MapPin size={40} color="#fde68a" style={{ opacity: 0.5 }} />
                        </div>
                    </div>
                </>
            )}

            {roleName === 'Docente' && (
                <>
                    <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', borderLeft: '4px solid #3b82f6' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Mis Grupos</h3>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-main)' }}>
                                    {loading ? '...' : metrics.gruposActivos}
                                </div>
                            </div>
                            <BookOpen size={40} color="#bfdbfe" style={{ opacity: 0.5 }} />
                        </div>
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', borderLeft: '4px solid #10b981' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Estudiantes a Cargo</h3>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-main)' }}>
                                    {loading ? '...' : metrics.estudiantes}
                                </div>
                            </div>
                            <Users size={40} color="#a7f3d0" style={{ opacity: 0.5 }} />
                        </div>
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', gridColumn: '1 / -1' }}>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Siguiente Clase</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                            <div style={{ padding: '1rem', background: 'var(--primary-light)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <Calendar size={24} color="var(--primary)" />
                                <div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Hoy</div>
                                    <div style={{ fontWeight: '700', color: 'var(--text-main)' }}>Verifica tu horario semanal</div>
                                </div>
                            </div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                Recuerda registrar la asistencia y las calificaciones de tus estudiantes a tiempo.
                            </p>
                        </div>
                    </div>
                </>
            )}

            {roleName === 'Estudiante' && (
                <>
                    <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', borderLeft: '4px solid #3b82f6' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Materias Cursando</h3>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-main)' }}>
                                    {loading ? '...' : metrics.gruposActivos}
                                </div>
                            </div>
                            <BookOpen size={40} color="#bfdbfe" style={{ opacity: 0.5 }} />
                        </div>
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', borderLeft: '4px solid #10b981' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Total Historial</h3>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-main)' }}>
                                    {loading ? '...' : metrics.carreras}
                                </div>
                            </div>
                            <GraduationCap size={40} color="#a7f3d0" style={{ opacity: 0.5 }} />
                        </div>
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem', backgroundColor: 'var(--surface)', gridColumn: '1 / -1' }}>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Próximas Actividades</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                            <div style={{ padding: '1rem', background: 'var(--primary-light)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <Calendar size={24} color="var(--primary)" />
                                <div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Semanal</div>
                                    <div style={{ fontWeight: '700', color: 'var(--text-main)' }}>Revisa tu horario de clases</div>
                                </div>
                            </div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                Te deseamos el mejor de los éxitos en tu avance académico.
                            </p>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
