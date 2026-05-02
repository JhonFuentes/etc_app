import SidebarItem from '../SidebarItem';
import { PieChart, CalendarDays, BookMarked, Briefcase, FileSignature } from 'lucide-react';

export default function DirectorMenu() {
    return (
        <>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Gestión Académica
            </div>
            <SidebarItem icon={CalendarDays} label="Periodos y Módulos" to="/dashboard/director/periodos" />
            <SidebarItem icon={BookMarked} label="Carreras y Mallas" to="/dashboard/director/carreras" />
            
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Control Directivo
            </div>
            <SidebarItem icon={Briefcase} label="Gestión de Docentes" to="/dashboard/director/docentes" />
            <SidebarItem icon={FileSignature} label="Aprobación de Notas" to="/dashboard/director/aprobaciones" />
            <SidebarItem icon={PieChart} label="Reportes Generales" to="/dashboard/director/reportes" />
        </>
    );
}
