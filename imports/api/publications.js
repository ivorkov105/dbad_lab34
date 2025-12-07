import { Meteor } from 'meteor/meteor';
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

Meteor.publish('departments', function () {
    if (!this.userId) {
        return this.ready();
    }

    return DepartmentsCollection.find();
});

Meteor.publish('passports', function () {
    if (!this.userId) {
        return this.ready();
    }

    return PassportsCollection.find();
});

Meteor.publish('shops', function () {
    if (!this.userId) {
        return this.ready();
    }

    return ShopsCollection.find();
});

Meteor.publish('employees', function () {
    if (!this.userId) {
        return this.ready();
    }

    return EmployeesCollection.find();
});

Meteor.publish('products', function () {
    if (!this.userId) {
        return this.ready();
    }

    return ProductsCollection.find();
});

Meteor.publish('inventory', function () {
    if (!this.userId) {
        return this.ready();
    }

    return InventoryCollection.find();
});

Meteor.publish('sales', function () {
    if (!this.userId) {
        return this.ready();
    }

    return SalesCollection.find();
});

Meteor.publish('allUsers', async function () {
    if (!this.userId) {
        return this.ready();
    }

    if (await Roles.userIsInRoleAsync(this.userId, 'admin')) {
        return Meteor.users.find({}, {
            fields: {
                username: 1,
                profile: 1,
                roles: 1,
                createdAt: 1
            }
        });
    }

    return this.ready();
});

Meteor.publish('roles', function () {
    if (this.userId) {
        return Meteor.roles.find({});
    }
    return this.ready();
});

Meteor.publish('currentUser', function () {
    if (!this.userId) {
        return this.ready();
    }

    return Meteor.users.find(this.userId, {
        fields: {
            username: 1,
            profile: 1,
            roles: 1
        }
    });
});
