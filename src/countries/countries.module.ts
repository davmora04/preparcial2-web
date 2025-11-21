// src/countries/countries.module.ts
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Country } from './countries.entity';
import { CountriesService } from './countries.service';
import { CountriesController } from './countries.controller';
import { RestCountriesProvider } from './restcountries.provider';
import { TravelPlan } from '../travel-plans/travel-plan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Country, TravelPlan]), HttpModule],
  providers: [CountriesService, RestCountriesProvider],
  controllers: [CountriesController],
  exports: [CountriesService],
})
export class CountriesModule {}
