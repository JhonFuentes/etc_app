const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const teacherService = {
    getMisGrupos: async () => {
        const response = await fetch(`${API_URL}/docente/grupos`, { headers: getHeaders() });
        if (!response.ok) throw new Error('Error al obtener grupos');
        return response.json();
    },

    getGrupoDetail: async (grupoId) => {
        const response = await fetch(`${API_URL}/docente/grupos/${grupoId}`, { headers: getHeaders() });
        if (!response.ok) throw new Error('Error al obtener detalle del grupo');
        return response.json();
    },

    getMisEstudiantes: async () => {
        const response = await fetch(`${API_URL}/docente/estudiantes`, { headers: getHeaders() });
        if (!response.ok) throw new Error('Error al obtener lista de estudiantes');
        return response.json();
    },

    createEsquema: async (data) => {
        const response = await fetch(`${API_URL}/docente/esquemas`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Error al crear esquema');
        return response.json();
    },

    registrarNota: async (data) => {
        const response = await fetch(`${API_URL}/docente/calificaciones`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Error al registrar nota');
        return response.json();
    },

    registrarAsistencia: async (data) => {
        const response = await fetch(`${API_URL}/docente/asistencias`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Error al registrar asistencia');
        return response.json();
    }
};
