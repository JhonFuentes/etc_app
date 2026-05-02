import { NavLink } from 'react-router-dom';

export default function SidebarItem({ icon: Icon, label, to = "#" }) {
    return (
        <NavLink 
            to={to} 
            style={({ isActive }) => ({ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.75rem', 
                padding: '0.85rem 1rem', 
                color: isActive && to !== "#" ? 'var(--primary)' : 'var(--text-muted)', 
                background: isActive && to !== "#" ? 'var(--primary-light)' : 'transparent',
                borderRadius: 'var(--radius-sm)', 
                textDecoration: 'none', 
                fontWeight: isActive && to !== "#" ? '600' : '500', 
                transition: 'var(--transition)' 
            })}
            className="sidebar-link"
        >
            <Icon size={20} /> 
            <span>{label}</span>
        </NavLink>
    );
}
