import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfigService } from '@nestjs/config';
import { SalesforceService } from './salesforce.service.js';
import { SalesforceError } from './salesforce.error.js';

const config = new ConfigService({
  SF_DOMAIN: 'https://example.my.salesforce.com',
  SF_CLIENT_ID: 'test-client-id',
  SF_CLIENT_SECRET: 'test-client-secret',
});

// Fake responses, in the same shape Salesforce uses
const tokenResponse = (accessToken: string) =>
  new Response(
    JSON.stringify({
      access_token: accessToken,
      instance_url: 'https://example.my.salesforce.com',
    }),
    { status: 200 },
  );
const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });
const emptyQuery = () =>
  jsonResponse({ totalSize: 0, done: true, records: [] });
const expiredSession = () =>
  jsonResponse(
    [
      {
        errorCode: 'INVALID_SESSION_ID',
        message: 'Session expired or invalid',
      },
    ],
    401,
  );

describe('SalesforceService', () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let service: SalesforceService;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    service = new SalesforceService(config);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reuses the cached token between calls', async () => {
    fetchMock
      .mockResolvedValueOnce(tokenResponse('token-1'))
      .mockResolvedValueOnce(emptyQuery())
      .mockResolvedValueOnce(emptyQuery());

    await service.query('SELECT Id FROM Lead');
    await service.query('SELECT Id FROM Lead');

    expect(fetchMock).toHaveBeenCalledTimes(3); // 1 token request + 2 queries
  });

  it('refreshes the token and retries once on 401', async () => {
    fetchMock
      .mockResolvedValueOnce(tokenResponse('expired-token'))
      .mockResolvedValueOnce(expiredSession())
      .mockResolvedValueOnce(tokenResponse('fresh-token'))
      .mockResolvedValueOnce(
        jsonResponse({
          totalSize: 1,
          done: true,
          records: [{ Id: '00Q000000000001' }],
        }),
      );

    const result = await service.query<{ Id: string }>('SELECT Id FROM Lead');

    expect(result.records).toHaveLength(1);
    const retriedCall = fetchMock.mock.calls[3];
    expect(retriedCall[1].headers.Authorization).toBe('Bearer fresh-token');
  });

  it('does not retry a second 401', async () => {
    fetchMock
      .mockResolvedValueOnce(tokenResponse('token-1'))
      .mockResolvedValueOnce(expiredSession())
      .mockResolvedValueOnce(tokenResponse('token-2'))
      .mockResolvedValueOnce(expiredSession());

    await expect(service.query('SELECT Id FROM Lead')).rejects.toBeInstanceOf(
      SalesforceError,
    );
    expect(fetchMock).toHaveBeenCalledTimes(4); // no third attempt
  });

  it('exposes the Salesforce error code', async () => {
    fetchMock
      .mockResolvedValueOnce(tokenResponse('token-1'))
      .mockResolvedValueOnce(
        jsonResponse(
          [
            {
              errorCode: 'DUPLICATE_VALUE',
              message: 'Already a campaign member.',
            },
          ],
          400,
        ),
      );

    const error = await service
      .create('CampaignMember', {})
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(SalesforceError);
    expect((error as SalesforceError).status).toBe(400);
    expect((error as SalesforceError).code).toBe('DUPLICATE_VALUE');
  });
});
