import {
  Body,
  Controller,
  Get,
  Headers as NestHeaders,
  Param,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { HttpOkDto } from 'src/Aplications/dto';
import {
  BoughtBookResponseDto,
  CreateOrderDto,
  CreateOrderResponseDto,
  OrderDetailResponseDto,
  OrderPaginationResponseDto,
  StatusResponseDto,
} from 'src/Aplications/dto/order.dto';
import { WebhookPaymentDto } from 'src/Aplications/dto/webhook.dto';
import { OrderUseCase } from 'src/Aplications/use_case/order.usecase';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import {
  OrderQueryParams,
  PaginationQueryParams,
} from 'src/Commons/dtos/query-params.dto';
import type { RequestWithUser } from 'src/Commons/interface/auth';
import { BooksResult } from 'src/Commons/interface/book';
import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema, paginationSchema } from 'src/Interfaces/validations';
import {
  createOrderSchema,
  ordersQuerySchema,
  webhookPaymentSchema,
} from 'src/Interfaces/validations/order.validation';

@ApiTags('Order')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderUseCase: OrderUseCase) {}

  @Post()
  @ApiOperation({
    summary: 'Melakukan pemesanan dan mendapatkan QR Code untuk pembayaran',
  })
  @ApiBearerAuth('JWT-auth')
  @ApiCreatedResponse({ type: CreateOrderResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async createOrder(
    @Body(new ZodValidationPipe(createOrderSchema))
    createOrderDto: CreateOrderDto,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;
    const data = await this.orderUseCase.createOrderAndGetPayment(
      userId,
      createOrderDto,
    );
    const responseOk: HttpOkDto<{ orderId: string }> = {
      message: 'Order berhasil dibuat',
      data,
    };

    return responseOk;
  }

  @Get()
  @ApiOperation({ summary: 'Mengambil daftar order' })
  @ApiOkResponse({ type: OrderPaginationResponseDto })
  @ApiBearerAuth('JWT-auth')
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getOrders(
    @Query(new ZodValidationPipe(ordersQuerySchema)) query: OrderQueryParams,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;
    const data = await this.orderUseCase.getOrders(userId, query);

    const responseOk: HttpOkDto<PaginationResult<OrdersResult>> = {
      message: 'Daftar order berhasil didapatkan',
      data,
    };

    return responseOk;
  }

  @Get('bought-book')
  @ApiOperation({ summary: 'Mendapatkan daftar buku yang telah dibeli' })
  @ApiBearerAuth('JWT-auth')
  @ApiOkResponse({ type: BoughtBookResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @UseGuards(JwtAuthGuard)
  async getBoughtBook(
    @Query(new ZodValidationPipe(paginationSchema))
    query: PaginationQueryParams,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;

    const data = await this.orderUseCase.getBoughtBook(userId, query);
    const responseOk: HttpOkDto<PaginationResult<BooksResult>> = {
      message: 'Daftar buku yang telah dibeli berhasil didapatkan',
      data,
    };

    return responseOk;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Mengambil detail order' })
  @ApiParam({ name: 'id', example: 'a4ac5372-1bbd-4535-881d-25d894914159' })
  @ApiOkResponse({ type: OrderDetailResponseDto })
  @ApiBearerAuth('JWT-auth')
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiNotFoundResponse({ description: 'Data tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getOrderDetail(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;
    const data = await this.orderUseCase.getOrderDetailById(id, userId);
    const responseOk: HttpOkDto<OrderResult> = {
      message: 'Data order berhasil didapatkan',
      data,
    };

    return responseOk;
  }

  @Get(':id/status')
  @ApiOperation({ summary: 'Mengambil status order' })
  @ApiOkResponse({ type: StatusResponseDto })
  @ApiBearerAuth('JWT-auth')
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiNotFoundResponse({ description: 'Data tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getStatus(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;
    const data = await this.orderUseCase.getStatus(id, userId);

    const responseOk: HttpOkDto<{ paymentStatus: string | undefined }> = {
      message: 'Status berhasil didapatkan',
      data,
    };
    return responseOk;
  }

  @Post('webhook/payment')
  @ApiOperation({ summary: 'Webhook pembayaran dari payment gateway' })
  @ApiOkResponse({ description: 'Webhook diterima' })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  async webhookPayment(
    @Body(new ZodValidationPipe(webhookPaymentSchema))
    webhookDto: WebhookPaymentDto,
    @NestHeaders('x-webhook-secret') signature?: string,
  ) {
    const result = await this.orderUseCase.sendStatus(webhookDto, signature);

    const responseOk: HttpOkDto<null> = {
      message: result.message,
      data: null,
    };
    return responseOk;
  }
}
