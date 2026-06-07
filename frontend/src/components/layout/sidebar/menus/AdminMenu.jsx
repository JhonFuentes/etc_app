import SidebarItem from '../SidebarItem';
import { Users, Settings, Database, Activity, ShieldCheck, UserCircle, GraduationCap, BookOpen, Layers, Briefcase } from 'lucide-react';

export default function AdminMenu() {
    return (
        <>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Administración
            </div>
            <SidebarItem icon={Users} label="Usuarios y Roles" to="/dashboard/admin/usuarios" />
            <SidebarItem icon={UserCircle} label="Gestión de Personas" to="/dashboard/admin/personas" />
            <SidebarItem icon={Briefcase} label="Prácticas Profesionales" to="/dashboard/admin/practicas" />
            <SidebarItem icon={Activity} label="Estado del Sistema" to="/dashboard/admin/estado" />

            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Gestión Académica
            </div>
            <SidebarItem icon={GraduationCap} label="Carreras" to="/dashboard/admin/carreras" />
            <SidebarItem icon={BookOpen} label="Materias" to="/dashboard/admin/materias" />
            <SidebarItem icon={Layers} label="Grupos / Clases" to="/dashboard/admin/grupos" />
            <SidebarItem icon={Database} label="Malla Curricular" to="/dashboard/admin/malla" />
            
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', marginTop: '1rem', paddingLeft: '1rem' }}>
                Configuración General
            </div>
            <SidebarItem icon={Database} label="Sedes y Aulas" to="/dashboard/admin/sedes" />
            <SidebarItem icon={Settings} label="Parámetros Globales" to="/dashboard/admin/configuracion" />
        </>
    );
}
