import { useState, useEffect } from 'react';
import { studentService } from '../../services/student.service';
import { useAuth } from '../../hooks/useAuth';
import { History, Download, CheckCircle, Clock } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function EstudianteHistorial() {
    const { user, activeCarrera } = useAuth();
    const [historial, setHistorial] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const data = await studentService.getHistorial(activeCarrera?.id);
                setHistorial(data);
            } catch (error) {
                console.error("Error cargando el historial", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [activeCarrera]);

    const calcularDefinitiva = (insc) => {
        let total = 0;
        const esquemas = insc.grupo?.esquemas || [];
        esquemas.forEach(esq => {
            const calif = insc.calificaciones?.find(c => c.esquema_id === esq.id);
            if (calif) total += (calif.nota * esq.porcentaje / 100);
        });
        return total.toFixed(2);
    };

    const exportarPDF = () => {
        const doc = new jsPDF();
        const persona = user?.persona;
        const nombreCompleto = persona ? `${persona.nombres} ${persona.apellido_paterno} ${persona.apellido_materno}` : 'Estudiante';
        
        doc.setFontSize(18);
        doc.setTextColor(15, 23, 42); // slate-900
        doc.text("Historial Académico", 14, 22);
        
        doc.setFontSize(11);
        doc.setTextColor(100, 116, 139); // slate-500
        doc.text(`Estudiante: ${nombreCompleto}`, 14, 30);
        if (persona?.numero_documento) {
            doc.text(`Documento: ${persona.numero_documento}`, 14, 36);
        }
        doc.text(`Fecha de emisión: ${new Date().toLocaleDateString()}`, 14, 42);

        const tableColumn = ["Módulo / Periodo", "Materia", "Grupo", "Estado", "Definitiva"];
        const tableRows = [];

        historial.forEach(insc => {
            const materiaName = insc.grupo?.materias?.[0]?.nombre || 'Materia';
            const moduloName = insc.grupo?.modulo?.nombre || '-';
            const estadoStr = insc.grupo?.estado === 'Finalizado' ? 'Finalizado' : insc.estado_inscripcion;
            const definitiva = calcularDefinitiva(insc);
            
            tableRows.push([
                moduloName,
                materiaName,
                insc.grupo?.nombre || '-',
                estadoStr,
                definitiva
            ]);
        });

        autoTable(doc, {
            startY: 50,
            head: [tableColumn],
            body: tableRows,
            theme: 'striped',
            headStyles: { fillColor: [59, 130, 246] }, // blue-500
            styles: { fontSize: 10, cellPadding: 4 },
            alternateRowStyles: { fillColor: [248, 250, 252] } // slate-50
        });

        doc.save(`Historial_Academico_${persona?.numero_documento || 'Estudiante'}.pdf`);
    };

    if (loading) return <div style={{ padding: '2rem' }}>Cargando historial...</div>;

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <History size={24} color="var(--primary)" /> Historial Académico
                </h2>
                <button onClick={exportarPDF} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Download size={18} /> Exportar a PDF
                </button>
            </div>

            {historial.length === 0 ? (
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Aún no tienes registros en tu historial académico.
                </div>
            ) : (
                <div className="glass-panel" style={{ overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)' }}>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>Módulo / Periodo</th>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>Materia</th>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>Grupo</th>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>Estado</th>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: '600', textAlign: 'center' }}>Definitiva</th>
                                </tr>
                            </thead>
                            <tbody>
                                {historial.map((insc, idx) => {
                                    const materiaName = insc.grupo?.materias?.[0]?.nombre || 'Materia Desconocida';
                                    const moduloName = insc.grupo?.modulo?.nombre || '-';
                                    const isFinalizado = insc.grupo?.estado === 'Finalizado';
                                    const estadoBadge = isFinalizado ? 'Finalizado' : insc.estado_inscripcion;
                                    const definitiva = calcularDefinitiva(insc);

                                    return (
                                        <tr key={insc.id} style={{ borderBottom: idx !== historial.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                                            <td style={{ padding: '1rem 1.5rem' }}>
                                                <div style={{ fontWeight: '500', color: 'var(--text-main)' }}>{moduloName}</div>
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem' }}>
                                                <div style={{ fontWeight: '600', color: 'var(--primary)' }}>{materiaName}</div>
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>
                                                {insc.grupo?.nombre}
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem' }}>
                                                <span style={{
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '9999px',
                                                    fontSize: '0.8rem',
                                                    fontWeight: '600',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '0.25rem',
                                                    background: isFinalizado ? '#dcfce7' : '#e0f2fe',
                                                    color: isFinalizado ? '#166534' : '#0369a1'
                                                }}>
                                                    {isFinalizado ? <CheckCircle size={14} /> : <Clock size={14} />}
                                                    {estadoBadge}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                                                <div style={{ 
                                                    fontWeight: '800', 
                                                    fontSize: '1.1rem',
                                                    color: parseFloat(definitiva) >= 60 ? '#10b981' : (isFinalizado ? '#ef4444' : 'var(--text-main)')
                                                }}>
                                                    {definitiva}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
