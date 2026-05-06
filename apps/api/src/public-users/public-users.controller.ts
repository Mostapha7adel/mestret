import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '@/common/decorators/roles.decorator';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UpdatePublicUserStatusDto } from '@/public-users/dto/update-public-user-status.dto';
import { PublicUsersService } from '@/public-users/public-users.service';

@ApiTags('public-users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Roles('SUPER_ADMIN')
@Controller('public-users')
export class PublicUsersController {
  constructor(private readonly publicUsersService: PublicUsersService) {}

  @Get()
  list(@Query() query: PaginationQueryDto) {
    return this.publicUsersService.list(query);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePublicUserStatusDto,
  ) {
    return this.publicUsersService.updateStatus(id, dto.status);
  }
}

