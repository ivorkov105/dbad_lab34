import React, { useState } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { PassportsCollection, DepartmentsCollection } from '../api/collections';

export const PassportsPage = () => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ passport_num: '', issue_date: '', department_id: '' });
    const [error, setError] = useState('');

    const { passports, departments } = useTracker(() => {
        Meteor.subscribe('passports');
        Meteor.subscribe('departments');

        return {
            passports: PassportsCollection.find({}, { sort: { passport_num: 1 } }).fetch(),
            departments: DepartmentsCollection.find().fetch()
        };
    }, []);

    const getDepartmentName = (deptId) => departments.find(d => d._id === deptId)?.depart_name || 'Неизвестен';

    const resetForm = () => {
        setFormData({ passport_num: '', issue_date: '', department_id: '' });
        setIsAdding(false);
        setEditingId(null);
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        const data = {
            ...formData,
            issue_date: new Date(formData.issue_date)
        };

        const method = editingId ? 'passports.update' : 'passports.insert';
        const args = editingId ? [editingId, data] : [data];

        Meteor.call(method, ...args, (err) => {
            if (err) {
                setError(err.reason || err.message);
            } else {
                resetForm();
            }
        });
    };

    const handleEdit = (passport) => {
        setFormData({
            ...passport,
            issue_date: new Date(passport.issue_date).toISOString().split('T')[0]
        });
        setEditingId(passport._id);
        setIsAdding(false);
    };

    const handleDelete = (passportId) => {
        if (confirm('Удалить этот паспорт?')) {
            Meteor.call('passports.remove', passportId, (err) => {
                if (err) {
                    alert(err.reason || err.message);
                }
            });
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>📄 Паспорта</h1>
                {!isAdding && !editingId && (
                    <button onClick={() => setIsAdding(true)} style={styles.addButton}>
                        + Добавить паспорт
                    </button>
                )}
            </div>

            {(isAdding || editingId) && (
                <div style={styles.formContainer}>
                    <h3>{editingId ? 'Редактирование паспорта' : 'Новый паспорт'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formRow}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Номер паспорта:</label>
                                <input
                                    type="text"
                                    value={formData.passport_num}
                                    onChange={(e) => setFormData({ ...formData, passport_num: e.target.value })}
                                    style={styles.input}
                                    required
                                    maxLength={50}
                                    placeholder="0000 000000"
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Дата выдачи:</label>
                                <input
                                    type="date"
                                    value={formData.issue_date}
                                    onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                                    style={styles.input}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Отдел выдачи:</label>
                                <select
                                    value={formData.department_id}
                                    onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                                    style={styles.input}
                                    required
                                >
                                    <option value="">Выберите отдел</option>
                                    {departments.map(d => (
                                        <option key={d._id} value={d._id}>{d.depart_name}</option>
                                    ))}
                                </select>
                            </div>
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
                            <th style={styles.th}>Номер паспорта</th>
                            <th style={styles.th}>Дата выдачи</th>
                            <th style={styles.th}>Отдел выдачи</th>
                            <th style={styles.th}>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {passports.length === 0 ? (
                            <tr>
                                <td colSpan="4" style={styles.empty}>
                                    Паспорта не найдены. Добавьте первый паспорт.
                                </td>
                            </tr>
                        ) : (
                            passports.map(passport => (
                                <tr key={passport._id}>
                                    <td style={styles.td}>{passport.passport_num}</td>
                                    <td style={styles.td}>{new Date(passport.issue_date).toLocaleDateString('ru-RU')}</td>
                                    <td style={styles.td}>{getDepartmentName(passport.department_id)}</td>
                                    <td style={styles.td}>
                                        <button onClick={() => handleEdit(passport)} style={styles.editButton}>
                                            ✏️ Изменить
                                        </button>
                                        <button onClick={() => handleDelete(passport._id)} style={styles.deleteButton}>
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
    empty: { padding: '40px', textAlign: 'center', color: '#95a5a6' },
    editButton: { padding: '6px 12px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px', fontSize: '13px' },
    deleteButton: { padding: '6px 12px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }
};
