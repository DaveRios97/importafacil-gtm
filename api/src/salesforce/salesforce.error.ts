// One error from the Salesforce REST API, e.g. { errorCode: 'DUPLICATE_VALUE', message: '...' }
export interface SalesforceApiError {
  errorCode: string;
  message: string;
  fields?: string[];
}

export class SalesforceError extends Error {
  constructor(
    public readonly status: number,
    public readonly errors: SalesforceApiError[],
  ) {
    super(
      errors[0]?.message ?? `Salesforce request failed with status ${status}`,
    );
    this.name = 'SalesforceError';
  }

  // Error code of the first error, used to recognize cases like DUPLICATE_VALUE
  get code(): string | undefined {
    return this.errors[0]?.errorCode;
  }
}
