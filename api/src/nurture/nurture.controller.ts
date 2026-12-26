import { Body, Controller, HttpCode, ParseArrayPipe, Post, UseGuards } from '@nestjs/common';
import { CallbackSecretGuard } from './callback-secret.guard.js';
import { NurtureLeadDto } from './dto/nurture-lead.dto.js';
import { NurtureService } from './nurture.service.js';

@Controller('nurture')
@UseGuards(CallbackSecretGuard)
export class NurtureController {
  constructor(private readonly nurture: NurtureService) {}

  @Post('send')
  @HttpCode(202)
  send(@Body(new ParseArrayPipe({ items: NurtureLeadDto, whitelist: true })) leads: NurtureLeadDto[]) {
    return this.nurture.send(leads);
  }
}