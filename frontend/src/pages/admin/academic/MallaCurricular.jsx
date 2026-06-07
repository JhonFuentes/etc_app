import { useState, useEffect } from 'react';
import { adminService } from '../../../services/admin.service';
import { Network, Search, ChevronRight, BookOpen, Clock, ArrowLeft } from 'lucide-react';

export default function MallaCurricular() {
    const [carreras, setCarreras] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCarrera, setSelectedCarrera] = useState(null);

    useEffect(() => {
        const fetchCarreras = async () => {
            setLoading(true);
            try {
                const data = await adminService.getCarreras();
                setCarreras(data);
            } catch (error) {
                console.error("Error fetching carreras:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCarreras();
    }, []);

    const filteredCarreras = carreras.filter(c => 
        c.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Group materias by semestre for the selected carrera
    const getMallaGrouped = (carrera) => {
        const grouped = {};
        if (!carrera || !carrera.materias) return grouped;

        carrera.materias.forEach(materia => {
            // Find the link for this specific carrera
            const link = materia.carrera_links?.find(l => l.carrera_id === carrera.id);
            const semestre = link ? link.semestre_o_nivel : 'Sin Semestre';
            
            if (!grouped[semestre]) {
                grouped[semestre] = [];
            }
            grouped[semestre].push(materia);
        });

        return grouped;
    };

    if (selectedCarrera) {
        const malla = getMallaGrouped(selectedCarrera);
        const semestres = Object.keys(malla).sort((a, b) => {
            if (a === 'Sin Semestre') return 1;
            if (b === 'Sin Semestre') return -1;
            return parseInt(a) - parseInt(b);
        });

        return (
            <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <button 
                        onClick={() => setSelectedCarrera(null)}
                        style={{ 
                            background: 'var(--surface)', 
                            border: '1px solid var(--border-color)', 
                            borderRadius: '50%', 
                            width: '40px', 
                            height: '40px', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: 'var(--text-main)',
                            transition: 'all 0.2s'
                        }}
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Malla Curricular: {selectedCarrera.nombre}</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Visualización del plan de estudios por semestre</p>
                    </div>
                </div>

                {semestres.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', backgroundColor: 'var(--surface)' }}>
                        <BookOpen size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
                        <h3 style={{ color: 'var(--text-main)', fontSize: '1.25rem', marginBottom: '0.5rem' }}>Sin materias registradas</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Esta carrera no tiene materias asociadas actualmente en su plan de estudios.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        {semestres.map(semestre => (
                            <div key={semestre} style={{ backgroundColor: 'var(--surface)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                <div style={{ 
                                    backgroundColor: 'var(--primary-light)', 
                                    padding: '1rem 1.5rem', 
                                    borderBottom: '1px solid var(--border-color)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                }}>
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--primary-hover)', margin: 0 }}>
                                        {semestre === 'Sin Semestre' ? 'Materias sin semestre asignado' : `Semestre ${semestre}`}
                                    </h3>
                                    <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--primary)', backgroundColor: 'var(--surface)', padding: '0.25rem 0.75rem', borderRadius: '1rem' }}>
                                        {malla[semestre].length} Materias
                                    </span>
                                </div>
                                <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                                    {malla[semestre].map(materia => (
                                        <div key={materia.id} style={{ 
                                            padding: '1rem', 
                                            borderRadius: '8px', 
                                            border: '1px solid var(--border-color)',
                                            backgroundColor: 'var(--bg-color)',
                                            transition: 'transform 0.2s',
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                                <h4 style={{ fontWeight: '600', color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: '1.3' }}>{materia.nombre}</h4>
                                                {materia.codigo && (
                                                    <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--primary)', backgroundColor: 'var(--primary-light)', padding: '2px 6px', borderRadius: '4px' }}>
                                                        {materia.codigo}
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                <Clock size={14} /> {materia.creditos} Créditos
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>Mallas Curriculares</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Seleccione una carrera para ver su plan de estudios y materias por semestre</p>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
                <div style={{ position: 'relative' }}>
                    <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                        type="text" 
                        placeholder="Buscar carrera..." 
                        className="text-input"
                        style={{ paddingLeft: '2.75rem', marginBottom: 0 }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Cargando carreras...</div>
                ) : filteredCarreras.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>No se encontraron carreras</div>
                ) : filteredCarreras.map(carrera => (
                    <div 
                        key={carrera.id} 
                        className="glass-panel" 
                        style={{ 
                            padding: '1.5rem', 
                            backgroundColor: 'var(--surface)',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            border: '1px solid transparent'
                        }}
                        onClick={() => setSelectedCarrera(carrera)}
                        onMouseOver={(e) => {
                            e.currentTarget.style.transform = 'translateY(-4px)';
                            e.currentTarget.style.borderColor = 'var(--primary-light)';
                            e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
                        }}
                        onMouseOut={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.borderColor = 'transparent';
                            e.currentTarget.style.boxShadow = 'none';
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{ background: 'var(--primary-light)', padding: '0.75rem', borderRadius: '12px' }}>
                                <Network size={24} color="var(--primary)" />
                            </div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.25rem', color: 'var(--text-main)' }}>{carrera.nombre}</h3>
                                <span style={{ 
                                    fontSize: '0.75rem', 
                                    fontWeight: '600', 
                                    color: carrera.estado === 'Activa' || carrera.estado === 'Activo' ? 'var(--primary)' : 'var(--text-muted)',
                                    backgroundColor: carrera.estado === 'Activa' || carrera.estado === 'Activo' ? 'var(--primary-light)' : 'var(--bg-secondary)',
                                    padding: '2px 8px',
                                    borderRadius: '1rem'
                                }}>
                                    {carrera.estado}
                                </span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--bg-secondary)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{carrera.materias?.length || 0}</span> materias en malla
                            </div>
                            <ChevronRight size={18} color="var(--primary)" />
                        </div>
                    </div>
                ))}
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
