import React from 'react';
import { useTracker } from 'meteor/react-meteor-data';
import {
    ShopsCollection,
    EmployeesCollection,
    ProductsCollection,
    SalesCollection
} from '../api/collections';

export const Dashboard = () => {
    const stats = useTracker(() => {
        Meteor.subscribe('shops');
        Meteor.subscribe('employees');
        Meteor.subscribe('products');
        Meteor.subscribe('sales');

        return {
            shopsCount: ShopsCollection.find().count(),
            employeesCount: EmployeesCollection.find().count(),
            productsCount: ProductsCollection.find().count(),
            salesCount: SalesCollection.find().count()
        };
    }, []);

    const cards = [
        { title: 'Магазинов', count: stats.shopsCount, icon: '🏪', color: '#3498db' },
        { title: 'Сотрудников', count: stats.employeesCount, icon: '👥', color: '#2ecc71' },
        { title: 'Товаров', count: stats.productsCount, icon: '📦', color: '#e74c3c' },
        { title: 'Продаж', count: stats.salesCount, icon: '💰', color: '#f39c12' }
    ];

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Панель управления</h1>
            <p style={styles.subtitle}>Общая статистика системы</p>

            <div style={styles.grid}>
                {cards.map((card, index) => (
                    <div key={index} style={{ ...styles.card, borderTopColor: card.color }}>
                        <div style={styles.cardIcon}>{card.icon}</div>
                        <div style={styles.cardContent}>
                            <div style={styles.cardCount}>{card.count}</div>
                            <div style={styles.cardTitle}>{card.title}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div style={styles.info}>
                <h2>Добро пожаловать!</h2>
                <p>
                    Это система управления сетью магазинов. Используйте навигационное меню слева
                    для доступа к различным разделам системы.
                </p>
                <ul style={styles.featureList}>
                    <li>Управление магазинами и их адресами</li>
                    <li>Учет сотрудников и их персональных данных</li>
                    <li>Каталог товаров с единицами измерения</li>
                    <li>Контроль наличия товаров в магазинах</li>
                    <li>Регистрация продаж</li>
                </ul>
            </div>
        </div>
    );
};

const styles = {
    container: {
        padding: '30px'
    },
    title: {
        margin: '0 0 10px 0',
        fontSize: '32px',
        color: '#2c3e50'
    },
    subtitle: {
        margin: '0 0 30px 0',
        fontSize: '16px',
        color: '#7f8c8d'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '40px'
    },
    card: {
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '25px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        borderTop: '4px solid #3498db'
    },
    cardIcon: {
        fontSize: '48px',
        marginRight: '20px'
    },
    cardContent: {
        flex: 1
    },
    cardCount: {
        fontSize: '36px',
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: '5px'
    },
    cardTitle: {
        fontSize: '14px',
        color: '#7f8c8d',
        textTransform: 'uppercase',
        letterSpacing: '1px'
    },
    info: {
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '30px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        lineHeight: '1.6',
        color: '#2c3e50'
    },
    featureList: {
        marginTop: '15px',
        paddingLeft: '20px'
    }
};
