// src/countries/countries.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Country } from './countries.entity';
import { Repository } from 'typeorm';
import { RestCountriesProvider } from './restcountries.provider';


@Injectable()
export class CountriesService {
  constructor(
    @InjectRepository(Country)
    private countryRepo: Repository<Country>,
    private restCountries: RestCountriesProvider,
  ) {}

  async findAll(): Promise<Country[]> {
    return this.countryRepo.find();
  }

  async findByCode(code: string): Promise<Country> {
    const upperCode = code.toUpperCase();
    const cached = await this.countryRepo.findOneBy({ code: upperCode });
    if (cached) return cached;

    const data = await this.restCountries.getCountryByCode(upperCode);
    if (!data) {
      throw new NotFoundException(`Country ${code} not found in RestCountries API`);
    }

    const newCountry = this.countryRepo.create(data as Country);
    await this.countryRepo.save(newCountry);
    return newCountry;
  }

}
