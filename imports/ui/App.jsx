import React, { useState } from 'react';
import { useTracker } from 'meteor/react-meteor-data';
import { LoginPage } from './LoginPage.jsx';
import { Navigation } from './Navigation.jsx';
import { Dashboard } from './Dashboard.jsx';
import { ShopsPage } from './ShopsPage.jsx';
import { DepartmentsPage } from './DepartmentsPage.jsx';
import { PassportsPage } from './PassportsPage.jsx';
import { EmployeesPage } from './EmployeesPage.jsx';
import { ProductsPage } from './ProductsPage.jsx';
import { InventoryPage } from './InventoryPage.jsx';
import { SalesPage } from './SalesPage.jsx';
import { UsersManagement } from './UsersManagement.jsx';

export const App = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const user = useTracker(() => {
    Meteor.subscribe('currentUser');
    return Meteor.user();
  }, []);

  const isLoggingIn = useTracker(() => Meteor.loggingIn(), []);

  if (isLoggingIn) {
    return (
      <div style={styles.loading}>
        <div style={styles.loadingText}>Загрузка...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'shops':
        return <ShopsPage />;
      case 'departments':
        return <DepartmentsPage />;
      case 'passports':
        return <PassportsPage />;
      case 'employees':
        return <EmployeesPage />;
      case 'products':
        return <ProductsPage />;
      case 'inventory':
        return <InventoryPage />;
      case 'sales':
        return <SalesPage />;
      case 'users':
        return <UsersManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div style={styles.app}>
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      <div style={styles.content}>
        {renderPage()}
      </div>
    </div>
  );
};

const styles = {
  app: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#ecf0f1',
    fontFamily: 'Arial, sans-serif'
  },
  content: {
    marginLeft: '250px',
    flex: 1,
    minHeight: '100vh'
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#ecf0f1'
  },
  loadingText: {
    fontSize: '24px',
    color: '#2c3e50'
  }
};
