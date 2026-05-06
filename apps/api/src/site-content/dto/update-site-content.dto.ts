import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

class FooterQuickLinkDto {
  @IsString()
  @MaxLength(120)
  label!: string;

  @IsString()
  @MaxLength(500)
  href!: string;

  @IsOptional()
  @IsBoolean()
  openInNewTab?: boolean;
}

class FooterSocialLinkDto {
  @IsString()
  @MaxLength(120)
  name!: string;

  @IsString()
  @MaxLength(500)
  href!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  iconKey?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  imageUrl?: string;

  @IsOptional()
  @IsBoolean()
  openInNewTab?: boolean;
}

export class UpdateSiteContentDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  heroTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  heroHighlight?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  heroDescription?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  heroImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  heroCardImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  heroPrimaryCtaText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  heroSecondaryCtaText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  featuresTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  featuresHighlight?: string;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  featuresSubtitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  partnersTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  partnersSubtitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  howItWorksTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  howItWorksSubtitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  howItWorksCtaText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  aboutTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(800)
  aboutSubtitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  aboutStoryTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  aboutStoryBody?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  aboutCtaText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  aboutHeroImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  footerBrandName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  footerDescription?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  footerAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(190)
  footerEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  footerPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  facebookUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  instagramUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  twitterUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  tiktokUrl?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FooterQuickLinkDto)
  footerQuickLinks?: FooterQuickLinkDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FooterSocialLinkDto)
  socialLinks?: FooterSocialLinkDto[];

  @IsOptional()
  @IsString()
  @MaxLength(160)
  supportTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  supportSubtitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  pricingTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  pricingSubtitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  partnerJoinTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  partnerJoinSubtitle?: string;
}
