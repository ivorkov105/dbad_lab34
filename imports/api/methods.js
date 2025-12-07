import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';
import { Roles } from 'meteor/alanning:roles';
import {
    DepartmentsCollection,
    PassportsCollection,
    ShopsCollection,
    EmployeesCollection,
    ProductsCollection,
    InventoryCollection,
    SalesCollection
} from './collections';

const checkAuth = function () {
    if (!this.userId) {
        throw new Meteor.Error('not-authorized', 'Пользователь не авторизован');
    }
};

const checkAdmin = async function (userId) {
    if (!await Roles.userIsInRoleAsync(userId, 'admin')) {
        throw new Meteor.Error('access-denied', 'Только администратор может выполнять это действие');
    }
};

Meteor.methods({
    async 'departments.insert'(departmentData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(departmentData, { depart_name: String });
        return await DepartmentsCollection.insertAsync(departmentData);
    },
    async 'departments.update'(departmentId, departmentData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(departmentId, String);
        if (departmentData._id) delete departmentData._id;
        check(departmentData, { depart_name: String });
        return await DepartmentsCollection.updateAsync({ _id: departmentId }, { $set: departmentData });
    },
    async 'departments.remove'(departmentId) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(departmentId, String);
        const passportWithDepartment = await PassportsCollection.findOneAsync({ department_id: departmentId });
        if (passportWithDepartment) {
            throw new Meteor.Error('department-in-use', 'Отдел используется в паспортах');
        }
        return await DepartmentsCollection.removeAsync(departmentId);
    }
});

Meteor.methods({
    async 'passports.insert'(passportData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(passportData, {
            passport_num: String,
            issue_date: Date,
            department_id: String
        });
        const department = await DepartmentsCollection.findOneAsync(passportData.department_id);
        if (!department) {
            throw new Meteor.Error('not-found', 'Отдел не найден');
        }
        return await PassportsCollection.insertAsync(passportData);
    },
    async 'passports.update'(passportId, passportData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(passportId, String);
        if (passportData._id) delete passportData._id;
        check(passportData, {
            passport_num: String,
            issue_date: Date,
            department_id: String
        });
        const department = await DepartmentsCollection.findOneAsync(passportData.department_id);
        if (!department) {
            throw new Meteor.Error('not-found', 'Отдел не найден');
        }
        return await PassportsCollection.updateAsync({ _id: passportId }, { $set: passportData });
    },
    async 'passports.remove'(passportId) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(passportId, String);
        const employeeWithPassport = await EmployeesCollection.findOneAsync({ passport_id: passportId });
        if (employeeWithPassport) {
            throw new Meteor.Error('passport-in-use', 'Паспорт используется сотрудником');
        }
        return await PassportsCollection.removeAsync(passportId);
    }
});

Meteor.methods({
    async 'shops.insert'(shopData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(shopData, { shop_name: String, address: String });
        return await ShopsCollection.insertAsync(shopData);
    },
    async 'shops.update'(shopId, shopData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(shopId, String);
        if (shopData._id) delete shopData._id;
        check(shopData, { shop_name: String, address: String });
        return await ShopsCollection.updateAsync({ _id: shopId }, { $set: shopData });
    },
    async 'shops.remove'(shopId) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(shopId, String);
        const employeeInShop = await EmployeesCollection.findOneAsync({ shop_id: shopId });
        const inventoryInShop = await InventoryCollection.findOneAsync({ shop_id: shopId });
        const saleInShop = await SalesCollection.findOneAsync({ shop_id: shopId });
        if (employeeInShop || inventoryInShop || saleInShop) {
            throw new Meteor.Error('shop-in-use', 'Магазин используется в других записях');
        }
        return await ShopsCollection.removeAsync(shopId);
    }
});

