import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LogIn, KeyRound, User, Shield, UserCircle, Briefcase, GraduationCap, ChevronRight } from 'lucide-react';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showRoleSelector, setShowRoleSelector] = useState(false);
    const [tempUser, setTempUser] = useState(null);

    const navigate = useNavigate();
    const { login, user, activeRole, selectRole } = useAuth();

    // Fix: Move navigation side-effects to useEffect
    useEffect(() => {
        if (user) {
            if (activeRole) {
                navigate('/dashboard');
            } else if (user.roles?.length > 1 && !showRoleSelector) {
                // Si refrescamos y hay usuario pero no rol, mostrar el selector
                setTempUser(user);
                setShowRoleSelector(true);
            }
        }
    }, [user, activeRole, showRoleSelector, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);
        
        try {
            const userData = await login(username, password);
            if (userData.roles && userData.roles.length > 1) {
                setTempUser(userData);
                setShowRoleSelector(true);
            } else {
                // Si solo tiene un rol, useAuth ya lo seleccionó, 
                // el useEffect de arriba se encargará de navegar.
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRoleSelect = (role) => {
        selectRole(role);
        // La navegación ocurrirá automáticamente vía useEffect al cambiar activeRole
    };

    const getRoleIcon = (roleName) => {
        switch (roleName) {
            case 'Administrador': return <Shield size={24} />;
            case 'Director': return <Briefcase size={24} />;
            case 'Docente': return <UserCircle size={24} />;
            case 'Estudiante': return <GraduationCap size={24} />;
            default: return <User size={24} />;
        }
    };

    // UI de Selección de Rol
    if (showRoleSelector && (tempUser || user)) {
        const roles = tempUser?.roles || user?.roles || [];
        return (
            <div className="login-container">
                <div className="login-card glass-panel" style={{ maxWidth: '500px' }}>
                    <h1 className="login-title" style={{ fontSize: '1.75rem' }}>Selecciona tu Rol</h1>
                    <p className="login-subtitle">Bienvenido {user?.persona?.nombres || ''}. ¿Con qué perfil deseas ingresar?</p>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem', width: '100%' }}>
                        {roles.map((role) => (
                            <button
                                key={role.id}
                                onClick={() => handleRoleSelect(role)}
                                className="role-select-card"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '1.25rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-color)',
                                    background: 'var(--surface)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    textAlign: 'left'
                                }}
                                onMouseOver={(e) => {
                                    e.currentTarget.style.borderColor = 'var(--primary)';
                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
                                }}
                                onMouseOut={(e) => {
                                    e.currentTarget.style.borderColor = 'var(--border-color)';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ color: 'var(--primary)', background: 'var(--primary-light)', padding: '0.75rem', borderRadius: '12px' }}>
                                        {getRoleIcon(role.nombre)}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-main)' }}>{role.nombre}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Acceso a módulos de {role.nombre.toLowerCase()}</div>
                                    </div>
                                </div>
                                <ChevronRight size={20} color="#94a3b8" />
                            </button>
                        ))}
                    </div>

                    <button 
                        onClick={() => {
                            setShowRoleSelector(false);
                            setTempUser(null);
                        }}
                        style={{ marginTop: '1.5rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}
                    >
                        Volver al inicio de sesión
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="login-container">
            <div className="login-card glass-panel">
                <img src="/logo.png" alt="ETC Institute Logo" className="login-logo" />
                <h1 className="login-title">Portal Institucional</h1>
                <p className="login-subtitle">Ingresa tus credenciales para continuar</p>

                {error && <div className="error-msg">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label" style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <User size={16} /> Usuario
                        </label>
                        <input 
                            type="text" 
                            className="text-input" 
                            placeholder="ej. erp_admin"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            disabled={isSubmitting}
                        />
                    </div>
                    
                    <div className="input-group">
                        <label className="input-label" style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <KeyRound size={16} /> Contraseña
                        </label>
                        <input 
                            type="password" 
                            className="text-input" 
                            placeholder="********"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={isSubmitting}
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="btn btn-primary" 
                        style={{ width: '100%', marginTop: '1rem' }}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Verificando...' : 'Iniciar Sesión'}
                        <LogIn size={18} />
                    </button>
                </form>
                
                <div style={{ marginTop: '2rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    © 2026 ETC Institute. Todos los derechos reservados.
                </div>
            </div>
        </div>
    );
}
