import React, { useState } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { DepartmentsCollection } from '../api/collections';

export const DepartmentsPage = () => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ depart_name: '' });
    const [error, setError] = useState('');

    const departments = useTracker(() => {
        Meteor.subscribe('departments');
        return DepartmentsCollection.find({}, { sort: { depart_name: 1 } }).fetch();
    }, []);

    const resetForm = () => {
        setFormData({ depart_name: '' });
        setIsAdding(false);
        setEditingId(null);
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        const method = editingId ? 'departments.update' : 'departments.insert';
        const args = editingId ? [editingId, formData] : [formData];

        Meteor.call(method, ...args, (err) => {
            if (err) {
                setError(err.reason || err.message);
            } else {
                resetForm();
            }
        });
    };

    const handleEdit = (department) => {
        setFormData({ depart_name: department.depart_name });
        setEditingId(department._id);
        setIsAdding(false);
    };

    const handleDelete = (departmentId) => {
        if (confirm('Удалить этот отдел?')) {
            Meteor.call('departments.remove', departmentId, (err) => {
                if (err) {
                    alert(err.reason || err.message);
                }
            });
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>🏢 Отделы выдачи паспортов</h1>
                {!isAdding && !editingId && (
                    <button onClick={() => setIsAdding(true)} style={styles.addButton}>
                        + Добавить отдел
                    </button>
                )}
            </div>

            {(isAdding || editingId) && (
                <div style={styles.formContainer}>
                    <h3>{editingId ? 'Редактирование отдела' : 'Новый отдел'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Название отдела:</label>
                            <input
                                type="text"
                                value={formData.depart_name}
                                onChange={(e) => setFormData({ ...formData, depart_name: e.target.value })}
                                style={styles.input}
                                required
                                maxLength={255}
                                placeholder="Например: УФМС по Московской области"
                            />
                        </div>

                        {error && <div style={styles.error}>{error}</div>}

                        <div style={styles.formButtons}>
                            <button type="submit" style={styles.submitButton}>
                                {editingId ? 'Сохранить' : 'Добавить'}
                            </button>
                            <button type="button" onClick={resetForm} style={styles.cancelButton}>
                                Отмена
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div style={styles.tableContainer}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Название отдела</th>
                            <th style={styles.th}>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {departments.length === 0 ? (
                            <tr>
                                <td colSpan="2" style={styles.empty}>
                                    Отделы не найдены. Добавьте первый отдел.
                                </td>
                            </tr>
                        ) : (
                            departments.map(dept => (
                                <tr key={dept._id}>
                                    <td style={styles.td}>{dept.depart_name}</td>
                                    <td style={styles.td}>
                                        <button onClick={() => handleEdit(dept)} style={styles.editButton}>
                                            ✏️ Изменить
                                        </button>
                                        <button onClick={() => handleDelete(dept._id)} style={styles.deleteButton}>
                                            🗑️ Удалить
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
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
    formGroup: { marginBottom: '20px' },
    label: { marginBottom: '5px', fontWeight: 'bold', fontSize: '14px', color: '#2c3e50', display: 'block' },
    input: { padding: '10px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '4px', width: '100%' },
    error: { padding: '10px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '4px', marginBottom: '15px' },
    formButtons: { display: 'flex', gap: '10px' },
    submitButton: { padding: '10px 20px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
    cancelButton: { padding: '10px 20px', backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    tableContainer: { backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', overflow: 'hidden' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { padding: '15px', textAlign: 'left', backgroundColor: '#34495e', color: 'white', fontWeight: 'bold' },
    td: { padding: '12px 15px', borderBottom: '1px solid #ecf0f1' },
    empty: { padding: '40px', textAlign: 'center', color: '#95a5a6' },
    editButton: { padding: '6px 12px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px', fontSize: '13px' },
    deleteButton: { padding: '6px 12px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }
};
