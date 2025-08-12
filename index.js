/**
 * Simple RESTful Users API
 * ------------------------------------------------------
 * Covers:
 * - Routing for CRUD
 * - Custom logging middleware
 * - Validation middleware for POST/PUT
 * - Centralized error handler
 * - Proper HTTP status codes
 * - In-memory data source
 *
 * HOW TO RUN:
 *   npm run start        # or npm run dev (if you installed nodemon)
 *
 * TEST WITH:
 *   Postman / Thunder Client / curl (examples at the bottom)
 */

import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

// --------------------------
// In-memory "database"
// --------------------------
/**
 * Sample user object:
 * {
 *   "id": "1",
 *   "firstName": "Anshika",
 *   "lastName": "Agarwal",
 *   "hobby": "Teaching"
 * }
 */
let users = [
  { id: '1', firstName: 'Anshika', lastName: 'Agarwal', hobby: 'Teaching' },
];

// --------------------------
// Built-in JSON body parser
// --------------------------
app.use(express.json());

// --------------------------
// 4.a) Logging middleware (15 marks)
// Logs method, url, status code, and time
// --------------------------
app.use((req, res, next) => {
  const start = Date.now();

  // When response finishes, log details
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`
    );
  });

  next();
});

// --------------------------
// Helper: find user by id
// --------------------------
const findUserById = (id) => users.find((u) => u.id === id);

// --------------------------
// 4.b) Validation middleware (15 marks)
// Checks for required fields in POST & PUT
// --------------------------
const validateUser = (req, res, next) => {
  const { firstName, lastName, hobby } = req.body;

  const missing = [];
  if (!firstName) missing.push('firstName');
  if (!lastName) missing.push('lastName');
  if (!hobby) missing.push('hobby');

  if (missing.length > 0) {
    // 400 Bad Request
    return res.status(400).json({
      error: 'Validation error',
      message: `Missing required field(s): ${missing.join(', ')}`,
    });
  }

  next();
};

// --------------------------
// 2) Routes (25 marks)
// --------------------------

/**
 * GET /users
 * Purpose: Fetch all users
 * Status: 200 OK
 */
app.get('/users', (req, res) => {
  res.status(200).json(users);
});

/**
 * GET /users/:id
 * Purpose: Fetch one user by ID
 * Status: 200 OK or 404 Not Found
 */
app.get('/users/:id', (req, res) => {
  const user = findUserById(req.params.id);
  if (!user) {
    // 404 Not Found
    return res.status(404).json({
      error: 'User not found',
      message: `No user exists with id=${req.params.id}`,
    });
  }
  res.status(200).json(user);
});

/**
 * POST /user
 * Purpose: Add a new user
 * Status: 201 Created
 */
app.post('/user', validateUser, (req, res) => {
  const { firstName, lastName, hobby } = req.body;

  // Create a new id (string). For demo, just increment last ID.
  const nextId = users.length > 0 ? String(Number(users[users.length - 1].id) + 1) : '1';

  const newUser = {
    id: nextId,
    firstName,
    lastName,
    hobby,
  };

  users.push(newUser);

  res.status(201).json({
    message: 'User created successfully',
    user: newUser,
  });
});

/**
 * PUT /user/:id
 * Purpose: Update an existing user
 * Status: 200 OK or 404 Not Found
 */
app.put('/user/:id', validateUser, (req, res) => {
  const { id } = req.params;
  const user = findUserById(id);

  if (!user) {
    // 404 Not Found
    return res.status(404).json({
      error: 'User not found',
      message: `No user exists with id=${id}`,
    });
  }

  const { firstName, lastName, hobby } = req.body;

  // Update the user (in-place for simplicity)
  user.firstName = firstName;
  user.lastName = lastName;
  user.hobby = hobby;

  res.status(200).json({
    message: 'User updated successfully',
    user,
  });
});

/**
 * DELETE /user/:id
 * Purpose: Delete a user
 * Status: 200 OK or 404 Not Found
 */
app.delete('/user/:id', (req, res) => {
  const { id } = req.params;
  const user = findUserById(id);

  if (!user) {
    // 404 Not Found
    return res.status(404).json({
      error: 'User not found',
      message: `No user exists with id=${id}`,
    });
  }

  users = users.filter((u) => u.id !== id);

  res.status(200).json({
    message: 'User deleted successfully',
    id,
  });
});

// --------------------------
// 5) Centralized error handler (10 marks)
// --------------------------
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  res.status(err.status || 500).json({
    error: 'Internal Server Error',
    message: err.message || 'Something went wrong',
  });
});

// Root route - just a welcome message
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Welcome to the Users API! Use /users or /user endpoints.' });
});


// --------------------------
// Start server
// --------------------------
app.listen(PORT, () => {
  console.log(`Users API listening on http://localhost:${PORT}`);
});
