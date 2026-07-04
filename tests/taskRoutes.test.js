import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { once } from 'node:events';

const server = app.listen(0);

const startServer = async () => {
  await once(server, 'listening');
  return server.address().port;
};

test('GET /api/tasks returns an array', async () => {
  const port = await startServer();
  const response = await fetch(`http://127.0.0.1:${port}/api/tasks`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.ok(Array.isArray(body));
});

test('POST /api/tasks creates a task', async () => {
  const port = await startServer();
  const response = await fetch(`http://127.0.0.1:${port}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Write tests' })
  });

  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.text, 'Write tests');
  assert.equal(body.completed, false);
});

test('PUT /api/tasks/:id updates a task', async () => {
  const port = await startServer();
  const createResponse = await fetch(`http://127.0.0.1:${port}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Update me' })
  });
  const createdTask = await createResponse.json();

  const response = await fetch(`http://127.0.0.1:${port}/api/tasks/${createdTask.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed: true })
  });

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.completed, true);
});

test('DELETE /api/tasks/:id removes a task', async () => {
  const port = await startServer();
  const createResponse = await fetch(`http://127.0.0.1:${port}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Delete me' })
  });
  const createdTask = await createResponse.json();

  const response = await fetch(`http://127.0.0.1:${port}/api/tasks/${createdTask.id}`, {
    method: 'DELETE'
  });

  assert.equal(response.status, 204);
});

test('POST /api/tasks returns 400 for malformed JSON', async () => {
  const port = await startServer();
  const response = await fetch(`http://127.0.0.1:${port}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"text":'
  });

  assert.equal(response.status, 400);
});

test('GET /api/tasks/:id returns 404 for missing task', async () => {
  const port = await startServer();
  const response = await fetch(`http://127.0.0.1:${port}/api/tasks/9999`);
  assert.equal(response.status, 404);
});

test.after(async () => {
  server.close();
});
