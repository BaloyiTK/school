// backend/api/auth/login.js

const { pool, MASTER_JWT_SECRET } = require('../../db.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(
      JSON.stringify({
        error: 'HTTP Method not allowed.'
      })
    );
  }

  let body = '';

  // Prevent excessively large payloads
  req.on('data', (chunk) => {
    body += chunk;

    if (body.length > 10 * 1024) { // 10 KB limit
      res.writeHead(413, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          error: 'Payload too large.'
        })
      );
      req.destroy();
    }
  });

  req.on('end', async () => {
    try {
      // Parse JSON safely
      let payload;
      try {
        payload = JSON.parse(body);
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            error: 'Invalid JSON payload.'
          })
        );
      }

      const { identifier, password } = payload;

      // Validate input
      if (
        typeof identifier !== 'string' ||
        typeof password !== 'string' ||
        !identifier.trim() ||
        !password
      ) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            error: 'Identifier and password are required.'
          })
        );
      }

      const normalizedIdentifier = identifier.trim().toLowerCase();

      console.log(
        `[AUTH] Looking up user: ${normalizedIdentifier}`
      );

      // Query user from database
      const [rows] = await pool.query(
        `
        SELECT
          id,
          email,
          password_hash,
          role,
          display_name
        FROM users
        WHERE LOWER(email) = ?
        `,
        [normalizedIdentifier]
      );

      console.log(
        `[AUTH] User lookup complete. Matching records: ${rows.length}`
      );

      // Generic authentication failure
      if (rows.length === 0) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            error: 'Invalid identity credentials.'
          })
        );
      }

      const user = rows[0];

      // Verify password
      const passwordMatch = await bcrypt.compare(
        password,
        user.password_hash
      );

      if (!passwordMatch) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(
          JSON.stringify({
            error: 'Invalid identity credentials.'
          })
        );
      }

      console.log(
        `âœ… [AUTH] Login successful: ${user.email} (${user.role})`
      );

      // Generate JWT
      const token = jwt.sign(
        {
          userId: user.id,
          identifier: user.email,
          role: user.role
        },
        MASTER_JWT_SECRET,
        {
          expiresIn: '24h',
          issuer: 'school-portal-api',
          subject: String(user.id)
        }
      );

      console.log(
        `ðŸ”‘ [AUTH] JWT issued for user ID ${user.id}`
      );

      // Prevent caching of authentication responses
      res.setHeader('Cache-Control', 'no-store');
      res.writeHead(200, {
        'Content-Type': 'application/json'
      });

      return res.end(
        JSON.stringify({
          authToken: token,
          user: {
            id: user.id,
            identifier: user.email,
            role: user.role,
            displayName: user.display_name
          }
        })
      );

    } catch (err) {
      console.error('\nðŸš¨ [LOGIN ATTEMPT EXCEPTION CRASH]');
      console.error('Message:', err.message);
      console.error('Code   :', err.code);
      console.error('Stack  :', err.stack);

      res.writeHead(500, {
        'Content-Type': 'application/json'
      });

      return res.end(
        JSON.stringify({
          error: 'Authentication system failure.'
        })
      );
    }
  });

  req.on('error', (err) => {
    console.error('\nðŸš¨ [REQUEST STREAM ERROR]');
    console.error(err);

    res.writeHead(400, {
      'Content-Type': 'application/json'
    });

    return res.end(
      JSON.stringify({
        error: 'Invalid request.'
      })
    );
  });
}

module.exports = handler;