const userRegistry = require('./userRegistry');
const bcrypt = require('bcrypt');

async function runTests() {
    console.log('--- Starting Auth Logic Tests ---');

    const testUser = '123456789@c.us';
    const testPass = 'Password123!';

    try {
        // 1. Test Registration
        console.log('Testing Registration...');
        await userRegistry.register(testUser, testPass);
        console.log('✅ Registration logic passed.\n');

        // 2. Test Duplicate Registration
        console.log('Testing Duplicate Registration (should fail)...');
        try {
            await userRegistry.register(testUser, 'otherpass');
            console.log('❌ Error: Allowed duplicate registration.');
        } catch (e) {
            console.log(`✅ Registration duplicate blocked: ${e.message}\n`);
        }

        // 3. Test Correct Login
        console.log('Testing Correct Login...');
        const loginResult = await userRegistry.login(testUser, testPass);
        if (loginResult && userRegistry.isAuthenticated(testUser)) {
            console.log('✅ Login logic passed.\n');
        } else {
            console.log('❌ Error: Login failed with correct password.\n');
        }

        // 4. Test Incorrect Login
        console.log('Testing Incorrect Login (should fail)...');
        try {
            await userRegistry.login(testUser, 'WrongPassword');
            console.log('❌ Error: Allowed login with wrong password.');
        } catch (e) {
            console.log(`✅ Incorrect password blocked: ${e.message}\n`);
        }

        // 5. Test Logout
        console.log('Testing Logout...');
        userRegistry.logout(testUser);
        if (!userRegistry.isAuthenticated(testUser)) {
            console.log('✅ Logout logic passed.\n');
        } else {
            console.log('❌ Error: User still authenticated after logout.\n');
        }

        console.log('--- All Tests Completed Successfully ---');
    } catch (error) {
        console.error('Test Suite Failed:', error);
    }
}

runTests();
