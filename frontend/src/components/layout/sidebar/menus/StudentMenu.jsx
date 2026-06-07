import SidebarItem from '../SidebarItem';
import { User, GraduationCap, LibraryBig, ClipboardList, CalendarClock, Briefcase } from 'lucide-react';

export default function StudentMenu() {
    return (
        <>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Mi Portal
            </div>
            <SidebarItem icon={User} label="Mi Perfil" to="/dashboard/estudiante/perfil" />
            <SidebarItem icon={CalendarClock} label="Mi Horario" to="/dashboard/estudiante/horario" />
            
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Académico
            </div>
            <SidebarItem icon={LibraryBig} label="Mis Materias Actuales" to="/dashboard/estudiante/materias" />
            <SidebarItem icon={ClipboardList} label="Mis Calificaciones" to="/dashboard/estudiante/calificaciones" />
            <SidebarItem icon={Briefcase} label="Prácticas Profesionales" to="/dashboard/estudiante/practicas" />
            <SidebarItem icon={GraduationCap} label="Historial Académico" to="/dashboard/estudiante/historial" />
        </>
    );
}
