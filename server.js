require('dotenv').config();

const http = require('http');

// ============================================================
// CORE API HANDLERS
// ============================================================

const loginHandler = require('./api/auth/login.js');
const learnersHandler = require('./api/learners.js');
const classroomsHandler = require('./api/classrooms.js');
const admissionsHandler = require('./api/admissions.js');
const parentsHandler = require('./api/parents.js');
const settingsHandler = require('./api/settings.js');
const gradesHandler = require('./api/grades.js');
const teachersHandler = require('./api/teachers.js');
const timetablesHandler = require('./api/timetables.js');
const eventsHandler = require('./api/events.js');
const announcementsHandler = require('./api/announcements.js');
const sgbHandler = require('./api/sgb.js');
const attendanceHandler = require('./api/attendance.js');

// ============================================================
// COMMUNICATION HANDLERS
// ============================================================

const smsHandler = require('./api/sms.js');
const smsBalanceHandler = require('./api/smsBalance.js');
const emailsHandler = require('./api/emails.js');
const communicationsHandler = require('./api/communications.js');


// ============================================================
// SERVER CONFIGURATION
// ============================================================

const PORT = process.env.PORT || 5000;


// ============================================================
// API ACCESS KEY
// ============================================================

const API_ACCESS_KEY =
  process.env.API_ACCESS_KEY ||
  'bb4fcebd08a76da60ab96a9875abb4f39f7c510ade27adc87fd9fd06f9db0616';


// ============================================================
// BOOT VERIFICATION
// ============================================================

console.log('');
console.log('==========================================');
console.log('🚀 KAZIARA SCHOOL BACKEND');
console.log('==========================================');

console.log(
  'settingsHandler:',
  typeof settingsHandler
);

console.log(
  'classroomsHandler:',
  typeof classroomsHandler
);

console.log(
  'gradesHandler:',
  typeof gradesHandler
);

console.log(
  'teachersHandler:',
  typeof teachersHandler
);

console.log(
  'timetablesHandler:',
  typeof timetablesHandler
);

console.log(
  'eventsHandler:',
  typeof eventsHandler
);

console.log(
  'announcementsHandler:',
  typeof announcementsHandler
);

console.log(
  'sgbHandler:',
  typeof sgbHandler
);

console.log(
  'attendanceHandler:',
  typeof attendanceHandler
);

console.log(
  'smsHandler:',
  typeof smsHandler
);

console.log(
  'smsBalanceHandler:',
  typeof smsBalanceHandler
);

console.log(
  'emailsHandler:',
  typeof emailsHandler
);

console.log(
  'communicationsHandler:',
  typeof communicationsHandler
);

console.log('==========================================');
console.log('');


// ============================================================
// CREATE SERVER
// ============================================================

