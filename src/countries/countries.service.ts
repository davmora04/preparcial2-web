// src/countries/countries.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Country } from './countries.entity';
import { Repository } from 'typeorm';
import { RestCountriesProvider } from './restcountries.provider';
import { TravelPlan } from '../travel-plans/travel-plan.entity';


@Injectable()
export class CountriesService {
  constructor(
    @InjectRepository(Country)
    private countryRepo: Repository<Country>,
    @InjectRepository(TravelPlan)
    private travelPlanRepo: Repository<TravelPlan>,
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

  async remove(code: string): Promise<void> {
    const upperCode = code.toUpperCase();
    
    // Verificar si existe el país
    const country = await this.countryRepo.findOneBy({ code: upperCode });
    if (!country) {
      throw new NotFoundException(`Country ${code} not found in cache`);
    }

    // Verificar si tiene planes de viaje asociados
    const plansCount = await this.travelPlanRepo.count({
      where: { countryCode: upperCode }
    });

    if (plansCount > 0) {
      throw new ConflictException(
        `Cannot delete country ${code} because it has ${plansCount} associated travel plan(s)`
      );
    }

    // Si pasa las validaciones, eliminar
    await this.countryRepo.remove(country);
  }

}
