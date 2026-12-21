import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

// Must match the Salesforce picklist values exactly
export const PRODUCT_CATEGORIES = [
  'Apparel & Textiles',
  'Footwear',
  'Electronics',
  'Home',
  'Toys',
  'Other',
] as const;
export const IMPORT_EXPERIENCES = ['Never', '1-2 times', 'Frequent'] as const;
export const VIDEO_VARIANTS = ['A', 'B'] as const;

export class CreateLeadDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  firstName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  lastName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  company!: string;

  @IsEmail()
  email!: string;

  // E.164: "+", country code and number, e.g. +573001234567
  @Matches(/^\+[1-9]\d{7,14}$/, {
    message: 'phone must be in E.164 format, e.g. +573001234567',
  })
  phone!: string;

  @IsIn([...PRODUCT_CATEGORIES])
  productCategory!: (typeof PRODUCT_CATEGORIES)[number];

  @IsInt()
  @Min(0)
  monthlyBudget!: number;

  @IsIn([...IMPORT_EXPERIENCES])
  importExperience!: (typeof IMPORT_EXPERIENCES)[number];

  // The landing page sends which video the lead watched; the service maps it to a campaign Id
  @IsIn([...VIDEO_VARIANTS])
  video!: (typeof VIDEO_VARIANTS)[number];
}