const server = http.createServer(
  (req, res) => {

    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.url}`
    );


    // ========================================================
    // GLOBAL CORS
    // ========================================================

    res.setHeader(
      'Access-Control-Allow-Origin',
      '*'
    );

    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-API-Key'
    );

    res.setHeader(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, DELETE, OPTIONS'
    );

    res.setHeader(
      'Access-Control-Max-Age',
      '86400'
    );


    // ========================================================
    // PREFLIGHT
    // ========================================================

    if (req.method === 'OPTIONS') {

      res.writeHead(204);

      return res.end();

    }


    // ========================================================
    // NORMALIZE URL
    // ========================================================

    let urlPathname =
      req.url.split('?')[0];


    if (
      urlPathname.length > 1 &&
      urlPathname.endsWith('/')
    ) {

      urlPathname =
        urlPathname.slice(0, -1);

    }


    // ========================================================
    // REMOVE /school PREFIX
    //
    // Example:
    //
    // /school/api/communications
    //
    // becomes:
    //
    // /api/communications
    // ========================================================

    if (
      urlPathname.startsWith('/school')
    ) {

      urlPathname =
        urlPathname.substring(
          '/school'.length
        ) || '/';

    }


    console.log(
      'Mapped pathname:',
      urlPathname
    );


    // ========================================================
    // HEALTH CHECK
    // ========================================================

    if (
      urlPathname === '/'
    ) {

      res.writeHead(
        200,
        {
          'Content-Type':
            'text/plain'
        }
      );

      return res.end(
        'Kaziara School Backend is working!'
      );

    }


    // ========================================================
    // AUTH
    // ========================================================

    if (
      urlPathname ===
      '/api/auth/login'
    ) {

      return loginHandler(
        req,
        res
      );

    }


    // ========================================================
    // LEARNERS
    // ========================================================

    if (
      urlPathname ===
      '/api/learners'
    ) {

      return learnersHandler(
        req,
        res
      );

    }


    // ========================================================
    // CLASSROOMS
    // ========================================================

    if (
      urlPathname === '/api/classrooms' ||
      urlPathname === '/api/classrooms/bulk'
    ) {

      return classroomsHandler(
        req,
        res
      );

    }


    // ========================================================
    // GRADES
    // ========================================================

    if (
      urlPathname === '/api/grades'
    ) {

      return gradesHandler(
        req,
        res
      );

    }


    // ========================================================
    // TIMETABLES
    // ========================================================

    if (
      urlPathname === '/api/timetables'
    ) {

      return timetablesHandler(
        req,
        res
      );

    }


    // ========================================================
    // EVENTS
    // ========================================================

    if (
      urlPathname === '/api/events'
    ) {

      return eventsHandler(
        req,
        res
      );

    }


    // ========================================================
    // ANNOUNCEMENTS
    // ========================================================

    if (
      urlPathname === '/api/announcements'
    ) {

      return announcementsHandler(
        req,
        res
      );

    }


    // ========================================================
    // ATTENDANCE
    // ========================================================

    if (
      urlPathname === '/api/attendance'
    ) {

      return attendanceHandler(
        req,
        res
      );

    }


    // ========================================================
    // COMMUNICATION QUEUE
    //
    // POST /api/communications
    //
    // Creates:
    //
    // communication_campaigns
    // communication_jobs
    //
    // Workers process the jobs afterwards.
    // ========================================================

    if (
      urlPathname ===
      '/api/communications'
    ) {

      console.log(
        '📢 Routing to communicationsHandler'
      );

      return communicationsHandler(
        req,
        res
      );

    }


    // ========================================================
    // DIRECT SMS
    // ========================================================

    if (
      urlPathname === '/api/sms'
    ) {

      return smsHandler(
        req,
        res
      );

    }


    // ========================================================
    // SMS BALANCE
    // ========================================================

    if (
      urlPathname === '/api/balance'
    ) {

      return smsBalanceHandler(
        req,
        res
      );

    }


    // ========================================================
    // DIRECT EMAIL
    // ========================================================

    if (
      urlPathname === '/api/emails'
    ) {

      return emailsHandler(
        req,
        res
      );

    }


    // ========================================================
    // ADMISSIONS
    // ========================================================

    if (
      urlPathname === '/api/admissions'
    ) {

      return admissionsHandler(
        req,
        res
      );

    }


    // ========================================================
    // PARENTS
    // ========================================================

    if (
      urlPathname === '/api/parents'
    ) {

      return parentsHandler(
        req,
        res
      );

    }


    // ========================================================
    // SETTINGS
    // ========================================================

    if (
      urlPathname === '/api/settings'
    ) {

      return settingsHandler(
        req,
        res
      );

    }


    // ========================================================
    // TEACHERS
    // ========================================================

    if (
      urlPathname === '/api/teachers'
    ) {

      return teachersHandler(
        req,
        res
      );

    }


    // ========================================================
    // SGB
    // ========================================================

    if (
      urlPathname === '/api/sgb'
    ) {

      return sgbHandler(
        req,
        res
      );

    }


    // ========================================================
    // 404
    // ========================================================

    console.warn(
      `⚠️ No route matched: ${req.method} ${req.url}`
    );


    res.writeHead(
      404,
      {
        'Content-Type':
          'application/json'
      }
    );


    return res.end(
      JSON.stringify({
        success: false,
        error:
          'Endpoint route matrix not found.'
      })
    );

  }
);


// ============================================================
// START SERVER
// ============================================================

server.listen(
  PORT,
  () => {

    console.log(
      `📡 Kaziara backend running on port ${PORT}`
    );

    console.log(
      `📢 Communication queue: http://localhost:${PORT}/api/communications`
    );

    console.log(
      `📱 Direct SMS: http://localhost:${PORT}/api/sms`
    );

    console.log(
      `📧 Direct Email: http://localhost:${PORT}/api/emails`
    );

    console.log(
      '🚀 Server ready.'
    );

  }
);