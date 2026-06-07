const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const request = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
        });

        if (response.status === 401) {
            // Sesión expirada o no autorizada
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('role');
            // Usamos window.location para un redireccionamiento forzado
            if (window.location.pathname !== '/' || !window.location.search.includes('expired=true')) {
                window.location.href = '/?expired=true';
            }
            return null;
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.detail || 'Error en la comunicación con el servidor');
        }

        return data;
    } catch (error) {
        if (error.message === 'Failed to fetch') {
            throw new Error('No se pudo conectar con el servidor. Verifique su conexión.');
        }
        throw error;
    }
};
