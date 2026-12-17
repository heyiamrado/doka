import { describe, expect, it } from 'vitest';

import { api } from './helpers.js';

describe('health', () => {
  it('reports the process is up', async () => {
    const response = await api().get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('reports the database is reachable', async () => {
    const response = await api().get('/health/ready');
    expect(response.status).toBe(200);
  });

  it('echoes a request id', async () => {
    const response = await api().get('/health').set('x-request-id', 'test-request-0001');
    expect(response.headers['x-request-id']).toBe('test-request-0001');
  });

  it('answers unknown paths with the error shape', async () => {
    const response = await api().get('/api/v1/nothing');
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Not found', code: 'not_found' });
  });

  it('sets security headers and hides the framework', async () => {
    const response = await api().get('/health');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-powered-by']).toBeUndefined();
  });
});
