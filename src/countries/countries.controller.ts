// src/countries/countries.controller.ts
import { Controller, Get, Param, Delete, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { CountriesService } from './countries.service';
import { AuthGuard } from './guards/auth.guard';

@Controller('countries')
export class CountriesController {
  constructor(private readonly countriesService: CountriesService) {}

  @Get()
  getAll() {
    return this.countriesService.findAll();
  }

  @Get(':code')
  getOne(@Param('code') code: string) {
    return this.countriesService.findByCode(code);
  }

  @Delete(':code')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('code') code: string): Promise<void> {
    await this.countriesService.remove(code);
  }
}
