const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');

const USERS_FILE = path.join(__dirname, 'data', 'users.json');
const SESSIONS_FILE = path.join(__dirname, 'data', 'sessions.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}

// Initial load
let users = {};
let sessions = {};

function loadData() {
    try {
        if (fs.existsSync(USERS_FILE)) {
            const content = fs.readFileSync(USERS_FILE, 'utf8').trim();
            users = content ? JSON.parse(content) : {};
        }
    } catch (error) {
        console.error(`Error loading users data: ${error.message}. Initializing empty.`);
        users = {};
    }

    try {
        if (fs.existsSync(SESSIONS_FILE)) {
            const content = fs.readFileSync(SESSIONS_FILE, 'utf8').trim();
            sessions = content ? JSON.parse(content) : {};
        }
    } catch (error) {
        console.error(`Error loading sessions data: ${error.message}. Initializing empty.`);
        sessions = {};
    }
}

function saveData() {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
}

loadData();

/**
 * Register a new user
 * @param {string} phoneNumber 
 * @param {string} password 
 */
async function register(phoneNumber, password) {
    if (users[phoneNumber]) {
        throw new Error('User already exists');
    }
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    users[phoneNumber] = {
        password: hashedPassword,
        registeredAt: new Date().toISOString()
    };
    saveData();
    return true;
}

/**
 * Login a user
 * @param {string} phoneNumber 
 * @param {string} password 
 */
async function login(phoneNumber, password) {
    if (!users[phoneNumber]) {
        throw new Error('User not found');
    }
    const match = await bcrypt.compare(password, users[phoneNumber].password);
    if (match) {
        sessions[phoneNumber] = {
            loggedInAt: new Date().toISOString(),
            lastActivity: new Date().toISOString()
        };
        saveData();
        return true;
    } else {
        throw new Error('Invalid password');
    }
}

/**
 * Check if user is authenticated
 * @param {string} phoneNumber 
 */
function isAuthenticated(phoneNumber) {
    return !!sessions[phoneNumber];
}

/**
 * Logout a user
 * @param {string} phoneNumber 
 */
function logout(phoneNumber) {
    delete sessions[phoneNumber];
    saveData();
}

module.exports = {
    register,
    login,
    isAuthenticated,
    logout
};
