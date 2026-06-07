import { request } from './api';

export const teacherService = {
    getMisGrupos: async () => {
        return request('/docente/grupos');
    },

    getGrupoDetail: async (grupoId) => {
        return request(`/docente/grupos/${grupoId}`);
    },

    getMisEstudiantes: async () => {
        return request('/docente/estudiantes');
    },

    createEsquema: async (data) => {
        return request('/docente/esquemas', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    updateEsquema: async (id, data) => {
        return request(`/docente/esquemas/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    deleteEsquema: async (id) => {
        return request(`/docente/esquemas/${id}`, {
            method: 'DELETE'
        });
    },

    registrarNota: async (data) => {
        return request('/docente/calificaciones', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    registrarAsistencia: async (data) => {
        return request('/docente/asistencias', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    getOpcionesAvance: async (grupoId) => {
        return request(`/docente/grupos/${grupoId}/opciones-avance`);
    },

    avanzarGrupo: async (grupoId, data) => {
        return request(`/docente/grupos/${grupoId}/avanzar`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};
