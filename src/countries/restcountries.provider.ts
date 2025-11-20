import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { Country } from './countries.entity';
import { AxiosResponse } from 'axios';

@Injectable()
export class RestCountriesProvider {
  constructor(private readonly http: HttpService) {}

  async getCountryByCode(code: string): Promise<Partial<Country> | null> {
    try {
      const url = `https://restcountries.com/v2/alpha/${code}?fields=alpha3Code,name,region,subregion,capital,population,flag`;
      const response: AxiosResponse = await this.http.axiosRef.get(url);

      const data = response.data;
      return {
        code: data.alpha3Code,
        name: data.name,
        region: data.region,
        subregion: data.subregion,
        capital: data.capital,
        population: data.population,
        flag: data.flag,
      };
    } catch (error) {
      return null; // país no encontrado o error
    }
  }
}
