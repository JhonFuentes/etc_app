import { useAuth } from '../../hooks/useAuth';
import { User, Mail, Phone, CreditCard, Calendar } from 'lucide-react';

export default function EstudiantePerfil() {
    const { user } = useAuth();
    
    if (!user || !user.persona) return <div style={{ padding: '2rem' }}>Cargando perfil...</div>;

    const { persona } = user;

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={24} color="var(--primary)" /> Mi Perfil Estudiantil
            </h2>

            <div className="glass-panel" style={{ overflow: 'hidden' }}>
                {/* Header decorativo */}
                <div style={{ 
                    height: '120px', 
                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
                    position: 'relative'
                }}>
                    <div style={{
                        position: 'absolute',
                        bottom: '-40px',
                        left: '2rem',
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        background: 'var(--surface)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}>
                        <User size={40} color="var(--text-muted)" />
                    </div>
                </div>

                <div style={{ padding: '3.5rem 2rem 2rem 2rem' }}>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                        {persona.nombres} {persona.apellido_paterno} {persona.apellido_materno}
                    </h3>
                    <p style={{ color: 'var(--primary)', fontWeight: '600', marginBottom: '2rem' }}>Estudiante</p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                            <div style={{ background: 'var(--primary-light)', padding: '0.75rem', borderRadius: '10px' }}>
                                <CreditCard size={20} color="var(--primary)" />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Cédula de Identidad</div>
                                <div style={{ fontWeight: '600' }}>{persona.cedula_identidad}</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                            <div style={{ background: 'var(--primary-light)', padding: '0.75rem', borderRadius: '10px' }}>
                                <Mail size={20} color="var(--primary)" />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Correo Electrónico</div>
                                <div style={{ fontWeight: '600' }}>{persona.correo || 'No registrado'}</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                            <div style={{ background: 'var(--primary-light)', padding: '0.75rem', borderRadius: '10px' }}>
                                <Phone size={20} color="var(--primary)" />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Teléfono Principal</div>
                                <div style={{ fontWeight: '600' }}>{persona.telefono_1 || 'No registrado'}</div>
                            </div>
                        </div>

                        {persona.telefono_secundario && (
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div style={{ background: 'var(--primary-light)', padding: '0.75rem', borderRadius: '10px' }}>
                                    <Phone size={20} color="var(--primary)" />
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Teléfono Secundario</div>
                                    <div style={{ fontWeight: '600' }}>{persona.telefono_2}</div>
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                            <div style={{ background: 'var(--primary-light)', padding: '0.75rem', borderRadius: '10px' }}>
                                <Calendar size={20} color="var(--primary)" />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Fecha de Nacimiento</div>
                                <div style={{ fontWeight: '600' }}>{persona.fecha_nacimiento ? new Date(persona.fecha_nacimiento).toLocaleDateString() : 'No registrada'}</div>
                            </div>
                        </div>
                    </div>
                    
                    <div style={{ marginTop: '3rem', padding: '1rem', background: 'var(--bg-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                            <strong>Nota:</strong> Si requieres actualizar alguno de tus datos personales, por favor comunícate con la administración o coordinación académica.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
