import { request } from './api';

export const studentService = {
    getCarreras: async () => {
        return request('/estudiante/carreras');
    },
    getHistorial: async (carreraId) => {
        const url = carreraId ? `/estudiante/historial?carrera_id=${carreraId}` : '/estudiante/historial';
        return request(url);
    },
    getSolicitudesPracticas: async () => {
        return request('/estudiante/practicas/solicitudes');
    },
    createSolicitudPracticas: async (data) => {
        return request('/estudiante/practicas/solicitudes', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};
