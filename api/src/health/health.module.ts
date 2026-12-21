import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { SalesforceModule } from '../salesforce/salesforce.module.js';

@Module({
  imports: [SalesforceModule],
  controllers: [HealthController],
})
export class HealthModule {}
