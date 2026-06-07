import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Edit, Trash2, Power, Eye } from 'lucide-react';

export default function ActionMenu({ 
    onEdit, 
    onDelete, 
    onToggleStatus, 
    onView,
    status = 'Activo',
    customActions = [] 
}) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);

    // Normalizar el estado para comparaciones robustas
    const normalizedStatus = (status || 'Activo').toString().trim().toLowerCase();
    const isActive = normalizedStatus === 'activo';

    const actions = [
        { label: 'Ver Detalles', icon: Eye, onClick: onView, show: !!onView },
        { label: 'Modificar', icon: Edit, onClick: onEdit, show: !!onEdit },
        { 
            label: isActive ? 'Desactivar' : 'Activar', 
            icon: Power, 
            onClick: onToggleStatus, 
            show: !!onToggleStatus,
            color: isActive ? '#f59e0b' : '#22c55e'
        },
        ...customActions.map(a => ({ ...a, show: a.show !== false })),
        { label: 'Eliminar', icon: Trash2, onClick: onDelete, show: !!onDelete, color: '#ef4444' },
    ].filter(a => a.show);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (actions.length === 0) return null;

    return (
        <div style={{ position: 'relative', display: 'inline-block' }} ref={menuRef}>
            <button 
                onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen(!isOpen);
                }}
                className="btn-icon"
                style={{
                    background: isOpen ? 'var(--bg-secondary)' : 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                }}
                title="Acciones"
            >
                <MoreHorizontal size={20} color={isOpen ? 'var(--primary)' : 'var(--text-muted)'} />
            </button>

            {isOpen && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '0.5rem',
                    width: '180px',
                    backgroundColor: 'var(--surface)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                    border: '1px solid var(--bg-secondary)',
                    padding: '0.5rem',
                    zIndex: 1000,
                    animation: 'scaleIn 0.2s ease-out'
                }}>
                    {actions.map((action, index) => (
                        <button
                            key={index}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (action.onClick) action.onClick();
                                setIsOpen(false);
                            }}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                padding: '0.65rem 0.75rem',
                                border: 'none',
                                background: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                textAlign: 'left',
                                color: action.color || 'var(--text-main)',
                                fontSize: '0.9rem',
                                fontWeight: '500'
                            }}
                            className="action-menu-item"
                        >
                            <action.icon size={16} />
                            {action.label}
                        </button>
                    ))}
                </div>
            )}

            <style>{`
                @keyframes scaleIn {
                    from { opacity: 0; transform: scale(0.95) translateY(-10px); }
                    to { opacity: 1; transform: scale(1) translateY(0); }
                }
                .action-menu-item:hover {
                    background-color: var(--bg-color) !important;
                    transform: translateX(4px);
                }
            `}</style>
        </div>
    );
}