Meteor.methods({
    async 'employees.insert'(employeeData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(employeeData, {
            last_name: String,
            first_name: String,
            middle_name: String,
            address: String,
            birth_date: Date,
            passport_id: String,
            shop_id: String
        });
        const passport = await PassportsCollection.findOneAsync(employeeData.passport_id);
        if (!passport) {
            throw new Meteor.Error('not-found', 'Паспорт не найден');
        }
        const existingEmployee = await EmployeesCollection.findOneAsync({ passport_id: employeeData.passport_id });
        if (existingEmployee) {
            throw new Meteor.Error('passport-in-use', 'Этот паспорт уже используется другим сотрудником');
        }
        const shop = await ShopsCollection.findOneAsync(employeeData.shop_id);
        if (!shop) {
            throw new Meteor.Error('not-found', 'Магазин не найден');
        }
        return await EmployeesCollection.insertAsync(employeeData);
    },
    async 'employees.update'(employeeId, employeeData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(employeeId, String);
        if (employeeData._id) delete employeeData._id;
        check(employeeData, {
            last_name: String,
            first_name: String,
            middle_name: String,
            address: String,
            birth_date: Date,
            passport_id: String,
            shop_id: String
        });
        const passport = await PassportsCollection.findOneAsync(employeeData.passport_id);
        if (!passport) {
            throw new Meteor.Error('not-found', 'Паспорт не найден');
        }
        const existingEmployee = await EmployeesCollection.findOneAsync({
            passport_id: employeeData.passport_id,
            _id: { $ne: employeeId }
        });
        if (existingEmployee) {
            throw new Meteor.Error('passport-in-use', 'Этот паспорт уже используется другим сотрудником');
        }
        const shop = await ShopsCollection.findOneAsync(employeeData.shop_id);
        if (!shop) {
            throw new Meteor.Error('not-found', 'Магазин не найден');
        }
        return await EmployeesCollection.updateAsync({ _id: employeeId }, { $set: employeeData });
    },
    async 'employees.remove'(employeeId) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(employeeId, String);
        const saleByEmployee = await SalesCollection.findOneAsync({ employee_id: employeeId });
        if (saleByEmployee) {
            throw new Meteor.Error('employee-in-use', 'Сотрудник участвует в продажах');
        }
        return await EmployeesCollection.removeAsync(employeeId);
    }
});

Meteor.methods({
    async 'products.insert'(productData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(productData, { prod_name: String, unit: String });
        return await ProductsCollection.insertAsync(productData);
    },
    async 'products.update'(productId, productData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(productId, String);
        if (productData._id) delete productData._id;
        check(productData, { prod_name: String, unit: String });
        return await ProductsCollection.updateAsync({ _id: productId }, { $set: productData });
    },
    async 'products.remove'(productId) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(productId, String);
        const inventoryWithProduct = await InventoryCollection.findOneAsync({ product_id: productId });
        const saleWithProduct = await SalesCollection.findOneAsync({ product_id: productId });
        if (inventoryWithProduct || saleWithProduct) {
            throw new Meteor.Error('product-in-use', 'Товар используется в наличии или продажах');
        }
        return await ProductsCollection.removeAsync(productId);
    }
});

Meteor.methods({
    async 'inventory.insert'(inventoryData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(inventoryData, {
            shop_id: String,
            product_id: String,
            quantity: Number,
            price: Number
        });
        const shop = await ShopsCollection.findOneAsync(inventoryData.shop_id);
        if (!shop) {
            throw new Meteor.Error('not-found', 'Магазин не найден');
        }
        const product = await ProductsCollection.findOneAsync(inventoryData.product_id);
        if (!product) {
            throw new Meteor.Error('not-found', 'Товар не найден');
        }
        if (inventoryData.quantity < 0) {
            throw new Meteor.Error('invalid-value', 'Количество не может быть отрицательным');
        }
        if (inventoryData.price < 0) {
            throw new Meteor.Error('invalid-value', 'Цена не может быть отрицательной');
        }
        return await InventoryCollection.insertAsync(inventoryData);
    },
    async 'inventory.update'(inventoryId, inventoryData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(inventoryId, String);
        if (inventoryData._id) delete inventoryData._id;
        check(inventoryData, {
            shop_id: String,
            product_id: String,
            quantity: Number,
            price: Number
        });
        const shop = await ShopsCollection.findOneAsync(inventoryData.shop_id);
        if (!shop) {
            throw new Meteor.Error('not-found', 'Магазин не найден');
        }
        const product = await ProductsCollection.findOneAsync(inventoryData.product_id);
        if (!product) {
            throw new Meteor.Error('not-found', 'Товар не найден');
        }
        if (inventoryData.quantity < 0) {
            throw new Meteor.Error('invalid-value', 'Количество не может быть отрицательным');
        }
        if (inventoryData.price < 0) {
            throw new Meteor.Error('invalid-value', 'Цена не может быть отрицательной');
        }
        return await InventoryCollection.updateAsync({ _id: inventoryId }, { $set: inventoryData });
    },
    async 'inventory.remove'(inventoryId) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(inventoryId, String);
        return await InventoryCollection.removeAsync(inventoryId);
    }
});

