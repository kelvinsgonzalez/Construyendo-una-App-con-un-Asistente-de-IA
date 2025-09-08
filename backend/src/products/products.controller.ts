
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards, Req, ForbiddenException } from '@nestjs/common';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('products')
export class ProductsController {
  constructor(private products: ProductsService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  all(@Query() query: any) {
    return this.products.findAll(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  one(@Param('id') id: string) {
    return this.products.findOne(parseInt(id));
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Req() req: any, @Body() body: any) {
    if (req.user?.role !== 'admin') throw new ForbiddenException('Admin only');
    return this.products.create(body);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    if (req.user?.role !== 'admin') throw new ForbiddenException('Admin only');
    return this.products.update(parseInt(id), body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    if (req.user?.role !== 'admin') throw new ForbiddenException('Admin only');
    return this.products.remove(parseInt(id));
  }
}
