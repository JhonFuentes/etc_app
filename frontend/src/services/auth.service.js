const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const authService = {
  async login(username, password) {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);

    const response = await fetch(`${API_URL}/login/access-token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString()
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Error de autenticación');
    }

    const data = await response.json();
    return data.access_token;
  },

  async getCurrentUser(token) {
    const response = await fetch(`${API_URL}/users/me`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error('No se pudo obtener información del usuario');
    }

    return await response.json();
  }
};
