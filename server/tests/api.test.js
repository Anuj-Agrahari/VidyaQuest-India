import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { Duplex } from 'node:stream';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from '../index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '..', 'data', 'db.json');

let app;

test.before(async () => {
  if (fs.existsSync(DB_FILE)) fs.unlinkSync(DB_FILE);
  app = await createServer();
});

test.after(() => {
  if (fs.existsSync(DB_FILE)) fs.unlinkSync(DB_FILE);
});

function createMockSocket() {
  const socket = new Duplex({
    read() {},
    write(chunk, encoding, callback) {
      callback();
    }
  });
  socket.remoteAddress = '127.0.0.1';
  return socket;
}

async function req(urlPath, options = {}) {
  const bodyStr = options.body || '';
  const socket = createMockSocket();
  const incoming = new http.IncomingMessage(socket);
  incoming.method = options.method || 'GET';
  incoming.url = urlPath;
  incoming.headers = {
    host: 'localhost:5000',
    'content-type': 'application/json',
    ...(bodyStr ? { 'content-length': String(Buffer.byteLength(bodyStr)) } : {}),
    ...(options.headers || {})
  };
  for (const [k, v] of Object.entries(incoming.headers)) {
    incoming.headers[k.toLowerCase()] = v;
  }

  process.nextTick(() => {
    if (bodyStr) incoming.push(Buffer.from(bodyStr));
    incoming.push(null);
  });

  const res = new http.ServerResponse(incoming);
  const resChunks = [];
  res.write = (chunk, encoding, cb) => {
    if (chunk) resChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
    if (typeof encoding === 'function') encoding();
    else if (typeof cb === 'function') cb();
    return true;
  };

  await new Promise((resolve, reject) => {
    const origEnd = res.end.bind(res);
    res.end = (chunk, encoding, cb) => {
      if (chunk) resChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      origEnd(chunk, encoding, cb);
      resolve();
    };
    res.on('error', reject);
    app(incoming, res);
  });

  const buf = Buffer.concat(resChunks);
  return {
    status: res.statusCode,
    body: options.binary ? buf : JSON.parse(buf.toString('utf-8'))
  };
}

test('Health check reports 20 database collections', async () => {
  const res = await req('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.collections, 20);
});

test('OTP Login, Student Dashboard, AI Path, Multi-Format Quiz & Rewards flow', async () => {
  const otpReq = await req('/api/auth/request-otp', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'STU-OD-101', role: 'student' })
  });
  assert.equal(otpReq.status, 200);
  assert.equal(otpReq.body.demoOtp, '123456');

  const verify = await req('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'STU-OD-101', role: 'student', otp: '123456' })
  });
  assert.equal(verify.status, 200);
  const token = verify.body.token;
  assert.ok(token);

  const authHeaders = { authorization: `Bearer ${token}` };

  const dash = await req('/api/student/dashboard', { headers: authHeaders });
  assert.equal(dash.status, 200);
  assert.equal(dash.body.student.studentId, 'STU-OD-101');
  assert.ok(dash.body.aiAnalysis.personalizedPath.length >= 5);

  const learnLow = await req('/api/learning/overview?lowBandwidth=true', { headers: authHeaders });
  assert.equal(learnLow.status, 200);
  assert.equal(learnLow.body.lowBandwidth, true);
  assert.equal(learnLow.body.videos.length, 0);

  const quizRes = await req('/api/quizzes/QZ-MATH-FRAC', { headers: authHeaders });
  assert.equal(quizRes.status, 200);
  assert.ok(quizRes.body.questions.length >= 5);

  const submitRes = await req('/api/quizzes/QZ-MATH-FRAC/submit', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      avgResponseSec: 6,
      answers: {
        Q1: '1/4',
        Q2: 'True',
        Q3: '5',
        Q4: ['1/4', '1/2', '3/4'],
        Q5: '1/2',
        Q6: { '2/4': '1/2', '2/6': '1/3', '6/8': '3/4' },
        Q7: '3/4'
      }
    })
  });
  assert.equal(submitRes.status, 200);
  assert.equal(submitRes.body.isPerfect, true);
  assert.equal(submitRes.body.coinsEarned, 50);

  const tutorRes = await req('/api/ai/tutor', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ question: 'What is Photosynthesis?', language: 'or' })
  });
  assert.equal(tutorRes.status, 200);
  assert.equal(tutorRes.body.language, 'or');
  assert.equal(tutorRes.body.diagram, 'photosynthesis');

  for (const langCode of ['bn', 'te', 'mr', 'ta']) {
    const multiTutor = await req('/api/ai/tutor', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ question: 'What is Photosynthesis?', language: langCode })
    });
    assert.equal(multiTutor.status, 200);
    assert.equal(multiTutor.body.language, langCode);
    assert.ok(multiTutor.body.answer.length > 20);
  }

  const syncRes = await req('/api/offline/sync', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      items: [{ subjectId: 'math', chapter: 'Fractions', activityType: 'lesson', xp: 20, coins: 15 }]
    })
  });
  assert.equal(syncRes.status, 200);
  assert.equal(syncRes.body.syncedCount, 1);
});

