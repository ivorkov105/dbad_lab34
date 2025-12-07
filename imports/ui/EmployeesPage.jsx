import React, { useState } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { EmployeesCollection, PassportsCollection, ShopsCollection, DepartmentsCollection } from '../api/collections';

export const EmployeesPage = () => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        last_name: '', first_name: '', middle_name: '', address: '',
        birth_date: '', passport_id: '', shop_id: ''
    });
    const [error, setError] = useState('');

    const { employees, passports, shops, departments } = useTracker(() => {
        Meteor.subscribe('employees');
        Meteor.subscribe('passports');
        Meteor.subscribe('shops');
        Meteor.subscribe('departments');

        return {
            employees: EmployeesCollection.find({}, { sort: { last_name: 1 } }).fetch(),
            passports: PassportsCollection.find().fetch(),
            shops: ShopsCollection.find().fetch(),
            departments: DepartmentsCollection.find().fetch()
        };
    }, []);

    const getPassportInfo = (passportId) => {
        const passport = passports.find(p => p._id === passportId);
        if (!passport) return 'Неизвестен';
        const dept = departments.find(d => d._id === passport.department_id);
        return `${passport.passport_num} (${dept?.depart_name || 'Нет отдела'})`;
    };

    const getShopName = (shopId) => {
        const shop = shops.find(s => s._id === shopId);
        return shop?.shop_name || 'Неизвестен';
    };

    const resetForm = () => {
        setFormData({ last_name: '', first_name: '', middle_name: '', address: '', birth_date: '', passport_id: '', shop_id: '' });
        setIsAdding(false);
        setEditingId(null);
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        const data = {
            ...formData,
            birth_date: new Date(formData.birth_date)
        };

        const method = editingId ? 'employees.update' : 'employees.insert';
        const args = editingId ? [editingId, data] : [data];

        Meteor.call(method, ...args, (err) => {
            if (err) {
                setError(err.reason || err.message);
            } else {
                resetForm();
            }
        });
    };

    const handleEdit = (employee) => {
        setFormData({
            ...employee,
            birth_date: new Date(employee.birth_date).toISOString().split('T')[0]
        });
        setEditingId(employee._id);
        setIsAdding(false);
    };

    const handleDelete = (employeeId) => {
        if (confirm('Удалить этого сотрудника?')) {
            Meteor.call('employees.remove', employeeId, (err) => {
                if (err) {
                    alert(err.reason || err.message);
                }
            });
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>👥 Сотрудники</h1>
                {!isAdding && !editingId && (
                    <button onClick={() => setIsAdding(true)} style={styles.addButton}>
                        + Добавить сотрудника
                    </button>
                )}
            </div>

            {(isAdding || editingId) && (
                <div style={styles.formContainer}>
                    <h3>{editingId ? 'Редактирование сотрудника' : 'Новый сотрудник'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formRow}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Фамилия:</label>
                                <input type="text" value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} style={styles.input} required maxLength={100} />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Имя:</label>
                                <input type="text" value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} style={styles.input} required maxLength={100} />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Отчество:</label>
                                <input type="text" value={formData.middle_name} onChange={(e) => setFormData({ ...formData, middle_name: e.target.value })} style={styles.input} required maxLength={100} />
                            </div>
                        </div>

                        <div style={styles.formRow}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Адрес:</label>
                                <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} style={styles.input} required maxLength={255} />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Дата рождения:</label>
                                <input type="date" value={formData.birth_date} onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })} style={styles.input} required />
                            </div>
                        </div>

                        <div style={styles.formRow}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Паспорт:</label>
                                <select value={formData.passport_id} onChange={(e) => setFormData({ ...formData, passport_id: e.target.value })} style={styles.input} required>
                                    <option value="">Выберите паспорт</option>
                                    {passports.map(p => (
                                        <option key={p._id} value={p._id}>{p.passport_num}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Магазин:</label>
                                <select value={formData.shop_id} onChange={(e) => setFormData({ ...formData, shop_id: e.target.value })} style={styles.input} required>
                                    <option value="">Выберите магазин</option>
                                    {shops.map(s => (
                                        <option key={s._id} value={s._id}>{s.shop_name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {error && <div style={styles.error}>{error}</div>}

                        <div style={styles.formButtons}>
                            <button type="submit" style={styles.submitButton}>{editingId ? 'Сохранить' : 'Добавить'}</button>
                            <button type="button" onClick={resetForm} style={styles.cancelButton}>Отмена</button>
                        </div>
                    </form>
                </div >
            )}

            <div style={styles.tableContainer}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>ФИО</th>
                            <th style={styles.th}>Дата рождения</th>
                            <th style={styles.th}>Паспорт</th>
                            <th style={styles.th}>Магазин</th>
                            <th style={styles.th}>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.length === 0 ? (
                            <tr><td colSpan="5" style={styles.empty}>Сотрудники не найдены.</td></tr>
                        ) : (
                            employees.map(emp => (
                                <tr key={emp._id}>
                                    <td style={styles.td}>{`${emp.last_name} ${emp.first_name} ${emp.middle_name}`}</td>
                                    <td style={styles.td}>{new Date(emp.birth_date).toLocaleDateString('ru-RU')}</td>
                                    <td style={styles.td}>{getPassportInfo(emp.passport_id)}</td>
                                    <td style={styles.td}>{getShopName(emp.shop_id)}</td>
                                    <td style={styles.td}>
                                        <button onClick={() => handleEdit(emp)} style={styles.editButton}>✏️</button>
                                        <button onClick={() => handleDelete(emp._id)} style={styles.deleteButton}>🗑️</button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div >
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
