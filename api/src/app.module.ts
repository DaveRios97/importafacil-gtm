import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { SalesforceModule } from './salesforce/salesforce.module.js';
import { HealthModule } from './health/health.module.js';
import { LeadsModule } from './leads/leads.module.js';
import { NurtureModule } from './nurture/nurture.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SalesforceModule,
    HealthModule,
    LeadsModule,
    NurtureModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
