import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { teacherService } from '../../services/teacher.service';
import { Users, ClipboardList, Settings, Save, Check, X, Plus, Edit, Trash2, MessageSquare, Calendar as CalendarIcon, Calculator, Search, Download, CheckCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function GrupoDetalle() {
    const { id } = useParams();
    const location = useLocation();
    const [grupo, setGrupo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(location.state?.tab || 'notas');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form states
    const [showEsquemaModal, setShowEsquemaModal] = useState(false);
    const [newEsquema, setNewEsquema] = useState({ id: null, nombre_corte: '', porcentaje: 20 });
    const [showAvanzarModal, setShowAvanzarModal] = useState(false);
    const [comentarioAvance, setComentarioAvance] = useState('');
    const [opcionesAvance, setOpcionesAvance] = useState({ modulos: [], materias: [] });
    const [avanceData, setAvanceData] = useState({ materia_id: '', modulo_id: '', nuevo_nombre: '' });
    const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);

    // Modal Observaciones & Sub-notas
    const [obsModal, setObsModal] = useState({ 
        open: false, targetId: null, esquemaId: null, type: '', value: '', 
        notaVal: 0, estadoVal: '', sub_notas: [] 
    });

    const fetchGrupo = async () => {
        try {
            const data = await teacherService.getGrupoDetail(id);
            setGrupo(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGrupo();
    }, [id]);

    const handleCreateOrUpdateEsquema = async (e) => {
        e.preventDefault();
        
        // Frontend validation for total percentage
        const currentTotal = grupo.esquemas?.filter(esq => esq.id !== newEsquema.id).reduce((acc, esq) => acc + esq.porcentaje, 0) || 0;
        if (currentTotal + parseFloat(newEsquema.porcentaje) > 100) {
            alert(`El porcentaje total no puede exceder 100%. Disponible: ${100 - currentTotal}%`);
            return;
        }
        
        setSaving(true);
        try {
            const payload = {
                nombre_corte: newEsquema.nombre_corte,
                porcentaje: parseFloat(newEsquema.porcentaje)
            };

            if (newEsquema.id) {
                await teacherService.updateEsquema(newEsquema.id, payload);
            } else {
                await teacherService.createEsquema({ ...payload, grupo_id: parseInt(id) });
            }
            setShowEsquemaModal(false);
            setNewEsquema({ id: null, nombre_corte: '', porcentaje: 20 });
            fetchGrupo();
        } catch (error) {
            alert(error.message || "Error al guardar el esquema. Verifica que el porcentaje sea válido.");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteEsquema = async (esqId) => {
        if (!window.confirm("¿Estás seguro de eliminar este corte? Se perderán las calificaciones asociadas.")) return;
        try {
            await teacherService.deleteEsquema(esqId);
            fetchGrupo();
        } catch (error) {
            alert("Error al eliminar el corte");
        }
    };

    const handleEditEsquema = (esq) => {
        setNewEsquema({ id: esq.id, nombre_corte: esq.nombre_corte, porcentaje: esq.porcentaje });
        setShowEsquemaModal(true);
    };

    const handleSaveNota = async (estudiante_grupo_id, esquema_id, nota, obs = null) => {
        try {
            await teacherService.registrarNota({
                estudiante_grupo_id,
                esquema_id,
                nota: parseFloat(nota),
                observaciones: obs
            });
            fetchGrupo(); 
        } catch (error) {
            alert(error.message || "Error al guardar la calificación");
            fetchGrupo(); // Revert optimistically
        }
    };

    const handleSaveAsistencia = async (estudiante_grupo_id, estado, obs = null) => {
        try {
            await teacherService.registrarAsistencia({
                estudiante_grupo_id,
                fecha: attendanceDate,
                estado,
                observaciones: obs
            });
            fetchGrupo();
        } catch (error) {
            alert(error.message);
        }
    };

    // Helper for JSON parsing (Supports Verbose and Compact formats to avoid 255 char limit)
    const parseObservaciones = (obsString) => {
        if (!obsString) return { text: '', sub_notas: [] };
        try {
            const parsed = JSON.parse(obsString);
            if (parsed && typeof parsed === 'object') {
                if ('t' in parsed || 's' in parsed) {
                    const text = parsed.t || '';
                    const sub_notas = (parsed.s || []).map(item => ({ label: item[0], nota: item[1] }));
                    return { text, sub_notas };
                }
                if ('text' in parsed || 'sub_notas' in parsed) {
                    return { text: parsed.text || '', sub_notas: parsed.sub_notas || [] };
                }
            }
        } catch (e) {}
        return { text: obsString, sub_notas: [] };
    };

    const buildObsPayload = (text, sub_notas) => {
        const compactSubs = sub_notas.map(sub => [sub.label, parseFloat(sub.nota || 0)]);
        return JSON.stringify({ t: text || '', s: compactSubs });
    };

    const openObsModal = (type, insc, esquemaId = null) => {
        let notaVal = 0;
        let estadoVal = '';
        let parsedObs = { text: '', sub_notas: [] };
        
        if (type === 'nota') {
            const calif = insc.calificaciones?.find(c => c.esquema_id === esquemaId);
            notaVal = calif?.nota || 0;
            parsedObs = parseObservaciones(calif?.observaciones);
        } else {
            const asist = insc.asistencias?.find(a => a.fecha === attendanceDate);
            estadoVal = asist?.estado || 'Presente';
            parsedObs = parseObservaciones(asist?.observaciones);
        }
        
        setObsModal({
            open: true,
            type,
            targetId: insc.id,
            esquemaId,
            value: parsedObs.text,
            notaVal,
            estadoVal,
            sub_notas: parsedObs.sub_notas
        });
    };

    const handleSaveObs = async () => {
        if (obsModal.type === 'nota') {
            let finalNota = obsModal.notaVal;
            if (obsModal.sub_notas.length > 0) {
                const sum = obsModal.sub_notas.reduce((acc, curr) => acc + parseFloat(curr.nota || 0), 0);
                finalNota = (sum / obsModal.sub_notas.length).toFixed(2);
            }
            const obsPayload = buildObsPayload(obsModal.value, obsModal.sub_notas);
            await handleSaveNota(obsModal.targetId, obsModal.esquemaId, finalNota, obsPayload);
        } else {
            const obsPayload = buildObsPayload(obsModal.value, []);
            await handleSaveAsistencia(obsModal.targetId, obsModal.estadoVal, obsPayload);
        }
        setObsModal({ open: false, targetId: null, esquemaId: null, type: '', value: '', notaVal: 0, estadoVal: '', sub_notas: [] });
    };

    const handleAddSubNota = () => {
        setObsModal(prev => ({ 
            ...prev, 
            sub_notas: [...prev.sub_notas, { label: `Actividad ${prev.sub_notas.length + 1}`, nota: 0 }] 
        }));
    };

    const handleUpdateSubNota = (index, field, val) => {
        const newSub = [...obsModal.sub_notas];
        if (field === 'nota') {
            let num = parseFloat(val);
            if (num > 100) num = 100;
            if (num < 0) num = 0;
            newSub[index][field] = isNaN(num) ? '' : num;
        } else {
            newSub[index][field] = val;
        }
        setObsModal(prev => ({ ...prev, sub_notas: newSub }));
    };
    
    const handleRemoveSubNota = (index) => {
        const newSub = [...obsModal.sub_notas];
        newSub.splice(index, 1);
        setObsModal(prev => ({ ...prev, sub_notas: newSub }));
    };

    const filteredStudents = grupo?.estudiantes_detalle?.filter(insc => {
        const term = searchTerm.toLowerCase();
        const fullName = `${insc.estudiante.nombres} ${insc.estudiante.apellido_paterno}`.toLowerCase();
        const ci = insc.estudiante.cedula_identidad?.toLowerCase() || '';
        return fullName.includes(term) || ci.includes(term);
    }) || [];

    const handleMarcarTodosPresentes = async () => {
        if (!window.confirm("¿Marcar a todos los estudiantes listados como Presentes en la fecha actual?")) return;
        try {
            const promises = filteredStudents.map(insc => {
                const asist = insc.asistencias?.find(a => a.fecha === attendanceDate);
                if (!asist) {
                    return teacherService.registrarAsistencia({
                        estudiante_grupo_id: insc.id,
                        fecha: attendanceDate,
                        estado: 'Presente',
                        observaciones: null
                    });
                }
                return Promise.resolve();
            });
            await Promise.all(promises);
            fetchGrupo();
        } catch (error) {
            alert("Error al marcar asistencias: " + error.message);
        }
    };

    const getAttendanceStats = (asistencias) => {
        if (!asistencias || asistencias.length === 0) return { total: 0, presentes: 0, porcentaje: 0 };
        const presentes = asistencias.filter(a => a.estado === 'Presente' || a.estado === 'Justificado').length;
        return {
            total: asistencias.length,
            presentes,
            porcentaje: Math.round((presentes / asistencias.length) * 100)
        };
    };

    const exportarNotasPDF = () => {
        if (!grupo) return;
        const doc = new jsPDF();
        doc.text(`Planilla de Notas - ${grupo.nombre}`, 14, 15);
        doc.setFontSize(10);
        doc.text(`Materia: ${grupo.materias?.[0]?.nombre || 'N/A'} | Módulo: ${grupo.modulo?.nombre || 'N/A'}`, 14, 22);

        const esquemas = grupo.esquemas || [];
        const headers = ["Estudiante", "C.I.", ...esquemas.map(e => `${e.nombre_corte} (${e.porcentaje}%)`), "Definitiva"];
        const data = filteredStudents.map(insc => {
            let total = 0;
            const row = [
                `${insc.estudiante.nombres} ${insc.estudiante.apellido_paterno}`,
                insc.estudiante.cedula_identidad || ''
            ];
            esquemas.forEach(esq => {
                const calif = insc.calificaciones?.find(c => c.esquema_id === esq.id);
                if (calif) total += (calif.nota * esq.porcentaje / 100);
                row.push(calif ? calif.nota : '-');
            });
            row.push(total.toFixed(2));
            return row;
        });

        autoTable(doc, { startY: 30, head: [headers], body: data });
        doc.save(`Notas_${grupo.nombre.replace(/\s+/g, '_')}.pdf`);
    };

    const exportarAsistenciaPDF = () => {
        if (!grupo) return;
        const doc = new jsPDF();
        doc.text(`Reporte de Asistencia - ${grupo.nombre}`, 14, 15);
        doc.setFontSize(10);
        doc.text(`Fecha del Reporte: ${attendanceDate}`, 14, 22);

        const headers = ["Estudiante", "C.I.", "Estado Actual", "Observaciones", "% Asist. General"];
        const data = filteredStudents.map(insc => {
            const asist = insc.asistencias?.find(a => a.fecha === attendanceDate);
            const stats = getAttendanceStats(insc.asistencias);
            const parsedObs = parseObservaciones(asist?.observaciones);
            return [
                `${insc.estudiante.nombres} ${insc.estudiante.apellido_paterno}`,
                insc.estudiante.cedula_identidad || '',
                asist?.estado || 'Sin marcar',
                parsedObs.text || '',
                `${stats.porcentaje}% (${stats.presentes}/${stats.total})`
            ];
        });

        autoTable(doc, { startY: 30, head: [headers], body: data });
        doc.save(`Asistencia_${grupo.nombre.replace(/\s+/g, '_')}_${attendanceDate}.pdf`);
    };

    const openAvanzarModal = async () => {
        setSaving(true);
        try {
            const data = await teacherService.getOpcionesAvance(grupo.id);
            setOpcionesAvance(data);
            setAvanceData({
                materia_id: '',
                modulo_id: '',
                nuevo_nombre: grupo.nombre // Default to current name, user can edit
            });
            setShowAvanzarModal(true);
        } catch (error) {
            alert('Error al cargar opciones de avance: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleAvanzarGrupo = async (e) => {
        e.preventDefault();
        if (!avanceData.materia_id || !avanceData.modulo_id || !avanceData.nuevo_nombre) {
            alert("Debes seleccionar la materia, el módulo y definir el nuevo nombre del grupo.");
            return;
        }
        if (!window.confirm("¿Estás seguro de cerrar este módulo? Los datos quedarán congelados y no se podrán modificar luego.")) return;
        setSaving(true);
        try {
            const res = await teacherService.avanzarGrupo(grupo.id, { 
                comentario_avance: comentarioAvance,
                materia_id: parseInt(avanceData.materia_id),
                modulo_id: parseInt(avanceData.modulo_id),
                nuevo_nombre: avanceData.nuevo_nombre
            });
            alert("El grupo se avanzó correctamente. " + (res.nuevo_grupo_id ? `Nuevo Grupo ID: ${res.nuevo_grupo_id}` : ""));
            setShowAvanzarModal(false);
            window.location.href = '/dashboard/docente/grupos';
        } catch (error) {
            alert(error.message || "Error al avanzar grupo");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div style={{ padding: '2rem' }}>Cargando grupo...</div>;
    if (!grupo) return <div style={{ padding: '2rem' }}>Grupo no encontrado</div>;

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{grupo.nombre} {grupo.estado === 'Finalizado' && <span style={{fontSize: '1rem', color: '#ef4444'}}>(Cerrado)</span>}</h2>
                        <p style={{ color: 'var(--text-muted)' }}>{grupo.materias?.[0]?.nombre} - {grupo.modulo?.nombre}</p>
                    </div>
                    {grupo.estado !== 'Finalizado' && (
                        <button onClick={openAvanzarModal} className="btn btn-primary" style={{ padding: '0.6rem 1.25rem', fontWeight: '600', backgroundColor: '#10b981', borderColor: '#10b981' }} disabled={saving}>
                            🚀 Cerrar Módulo y Avanzar
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '2rem' }}>
                <button 
                    onClick={() => setActiveTab('notas')}
                    style={{ 
                        padding: '0.75rem 1.5rem', border: 'none', background: 'none', cursor: 'pointer',
                        color: activeTab === 'notas' ? 'var(--primary)' : 'var(--text-muted)',
                        fontWeight: '600', borderBottom: activeTab === 'notas' ? '2px solid var(--primary)' : 'none'
                    }}
                >
                    <ClipboardList size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} /> Notas
                </button>
                <button 
                    onClick={() => setActiveTab('asistencia')}
                    style={{ 
                        padding: '0.75rem 1.5rem', border: 'none', background: 'none', cursor: 'pointer',
                        color: activeTab === 'asistencia' ? 'var(--primary)' : 'var(--text-muted)',
                        fontWeight: '600', borderBottom: activeTab === 'asistencia' ? '2px solid var(--primary)' : 'none'
                    }}
                >
                    <Users size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} /> Asistencia
                </button>
                <button 
                    onClick={() => setActiveTab('config')}
                    style={{ 
                        padding: '0.75rem 1.5rem', border: 'none', background: 'none', cursor: 'pointer',
                        color: activeTab === 'config' ? 'var(--primary)' : 'var(--text-muted)',
                        fontWeight: '600', borderBottom: activeTab === 'config' ? '2px solid var(--primary)' : 'none'
                    }}
                >
                    <Settings size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} /> Esquema Evaluativo
                </button>
            </div>

            {/* Controls Header */}
            {(activeTab === 'notas' || activeTab === 'asistencia') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div className="input-group" style={{ marginBottom: 0, minWidth: '300px', flex: 1 }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input 
                                type="text" 
                                className="text-input" 
                                placeholder="Buscar estudiante por nombre o C.I..."
                                style={{ paddingLeft: '2.5rem', marginBottom: 0 }}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        {activeTab === 'notas' && (
                            <button onClick={exportarNotasPDF} className="btn" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: '600' }}>
                                <Download size={18} style={{ marginRight: '0.5rem' }} /> Exportar Notas
                            </button>
                        )}
                        {activeTab === 'asistencia' && (
                            <button onClick={exportarAsistenciaPDF} className="btn" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: '600' }}>
                                <Download size={18} style={{ marginRight: '0.5rem' }} /> Exportar Asistencia
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Tab: NOTAS */}
            {activeTab === 'notas' && (
                <div className="glass-panel" style={{ overflowX: 'auto' }}>
                    <div style={{ padding: '1rem', background: 'var(--bg-color)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        <Calculator size={16} /> <strong>Tip:</strong> Puedes usar el botón de comentarios para crear "Sub-notas" (ej. varios prácticos) que se promediarán automáticamente.
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '1rem' }}>Estudiante</th>
                                {grupo.esquemas?.map(e => (
                                    <th key={e.id} style={{ padding: '1rem', textAlign: 'center' }}>
                                        {e.nombre_corte} ({e.porcentaje}%)
                                    </th>
                                ))}
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Definitiva</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map(insc => {
                                let total = 0;
                                return (
                                    <tr key={insc.id} style={{ borderBottom: '1px solid var(--bg-color)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: '600' }}>{insc.estudiante.nombres} {insc.estudiante.apellido_paterno}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CI: {insc.estudiante.cedula_identidad}</div>
                                        </td>
                                        {grupo.esquemas?.map(esq => {
                                            const calif = insc.calificaciones?.find(c => c.esquema_id === esq.id);
                                            const parsedObs = parseObservaciones(calif?.observaciones);
                                            const hasSubNotas = parsedObs.sub_notas.length > 0;
                                            
                                            if (calif) total += (calif.nota * esq.porcentaje / 100);
                                            return (
                                                <td key={esq.id} style={{ padding: '0.5rem', textAlign: 'center' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                                                        <input 
                                                            type="number" 
                                                            step="0.1" min="0" max="100"
                                                            defaultValue={calif?.nota || ''}
                                                            readOnly={hasSubNotas}
                                                            onBlur={(e) => {
                                                                if(!hasSubNotas && e.target.value) {
                                                                    let val = parseFloat(e.target.value);
                                                                    if (val > 100) val = 100;
                                                                    if (val < 0) val = 0;
                                                                    e.target.value = val;
                                                                    handleSaveNota(insc.id, esq.id, val, calif?.observaciones);
                                                                }
                                                            }}
                                                            className="text-input"
                                                            style={{ 
                                                                width: '60px', textAlign: 'center', marginBottom: 0, padding: '0.25rem',
                                                                backgroundColor: hasSubNotas ? 'var(--bg-secondary)' : 'white',
                                                                cursor: hasSubNotas ? 'not-allowed' : 'text'
                                                            }}
                                                            title={hasSubNotas ? "Nota calculada por promedio de sub-notas" : "Ingresar nota"}
                                                        />
                                                        <button 
                                                            onClick={() => openObsModal('nota', insc, esq.id)}
                                                            className="btn" 
                                                            style={{ 
                                                                padding: '0.35rem', 
                                                                background: hasSubNotas || parsedObs.text ? 'var(--primary-light)' : 'transparent', 
                                                                color: hasSubNotas || parsedObs.text ? 'var(--primary)' : 'var(--text-muted)', 
                                                                border: 'none',
                                                                position: 'relative'
                                                            }}
                                                            title="Desglose y Observaciones"
                                                        >
                                                            {hasSubNotas ? <Calculator size={16} /> : <MessageSquare size={16} />}
                                                        </button>
                                                    </div>
                                                </td>
                                            );
                                        })}
                                        <td style={{ padding: '1rem', textAlign: 'center', fontWeight: '700', color: total >= 60 ? 'var(--primary)' : '#ef4444' }}>
                                            {total.toFixed(2)}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {(!grupo.esquemas || grupo.esquemas.length === 0) && (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                            No has configurado un esquema de evaluación aún. 
                            <button onClick={() => setActiveTab('config')} style={{ color: 'var(--primary)', border: 'none', background: 'none', cursor: 'pointer', fontWeight: '600' }}>
                                Ir a Configuración
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Tab: ASISTENCIA */}
            {activeTab === 'asistencia' && (
                <div className="glass-panel">
                    <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <CalendarIcon size={20} color="var(--primary)" />
                            <div style={{ fontWeight: '600' }}>Fecha de asistencia: </div>
                            <input 
                                type="date" 
                                className="text-input" 
                                style={{ marginBottom: 0, padding: '0.4rem', width: 'auto' }}
                                value={attendanceDate}
                                onChange={(e) => setAttendanceDate(e.target.value)}
                            />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Haz clic en los botones para marcar estado</div>
                            <button onClick={handleMarcarTodosPresentes} className="btn btn-primary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}>
                                <CheckCircle size={16} style={{ marginRight: '0.25rem' }} /> Marcar Todos Presentes
                            </button>
                        </div>
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '1rem' }}>Estudiante</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Estado Actual</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>% Asistencia General</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map(insc => {
                                const asist = insc.asistencias?.find(a => a.fecha === attendanceDate);
                                const parsedObs = parseObservaciones(asist?.observaciones);
                                const stats = getAttendanceStats(insc.asistencias);
                                
                                return (
                                    <tr key={insc.id} style={{ borderBottom: '1px solid var(--bg-color)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            {insc.estudiante.nombres} {insc.estudiante.apellido_paterno}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                                            <span className="tag-badge" style={{ 
                                                backgroundColor: asist?.estado === 'Presente' ? '#dcfce7' : asist?.estado === 'Ausente' ? '#fee2e2' : asist?.estado === 'Justificado' ? '#fef3c7' : 'var(--bg-secondary)',
                                                color: asist?.estado === 'Presente' ? '#166534' : asist?.estado === 'Ausente' ? '#991b1b' : asist?.estado === 'Justificado' ? '#b45309' : '#475569'
                                            }}>
                                                {asist?.estado || 'Sin marcar'}
                                            </span>
                                            {parsedObs.text && (
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                    💬 {parsedObs.text}
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: stats.porcentaje < 75 ? '#ef4444' : 'var(--text-main)' }}>
                                            {stats.total > 0 ? (
                                                <>
                                                    {stats.porcentaje}%
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>{stats.presentes}/{stats.total} días</div>
                                                </>
                                            ) : (
                                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>Sin registros</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                                                <button onClick={() => handleSaveAsistencia(insc.id, 'Presente', asist?.observaciones)} className="btn" style={{ padding: '0.25rem 0.5rem', background: '#22c55e', color: 'white' }} title="Presente"><Check size={14} /></button>
                                                <button onClick={() => handleSaveAsistencia(insc.id, 'Ausente', asist?.observaciones)} className="btn" style={{ padding: '0.25rem 0.5rem', background: '#ef4444', color: 'white' }} title="Ausente"><X size={14} /></button>
                                                <button onClick={() => handleSaveAsistencia(insc.id, 'Justificado', asist?.observaciones)} className="btn" style={{ padding: '0.25rem 0.5rem', background: '#f59e0b', color: 'white', fontWeight: 'bold' }} title="Licencia / Justificado">L</button>
                                                <button onClick={() => openObsModal('asistencia', insc)} className="btn" style={{ padding: '0.25rem 0.5rem', background: 'var(--surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }} title="Añadir Observación/Justificativo"><MessageSquare size={14} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Tab: CONFIG */}
            {activeTab === 'config' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h4 style={{ fontWeight: '700' }}>Cortes Evaluativos</h4>
                        <button className="btn btn-primary" onClick={() => { setNewEsquema({ id: null, nombre_corte: '', porcentaje: 20 }); setShowEsquemaModal(true); }}>
                            <Plus size={16} /> Nuevo Corte
                        </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                        {grupo.esquemas?.map(esq => {
                            // Check if this schema is already in use (has grades)
                            const isInUse = grupo.estudiantes_detalle?.some(insc => 
                                insc.calificaciones?.some(c => c.esquema_id === esq.id)
                            );

                            return (
                                <div key={esq.id} className="glass-panel" style={{ padding: '1.25rem', position: 'relative' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ fontWeight: '700', marginBottom: '0.25rem' }}>{esq.nombre_corte}</div>
                                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                                            <button 
                                                onClick={() => !isInUse && handleEditEsquema(esq)} 
                                                className="btn" 
                                                style={{ padding: '0.25rem', background: 'transparent', border: 'none', color: isInUse ? 'var(--text-muted)' : 'var(--text-muted)', cursor: isInUse ? 'not-allowed' : 'pointer' }}
                                                title={isInUse ? "No se puede editar: ya tiene calificaciones" : "Editar"}
                                                disabled={isInUse}
                                            >
                                                <Edit size={14} />
                                            </button>
                                            <button 
                                                onClick={() => !isInUse && handleDeleteEsquema(esq.id)} 
                                                className="btn" 
                                                style={{ padding: '0.25rem', background: 'transparent', border: 'none', color: isInUse ? '#fecaca' : '#ef4444', cursor: isInUse ? 'not-allowed' : 'pointer' }}
                                                title={isInUse ? "No se puede eliminar: ya tiene calificaciones" : "Eliminar"}
                                                disabled={isInUse}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                    <div style={{ fontSize: '1.25rem', color: 'var(--primary)', fontWeight: '800' }}>{esq.porcentaje}%</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                        Estado: {esq.estado} 
                                        {isInUse && <span style={{ color: '#f59e0b', fontWeight: 'bold' }}> (Bloqueado - En Uso)</span>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Modal Nuevo/Editar Esquema */}
                    {showEsquemaModal && (
                        <div style={{
                            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                        }}>
                            <div className="glass-panel" style={{ width: '90%', maxWidth: '400px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>{newEsquema.id ? 'Editar Corte' : 'Nuevo Corte Evaluativo'}</h3>
                                <form onSubmit={handleCreateOrUpdateEsquema}>
                                    <div className="input-group">
                                        <label className="input-label">Nombre (Ej: Primer Parcial)</label>
                                        <input 
                                            type="text" className="text-input" required
                                            value={newEsquema.nombre_corte}
                                            onChange={(e) => setNewEsquema({...newEsquema, nombre_corte: e.target.value})}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Porcentaje (1-100)</label>
                                        <input 
                                            type="number" className="text-input" required min="1" max="100"
                                            value={newEsquema.porcentaje}
                                            onChange={(e) => setNewEsquema({...newEsquema, porcentaje: e.target.value})}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                        <button type="button" className="btn" onClick={() => setShowEsquemaModal(false)}>Cancelar</button>
                                        <button type="submit" className="btn btn-primary" disabled={saving}>{newEsquema.id ? 'Guardar Cambios' : 'Crear Corte'}</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* MODAL OBSERVACIONES & SUB-NOTAS */}
            {obsModal.open && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1100, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700' }}>
                            {obsModal.type === 'nota' ? 'Desglose y Observaciones' : 'Detalles de Asistencia'}
                        </h3>
                        
                        {obsModal.type === 'asistencia' && (
                            <div className="input-group">
                                <label className="input-label">Estado de Asistencia</label>
                                <select 
                                    className="text-input"
                                    value={obsModal.estadoVal}
                                    onChange={(e) => setObsModal({...obsModal, estadoVal: e.target.value})}
                                >
                                    <option value="Presente">Presente</option>
                                    <option value="Ausente">Ausente</option>
                                    <option value="Justificado">Falta Justificada</option>
                                </select>
                            </div>
                        )}

                        {obsModal.type === 'nota' && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                    <label className="input-label" style={{ marginBottom: 0 }}>Sub-notas (Promediadas)</label>
                                    <button type="button" onClick={handleAddSubNota} className="btn" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>
                                        <Plus size={14} /> Añadir
                                    </button>
                                </div>
                                
                                {obsModal.sub_notas.length === 0 ? (
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                        <div style={{ fontStyle: 'italic', marginBottom: '0.5rem' }}>
                                            Sin sub-notas. La nota se ingresará directamente.
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label" style={{ fontSize: '0.8rem' }}>Nota Directa</label>
                                            <input 
                                                type="number" step="0.1" min="0" max="100" className="text-input"
                                                value={obsModal.notaVal}
                                                onChange={(e) => setObsModal({...obsModal, notaVal: parseFloat(e.target.value) || 0})}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        {obsModal.sub_notas.map((sub, idx) => (
                                            <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                <input 
                                                    type="text" className="text-input" style={{ marginBottom: 0, flex: 1 }}
                                                    placeholder="Descripción" value={sub.label}
                                                    onChange={(e) => handleUpdateSubNota(idx, 'label', e.target.value)}
                                                />
                                                <input 
                                                    type="number" step="0.1" min="0" max="100" className="text-input" style={{ marginBottom: 0, width: '80px' }}
                                                    placeholder="Nota" value={sub.nota}
                                                    onChange={(e) => handleUpdateSubNota(idx, 'nota', e.target.value)}
                                                />
                                                <button onClick={() => handleRemoveSubNota(idx)} className="btn" style={{ padding: '0.5rem', color: '#ef4444' }}>
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ))}
                                        <div style={{ textAlign: 'right', fontWeight: '700', marginTop: '0.5rem', color: 'var(--primary)' }}>
                                            Promedio Calculado: {(obsModal.sub_notas.reduce((a,c) => a + parseFloat(c.nota||0), 0) / obsModal.sub_notas.length).toFixed(2)}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="input-group">
                            <label className="input-label">Observación / Comentario</label>
                            <textarea 
                                className="text-input" 
                                rows="3"
                                placeholder="Escribe aquí algún detalle adicional..."
                                value={obsModal.value}
                                onChange={(e) => setObsModal({...obsModal, value: e.target.value})}
                            ></textarea>
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                            <button className="btn" onClick={() => setObsModal({ open: false, targetId: null, esquemaId: null, type: '', value: '', notaVal: 0, estadoVal: '', sub_notas: [] })}>Cancelar</button>
                            <button className="btn btn-primary" onClick={handleSaveObs}>Guardar</button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL AVANZAR GRUPO */}
            {showAvanzarModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1200, backdropFilter: 'blur(4px)'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface)' }}>
                        <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem', fontWeight: '700', color: '#10b981' }}>🚀 Avanzar al Siguiente Nivel</h3>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                            Al confirmar, este grupo se marcará como <strong>Finalizado</strong> y ya no podrás modificar sus notas.
                            Si hay un nivel siguiente configurado, se creará un nuevo grupo automáticamente para ti con los alumnos que tengan nota promedio <strong>≥ 60</strong>.
                        </p>
                        <form onSubmit={handleAvanzarGrupo}>
                            <div className="input-group">
                                <label className="input-label" style={{ fontWeight: '600' }}>Nuevo Nombre del Grupo</label>
                                <input 
                                    type="text" className="text-input" required
                                    value={avanceData.nuevo_nombre}
                                    onChange={(e) => setAvanceData({...avanceData, nuevo_nombre: e.target.value})}
                                    disabled={saving}
                                />
                            </div>
                            
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <div className="input-group" style={{ flex: 1 }}>
                                    <label className="input-label" style={{ fontWeight: '600' }}>Siguiente Materia a Dictar</label>
                                    <select 
                                        className="text-input" required
                                        value={avanceData.materia_id}
                                        onChange={(e) => setAvanceData({...avanceData, materia_id: e.target.value})}
                                        disabled={saving}
                                    >
                                        <option value="">-- Seleccionar Materia --</option>
                                        {opcionesAvance.materias.map(m => (
                                            <option key={m.id} value={m.id}>{m.nombre} ({m.creditos} crts)</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="input-group" style={{ flex: 1 }}>
                                    <label className="input-label" style={{ fontWeight: '600' }}>Módulo de Asignación</label>
                                    <select 
                                        className="text-input" required
                                        value={avanceData.modulo_id}
                                        onChange={(e) => setAvanceData({...avanceData, modulo_id: e.target.value})}
                                        disabled={saving}
                                    >
                                        <option value="">-- Seleccionar Módulo --</option>
                                        {opcionesAvance.modulos.map(m => (
                                            <option key={m.id} value={m.id}>{m.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="input-group">
                                <label className="input-label" style={{ fontWeight: '600' }}>Reporte de Avance (Obligatorio)</label>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Indica el libro utilizado, las unidades cubiertas y cualquier otra observación para el registro académico.</p>
                                <textarea 
                                    className="text-input" 
                                    rows="4" required
                                    placeholder="Ej: Terminamos el Libro Top Notch 1 hasta la unidad 6. Los estudiantes tienen buena base gramatical."
                                    value={comentarioAvance}
                                    onChange={(e) => setComentarioAvance(e.target.value)}
                                    disabled={saving}
                                ></textarea>
                            </div>
                            
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn" onClick={() => setShowAvanzarModal(false)} disabled={saving}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" style={{ backgroundColor: '#10b981', borderColor: '#10b981' }} disabled={saving || !comentarioAvance.trim() || !avanceData.materia_id || !avanceData.modulo_id}>
                                    {saving ? 'Procesando...' : 'Confirmar Avance'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: scale(0.98); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>
    );
}
