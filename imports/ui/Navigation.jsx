import React from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { Roles } from 'meteor/alanning:roles';

export const Navigation = ({ currentPage, onPageChange }) => {
    const { user, isAdmin, loading } = useTracker(() => {
        const rolesHandle = Meteor.subscribe('roles');
        const userHandle = Meteor.subscribe('currentUser');
        const loading = !rolesHandle.ready() || !userHandle.ready();

        const user = Meteor.user();
        const isAdmin = !!user && (
            (Array.isArray(user.roles) && user.roles.includes('admin')) ||
            user.username === 'admin'
        );

        return { user, isAdmin, loading };
    });


    if (loading) return null; // or a loading spinner

    const handleLogout = () => {
        Meteor.logout();
    };

    const pages = [
        { id: 'dashboard', label: '📊 Главная', admin: false },
        { id: 'shops', label: '🏪 Магазины', admin: false },
        { id: 'departments', label: '🏢 Отделы', admin: false },
        { id: 'passports', label: '📄 Паспорта', admin: false },
        { id: 'employees', label: '👥 Сотрудники', admin: false },
        { id: 'products', label: '📦 Товары', admin: false },
        { id: 'inventory', label: '📋 Наличие', admin: false },
        { id: 'sales', label: '💰 Продажи', admin: false }
    ];

    if (isAdmin) {
        pages.push({ id: 'users', label: '⚙️ Пользователи', admin: true });
    }

    return (
        <div style={styles.nav}>
            <div style={styles.navHeader}>
                <h2 style={styles.navTitle}>Сеть Магазинов</h2>
                <div style={styles.userInfo}>
                    <span style={styles.username}>{user?.username}</span>
                    <span style={styles.role}>({isAdmin ? 'Администратор' : 'Пользователь'})</span>
                </div>
            </div>

            <div style={styles.navLinks}>
                {pages.map(page => (
                    <button
                        key={page.id}
                        onClick={() => onPageChange(page.id)}
                        style={{
                            ...styles.navLink,
                            ...(currentPage === page.id ? styles.navLinkActive : {})
                        }}
                    >
                        {page.label}
                    </button>
                ))}
            </div>

            <button onClick={handleLogout} style={styles.logoutButton}>
                🚪 Выйти
            </button>
        </div>
    );
};

const styles = {
    nav: {
        width: '250px',
        backgroundColor: '#2c3e50',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0
    },
    navHeader: {
        padding: '20px',
        borderBottom: '1px solid rgba(255,255,255,0.1)'
    },
    navTitle: {
        margin: '0 0 15px 0',
        fontSize: '20px',
        fontWeight: 'bold'
    },
    userInfo: {
        fontSize: '13px',
        color: '#ecf0f1'
    },
    username: {
        fontWeight: 'bold',
        marginRight: '5px'
    },
    role: {
        color: '#95a5a6'
    },
    navLinks: {
        flex: 1,
        padding: '10px 0',
        overflowY: 'auto'
    },
    navLink: {
        width: '100%',
        padding: '12px 20px',
        backgroundColor: 'transparent',
        color: 'white',
        border: 'none',
        textAlign: 'left',
        cursor: 'pointer',
        fontSize: '14px',
        transition: 'background-color 0.2s'
    },
    navLinkActive: {
        backgroundColor: '#34495e',
        borderLeft: '3px solid #3498db'
    },
    logoutButton: {
        padding: '15px 20px',
        backgroundColor: '#e74c3c',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 'bold'
    }
};
