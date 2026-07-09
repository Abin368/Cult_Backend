import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { HealthService } from './health.service';

@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get('health')
  async health() {
    return await this.healthService.check();
  }

  @Get('ready')
  async ready() {
    try {
      return await this.healthService.ready();
    } catch (error) {
      throw new ServiceUnavailableException({
        status: 'not_ready',
        database: 'disconnected',
      });
    }
  }
}
