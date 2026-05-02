import SidebarItem from '../SidebarItem';
import { BookOpen, Users, ClipboardCheck, Calendar, BookType } from 'lucide-react';

export default function TeacherMenu() {
    return (
        <>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Mis Clases
            </div>
            <SidebarItem icon={Calendar} label="Mi Horario" to="/dashboard/docente/horario" />
            <SidebarItem icon={BookOpen} label="Mis Grupos Asignados" to="/dashboard/docente/grupos" />
            
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Gestión de Estudiantes
            </div>
            <SidebarItem icon={Users} label="Listado de Estudiantes" to="/dashboard/docente/estudiantes" />
            <SidebarItem icon={ClipboardCheck} label="Toma de Asistencia" to="/dashboard/docente/asistencia" />
            <SidebarItem icon={BookType} label="Registro de Calificaciones" to="/dashboard/docente/calificaciones" />
        </>
    );
}
