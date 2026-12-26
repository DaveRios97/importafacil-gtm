import { IsOptional, IsString, Matches } from 'class-validator';

export class NurtureLeadDto {
  @Matches(/^00Q[a-zA-Z0-9]{12}(?:[a-zA-Z0-9]{3})?$/, { message: 'leadId must be a Salesforce Lead Id' })
  leadId!: string;

  // Optional in Salesforce, so they can arrive as null
  @IsOptional()
  @IsString()
  firstName?: string | null;

  @IsOptional()
  @IsString()
  phone?: string | null;

  @IsOptional()
  @IsString()
  category?: string | null;
}