import { expect } from 'chai';
import request from 'supertest';

import { createApp } from '../../src/app.ts';

describe('GET /api/v1/health', () => {
  it('reports that the service is up', async () => {
    const response = await request(createApp()).get('/api/v1/health');

    expect(response.status).to.equal(200);
    expect(response.body).to.have.property('status', 'ok');
    expect(response.body).to.have.property('uptime').that.is.a('number');
  });
});
