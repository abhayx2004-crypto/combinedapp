const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const SERVICES_FILE = path.join(DATA_DIR, 'services.json');
const BARBERS_FILE = path.join(DATA_DIR, 'barbers.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure database files exist
const initializeFile = (filePath, defaultData = []) => {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), 'utf8');
  }
};

initializeFile(USERS_FILE, []);
initializeFile(BOOKINGS_FILE, []);

// Utility functions to read/write JSON files
const readJSONFile = (filePath) => {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    return [];
  }
};

const writeJSONFile = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`Error writing file ${filePath}:`, error);
    return false;
  }
};

module.exports = {
  getUsers: () => readJSONFile(USERS_FILE),
  saveUsers: (users) => writeJSONFile(USERS_FILE, users),
  getBookings: () => readJSONFile(BOOKINGS_FILE),
  saveBookings: (bookings) => writeJSONFile(BOOKINGS_FILE, bookings),
  getServices: () => readJSONFile(SERVICES_FILE),
  getBarbers: () => readJSONFile(BARBERS_FILE)
};
