import { Module } from '@nestjs/common';
import { NurtureController } from './nurture.controller.js';
import { NurtureService } from './nurture.service.js';

@Module({
  controllers: [NurtureController],
  providers: [NurtureService]
})
export class NurtureModule {}
