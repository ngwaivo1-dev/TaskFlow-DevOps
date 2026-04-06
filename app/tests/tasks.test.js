const request = require('supertest');

// Mock the database pool before importing app
jest.mock('../src/db', () => ({
  query: jest.fn(),
}));

const app = require('../src/index');
const pool = require('../src/db');

describe('TaskFlow API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET /health returns healthy status', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('healthy');
  });

  it('GET /tasks returns an array', async () => {
    pool.query.mockResolvedValue({ rows: [] });
    const response = await request(app).get('/tasks');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('POST /tasks creates a task', async () => {
    const mockTask = {
      id: 1,
      title: 'Test task',
      created_at: new Date(),
    };
    pool.query.mockResolvedValue({ rows: [mockTask] });
    const response = await request(app)
      .post('/tasks')
      .send({ title: 'Test task' });
    expect(response.status).toBe(201);
    expect(response.body.title).toBe('Test task');
  });

  it('POST /tasks returns 400 if title is missing', async () => {
    const response = await request(app)
      .post('/tasks')
      .send({});
    expect(response.status).toBe(400);
  });
});
