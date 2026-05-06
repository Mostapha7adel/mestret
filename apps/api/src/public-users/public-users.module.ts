import { Module } from '@nestjs/common';
import { PrismaModule } from '@/common/prisma/prisma.module';
import { PublicUsersController } from '@/public-users/public-users.controller';
import { PublicUsersService } from '@/public-users/public-users.service';

@Module({
  imports: [PrismaModule],
  controllers: [PublicUsersController],
  providers: [PublicUsersService],
})
export class PublicUsersModule {}

