import { Injectable, Logger } from '@nestjs/common';
import { NurtureLeadDto } from './dto/nurture-lead.dto.js';

@Injectable()
export class NurtureService {
  private readonly logger = new Logger(NurtureService.name);

  send(leads: NurtureLeadDto[]) {
    const reachable = leads.filter((lead) => lead.phone);

    for (const lead of reachable) {
      // Phase 4: send the WhatsApp template with Twilio
      this.logger.log(`Nurture message pending for lead ${lead.leadId}`);
    }

    return { accepted: reachable.length, skipped: leads.length - reachable.length };
  }
}