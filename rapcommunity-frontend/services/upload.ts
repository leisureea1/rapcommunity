// 文件上传相关 API
import { api } from './api';

interface UploadResponse {
  url: string;
  filename: string;
}

export const uploadService = {
  // 上传图片
  uploadImage: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    return api.upload<UploadResponse>('/upload/image', formData);
  },

  // 上传音频
  uploadAudio: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    return api.upload<UploadResponse>('/upload/audio', formData);
  },

  // 上传视频
  uploadVideo: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    return api.upload<UploadResponse>('/upload/video', formData);
  },

  // 获取预签名上传URL (大文件直传OSS)
  getPresignUrl: async (params: {
    filename: string;
    contentType: string;
    type: 'image' | 'audio' | 'video';
  }): Promise<{ uploadUrl: string; fileUrl: string }> => {
    const query = new URLSearchParams();
    query.set('filename', params.filename);
    query.set('contentType', params.contentType);
    query.set('type', params.type);
    return api.get(`/upload/presign?${query.toString()}`);
  },
};
