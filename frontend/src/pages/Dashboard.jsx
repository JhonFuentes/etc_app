
import { useAuth } from '../hooks/useAuth';
import { LayoutDashboard } from 'lucide-react';
import Sidebar from '../components/layout/sidebar/Sidebar';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardInicio from '../components/dashboard/DashboardInicio';
import ThemeToggle from '../components/common/ThemeToggle';

// Admin Pages
import UsuariosRoles from './admin/UsuariosRoles';
import SedesAulas from './admin/SedesAulas';
import GlobalConfig from './admin/GlobalConfig';
import Personas from './admin/Personas';
import EstadoSistema from './admin/EstadoSistema';
import Carreras from './admin/academic/Carreras';
import Materias from './admin/academic/Materias';
import Grupos from './admin/academic/Grupos';
import PracticasAdmin from './admin/PracticasAdmin';
import MallaCurricular from './admin/academic/MallaCurricular';

// Docente Pages
import DocenteDashboard from './docente/DocenteDashboard';
import GrupoDetalle from './docente/GrupoDetalle';
import DocenteHorario from './docente/DocenteHorario';
import DocenteEstudiantes from './docente/DocenteEstudiantes';
import DocenteAsistencia from './docente/DocenteAsistencia';
import DocenteCalificaciones from './docente/DocenteCalificaciones';

// Estudiante Pages
import EstudianteMaterias from './estudiante/EstudianteMaterias';
import EstudianteCalificaciones from './estudiante/EstudianteCalificaciones';
import EstudianteHorario from './estudiante/EstudianteHorario';
import EstudiantePerfil from './estudiante/EstudiantePerfil';
import EstudianteHistorial from './estudiante/EstudianteHistorial';
import PracticasEstudiante from './estudiante/PracticasEstudiante';

export default function Dashboard() {
    const { user, activeRole, carreras, activeCarrera, selectCarrera } = useAuth();

    if (!user) return null;
    
    // Si no hay un rol activo seleccionado (y tiene varios), redirigir al login para que elija
    if (user.roles?.length > 1 && !activeRole) {
        return <Navigate to="/" replace />;
    }

    const roleName = activeRole?.nombre || 'Sin Rol';

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: 'var(--bg-color)' }}>
            {/* Sidebar Modularized */}
            <Sidebar />

            {/* Main Content */}
            <main style={{ flex: 1, padding: '2.5rem', overflowY: 'auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                    <div>
                        <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                            Bienvenido, {(user.persona?.nombres?.split(' ')[0] || user.username)} {(user.persona?.apellido_paterno || '')}
                        </h1>
                    </div>
                    <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {activeRole?.nombre === 'Estudiante' && carreras.length > 1 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginRight: '1rem' }}>
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Carrera Activa:</span>
                                <select 
                                    value={activeCarrera?.id || ''}
                                    onChange={(e) => {
                                        const selected = carreras.find(c => c.id === parseInt(e.target.value));
                                        if (selected) selectCarrera(selected);
                                    }}
                                    className="text-input"
                                    style={{ 
                                        padding: '0.4rem 2rem 0.4rem 0.8rem', 
                                        fontSize: '0.85rem', 
                                        borderRadius: 'var(--radius-md)', 
                                        border: '1px solid var(--border-color)',
                                        backgroundColor: 'var(--surface)',
                                        color: 'var(--text-main)',
                                        cursor: 'pointer',
                                        width: 'auto',
                                        margin: 0,
                                        fontWeight: '700'
                                    }}
                                >
                                    {carreras.map(c => (
                                        <option key={c.id} value={c.id}>{c.nombre}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <span className="tag-badge">{roleName}</span>
                        <ThemeToggle />
                    </div>
                </header>

                <Routes>
                    <Route index element={<DashboardInicio roleName={roleName} />} />
                    
                    {/* Admin Specific Routes */}
                    <Route path="admin/usuarios" element={<UsuariosRoles />} />
                    <Route path="admin/personas" element={<Personas />} />
                    <Route path="admin/sedes" element={<SedesAulas />} />
                    
                    {/* Academic Management */}
                    <Route path="admin/carreras" element={<Carreras />} />
                    <Route path="admin/materias" element={<Materias />} />
                    <Route path="admin/grupos" element={<Grupos />} />
                    <Route path="admin/practicas" element={<PracticasAdmin />} />
                    <Route path="admin/malla" element={<MallaCurricular />} />
                    
                    <Route path="admin/estado" element={<EstadoSistema />} />
                    <Route path="admin/configuracion" element={<GlobalConfig />} />
                    
                    {/* Docente Specific Routes */}
                    <Route path="docente" element={<DocenteDashboard />} />
                    <Route path="docente/grupos" element={<DocenteDashboard />} />
                    <Route path="docente/grupos/:id" element={<GrupoDetalle />} />
                    <Route path="docente/horario" element={<DocenteHorario />} />
                    <Route path="docente/estudiantes" element={<DocenteEstudiantes />} />
                    <Route path="docente/asistencia" element={<DocenteAsistencia />} />
                    <Route path="docente/calificaciones" element={<DocenteCalificaciones />} />

                    {/* Estudiante Specific Routes */}
                    <Route path="estudiante/perfil" element={<EstudiantePerfil />} />
                    <Route path="estudiante/horario" element={<EstudianteHorario />} />
                    <Route path="estudiante/materias" element={<EstudianteMaterias />} />
                    <Route path="estudiante/calificaciones" element={<EstudianteCalificaciones />} />
                    <Route path="estudiante/historial" element={<EstudianteHistorial />} />
                    <Route path="estudiante/practicas" element={<PracticasEstudiante />} />

                    <Route path="*" element={
                        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', backgroundColor: 'var(--surface)' }}>
                            <h2 style={{ color: 'var(--text-main)', marginBottom: '1rem' }}>Módulo en Construcción</h2>
                            <p style={{ color: 'var(--text-muted)' }}>El contenido de este módulo se está desarrollando actualmente.</p>
                        </div>
                    } />
                </Routes>
            </main>
        </div>
    );
}
