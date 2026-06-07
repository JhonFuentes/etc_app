import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/auth.service';
import { studentService } from '../services/student.service';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [activeRole, setActiveRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [carreras, setCarreras] = useState([]);
    const [activeCarrera, setActiveCarrera] = useState(null);

    const selectRole = (role) => {
        setActiveRole(role);
        localStorage.setItem('activeRole', JSON.stringify(role));
    };

    const selectCarrera = (carrera) => {
        setActiveCarrera(carrera);
        localStorage.setItem('activeCarrera', JSON.stringify(carrera));
    };

    useEffect(() => {
        // Al cargar la app, revisamos si ya hay un token guardado
        const token = localStorage.getItem('token');
        if (token) {
            authService.getCurrentUser(token)
                .then(userData => {
                    setUser(userData);
                    // Intentar recuperar el rol activo guardado
                    const savedRole = localStorage.getItem('activeRole');
                    if (savedRole) {
                        setActiveRole(JSON.parse(savedRole));
                    } else if (userData.roles && userData.roles.length === 1) {
                        // Si solo tiene uno, seleccionarlo automáticamente
                        selectRole(userData.roles[0]);
                    }
                })
                .catch(() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('activeRole');
                    localStorage.removeItem('activeCarrera');
                    setUser(null);
                    setActiveRole(null);
                    setActiveCarrera(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    // Efecto para cargar carreras del estudiante si su rol activo es Estudiante
    useEffect(() => {
        if (user && activeRole?.nombre === 'Estudiante') {
            studentService.getCarreras()
                .then(list => {
                    setCarreras(list);
                    const savedCarrera = localStorage.getItem('activeCarrera');
                    if (savedCarrera) {
                        const parsed = JSON.parse(savedCarrera);
                        const exists = list.find(c => c.id === parsed.id);
                        if (exists) {
                            setActiveCarrera(exists);
                            return;
                        }
                    }
                    if (list.length > 0) {
                        selectCarrera(list[0]);
                    }
                })
                .catch(err => {
                    console.error("Error cargando carreras del estudiante:", err);
                });
        } else {
            setCarreras([]);
            setActiveCarrera(null);
        }
    }, [user, activeRole]);

    const login = async (username, password) => {
        const token = await authService.login(username, password);
        localStorage.setItem('token', token);
        const userData = await authService.getCurrentUser(token);
        setUser(userData);
        
        // Si solo tiene un rol, asignarlo de una vez
        if (userData.roles && userData.roles.length === 1) {
            selectRole(userData.roles[0]);
        }
        
        return userData;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('activeRole');
        localStorage.removeItem('activeCarrera');
        setUser(null);
        setActiveRole(null);
        setActiveCarrera(null);
        setCarreras([]);
    };

    // Helper functions for RBAC
    const hasRole = (roleName) => {
        if (!user || (!user.roles)) return false;
        return user.roles.some(r => r.nombre === roleName);
    };

    return (
        <AuthContext.Provider value={{ user, activeRole, selectRole, login, logout, loading, hasRole, carreras, activeCarrera, selectCarrera }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
