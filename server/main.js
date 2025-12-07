import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { Roles } from 'meteor/alanning:roles';

import '../imports/api/collections';

import '../imports/api/methods';
import '../imports/api/auth-methods';
import '../imports/api/publications';

Meteor.startup(async () => {
  const requiredRoles = ['admin', 'user'];
  for (const role of requiredRoles) {
    const roleExists = await Meteor.roles.findOneAsync({ _id: role });
    if (!roleExists) {
      await Roles.createRoleAsync(role);
    }
  }

  const adminUsername = 'admin';
  const adminPassword = 'admin123';
  const existingAdmin = await Meteor.users.findOneAsync({ username: adminUsername });

  if (!existingAdmin) {
    const userId = await Accounts.createUserAsync({
      username: adminUsername,
      password: adminPassword,
      profile: { name: 'Администратор' }
    });
    await Roles.addUsersToRolesAsync(userId, ['admin']);
    console.log('Создан администратор по умолчанию:');
    console.log('Пароль: admin123');
  } else {
    const hasAdminRole = await Roles.userIsInRoleAsync(existingAdmin._id, 'admin');
    if (!hasAdminRole) {
      await Roles.addUsersToRolesAsync(existingAdmin._id, ['admin']);
      console.log('Роль администратора восстановлена для пользователя admin');
    }
  }

  const {
    DepartmentsCollection,
    PassportsCollection,
    ShopsCollection,
    EmployeesCollection,
    ProductsCollection,
    InventoryCollection,
    SalesCollection
  } = require('../imports/api/collections');

  PassportsCollection.createIndexAsync({ department_id: 1 });
  EmployeesCollection.createIndexAsync({ passport_id: 1 });
  EmployeesCollection.createIndexAsync({ shop_id: 1 });
  InventoryCollection.createIndexAsync({ shop_id: 1 });
  InventoryCollection.createIndexAsync({ product_id: 1 });
  InventoryCollection.createIndexAsync({ shop_id: 1, product_id: 1 });
  SalesCollection.createIndexAsync({ shop_id: 1 });
  SalesCollection.createIndexAsync({ product_id: 1 });
  SalesCollection.createIndexAsync({ employee_id: 1 });
  SalesCollection.createIndexAsync({ sale_date: -1 });

  console.log('Сервер приложения "Сеть магазинов" запущен');
});