import React, { useState } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { Roles } from 'meteor/alanning:roles';

export const UsersManagement = () => {
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({ username: '', password: '', name: '' });
    const [error, setError] = useState('');

    const users = useTracker(() => {
        Meteor.subscribe('allUsers');
        Meteor.subscribe('roles');
        return Meteor.users.find({}).fetch();
    }, []);

    const resetForm = () => {
        setFormData({ username: '', password: '', name: '' });
        setIsAdding(false);
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        Meteor.call('users.register', {
            username: formData.username,
            password: formData.password,
            profile: { name: formData.name }
        }, (err) => {
            if (err) {
                setError(err.reason || err.message);
            } else {
                resetForm();
            }
        });
    };

    const handleRoleChange = (userId, newRole) => {
        Meteor.call('users.updateRole', userId, newRole, (err) => {
            if (err) {
                alert(err.reason || err.message);
            }
        });
    };

    const handleDelete = (userId) => {
        if (confirm('Удалить этого пользователя?')) {
            Meteor.call('users.remove', userId, (err) => {
                if (err) {
                    alert(err.reason || err.message);
                }
            });
        }
    };

    const getUserRole = (user) => {
        if (user.roles && user.roles.includes('admin')) return 'admin';
        if (user.roles && user.roles.includes('user')) return 'user';
        return 'user';
    };

    const isCurrentUser = (userId) => userId === Meteor.userId();

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>⚙️ Управление пользователями</h1>
                {!isAdding && (
                    <button onClick={() => setIsAdding(true)} style={styles.addButton}>
                        + Добавить пользователя
                    </button>
                )}
            </div>

            {isAdding && (
                <div style={styles.formContainer}>
                    <h3>Новый пользователь</h3>
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formRow}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Логин:</label>
                                <input
                                    type="text"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    style={styles.input}
                                    required
                                    minLength={3}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Пароль:</label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    style={styles.input}
                                    required
                                    minLength={6}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Имя:</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    style={styles.input}
                                    required
                                />
                            </div>
                        </div>

                        {error && <div style={styles.error}>{error}</div>}

                        <div style={styles.formButtons}>
                            <button type="submit" style={styles.submitButton}>Добавить</button>
                            <button type="button" onClick={resetForm} style={styles.cancelButton}>Отмена</button>
                        </div>
                    </form>
                </div>
            )}

            <div style={styles.tableContainer}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Логин</th>
                            <th style={styles.th}>Имя</th>
                            <th style={styles.th}>Роль</th>
                            <th style={styles.th}>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user._id} style={isCurrentUser(user._id) ? styles.currentUserRow : {}}>
                                <td style={styles.td}>
                                    {user.username}
                                    {isCurrentUser(user._id) && <span style={styles.badge}> (Вы)</span>}
                                </td>
                                <td style={styles.td}>{user.profile?.name || '-'}</td>
                                <td style={styles.td}>
                                    <select
                                        value={getUserRole(user)}
                                        onChange={(e) => handleRoleChange(user._id, e.target.value)}
                                        style={styles.select}
                                        disabled={isCurrentUser(user._id)}
                                    >
                                        <option value="user">Пользователь</option>
                                        <option value="admin">Администратор</option>
                                    </select>
                                </td>
                                <td style={styles.td}>
                                    {!isCurrentUser(user._id) && (
                                        <button
                                            onClick={() => handleDelete(user._id)}
                                            style={styles.deleteButton}
                                        >
                                            🗑️ Удалить
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '30px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    title: { margin: 0, fontSize: '32px', color: '#2c3e50' },
    addButton: { padding: '12px 24px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' },
    formContainer: { backgroundColor: 'white', padding: '25px', borderRadius: '8px', marginBottom: '30px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
    formRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '20px' },
    formGroup: { display: 'flex', flexDirection: 'column' },
    label: { marginBottom: '5px', fontWeight: 'bold', fontSize: '14px', color: '#2c3e50' },
    input: { padding: '10px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '4px' },
    error: { padding: '10px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '4px', marginBottom: '15px' },
    formButtons: { display: 'flex', gap: '10px' },
    submitButton: { padding: '10px 20px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
    cancelButton: { padding: '10px 20px', backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    tableContainer: { backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', overflow: 'hidden' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { padding: '15px', textAlign: 'left', backgroundColor: '#34495e', color: 'white', fontWeight: 'bold' },
    td: { padding: '12px 15px', borderBottom: '1px solid #ecf0f1' },
    select: { padding: '8px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' },
    deleteButton: { padding: '6px 12px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' },
    currentUserRow: { backgroundColor: '#e8f4fd' },
    badge: { fontSize: '12px', color: '#3498db', fontWeight: 'bold' }
};
