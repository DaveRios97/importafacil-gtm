import { Injectable, NotFoundException } from '@nestjs/common';
import { SalesforceService } from '../salesforce/salesforce.service.js';
import { CreateLeadDto } from './dto/create-lead.dto.js';
import { ConfigService } from '@nestjs/config';
import { SalesforceError } from '../salesforce/salesforce.error.js';

// Escapes a value and wraps it in quotes, ready to use inside a SOQL query
function soqlString(value: string): string {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

@Injectable()
export class LeadsService {
  constructor(
    private readonly sf: SalesforceService,
    private readonly config: ConfigService,
  ) {}

  async capture(dto: CreateLeadDto) {
    const { leadId, created } = await this.upsertLeadByEmail(dto);
    const membership = await this.addToCampaign(leadId, dto.video);
    return { leadId, created, membership };
  }

  private async upsertLeadByEmail(
    dto: CreateLeadDto,
  ): Promise<{ leadId: string; created: boolean }> {
    const fields = {
      FirstName: dto.firstName,
      LastName: dto.lastName,
      Company: dto.company,
      Email: dto.email,
      MobilePhone: dto.phone,
      LeadSource: 'Web',
      Product_Category__c: dto.productCategory,
      Monthly_Budget__c: dto.monthlyBudget,
      Import_Experience__c: dto.importExperience,
    };

    const { records } = await this.sf.query<{ Id: string }>(
      `SELECT Id FROM Lead
       WHERE Email = ${soqlString(dto.email)} AND IsConverted = false
       ORDER BY CreatedDate DESC
       LIMIT 1`,
    );

    const existing = records[0];
    if (existing) {
      // Don't touch Status: the lead may already be an MQL or have replied
      await this.sf.update('Lead', existing.Id, fields);
      return { leadId: existing.Id, created: false };
    }

    const { id } = await this.sf.create('Lead', { ...fields, Status: 'New' });
    return { leadId: id, created: true };
  }

  // The landing page sends 'A' or 'B'; the campaign Ids stay on the server
  private campaignIdFor(video: CreateLeadDto['video']): string {
    const key =
      video === 'A' ? 'SF_CAMPAIGN_VIDEO_A_ID' : 'SF_CAMPAIGN_VIDEO_B_ID';
    return this.config.getOrThrow<string>(key);
  }

  private async addToCampaign(
    leadId: string,
    video: CreateLeadDto['video'],
  ): Promise<'created' | 'already-member'> {
    try {
      await this.sf.create('CampaignMember', {
        CampaignId: this.campaignIdFor(video),
        LeadId: leadId,
        Status: 'Registered',
      });
      return 'created';
    } catch (err) {
      // A lead can join a campaign only once: a duplicate means "already done"
      if (err instanceof SalesforceError && err.code === 'DUPLICATE_VALUE') {
        return 'already-member';
      }
      throw err;
    }
  }

  async trackVideo(
    leadId: string,
    seconds: number,
  ): Promise<{ updated: boolean; videoSeconds: number }> {
    const { records } = await this.sf.query<{
      Video_Seconds__c: number | null;
    }>(
      `SELECT Video_Seconds__c FROM Lead WHERE Id = ${soqlString(leadId)} AND IsConverted = false`,
    );

    const lead = records[0];
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    const current = lead.Video_Seconds__c ?? 0;
    if (seconds <= current) {
      // Same or older event: nothing changes (idempotent)
      return { updated: false, videoSeconds: current };
    }

    await this.sf.update('Lead', leadId, { Video_Seconds__c: seconds });
    return { updated: true, videoSeconds: seconds };
  }
}
