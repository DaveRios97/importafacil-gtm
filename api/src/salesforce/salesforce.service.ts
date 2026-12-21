import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SalesforceApiError, SalesforceError } from './salesforce.error.js';

const API_VERSION = 'v67.0';

interface SalesforceToken {
  access_token: string;
  instance_url: string;
}

export interface QueryResult<T> {
  totalSize: number;
  done: boolean;
  records: T[];
}

@Injectable()
export class SalesforceService {
  // Cache the promise, not the resolved token, so concurrent calls share one token request
  private tokenPromise?: Promise<SalesforceToken>;

  constructor(private readonly config: ConfigService) {}

  private getToken(force = false): Promise<SalesforceToken> {
    if (!this.tokenPromise || force) {
      this.tokenPromise = this.requestToken().catch((err) => {
        this.tokenPromise = undefined; // don't cache a failed request
        throw err;
      });
    }
    return this.tokenPromise;
  }

  private async requestToken(): Promise<SalesforceToken> {
    const domain = this.config.getOrThrow<string>('SF_DOMAIN');
    const res = await fetch(`${domain}/services/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: this.config.getOrThrow<string>('SF_CLIENT_ID'),
        client_secret: this.config.getOrThrow<string>('SF_CLIENT_SECRET'),
      }),
    });
    if (!res.ok) {
      // Include the status and Salesforce's error, never the credentials
      throw new Error(
        `Salesforce OAuth failed: ${res.status} ${await res.text()}`,
      );
    }
    return (await res.json()) as SalesforceToken;
  }

  private async call<T>(
    path: string,
    init: RequestInit = {},
    retried = false,
  ): Promise<T> {
    const token = await this.getToken();
    const res = await fetch(
      `${token.instance_url}/services/data/${API_VERSION}${path}`,
      {
        ...init,
        headers: {
          ...init.headers,
          Authorization: `Bearer ${token.access_token}`,
          'Content-Type': 'application/json',
        },
      },
    );

    if (res.status === 401 && !retried) {
      await this.getToken(true); // expired token: get a new one and retry once
      return this.call<T>(path, init, true);
    }
    if (!res.ok) {
      throw new SalesforceError(res.status, await this.readErrors(res));
    }
    if (res.status === 204) {
      return undefined as T; // PATCH and DELETE return no body
    }
    return (await res.json()) as T;
  }

  private async readErrors(res: Response): Promise<SalesforceApiError[]> {
    const text = await res.text(); // a response body can only be read once
    try {
      return JSON.parse(text) as SalesforceApiError[];
    } catch {
      return [{ errorCode: 'UNKNOWN', message: text }];
    }
  }

  query<T>(soql: string): Promise<QueryResult<T>> {
    return this.call<QueryResult<T>>(`/query?q=${encodeURIComponent(soql)}`);
  }

  create(
    sobject: string,
    data: Record<string, unknown>,
  ): Promise<{ id: string; success: boolean }> {
    return this.call(`/sobjects/${sobject}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  update(
    sobject: string,
    id: string,
    data: Record<string, unknown>,
  ): Promise<void> {
    return this.call<void>(`/sobjects/${sobject}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }
}
