import { IsInt, Matches, Max, Min } from 'class-validator';

export class VideoEventDto {
  // Lead Ids start with 00Q and have 15 or 18 characters
  @Matches(/^00Q[a-zA-Z0-9]{12}(?:[a-zA-Z0-9]{3})?$/, {
    message: 'leadId must be a Salesforce Lead Id',
  })
  leadId!: string;

  @IsInt()
  @Min(0)
  @Max(3600)
  seconds!: number;
}
