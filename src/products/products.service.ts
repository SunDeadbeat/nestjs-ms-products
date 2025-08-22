import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from 'src/prisma.service';
import { PaginationDto } from 'src/common/dto';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto) {
    const product = await this.prisma.product.create({
      data: createProductDto,
    });

    if (!product) {
      throw new RpcException({
        message: `Product could not be created`,
        status: HttpStatus.INTERNAL_SERVER_ERROR,
      });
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
      throw new RpcException({
        message: `Product with id ${id} not found`,
        status: HttpStatus.NOT_FOUND,
      });
    }

    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    await this.findOne(id);

    const { id: _, ...data } = updateProductDto;
    const product = await this.prisma.product.update({
      where: { id, available: true },
      data,
    });

    if (!product) {
      throw new RpcException({
        message: `Product with id ${id} could not be updated`,
        status: HttpStatus.INTERNAL_SERVER_ERROR,
      });
    }

    return product;
  }

  async remove(id: number) {
    await this.findOne(id);

    const product = await this.prisma.product.update({
      where: { id, available: true },
      data: {
        available: false,
        deletedAt: new Date(),
      },
    });

    if (!product) {
      throw new RpcException({
        message: `Product with id ${id} could not be deleted`,
        status: HttpStatus.INTERNAL_SERVER_ERROR,
      });
    }

    return product;
  }
}
