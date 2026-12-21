import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { VideoEventDto } from './dto/video-event.dto.js';
import { LeadsService } from './leads.service.js';

@Controller('events')
export class EventsController {
  constructor(private readonly leads: LeadsService) {}

  @Post('video')
  @HttpCode(200)
  trackVideo(@Body() dto: VideoEventDto) {
    return this.leads.trackVideo(dto.leadId, dto.seconds);
  }
}
