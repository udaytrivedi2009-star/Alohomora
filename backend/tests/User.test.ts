import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { User, ROLES } from '../src/domain/entities/User';

describe('User Entity', () => {
  const validProps = {
    name: 'Jane Doe',
    email: 'jane@example.com',
    passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890',
  };

  it('creates a user with valid props and default values', () => {
    const user = new User(validProps);
    assert.equal(user.name, 'Jane Doe');
    assert.equal(user.email, 'jane@example.com');
    assert.equal(user.passwordHash, validProps.passwordHash);
    assert.equal(user.role, 'customer');
    assert.equal(user.isActive, true);
  });

  it('trims name and normalizes email to lowercase', () => {
    const user = new User({
      ...validProps,
      name: '  Alice Smith  ',
      email: '  ALICE@Example.COM  ',
    });
    assert.equal(user.name, 'Alice Smith');
    assert.equal(user.email, 'alice@example.com');
  });

  it('accepts explicit valid role and isActive status', () => {
    const vendor = new User({ ...validProps, role: 'vendor', isActive: false });
    assert.equal(vendor.role, 'vendor');
    assert.equal(vendor.isActive, false);

    const admin = new User({ ...validProps, role: 'admin' });
    assert.equal(admin.role, 'admin');
  });

  it('rejects names shorter than 2 characters or longer than 60 characters', () => {
    assert.throws(
      () => new User({ ...validProps, name: 'A' }),
      /User name must be 2-60 characters/
    );
    assert.throws(
      () => new User({ ...validProps, name: ' ' }),
      /User name must be 2-60 characters/
    );
    assert.throws(
      () => new User({ ...validProps, name: 'A'.repeat(61) }),
      /User name must be 2-60 characters/
    );
  });

  it('rejects invalid email formats', () => {
    const invalidEmails = ['invalid-email', 'test@', '@domain.com', 'test@domain', 'test @domain.com'];
    for (const email of invalidEmails) {
      assert.throws(
        () => new User({ ...validProps, email }),
        /Invalid email format/
      );
    }
  });

  it('requires passwordHash', () => {
    assert.throws(
      () => new User({ ...validProps, passwordHash: '' }),
      /passwordHash is required/
    );
  });

  it('allows firebase users without passwordHash when firebaseUid is provided', () => {
    const fbUser = new User({
      name: 'Firebase User',
      email: 'fb@example.com',
      authProvider: 'firebase',
      firebaseUid: 'uid_123',
    });
    assert.equal(fbUser.authProvider, 'firebase');
    assert.equal(fbUser.firebaseUid, 'uid_123');
    assert.equal(fbUser.passwordHash, undefined);
  });

  it('rejects invalid roles', () => {
    assert.throws(
      () => new User({ ...validProps, role: 'superadmin' as any }),
      /Invalid role: superadmin/
    );
  });
});
