import { Module } from '@nestjs/common';
import { LeadsController } from './leads.controller.js';
import { LeadsService } from './leads.service.js';
import { SalesforceModule } from '../salesforce/salesforce.module.js';

@Module({
  imports: [SalesforceModule],
  controllers: [LeadsController],
  providers: [LeadsService]
})
export class LeadsModule {}
