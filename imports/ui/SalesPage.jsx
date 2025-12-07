import React, { useState } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { SalesCollection, ShopsCollection, ProductsCollection, EmployeesCollection } from '../api/collections';

export const SalesPage = () => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ sale_date: '', shop_id: '', product_id: '', employee_id: '', quantity_sold: '' });
    const [error, setError] = useState('');

    const { sales, shops, products, employees } = useTracker(() => {
        Meteor.subscribe('sales');
        Meteor.subscribe('shops');
        Meteor.subscribe('products');
        Meteor.subscribe('employees');

        return {
            sales: SalesCollection.find({}, { sort: { sale_date: -1 } }).fetch(),
            shops: ShopsCollection.find().fetch(),
            products: ProductsCollection.find().fetch(),
            employees: EmployeesCollection.find().fetch()
        };
    }, []);

    const getShopName = (shopId) => shops.find(s => s._id === shopId)?.shop_name || 'Неизвестен';
    const getProductInfo = (productId) => {
        const p = products.find(pr => pr._id === productId);
        return p ? `${p.prod_name} (${p.unit})` : 'Неизвестен';
    };
    const getEmployeeName = (employeeId) => {
        const emp = employees.find(e => e._id === employeeId);
        return emp ? `${emp.last_name} ${emp.first_name[0]}.${emp.middle_name[0]}.` : 'Неизвестен';
    };

    const resetForm = () => {
        setFormData({ sale_date: '', shop_id: '', product_id: '', employee_id: '', quantity_sold: '' });
        setIsAdding(false);
        setEditingId(null);
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        const data = {
            ...formData,
            sale_date: new Date(formData.sale_date),
            quantity_sold: parseFloat(formData.quantity_sold)
        };

        const method = editingId ? 'sales.update' : 'sales.insert';
        const args = editingId ? [editingId, data] : [data];

        Meteor.call(method, ...args, (err) => {
            if (err) {
                setError(err.reason || err.message);
            } else {
                resetForm();
            }
        });
    };

    const handleEdit = (sale) => {
        setFormData({
            ...sale,
            sale_date: new Date(sale.sale_date).toISOString().slice(0, 16),
            quantity_sold: sale.quantity_sold.toString()
        });
        setEditingId(sale._id);
        setIsAdding(false);
    };

    const handleDelete = (saleId) => {
        if (confirm('Удалить эту продажу?')) {
            Meteor.call('sales.remove', saleId, (err) => {
                if (err) {
                    alert(err.reason || err.message);
                }
            });
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>💰 Продажи</h1>
                {!isAdding && !editingId && (
                    <button onClick={() => setIsAdding(true)} style={styles.addButton}>
                        + Зарегистрировать продажу
                    </button>
                )}
            </div>

            {(isAdding || editingId) && (
                <div style={styles.formContainer}>
                    <h3>{editingId ? 'Редактирование продажи' : 'Новая продажа'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formRow}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Дата и время:</label>
                                <input type="datetime-local" value={formData.sale_date} onChange={(e) => setFormData({ ...formData, sale_date: e.target.value })} style={styles.input} required />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Магазин:</label>
                                <select value={formData.shop_id} onChange={(e) => setFormData({ ...formData, shop_id: e.target.value })} style={styles.input} required>
                                    <option value="">Выберите магазин</option>
                                    {shops.map(s => <option key={s._id} value={s._id}>{s.shop_name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div style={styles.formRow}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Товар:</label>
                                <select value={formData.product_id} onChange={(e) => setFormData({ ...formData, product_id: e.target.value })} style={styles.input} required>
                                    <option value="">Выберите товар</option>
                                    {products.map(p => <option key={p._id} value={p._id}>{p.prod_name} ({p.unit})</option>)}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Сотрудник:</label>
                                <select value={formData.employee_id} onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })} style={styles.input} required>
                                    <option value="">Выберите сотрудника</option>
                                    {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.last_name} {emp.first_name} {emp.middle_name}</option>)}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Количество проданного:</label>
                                <input type="number" step="0.001" value={formData.quantity_sold} onChange={(e) => setFormData({ ...formData, quantity_sold: e.target.value })} style={styles.input} required min="0.001" />
                            </div>
                        </div>

                        {error && <div style={styles.error}>{error}</div>}

                        <div style={styles.formButtons}>
                            <button type="submit" style={styles.submitButton}>{editingId ? 'Сохранить' : 'Добавить'}</button>
                            <button type="button" onClick={resetForm} style={styles.cancelButton}>Отмена</button>
                        </div>
                    </form>
                </div>
            )}

            <div style={styles.tableContainer}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Дата</th>
                            <th style={styles.th}>Магазин</th>
                            <th style={styles.th}>Товар</th>
                            <th style={styles.th}>Сотрудник</th>
                            <th style={styles.th}>Количество</th>
                            <th style={styles.th}>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sales.length === 0 ? (
                            <tr><td colSpan="6" style={styles.empty}>Продажи не найдены.</td></tr>
                        ) : (
                            sales.map(sale => (
                                <tr key={sale._id}>
                                    <td style={styles.td}>{new Date(sale.sale_date).toLocaleString('ru-RU')}</td>
                                    <td style={styles.td}>{getShopName(sale.shop_id)}</td>
                                    <td style={styles.td}>{getProductInfo(sale.product_id)}</td>
                                    <td style={styles.td}>{getEmployeeName(sale.employee_id)}</td>
                                    <td style={styles.td}>{sale.quantity_sold}</td>
                                    <td style={styles.td}>
                                        <button onClick={() => handleEdit(sale)} style={styles.editButton}>✏️</button>
                                        <button onClick={() => handleDelete(sale._id)} style={styles.deleteButton}>🗑️</button>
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
