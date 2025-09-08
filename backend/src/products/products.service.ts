
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(@InjectRepository(Product) private repo: Repository<Product>) {}

  async create(data: Partial<Product>) {
    const p = this.repo.create(data);
    return this.repo.save(p);
  }

  async findAll(query: any) {
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
    const where: any = {};
    if (query.q) where.name = ILike(`%${query.q}%`);
    const [items, total] = await this.repo.findAndCount({
      where, take: limit, skip: (page - 1) * limit, order: { id: 'DESC' }
    });
    return { items, total, page, limit };
  }

  async findOne(id: number) {
    const p = await this.repo.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  async update(id: number, data: Partial<Product>) {
    const p = await this.findOne(id);
    Object.assign(p, data);
    return this.repo.save(p);
  }

  async remove(id: number) {
    const p = await this.findOne(id);
    await this.repo.remove(p);
    return { deleted: true };
  }
}
