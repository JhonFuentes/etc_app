import { request } from './api';

export const studentService = {
    getHistorial: async () => {
        return request('/estudiante/historial');
    }
};