Meteor.methods({
    async 'sales.insert'(saleData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(saleData, {
            sale_date: Date,
            shop_id: String,
            product_id: String,
            employee_id: String,
            quantity_sold: Number
        });
        const shop = await ShopsCollection.findOneAsync(saleData.shop_id);
        if (!shop) {
            throw new Meteor.Error('not-found', 'Магазин не найден');
        }
        const product = await ProductsCollection.findOneAsync(saleData.product_id);
        if (!product) {
            throw new Meteor.Error('not-found', 'Товар не найден');
        }
        
        const employee = await EmployeesCollection.findOneAsync(saleData.employee_id);
        if (!employee) {
            throw new Meteor.Error('not-found', 'Сотрудник не найден');
        }

        if (employee.shop_id !== saleData.shop_id) {
            throw new Meteor.Error('invalid-operation', 'Выбранный сотрудник не работает в этом магазине');
        }

        if (saleData.quantity_sold <= 0) {
            throw new Meteor.Error('invalid-value', 'Количество должно быть больше нуля');
        }

        const inventory = await InventoryCollection.findOneAsync({
            shop_id: saleData.shop_id,
            product_id: saleData.product_id
        });
        if (!inventory) {
            throw new Meteor.Error('not-found', 'Товар отсутствует на складе этого магазина');
        }
        if (inventory.quantity < saleData.quantity_sold) {
            throw new Meteor.Error('insufficient-stock',
                `Недостаточно товара на складе. Доступно: ${inventory.quantity}, требуется: ${saleData.quantity_sold}`);
        }

        await InventoryCollection.updateAsync({ _id: inventory._id }, {
            $inc: { quantity: -saleData.quantity_sold }
        });

        return await SalesCollection.insertAsync(saleData);
    },
    async 'sales.update'(saleId, saleData) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(saleId, String);
        if (saleData._id) delete saleData._id;
        check(saleData, {
            sale_date: Date,
            shop_id: String,
            product_id: String,
            employee_id: String,
            quantity_sold: Number
        });

        const oldSale = await SalesCollection.findOneAsync(saleId);
        if (!oldSale) {
            throw new Meteor.Error('not-found', 'Продажа не найдена');
        }

        const shop = await ShopsCollection.findOneAsync(saleData.shop_id);
        if (!shop) {
            throw new Meteor.Error('not-found', 'Магазин не найден');
        }
        const product = await ProductsCollection.findOneAsync(saleData.product_id);
        if (!product) {
            throw new Meteor.Error('not-found', 'Товар не найден');
        }

        const employee = await EmployeesCollection.findOneAsync(saleData.employee_id);
        if (!employee) {
            throw new Meteor.Error('not-found', 'Сотрудник не найден');
        }

        if (employee.shop_id !== saleData.shop_id) {
            throw new Meteor.Error('invalid-operation', 'Выбранный сотрудник не работает в этом магазине');
        }

        if (saleData.quantity_sold <= 0) {
            throw new Meteor.Error('invalid-value', 'Количество должно быть больше нуля');
        }

        const oldInventory = await InventoryCollection.findOneAsync({
            shop_id: oldSale.shop_id,
            product_id: oldSale.product_id
        });
        const newInventory = await InventoryCollection.findOneAsync({
            shop_id: saleData.shop_id,
            product_id: saleData.product_id
        });

        if (!newInventory) {
            throw new Meteor.Error('not-found', 'Товар отсутствует на складе этого магазина');
        }

        if (oldInventory) {
            await InventoryCollection.updateAsync({ _id: oldInventory._id }, {
                $inc: { quantity: oldSale.quantity_sold }
            });
        }

        const updatedInventory = await InventoryCollection.findOneAsync(newInventory._id);
        if (updatedInventory.quantity < saleData.quantity_sold) {
            if (oldInventory) {
                await InventoryCollection.updateAsync({ _id: oldInventory._id }, {
                    $inc: { quantity: -oldSale.quantity_sold }
                });
            }
            throw new Meteor.Error('insufficient-stock',
                `Недостаточно товара на складе. Доступно: ${updatedInventory.quantity}, требуется: ${saleData.quantity_sold}`);
        }

        await InventoryCollection.updateAsync({ _id: newInventory._id }, {
            $inc: { quantity: -saleData.quantity_sold }
        });

        return await SalesCollection.updateAsync({ _id: saleId }, { $set: saleData });
    },
    async 'sales.remove'(saleId) {
        checkAuth.call(this);
        await checkAdmin(this.userId);
        check(saleId, String);

        const sale = await SalesCollection.findOneAsync(saleId);
        if (!sale) {
            throw new Meteor.Error('not-found', 'Продажа не найдена');
        }

        const inventory = await InventoryCollection.findOneAsync({
            shop_id: sale.shop_id,
            product_id: sale.product_id
        });
        if (inventory) {
            await InventoryCollection.updateAsync({ _id: inventory._id }, {
                $inc: { quantity: sale.quantity_sold }
            });
        }

        return await SalesCollection.removeAsync(saleId);
    }
});