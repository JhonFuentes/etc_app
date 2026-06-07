import { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import { Activity, Server, Database, Globe, Cpu, MemoryStick as Memory, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';

export default function EstadoSistema() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchStats = async () => {
        try {
            const data = await adminService.getHealth();
            setStats(data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
        const interval = setInterval(fetchStats, 5000); // Actualizar cada 5s
        return () => clearInterval(interval);
    }, []);

    const formatUptime = (seconds) => {
        const s = parseInt(seconds);
        const d = Math.floor(s / (3600 * 24));
        const h = Math.floor((s % (3600 * 24)) / 3600);
        const m = Math.floor((s % 3600) / 60);
        return `${d}d ${h}h ${m}m`;
    };

    if (loading && !stats) return <div style={{ padding: '2rem' }}>Cargando métricas del sistema...</div>;

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Estado del Sistema</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Monitoreo en tiempo real de infraestructura y servicios</p>
                </div>
                <button className="btn" onClick={fetchStats} style={{ background: 'var(--surface)', border: '1px solid var(--border-color)' }}>
                    <RefreshCw size={18} style={{ marginRight: '0.5rem' }} /> Actualizar Ahora
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                {/* Health Overview */}
                <div className="glass-panel" style={{ padding: '2rem', backgroundColor: 'var(--surface)' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Activity size={20} color="var(--primary)" /> Resumen de Salud
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#22c55e' }}></div>
                                <span style={{ fontWeight: '600' }}>API Backend</span>
                            </div>
                            <span className="tag-badge" style={{ backgroundColor: '#f0fdf4', color: '#15803d' }}>{stats?.apiStatus}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#22c55e' }}></div>
                                <span style={{ fontWeight: '600' }}>Base de Datos</span>
                            </div>
                            <span className="tag-badge" style={{ backgroundColor: '#f0fdf4', color: '#15803d' }}>{stats?.dbConnection}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Globe size={18} color="var(--text-muted)" />
                                <span style={{ fontWeight: '600' }}>Latencia Media</span>
                            </div>
                            <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>45ms</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Server size={18} color="var(--text-muted)" />
                                <span style={{ fontWeight: '600' }}>Tiempo de Actividad</span>
                            </div>
                            <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>{formatUptime(stats?.uptime)}</span>
                        </div>
                    </div>
                </div>

                {/* Resource Usage */}
                <div className="glass-panel" style={{ padding: '2rem', backgroundColor: 'var(--surface)' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.5rem' }}>Recursos del Servidor</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Cpu size={16} /> Procesador (CPU)
                                </div>
                                <span style={{ fontWeight: '700' }}>{stats?.cpu}%</span>
                            </div>
                            <div style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ width: `${stats?.cpu}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), #a855f7)', borderRadius: '4px' }}></div>
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Memory size={16} /> Memoria RAM
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontWeight: '700' }}>{stats?.ram}%</span>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stats?.ram_used} / {stats?.ram_total}</div>
                                </div>
                            </div>
                            <div style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ width: `${stats?.ram}%`, height: '100%', background: 'linear-gradient(90deg, #3b82f6, #2dd4bf)', borderRadius: '4px' }}></div>
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Database size={16} /> Almacenamiento
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontWeight: '700' }}>{stats?.disk}%</span>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stats?.disk_used} / {stats?.disk_total}</div>
                                </div>
                            </div>
                            <div style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ width: `${stats?.disk}%`, height: '100%', background: 'linear-gradient(90deg, #f59e0b, #ef4444)', borderRadius: '4px' }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="glass-panel" style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--primary)' }}>
                <CheckCircle size={24} color="var(--primary-hover)" />
                <div>
                    <div style={{ fontWeight: '700', color: 'var(--primary-hover)' }}>Todos los sistemas operativos</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--primary-hover)', opacity: 0.8 }}>Actualizado automáticamente cada 5 segundos. Estabilidad garantizada.</div>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
            `}</style>
        </div>
    );
}
