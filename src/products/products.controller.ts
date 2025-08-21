import { Controller, ParseIntPipe } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDto } from 'src/common/dto';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @MessagePattern({ cmd: 'create' })
  async create(@Payload() createProductDto: CreateProductDto) {
    return await this.productsService.create(createProductDto);
  }

  @MessagePattern({ cmd: 'findAll' })
  async findAll(@Payload() paginationDto: PaginationDto) {
    return await this.productsService.findAll(paginationDto);
  }

  @MessagePattern({ cmd: 'findOne' })
  async findOne(@Payload('id', ParseIntPipe) id: number) {
    return await this.productsService.findOne(id);
  }

  @MessagePattern({ cmd: 'update' })
  async update(@Payload() updateProductDto: UpdateProductDto) {
    return await this.productsService.update(
      updateProductDto.id,
      updateProductDto,
    );
  }

  @MessagePattern({ cmd: 'remove' })
  async remove(@Payload('id', ParseIntPipe) id: number) {
    return await this.productsService.remove(id);
  }
}
