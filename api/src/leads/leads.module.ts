import { Module } from '@nestjs/common';
import { LeadsController } from './leads.controller.js';
import { LeadsService } from './leads.service.js';
import { SalesforceModule } from '../salesforce/salesforce.module.js';
import { EventsController } from './event.controller.js';

@Module({
  imports: [SalesforceModule],
  controllers: [LeadsController, EventsController],
  providers: [LeadsService],
})
export class LeadsModule {}
