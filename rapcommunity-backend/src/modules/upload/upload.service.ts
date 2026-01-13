import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs';
import * as crypto from 'crypto';

export enum FileType {
  IMAGE = 'image',
  AUDIO = 'audio',
  VIDEO = 'video',
}

export interface UploadResult {
  url: string;
  filename: string;
  originalName: string;
  size: number;
  mimeType: string;
}

export interface PresignResult {
  uploadUrl: string;
  fileUrl: string;
  filename: string;
  expires: number;
}

@Injectable()
export class UploadService {
  private readonly uploadDir: string;
  private readonly baseUrl: string;
  private readonly maxImageSize: number;
  private readonly maxAudioSize: number;
  private readonly maxVideoSize: number;

  private readonly allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  private readonly allowedAudioTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/x-m4a'];
  private readonly allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];

  constructor(private configService: ConfigService) {
    this.uploadDir = this.configService.get('UPLOAD_DIR', './uploads');
    this.baseUrl = this.configService.get('UPLOAD_BASE_URL', '/uploads');
    this.maxImageSize = this.configService.get('UPLOAD_MAX_IMAGE_SIZE', 10 * 1024 * 1024); // 10MB
    this.maxAudioSize = this.configService.get('UPLOAD_MAX_AUDIO_SIZE', 50 * 1024 * 1024); // 50MB
    this.maxVideoSize = this.configService.get('UPLOAD_MAX_VIDEO_SIZE', 100 * 1024 * 1024); // 100MB

    // 确保上传目录存在
    this.ensureUploadDirs();
  }

  private ensureUploadDirs() {
    const dirs = ['images', 'audio', 'video'];
    dirs.forEach(dir => {
      const fullPath = path.join(this.uploadDir, dir);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
    });
  }

  // 上传图片
  async uploadImage(file: Express.Multer.File, userId: string): Promise<UploadResult> {
    this.validateFile(file, FileType.IMAGE);
    return this.saveFile(file, 'images', userId);
  }

  // 上传音频
  async uploadAudio(file: Express.Multer.File, userId: string): Promise<UploadResult> {
    this.validateFile(file, FileType.AUDIO);
    return this.saveFile(file, 'audio', userId);
  }

  // 上传视频
  async uploadVideo(file: Express.Multer.File, userId: string): Promise<UploadResult> {
    this.validateFile(file, FileType.VIDEO);
    return this.saveFile(file, 'video', userId);
  }

  // 验证文件
  private validateFile(file: Express.Multer.File, type: FileType) {
    if (!file) {
      throw new BadRequestException('请选择要上传的文件');
    }

    let allowedTypes: string[];
    let maxSize: number;
    let typeName: string;

    switch (type) {
      case FileType.IMAGE:
        allowedTypes = this.allowedImageTypes;
        maxSize = this.maxImageSize;
        typeName = '图片';
        break;
      case FileType.AUDIO:
        allowedTypes = this.allowedAudioTypes;
        maxSize = this.maxAudioSize;
        typeName = '音频';
        break;
      case FileType.VIDEO:
        allowedTypes = this.allowedVideoTypes;
        maxSize = this.maxVideoSize;
        typeName = '视频';
        break;
    }

    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(`不支持的${typeName}格式，支持: ${allowedTypes.join(', ')}`);
    }

    if (file.size > maxSize) {
      throw new BadRequestException(`${typeName}大小不能超过 ${Math.round(maxSize / 1024 / 1024)}MB`);
    }
  }

  // 保存文件到本地
  private async saveFile(file: Express.Multer.File, subDir: string, userId: string): Promise<UploadResult> {
    const ext = path.extname(file.originalname).toLowerCase();
    const hash = crypto.createHash('md5').update(file.buffer).digest('hex').slice(0, 8);
    const timestamp = Date.now();
    const filename = `${userId.slice(0, 8)}_${timestamp}_${hash}${ext}`;
    
    const relativePath = path.join(subDir, filename);
    const fullPath = path.join(this.uploadDir, relativePath);

    await fs.promises.writeFile(fullPath, file.buffer);

    return {
      url: `${this.baseUrl}/${relativePath}`.replace(/\\/g, '/'),
      filename,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  // 获取预签名上传URL (用于大文件直传OSS)
  async getPresignUrl(
    userId: string,
    filename: string,
    fileType: FileType,
    contentType: string,
  ): Promise<PresignResult> {
    // 检查是否配置了OSS
    const ossAccessKeyId = this.configService.get('OSS_ACCESS_KEY_ID');
    
    if (!ossAccessKeyId) {
      // 未配置OSS，返回本地上传提示
      throw new BadRequestException('大文件直传需要配置OSS，请使用普通上传接口');
    }

    // OSS 预签名URL生成逻辑
    const ossBucket = this.configService.get('OSS_BUCKET');
    const ossRegion = this.configService.get('OSS_REGION');
    const ossEndpoint = this.configService.get('OSS_ENDPOINT');

    const ext = path.extname(filename).toLowerCase();
    const hash = crypto.randomBytes(8).toString('hex');
    const timestamp = Date.now();
    const objectKey = `${fileType}/${userId.slice(0, 8)}_${timestamp}_${hash}${ext}`;

    // 简化实现：返回OSS直传所需信息
    // 实际生产环境需要使用 ali-oss SDK 生成签名
    const expires = Math.floor(Date.now() / 1000) + 3600; // 1小时有效

    return {
      uploadUrl: `${ossEndpoint}/${ossBucket}/${objectKey}`,
      fileUrl: `https://${ossBucket}.${ossRegion}.aliyuncs.com/${objectKey}`,
      filename: objectKey,
      expires,
    };
  }

  // 删除文件
  async deleteFile(fileUrl: string): Promise<void> {
    if (fileUrl.startsWith(this.baseUrl)) {
      const relativePath = fileUrl.replace(this.baseUrl, '');
      const fullPath = path.join(this.uploadDir, relativePath);
      
      if (fs.existsSync(fullPath)) {
        await fs.promises.unlink(fullPath);
      }
    }
    // OSS文件删除需要额外实现
  }

  // 获取文件信息
  getFileInfo(fileUrl: string) {
    if (fileUrl.startsWith(this.baseUrl)) {
      const relativePath = fileUrl.replace(this.baseUrl, '');
      const fullPath = path.join(this.uploadDir, relativePath);
      
      if (fs.existsSync(fullPath)) {
        const stats = fs.statSync(fullPath);
        return {
          exists: true,
          size: stats.size,
          createdAt: stats.birthtime,
        };
      }
    }
    return { exists: false };
  }
}