test('Teacher QR Attendance, Parent Portal, Admin Analytics & PDF Certificate', async () => {
  const teacherLogin = await req('/api/auth/demo-login', {
    method: 'POST',
    body: JSON.stringify({ role: 'teacher' })
  });
  const tHeaders = { authorization: `Bearer ${teacherLogin.body.token}` };

  const qrRes = await req('/api/attendance/session', {
    method: 'POST',
    headers: tHeaders,
    body: JSON.stringify({ classId: 'CLS-6A' })
  });
  assert.equal(qrRes.status, 200);
  assert.ok(qrRes.body.qrDataUrl.startsWith('data:image/png;base64,'));

  const parentLogin = await req('/api/auth/demo-login', {
    method: 'POST',
    body: JSON.stringify({ role: 'parent' })
  });
  const parentOverview = await req('/api/parent/overview', {
    headers: { authorization: `Bearer ${parentLogin.body.token}` }
  });
  assert.equal(parentOverview.status, 200);
  assert.equal(parentOverview.body.child.studentId, 'STU-OD-101');

  const adminLogin = await req('/api/auth/demo-login', {
    method: 'POST',
    body: JSON.stringify({ role: 'admin' })
  });
  const adminOverview = await req('/api/admin/overview', {
    headers: { authorization: `Bearer ${adminLogin.body.token}` }
  });
  assert.equal(adminOverview.status, 200);
  assert.ok(adminOverview.body.schools.length >= 3);

  const pdfRes = await req('/api/certificates/CERT-OD-2026-001/pdf', {
    headers: tHeaders,
    binary: true
  });
  assert.equal(pdfRes.status, 200);
  assert.ok(pdfRes.body.byteLength > 500);
  assert.equal(pdfRes.body.subarray(0, 4).toString('utf-8'), '%PDF');
});

test('Self-registration & Password Login for Student, Teacher, Parent & Admin', async () => {
  const regStu = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Kiran Dash',
      phone: '9000111222',
      role: 'student',
      password: 'pass1234',
      village: 'Balasore',
      district: 'Balasore',
      grade: 7
    })
  });
  assert.equal(regStu.status, 201);
  assert.ok(regStu.body.user.studentCode.startsWith('STU-OD-'));

  const loginStu = await req('/api/auth/login-password', {
    method: 'POST',
    body: JSON.stringify({ identifier: '9000111222', password: 'pass1234', role: 'student' })
  });
  assert.equal(loginStu.status, 200);

  const stuDash = await req('/api/student/dashboard', {
    headers: { authorization: `Bearer ${loginStu.body.token}` }
  });
  assert.equal(stuDash.status, 200);
  assert.equal(stuDash.body.student.name, 'Kiran Dash');

  const regTch = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Teacher Ravi', phone: '9000222333', role: 'teacher', password: 'pass1234' })
  });
  assert.equal(regTch.status, 201);
  const tchDash = await req('/api/teacher/overview', {
    headers: { authorization: `Bearer ${regTch.body.token}` }
  });
  assert.equal(tchDash.status, 200);
  assert.equal(tchDash.body.teacher.name, 'Teacher Ravi');

  const regPar = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Parent Dash',
      phone: '9000333444',
      role: 'parent',
      password: 'pass1234',
      linkedStudentCode: regStu.body.user.studentCode
    })
  });
  assert.equal(regPar.status, 201);
  const parDash = await req('/api/parent/overview', {
    headers: { authorization: `Bearer ${regPar.body.token}` }
  });
  assert.equal(parDash.status, 200);
  assert.equal(parDash.body.child.studentId, regStu.body.user.studentCode);

  const regAdm = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Admin India', phone: '9000444555', role: 'admin', password: 'pass1234', state: 'Bihar' })
  });
  assert.equal(regAdm.status, 201);
  const admDash = await req('/api/admin/overview', {
    headers: { authorization: `Bearer ${regAdm.body.token}` }
  });
  assert.equal(admDash.status, 200);
});
