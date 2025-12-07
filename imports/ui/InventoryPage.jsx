import React, { useState } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { InventoryCollection, ShopsCollection, ProductsCollection } from '../api/collections';

export const InventoryPage = () => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ shop_id: '', product_id: '', quantity: '', price: '' });
    const [error, setError] = useState('');

    const { inventory, shops, products } = useTracker(() => {
        Meteor.subscribe('inventory');
        Meteor.subscribe('shops');
        Meteor.subscribe('products');

        return {
            inventory: InventoryCollection.find().fetch(),
            shops: ShopsCollection.find().fetch(),
            products: ProductsCollection.find().fetch()
        };
    }, []);

    const getShopName = (shopId) => shops.find(s => s._id === shopId)?.shop_name || 'Неизвестен';
    const getProductInfo = (productId) => {
        const p = products.find(pr => pr._id === productId);
        return p ? `${p.prod_name} (${p.unit})` : 'Неизвестен';
    };

    const resetForm = () => {
        setFormData({ shop_id: '', product_id: '', quantity: '', price: '' });
        setIsAdding(false);
        setEditingId(null);
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        const data = {
            ...formData,
            quantity: parseFloat(formData.quantity),
            price: parseFloat(formData.price)
        };

        const method = editingId ? 'inventory.update' : 'inventory.insert';
        const args = editingId ? [editingId, data] : [data];

        Meteor.call(method, ...args, (err) => {
            if (err) {
                setError(err.reason || err.message);
            } else {
                resetForm();
            }
        });
    };

    const handleEdit = (item) => {
        setFormData({ ...formData, ...item, quantity: item.quantity.toString(), price: item.price.toString() });
        setEditingId(item._id);
        setIsAdding(false);
    };

    const handleDelete = (itemId) => {
        if (confirm('Удалить эту запись о наличии?')) {
            Meteor.call('inventory.remove', itemId, (err) => {
                if (err) {
                    alert(err.reason || err.message);
                }
            });
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>📋 Наличие товара</h1>
                {!isAdding && !editingId && (
                    <button onClick={() => setIsAdding(true)} style={styles.addButton}>
                        + Добавить наличие
                    </button>
                )}
            </div>

            {(isAdding || editingId) && (
                <div style={styles.formContainer}>
                    <h3>{editingId ? 'Редактирование наличия' : 'Новая запись наличия'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formRow}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Магазин:</label>
                                <select value={formData.shop_id} onChange={(e) => setFormData({ ...formData, shop_id: e.target.value })} style={styles.input} required>
                                    <option value="">Выберите магазин</option>
                                    {shops.map(s => <option key={s._id} value={s._id}>{s.shop_name}</option>)}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Товар:</label>
                                <select value={formData.product_id} onChange={(e) => setFormData({ ...formData, product_id: e.target.value })} style={styles.input} required>
                                    <option value="">Выберите товар</option>
                                    {products.map(p => <option key={p._id} value={p._id}>{p.prod_name} ({p.unit})</option>)}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Количество:</label>
                                <input type="number" step="0.001" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} style={styles.input} required min="0" />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Цена:</label>
                                <input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} style={styles.input} required min="0" />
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
                            <th style={styles.th}>Магазин</th>
                            <th style={styles.th}>Товар</th>
                            <th style={styles.th}>Количество</th>
                            <th style={styles.th}>Цена</th>
                            <th style={styles.th}>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {inventory.length === 0 ? (
                            <tr><td colSpan="5" style={styles.empty}>Записи о наличии не найдены.</td></tr>
                        ) : (
                            inventory.map(item => (
                                <tr key={item._id}>
                                    <td style={styles.td}>{getShopName(item.shop_id)}</td>
                                    <td style={styles.td}>{getProductInfo(item.product_id)}</td>
                                    <td style={styles.td}>{item.quantity}</td>
                                    <td style={styles.td}>{item.price} ₽</td>
                                    <td style={styles.td}>
                                        <button onClick={() => handleEdit(item)} style={styles.editButton}>✏️</button>
                                        <button onClick={() => handleDelete(item._id)} style={styles.deleteButton}>🗑️</button>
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
