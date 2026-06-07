import SidebarItem from '../SidebarItem';
import { Network, Users, BookMarked, Briefcase, GraduationCap } from 'lucide-react';

export default function DirectorMenu() {
    return (
        <>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Supervisión Académica
            </div>
            <SidebarItem icon={BookMarked} label="Malla Curricular" to="/dashboard/admin/malla" />
            <SidebarItem icon={Network} label="Seguimiento de Grupos" to="/dashboard/admin/grupos" />
            
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Control Institucional
            </div>
            <SidebarItem icon={Users} label="Directorio General" to="/dashboard/admin/personas" />
            <SidebarItem icon={Briefcase} label="Prácticas Profesionales" to="/dashboard/admin/practicas" />
        </>
    );
}
