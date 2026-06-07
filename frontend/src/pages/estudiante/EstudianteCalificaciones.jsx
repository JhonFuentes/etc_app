import { useState, useEffect } from 'react';
import { studentService } from '../../services/student.service';
import { useAuth } from '../../hooks/useAuth';
import { ClipboardList, CheckCircle, AlertTriangle } from 'lucide-react';

export default function EstudianteCalificaciones() {
    const { activeCarrera } = useAuth();
    const [historial, setHistorial] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const data = await studentService.getHistorial(activeCarrera?.id);
                setHistorial(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [activeCarrera]);

    if (loading) return <div style={{ padding: '2rem' }}>Cargando calificaciones...</div>;

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>Mis Calificaciones</h2>
            
            {historial.length === 0 ? (
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No hay registros académicos disponibles.
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {historial.map(insc => {
                        const materiaName = insc.grupo?.materias?.[0]?.nombre || 'Materia Desconocida';
                        const moduloName = insc.grupo?.modulo?.nombre || '';
                        
                        // Calculate final grade
                        let total = 0;
                        const esquemas = insc.grupo?.esquemas || [];
                        esquemas.forEach(esq => {
                            const calif = insc.calificaciones?.find(c => c.esquema_id === esq.id);
                            if (calif) total += (calif.nota * esq.porcentaje / 100);
                        });

                        return (
                            <div key={insc.id} className="glass-panel" style={{ overflow: 'hidden' }}>
                                <div style={{ background: 'var(--primary-light)', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h3 style={{ fontWeight: '700', color: 'var(--primary)', marginBottom: '0.25rem' }}>{materiaName}</h3>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Grupo: {insc.grupo?.nombre} | {moduloName}</span>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Definitiva</div>
                                        <div style={{ fontSize: '1.5rem', fontWeight: '800', color: total >= 60 ? '#10b981' : '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            {total.toFixed(2)}
                                            {total >= 60 ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ padding: '1.5rem' }}>
                                    {esquemas.length === 0 ? (
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>El docente aún no ha configurado los cortes evaluativos.</div>
                                    ) : (
                                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', textAlign: 'left' }}>
                                                    <th style={{ padding: '0.5rem 0' }}>Corte Evaluativo</th>
                                                    <th style={{ padding: '0.5rem 0', textAlign: 'center' }}>Porcentaje</th>
                                                    <th style={{ padding: '0.5rem 0', textAlign: 'center' }}>Nota Obt.</th>
                                                    <th style={{ padding: '0.5rem 0' }}>Observación</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {esquemas.map(esq => {
                                                    const calif = insc.calificaciones?.find(c => c.esquema_id === esq.id);
                                                    
                                                    // Parse observaciones si son JSON
                                                    let obsText = calif?.observaciones || '';
                                                    let subnotas = [];
                                                    try {
                                                        const parsed = JSON.parse(obsText);
                                                        if (parsed && parsed.s && Array.isArray(parsed.s)) {
                                                            subnotas = parsed.s;
                                                            obsText = parsed.t || '';
                                                        } else if (parsed && (parsed.t || parsed.text)) {
                                                            obsText = parsed.t || parsed.text;
                                                        }
                                                    } catch(e) {}

                                                    return (
                                                        <tr key={esq.id} style={{ borderBottom: '1px solid var(--bg-color)' }}>
                                                            <td style={{ padding: '0.75rem 0', fontWeight: '500' }}>{esq.nombre_corte}</td>
                                                            <td style={{ padding: '0.75rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>{esq.porcentaje}%</td>
                                                            <td style={{ padding: '0.75rem 0', textAlign: 'center', fontWeight: '700' }}>{calif ? calif.nota : '-'}</td>
                                                            <td style={{ padding: '0.75rem 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                                                {subnotas.length > 0 ? (
                                                                    <div style={{ background: 'var(--surface)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', minWidth: '150px' }}>
                                                                        <div style={{ fontWeight: '600', marginBottom: '0.25rem', color: 'var(--primary)', fontSize: '0.75rem' }}>Subnotas:</div>
                                                                        {subnotas.map((sub, idx) => (
                                                                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: idx < subnotas.length - 1 ? '1px dashed var(--border-color)' : 'none', padding: '0.15rem 0' }}>
                                                                                <span>{sub[0]}:</span>
                                                                                <span style={{ fontWeight: '600' }}>{sub[1]}</span>
                                                                            </div>
                                                                        ))}
                                                                        {obsText && <div style={{ marginTop: '0.5rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>Obs: {obsText}</div>}
                                                                    </div>
                                                                ) : (
                                                                    <span style={{ fontStyle: 'italic', color: '#94a3b8' }}>No hay subnotas</span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
