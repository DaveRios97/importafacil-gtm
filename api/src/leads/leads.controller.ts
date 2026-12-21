import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { CreateLeadDto } from './dto/create-lead.dto.js';
import { LeadsService } from './leads.service.js';

@Controller('leads')
export class LeadsController {
  constructor(private readonly leads: LeadsService) {}

  @Post()
  @HttpCode(201)
  capture(@Body() dto: CreateLeadDto) {
    return this.leads.capture(dto);
  }
}
