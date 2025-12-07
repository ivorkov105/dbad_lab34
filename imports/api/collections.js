import { Mongo } from 'meteor/mongo';
import SimpleSchema from 'simpl-schema';
import 'meteor/aldeed:collection2';

export const DepartmentsCollection = new Mongo.Collection('departments');
export const PassportsCollection = new Mongo.Collection('passports');
export const ShopsCollection = new Mongo.Collection('shops');
export const EmployeesCollection = new Mongo.Collection('employees');
export const ProductsCollection = new Mongo.Collection('products');
export const InventoryCollection = new Mongo.Collection('inventory');
export const SalesCollection = new Mongo.Collection('sales');

const DepartmentSchema = new SimpleSchema({
    depart_name: {
        type: String,
        max: 255,
        label: 'Название отдела'
    }
});

const PassportSchema = new SimpleSchema({
    passport_num: {
        type: String,
        max: 50,
        label: 'Номер паспорта'
    },
    issue_date: {
        type: Date,
        label: 'Дата выдачи'
    },
    department_id: {
        type: String,
        label: 'ID отдела',
        custom() {
            if (this.isSet && Meteor.isServer) {
                const department = DepartmentsCollection.findOne(this.value);
                if (!department) {
                    return 'notFound';
                }
            }
        }
    }
});

const ShopSchema = new SimpleSchema({
    shop_name: {
        type: String,
        max: 255,
        label: 'Название магазина'
    },
    address: {
        type: String,
        max: 255,
        label: 'Адрес'
    }
});

const EmployeeSchema = new SimpleSchema({
    last_name: {
        type: String,
        max: 100,
        label: 'Фамилия'
    },
    first_name: {
        type: String,
        max: 100,
        label: 'Имя'
    },
    middle_name: {
        type: String,
        max: 100,
        label: 'Отчество'
    },
    address: {
        type: String,
        max: 255,
        label: 'Адрес'
    },
    birth_date: {
        type: Date,
        label: 'Дата рождения'
    },
    passport_id: {
        type: String,
        label: 'ID паспорта',
        custom() {
            if (this.isSet && Meteor.isServer) {
                const passport = PassportsCollection.findOne(this.value);
                if (!passport) {
                    return 'notFound';
                }
            }
        }
    },
    shop_id: {
        type: String,
        label: 'ID магазина',
        custom() {
            if (this.isSet && Meteor.isServer) {
                const shop = ShopsCollection.findOne(this.value);
                if (!shop) {
                    return 'notFound';
                }
            }
        }
    }
});

const ProductSchema = new SimpleSchema({
    prod_name: {
        type: String,
        max: 255,
        label: 'Название товара'
    },
    unit: {
        type: String,
        max: 50,
        label: 'Единица измерения'
    }
});

const InventorySchema = new SimpleSchema({
    shop_id: {
        type: String,
        label: 'ID магазина',
        custom() {
            if (this.isSet && Meteor.isServer) {
                const shop = ShopsCollection.findOne(this.value);
                if (!shop) {
                    return 'notFound';
                }
            }
        }
    },
    product_id: {
        type: String,
        label: 'ID товара',
        custom() {
            if (this.isSet && Meteor.isServer) {
                const product = ProductsCollection.findOne(this.value);
                if (!product) {
                    return 'notFound';
                }
            }
        }
    },
    quantity: {
        type: Number,
        min: 0,
        label: 'Количество'
    },
    price: {
        type: Number,
        min: 0,
        label: 'Цена'
    }
});

const SaleSchema = new SimpleSchema({
    sale_date: {
        type: Date,
        label: 'Дата продажи'
    },
    shop_id: {
        type: String,
        label: 'ID магазина',
        custom() {
            if (this.isSet && Meteor.isServer) {
                const shop = ShopsCollection.findOne(this.value);
                if (!shop) {
                    return 'notFound';
                }
            }
        }
    },
    product_id: {
        type: String,
        label: 'ID товара',
        custom() {
            if (this.isSet && Meteor.isServer) {
                const product = ProductsCollection.findOne(this.value);
                if (!product) {
                    return 'notFound';
                }
            }
        }
    },
    employee_id: {
        type: String,
        label: 'ID сотрудника',
        custom() {
            if (this.isSet && Meteor.isServer) {
                const employee = EmployeesCollection.findOne(this.value);
                if (!employee) {
                    return 'notFound';
                }
            }
        }
    },
    quantity_sold: {
        type: Number,
        min: 0,
        label: 'Количество проданного'
    }
});

SimpleSchema.defineValidationErrorTransform((error) => {
    const customError = new Meteor.Error(error.message);
    customError.details = error.details;
    return customError;
});

export {
    DepartmentSchema,
    PassportSchema,
    ShopSchema,
    EmployeeSchema,
    ProductSchema,
    InventorySchema,
    SaleSchema
};
