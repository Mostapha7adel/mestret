import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
import type { Response } from 'express';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import type { AuthenticatedUser } from '@/common/guards/jwt-auth.guard';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CreateMenuItemDto } from '@/menu-items/dto/create-menu-item.dto';
import { UpdateMenuItemDto } from '@/menu-items/dto/update-menu-item.dto';
import { MenuItemBulkUpdateDto } from '@/menu-items/dto/menu-item-components.dto';
import { ReorderMenuItemsDto } from '@/menu-items/dto/reorder-menu-items.dto';
import { MenuItemsService } from '@/menu-items/menu-items.service';

@ApiTags('menu-items')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('menu-items')
export class MenuItemsController {
  constructor(private readonly menuItemsService: MenuItemsService) {}

  @Get()
  list(@Query() query: PaginationQueryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.menuItemsService.list(query, user);
  }

  @Get('analytics')
  analytics(
    @CurrentUser() user: AuthenticatedUser,
    @Query('restaurantId') restaurantIdRaw?: string,
  ) {
    const restaurantId =
      restaurantIdRaw !== undefined ? Number(restaurantIdRaw) : undefined;
    return this.menuItemsService.analytics(
      user,
      Number.isFinite(restaurantId) ? restaurantId : undefined,
    );
  }

  @Get('export')
  async exportExcel(
    @CurrentUser() user: AuthenticatedUser,
    @Res() response: Response,
    @Query('restaurantId') restaurantIdRaw?: string,
  ) {
    const restaurantId =
      restaurantIdRaw !== undefined ? Number(restaurantIdRaw) : undefined;
    const buffer = await this.menuItemsService.exportExcel(
      user,
      Number.isFinite(restaurantId) ? restaurantId : undefined,
    );
    const fileName = `menu-items-${new Date().toISOString().slice(0, 10)}.xlsx`;
    response.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    response.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    response.send(buffer);
  }

  @Post('import')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  importExcel(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (!file?.buffer) {
      throw new BadRequestException('file is required');
    }
    return this.menuItemsService.importExcel(file.buffer, user);
  }

  @Post('bulk')
  bulkUpdate(
    @Body() dto: MenuItemBulkUpdateDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.menuItemsService.bulkUpdate(dto, user);
  }

  @Post('reorder')
  reorder(@Body() dto: ReorderMenuItemsDto, @CurrentUser() user: AuthenticatedUser) {
    return this.menuItemsService.reorder(dto, user);
  }

  @Post()
  create(@Body() dto: CreateMenuItemDto, @CurrentUser() user: AuthenticatedUser) {
    return this.menuItemsService.create(dto, user);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMenuItemDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.menuItemsService.update(id, dto, user);
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.menuItemsService.remove(id, user);
  }

  @Post(':id/media')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const uploadRoot = join(process.cwd(), 'uploads');
          mkdirSync(uploadRoot, { recursive: true });
          cb(null, uploadRoot);
        },
        filename: (_req, file, cb) => {
          const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `${suffix}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 15 * 1024 * 1024 },
    }),
  )
  uploadMedia(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.menuItemsService.saveMedia(id, files ?? [], user);
  }
}
