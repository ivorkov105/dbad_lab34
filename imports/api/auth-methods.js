import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { check } from 'meteor/check';
import { Roles } from 'meteor/alanning:roles';

Meteor.methods({
    async 'users.register'(userData) {
        check(userData, {
            username: String,
            password: String,
            profile: Object,
        });

        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'Необходима авторизация');
        }
        if (!await Roles.userIsInRoleAsync(this.userId, 'admin')) {
            throw new Meteor.Error('not-authorized', 'Только администраторы могут создавать пользователей');
        }

        const userId = await Accounts.createUserAsync({
            username: userData.username,
            password: userData.password,
            profile: userData.profile,
        });
        await Roles.addUsersToRolesAsync(userId, ['user']);
        return userId;
    },

    async 'users.updateRole'(userId, role) {
        console.log('Updating role', { caller: this.userId, target: userId, newRole: role });
        check(userId, String);
        check(role, String);

        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'Необходима авторизация');
        }
        if (!await Roles.userIsInRoleAsync(this.userId, 'admin')) {
            throw new Meteor.Error('not-authorized', 'Только администраторы могут изменять роли');
        }
        if (!['admin', 'user'].includes(role)) {
            throw new Meteor.Error('invalid-role', 'Недопустимая роль');
        }
        if (userId === this.userId) {
            throw new Meteor.Error('not-allowed', 'Нельзя изменить собственную роль');
        }

        const roleExists = await Meteor.roles.findOneAsync({ _id: role });
        if (!roleExists) {
            Roles.createRole(role);
        }

        await Roles.setUserRolesAsync(userId, [role]);
        await Meteor.users.updateAsync(userId, { $set: { roles: [role] } });
        if (Roles.refreshRolesForUser) {
            await Roles.refreshRolesForUser(userId);
        }
        console.log('Role updated successfully for', userId, 'to', role);
        return true;
    },

    async 'users.remove'(userId) {
        check(userId, String);
        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'Необходима авторизация');
        }
        if (!await Roles.userIsInRoleAsync(this.userId, 'admin')) {
            throw new Meteor.Error('not-authorized', 'Только администраторы могут удалять пользователей');
        }
        if (userId === this.userId) {
            throw new Meteor.Error('not-allowed', 'Нельзя удалить собственный аккаунт');
        }
        return await Meteor.users.removeAsync(userId);
    },

    async 'users.setPassword'(userId, newPassword) {
        check(userId, String);
        check(newPassword, String);
        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'Необходима авторизация');
        }
        const isAdmin = await Roles.userIsInRoleAsync(this.userId, 'admin');
        const isSelf = userId === this.userId;
        if (!isAdmin && !isSelf) {
            throw new Meteor.Error('not-authorized', 'Недостаточно прав');
        }
        if (newPassword.length < 6) {
            throw new Meteor.Error('password-too-short', 'Пароль должен быть не менее 6 символов');
        }
        await Accounts.setPasswordAsync(userId, newPassword);
        return true;
    },
});
