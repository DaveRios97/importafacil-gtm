import {
  Controller,
  Get,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { SalesforceService } from '../salesforce/salesforce.service.js';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly sf: SalesforceService) {}

  @Get('salesforce')
  async salesforce() {
    try {
      await this.sf.query<{ Id: string }>('SELECT Id FROM Campaign LIMIT 1');
      return { ok: true };
    } catch (err) {
      // Log the details for us; return a generic 503 to the caller
      this.logger.error(
        `Salesforce health check failed: ${err instanceof Error ? err.message : err}`,
      );
      throw new ServiceUnavailableException({ ok: false });
    }
  }
}
