// src/countries/countries.controller.ts
import { Controller, Get, Param } from '@nestjs/common';
import { CountriesService } from './countries.service';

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
}
