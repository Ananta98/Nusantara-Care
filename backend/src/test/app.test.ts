import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('Express App Shell', () => {
  const app = createApp({ corsOrigin: 'http://localhost:5173' });

  it('mengembalikan 200 OK pada GET /api/health dengan header keamanan helmet', async () => {
    const healthResponse = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');

    expect(healthResponse.status).toBe(200);
    expect(healthResponse.body).toEqual({
      success: true,
      message: 'OK',
      data: { status: 'healthy' },
    });
    expect(healthResponse.headers['access-control-allow-credentials']).toBe('true');
    expect(healthResponse.headers['x-content-type-options']).toBe('nosniff');
  });

  it('mengembalikan 404 pada rute yang tidak terdaftar', async () => {
    const notFoundResponse = await request(app).get('/api/rute-tidak-ada');

    expect(notFoundResponse.status).toBe(404);
    expect(notFoundResponse.body).toEqual({
      success: false,
      message: 'Endpoint tidak ditemukan',
    });
  });

  it('mengembalikan 400 pada body JSON yang rusak', async () => {
    const invalidJsonResponse = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"invalid":');

    expect(invalidJsonResponse.status).toBe(400);
    expect(invalidJsonResponse.body).toEqual({
      success: false,
      message: 'Format JSON pada body permintaan tidak valid',
    });
  });
});
