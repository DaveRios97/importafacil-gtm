import { Module } from '@nestjs/common';
import { SalesforceService } from './salesforce.service.js';

@Module({
  providers: [SalesforceService],
  exports: [SalesforceService],
})
export class SalesforceModule {}
