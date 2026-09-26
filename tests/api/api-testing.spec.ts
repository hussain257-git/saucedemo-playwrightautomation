import { test, expect } from '../../src/fixtures/test-fixtures';
import { TEST_TAGS } from '../../src/constants/test-tags';
import apiTestData from '../../src/data/api-test-data.json';

test.describe('REST API Testing with Playwright APIRequestContext', () => {
  const API_BASE = apiTestData.baseUrl;

  test(
    'TC-API-01: GET all posts with query parameter filtering',
    { tag: [TEST_TAGS.API, TEST_TAGS.SMOKE] },
    async ({ request, testLogger }) => {
      testLogger.step(1, 'Send GET request with userId query parameter from JSON');
      const response = await request.get(`${API_BASE}/posts`, {
        params: apiTestData.queryFilter,
      });

      testLogger.step(2, 'Verify HTTP status and headers');
      expect(response.status()).toBe(200);
      expect(response.ok()).toBeTruthy();
      expect(response.headers()['content-type']).toContain('application/json');

      testLogger.step(3, 'Verify response body schema and data integrity');
      const body = await response.json();
      expect(Array.isArray(body)).toBeTruthy();
      expect(body.length).toBeGreaterThan(0);
      for (const item of body) {
        expect(item.userId).toBe(apiTestData.queryFilter.userId);
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('title');
        expect(item).toHaveProperty('body');
      }
    }
  );

  test(
    'TC-API-02: GET single post and validate specific field types',
    { tag: [TEST_TAGS.API, TEST_TAGS.REGRESSION] },
    async ({ request }) => {
      const response = await request.get(`${API_BASE}/posts/${apiTestData.singlePostId}`);
      expect(response.status()).toBe(200);

      const post = await response.json();
      expect(post.id).toBe(apiTestData.singlePostId);
      expect(typeof post.title).toBe('string');
      expect(typeof post.body).toBe('string');
      expect(post.title.length).toBeGreaterThan(0);
    }
  );

  test(
    'TC-API-03: POST create new resource with dynamic data factory payload',
    { tag: [TEST_TAGS.API, TEST_TAGS.REGRESSION] },
    async ({ request, testLogger }) => {
      testLogger.step(1, 'Send POST request with JSON payload from api-test-data.json');
      const response = await request.post(`${API_BASE}/posts`, {
        data: apiTestData.createPost,
        headers: {
          'Content-Type': 'application/json; charset=UTF-8',
        },
      });

      testLogger.step(2, 'Assert HTTP 201 Created and response payload echoes attributes');
      expect(response.status()).toBe(201);
      const createdPost = await response.json();
      expect(createdPost).toMatchObject({
        title: apiTestData.createPost.title,
        body: apiTestData.createPost.body,
        userId: apiTestData.createPost.userId,
      });
      expect(createdPost.id).toBeDefined();
    }
  );

  test(
    'TC-API-04: PUT update existing resource',
    { tag: [TEST_TAGS.API, TEST_TAGS.REGRESSION] },
    async ({ request }) => {
      const response = await request.put(`${API_BASE}/posts/${apiTestData.updatePost.id}`, {
        data: apiTestData.updatePost,
      });

      expect(response.status()).toBe(200);
      const result = await response.json();
      expect(result.title).toBe(apiTestData.updatePost.title);
    }
  );

  test(
    'TC-API-05: DELETE resource and verify status code',
    { tag: [TEST_TAGS.API, TEST_TAGS.REGRESSION] },
    async ({ request }) => {
      const response = await request.delete(`${API_BASE}/posts/${apiTestData.singlePostId}`);
      expect(response.status()).toBe(200);
    }
  );

  test(
    'TC-API-06: Negative scenario: GET non-existent resource returns 404',
    { tag: [TEST_TAGS.API, TEST_TAGS.REGRESSION] },
    async ({ request }) => {
      const response = await request.get(`${API_BASE}/posts/${apiTestData.nonExistentPostId}`);
      expect(response.status()).toBe(404);
      expect(response.ok()).toBeFalsy();
    }
  );
});
