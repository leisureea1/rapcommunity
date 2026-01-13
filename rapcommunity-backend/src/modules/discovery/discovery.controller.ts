import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { DiscoveryService } from './discovery.service';

@ApiTags('发现/搜索')
@Controller()
export class DiscoveryController {
  constructor(private readonly discoveryService: DiscoveryService) {}

  @Get('discovery/trending-artists')
  @ApiOperation({ summary: '热门音乐人' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getTrendingArtists(@Query('limit') limit = 10) {
    return this.discoveryService.getTrendingArtists(+limit);
  }

  @Get('discovery/trending-tracks')
  @ApiOperation({ summary: '热门作品' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getTrendingTracks(@Query('limit') limit = 10) {
    return this.discoveryService.getTrendingTracks(+limit);
  }

  @Get('discovery/latest')
  @ApiOperation({ summary: '最新内容' })
  @ApiQuery({ name: 'type', required: false, enum: ['all', 'tracks', 'posts'] })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getLatest(
    @Query('type') type: 'all' | 'tracks' | 'posts' = 'all',
    @Query('limit') limit = 20,
  ) {
    return this.discoveryService.getLatest(type, +limit);
  }

  @Get('discovery/recommended')
  @ApiOperation({ summary: '推荐内容' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getRecommended(@Query('limit') limit = 10) {
    return this.discoveryService.getRecommended(+limit);
  }

  @Get('search')
  @ApiOperation({ summary: '全局搜索' })
  @ApiQuery({ name: 'q', required: true, description: '搜索关键词' })
  @ApiQuery({ name: 'type', required: false, enum: ['all', 'users', 'tracks', 'posts'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async search(
    @Query('q') keyword: string,
    @Query('type') type: 'all' | 'users' | 'tracks' | 'posts' = 'all',
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.discoveryService.search(keyword, type, +page, +limit);
  }

  @Get('search/suggestions')
  @ApiOperation({ summary: '搜索建议' })
  @ApiQuery({ name: 'q', required: true, description: '搜索关键词' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getSearchSuggestions(
    @Query('q') keyword: string,
    @Query('limit') limit = 10,
  ) {
    return this.discoveryService.getSearchSuggestions(keyword, +limit);
  }

  @Get('search/hot')
  @ApiOperation({ summary: '热门搜索词' })
  getHotKeywords() {
    return this.discoveryService.getHotKeywords();
  }
}
