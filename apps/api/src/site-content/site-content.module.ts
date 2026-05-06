import { Module } from '@nestjs/common';
import { PrismaModule } from '@/common/prisma/prisma.module';
import { SiteContentController } from '@/site-content/site-content.controller';
import { SiteContentService } from '@/site-content/site-content.service';

@Module({
  imports: [PrismaModule],
  controllers: [SiteContentController],
  providers: [SiteContentService],
})
export class SiteContentModule {}

