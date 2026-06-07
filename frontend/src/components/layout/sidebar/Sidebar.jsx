import { useAuth } from '../../../hooks/useAuth';
import { LayoutDashboard, LogOut, ArrowLeftRight } from 'lucide-react';
import { useNavigate, NavLink } from 'react-router-dom';
import AdminMenu from './menus/AdminMenu';
import DirectorMenu from './menus/DirectorMenu';
import TeacherMenu from './menus/TeacherMenu';
import StudentMenu from './menus/StudentMenu';

export default function Sidebar() {
    const { logout, activeRole, user, selectRole } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleSwitchRole = () => {
        // Al quitar el activeRole y navegar al login, el selector aparecerá de nuevo
        // gracias a la lógica que pusimos en Login.jsx
        localStorage.removeItem('activeRole');
        window.location.href = '/'; // Forzar recarga para limpiar estado local si es necesario o simplemente navegar
    };

    return (
        <aside style={{ 
            width: '280px',
            flexShrink: 0,
            backgroundColor: 'var(--surface)', 
            borderRight: '1px solid var(--border-color)', 
            padding: '1.5rem', 
            display: 'flex', 
            flexDirection: 'column',
            overflowY: 'auto'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
                <img src="/logo.png" alt="Logo" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                <span style={{ fontWeight: '700', fontSize: '1.25rem', color: 'var(--text-main)' }}>ETC Institute</span>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                <NavLink 
                    to="/dashboard" 
                    end 
                    style={({ isActive }) => ({ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.75rem', 
                        padding: '0.85rem 1rem', 
                        color: isActive ? 'var(--primary-hover)' : 'var(--text-muted)', 
                        background: isActive ? 'var(--primary-light)' : 'transparent',
                        borderRadius: 'var(--radius-sm)', 
                        textDecoration: 'none', 
                        fontWeight: isActive ? '600' : '500',
                        transition: 'var(--transition)'
                    })}
                >
                    <LayoutDashboard size={20} /> Inicio
                </NavLink>

                {/* Render ONLY the active role menu */}
                {activeRole?.nombre === 'Administrador' && <AdminMenu />}
                {activeRole?.nombre === 'Director' && <DirectorMenu />}
                {activeRole?.nombre === 'Docente' && <TeacherMenu />}
                {activeRole?.nombre === 'Estudiante' && <StudentMenu />}
            </nav>

            <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {user?.roles?.length > 1 && (
                    <button 
                        onClick={handleSwitchRole}
                        style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.75rem', 
                            padding: '0.75rem 1rem', 
                            width: '100%', 
                            background: 'var(--primary-light)', 
                            border: 'none', 
                            color: 'var(--primary)', 
                            fontWeight: '600', 
                            cursor: 'pointer', 
                            borderRadius: 'var(--radius-sm)',
                            transition: 'background 0.2s',
                        }}
                    >
                        <ArrowLeftRight size={20} /> Cambiar Rol
                    </button>
                )}
                
                <button 
                    onClick={handleLogout} 
                    style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.75rem', 
                        padding: '0.75rem 1rem', 
                        width: '100%', 
                        background: 'transparent', 
                        border: 'none', 
                        color: '#ef4444', 
                        fontWeight: '600', 
                        cursor: 'pointer', 
                        textAlign: 'left',
                        borderRadius: 'var(--radius-sm)',
                        transition: 'background 0.2s',
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = '#fef2f2'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                    <LogOut size={20} /> Cerrar Sesión
                </button>
            </div>
        </aside>
    );
}
