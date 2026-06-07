const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

import { request } from './api';

const getPrefix = () => {
    try {
        const savedRole = localStorage.getItem('activeRole');
        if (savedRole) {
            const role = JSON.parse(savedRole);
            if (role.nombre === 'Director') {
                return '/director';
            }
        }
    } catch (e) {
        console.error('Error parsing activeRole:', e);
    }
    return '/admin';
};

export const adminService = {
    // Usuarios
    getUsers: async (skip = 0, limit = 10) => {
        return request(`${getPrefix()}/users?skip=${skip}&limit=${limit}`);
    },

    // Sedes
    getSedes: async () => {
        return request(`${getPrefix()}/sedes`);
    },
    createSede: async (sedeData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/sedes`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(sedeData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al crear sede');
        }
        return response.json();
    },
    updateSede: async (sedeId, sedeData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/sedes/${sedeId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(sedeData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al actualizar sede');
        }
        return response.json();
    },
    deleteSede: async (sedeId) => {
        const response = await fetch(`${API_URL}${getPrefix()}/sedes/${sedeId}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al eliminar sede');
        }
        return response.json();
    },

    // Aulas
    getAulas: async () => {
        const response = await fetch(`${API_URL}${getPrefix()}/aulas`, { headers: getHeaders() });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al obtener aulas');
        }
        return response.json();
    },
    createAula: async (aulaData, sedeId) => {
        const url = sedeId ? `${API_URL}${getPrefix()}/aulas?sede_id=${sedeId}` : `${API_URL}${getPrefix()}/aulas`;
        const response = await fetch(url, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(aulaData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al crear aula');
        }
        return response.json();
    },
    updateAula: async (aulaId, aulaData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/aulas/${aulaId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(aulaData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al actualizar aula');
        }
        return response.json();
    },
    deleteAula: async (aulaId) => {
        const response = await fetch(`${API_URL}${getPrefix()}/aulas/${aulaId}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al eliminar aula');
        }
        return response.json();
    },

    // Periodos
    getPeriodos: async () => {
        const response = await fetch(`${API_URL}${getPrefix()}/periodos`, { headers: getHeaders() });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al obtener periodos');
        }
        return response.json();
    },
    createPeriodo: async (periodoData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/periodos`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(periodoData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al crear periodo');
        }
        return response.json();
    },
    updatePeriodo: async (periodoId, periodoData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/periodos/${periodoId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(periodoData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al actualizar periodo');
        }
        return response.json();
    },
    deletePeriodo: async (id) => {
        const response = await fetch(`${API_URL}${getPrefix()}/periodos/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al eliminar periodo');
        }
        return response.json();
    },

    // Modulos
    getModulos: async (periodoId) => {
        const url = periodoId ? `${API_URL}${getPrefix()}/modulos?periodo_id=${periodoId}` : `${API_URL}${getPrefix()}/modulos`;
        const response = await fetch(url, { headers: getHeaders() });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al obtener módulos');
        }
        return response.json();
    },
    createModulo: async (moduloData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/modulos`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(moduloData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al crear módulo');
        }
        return response.json();
    },
    updateModulo: async (moduloId, moduloData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/modulos/${moduloId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(moduloData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al actualizar módulo');
        }
        return response.json();
    },
    deleteModulo: async (id) => {
        const response = await fetch(`${API_URL}${getPrefix()}/modulos/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al eliminar módulo');
        }
        return response.json();
    },

    // Usuarios y Roles
    getRoles: async () => {
        return request(`${getPrefix()}/roles`);
    },
    createUserFromPersona: async (personaId, roles) => {
        const response = await fetch(`${API_URL}${getPrefix()}/users/from-persona`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ persona_id: personaId, roles })
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al generar usuario para persona');
        }
        return response.json();
    },
    createPersona: async (personaData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/personas`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(personaData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al crear persona');
        }
        return response.json();
    },
    createPersonasBulk: async (personasDataArray) => {
        const response = await fetch(`${API_URL}${getPrefix()}/personas/bulk`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(personasDataArray)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al crear usuarios en lote');
        }
        return response.json();
    },
    updatePersona: async (personaId, personaData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/personas/${personaId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(personaData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al actualizar persona');
        }
        return response.json();
    },
    deletePersona: async (personaId) => {
        const response = await fetch(`${API_URL}${getPrefix()}/personas/${personaId}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al eliminar persona');
        }
        return response.json();
    },
    getPersonas: async () => {
        return request(`${getPrefix()}/personas`);
    },
    updateUser: async (userId, userData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/users/${userId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(userData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al actualizar usuario');
        }
        return response.json();
    },
    deleteUser: async (userId) => {
        const response = await fetch(`${API_URL}${getPrefix()}/users/${userId}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al eliminar usuario');
        }
        return response.json();
    },

    // Carreras
    getCarreras: async () => {
        const response = await fetch(`${API_URL}${getPrefix()}/carreras`, { headers: getHeaders() });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al obtener carreras');
        }
        return response.json();
    },
    createCarrera: async (carreraData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/carreras`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(carreraData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al crear carrera');
        }
        return response.json();
    },
    updateCarrera: async (carreraId, carreraData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/carreras/${carreraId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(carreraData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al actualizar carrera');
        }
        return response.json();
    },
    deleteCarrera: async (id) => {
        const response = await fetch(`${API_URL}${getPrefix()}/carreras/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al eliminar carrera');
        }
        return response.json();
    },

    // Materias
    getMaterias: async () => {
        const response = await fetch(`${API_URL}${getPrefix()}/materias`, { headers: getHeaders() });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al obtener materias');
        }
        return response.json();
    },
    createMateria: async (materiaData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/materias`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(materiaData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al crear materia');
        }
        return response.json();
    },
    createMateriasBulk: async (materiasDataArray) => {
        const response = await fetch(`${API_URL}${getPrefix()}/materias/bulk`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(materiasDataArray)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al crear materias en lote');
        }
        return response.json();
    },
    updateMateria: async (materiaId, materiaData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/materias/${materiaId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(materiaData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al actualizar materia');
        }
        return response.json();
    },
    deleteMateria: async (id) => {
        const response = await fetch(`${API_URL}${getPrefix()}/materias/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al eliminar materia');
        }
        return response.json();
    },

    // Grupos
    getGrupos: async () => {
        const response = await fetch(`${API_URL}${getPrefix()}/grupos`, { headers: getHeaders() });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al obtener grupos');
        }
        return response.json();
    },
    createGrupo: async (grupoData, materiaId) => {
        const url = materiaId ? `${API_URL}${getPrefix()}/grupos?materia_id=${materiaId}` : `${API_URL}${getPrefix()}/grupos`;
        const response = await fetch(url, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(grupoData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al crear grupo');
        }
        return response.json();
    },
    updateGrupo: async (grupoId, grupoData) => {
        const response = await fetch(`${API_URL}${getPrefix()}/grupos/${grupoId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(grupoData)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al actualizar grupo');
        }
        return response.json();
    },
    deleteGrupo: async (id) => {
        const response = await fetch(`${API_URL}${getPrefix()}/grupos/${id}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al eliminar grupo');
        }
        return response.json();
    },

    // Asignaciones
    assignMateriaToCarrera: async (carreraId, materiaId, semestre) => {
        const response = await fetch(`${API_URL}${getPrefix()}/carreras/${carreraId}/materias/${materiaId}?semestre=${semestre}`, {
            method: 'POST',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al asignar materia');
        }
        return response.json();
    },

    // Asignaciones de Grupo
    assignDocente: async (grupoId, docenteId) => {
        const response = await fetch(`${API_URL}${getPrefix()}/grupos/${grupoId}/docentes/${docenteId}`, {
            method: 'POST',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al asignar docente');
        }
        return response.json();
    },
    assignEstudiante: async (grupoId, estudianteId) => {
        const response = await fetch(`${API_URL}${getPrefix()}/grupos/${grupoId}/estudiantes/${estudianteId}`, {
            method: 'POST',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al asignar estudiante');
        }
        return response.json();
    },
    assignAula: async (grupoId, aulaId) => {
        const response = await fetch(`${API_URL}${getPrefix()}/grupos/${grupoId}/aulas/${aulaId}`, {
            method: 'POST',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al asignar aula');
        }
        return response.json();
    },
    createContinuity: async (grupoId, targetModuloId) => {
        const response = await fetch(`${API_URL}${getPrefix()}/grupos/${grupoId}/continuidad/${targetModuloId}`, {
            method: 'POST',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error en continuidad de grupo');
        }
        return response.json();
    },
    transferStudent: async (estudianteId, currentGrupoId, targetGrupoId) => {
        const response = await fetch(`${API_URL}${getPrefix()}/estudiantes/${estudianteId}/traslado?current_grupo_id=${currentGrupoId}&target_grupo_id=${targetGrupoId}`, {
            method: 'POST',
            headers: getHeaders()
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error en traslado de estudiante');
        }
        return response.json();
    },
    getHealth: async () => {
        const response = await fetch(`${API_URL}${getPrefix()}/health`, { headers: getHeaders() });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al obtener salud del sistema');
        }
        return response.json();
    },

    // Horas de Prácticas
    getSolicitudesPracticas: async () => {
        const response = await fetch(`${API_URL}${getPrefix()}/practicas/solicitudes`, { headers: getHeaders() });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al obtener solicitudes de prácticas');
        }
        return response.json();
    },
    updateSolicitudPracticas: async (id, data) => {
        const response = await fetch(`${API_URL}${getPrefix()}/practicas/solicitudes/${id}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Error al procesar solicitud');
        }
        return response.json();
    }
};
