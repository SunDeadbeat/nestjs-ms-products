import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from 'src/prisma.service';
import { PaginationDto } from 'src/common/dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto) {
    const product = await this.prisma.product.create({
      data: createProductDto,
    });

    if (!product) {
      throw new InternalServerErrorException(`Product could not be created`);
    }

    return product;
  }

  async findAll(paginationDto: PaginationDto) {
    const { page = 1, limit = 10 } = paginationDto;
    const total = await this.prisma.product.count({
      where: { available: true },
    });
    const lastPage = Math.ceil(total / limit);
    const data = await this.prisma.product.findMany({
      where: { available: true },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: {
        total,
        page,
        lastPage,
      },
    };
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id, available: true },
    });

    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    const { id: _, ...data } = updateProductDto;
    const product = await this.prisma.product.update({
      where: { id, available: true },
      data,
    });

    if (!product) {
      throw new InternalServerErrorException(
        `Product with id ${id} could not be updated`,
      );
    }

    return product;
  }

  async remove(id: number) {
    const product = await this.prisma.product.update({
      where: { id, available: true },
      data: {
        available: false,
        deletedAt: new Date(),
      },
    });

    if (!product) {
      throw new InternalServerErrorException(
        `Product with id ${id} could not be deleted`,
      );
    }

    return product;
  }
}
