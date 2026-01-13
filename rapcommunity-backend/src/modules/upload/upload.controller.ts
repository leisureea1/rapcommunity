import {
  Controller,
  Post,
  Get,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UploadService, FileType } from './upload.service';

@ApiTags('文件上传')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image')
  @ApiOperation({ summary: '上传图片' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  async uploadImage(@Request() req, @UploadedFile() file: Express.Multer.File) {
    return this.uploadService.uploadImage(file, req.user.id);
  }

  @Post('audio')
  @ApiOperation({ summary: '上传音频' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 50 * 1024 * 1024 } }))
  async uploadAudio(@Request() req, @UploadedFile() file: Express.Multer.File) {
    return this.uploadService.uploadAudio(file, req.user.id);
  }

  @Post('video')
  @ApiOperation({ summary: '上传视频' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 100 * 1024 * 1024 } }))
  async uploadVideo(@Request() req, @UploadedFile() file: Express.Multer.File) {
    return this.uploadService.uploadVideo(file, req.user.id);
  }

  @Get('presign')
  @ApiOperation({ summary: '获取预签名上传URL (大文件直传OSS)' })
  @ApiQuery({ name: 'filename', description: '文件名' })
  @ApiQuery({ name: 'type', enum: FileType, description: '文件类型' })
  @ApiQuery({ name: 'contentType', description: 'MIME类型' })
  async getPresignUrl(
    @Request() req,
    @Query('filename') filename: string,
    @Query('type') type: FileType,
    @Query('contentType') contentType: string,
  ) {
    return this.uploadService.getPresignUrl(req.user.id, filename, type, contentType);
  }
}
