// src/travel-plans/travel-plans.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TravelPlan } from './travel-plan.entity';
import { Repository } from 'typeorm';
import { CreateTravelPlanDto } from './dto/create-travel-plan.dto';
import { CountriesService } from '../countries/countries.service';

@Injectable()
export class TravelPlansService {
  constructor(
    @InjectRepository(TravelPlan)
    private travelPlanRepo: Repository<TravelPlan>,
    private countriesService: CountriesService,
  ) {}

  async create(dto: CreateTravelPlanDto): Promise<TravelPlan> {
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    if (end < start) {
      throw new BadRequestException('End date must be after start date');
    }

    const country = await this.countriesService.findByCode(dto.countryCode);
    const travelPlan = this.travelPlanRepo.create({
      ...dto,
      countryCode: country.code,
      startDate: start,
      endDate: end,
    });
    return await this.travelPlanRepo.save(travelPlan);
  }

  findAll(): Promise<TravelPlan[]> {
    return this.travelPlanRepo.find();
  }

  async findOne(id: number): Promise<TravelPlan> {
    const plan = await this.travelPlanRepo.findOneBy({ id });
    if (!plan) throw new NotFoundException(`Travel plan ${id} not found`);
    return plan;
  }

  async update(id: number, dto: CreateTravelPlanDto): Promise<TravelPlan> {
    const plan = await this.findOne(id);
    
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    if (end < start) {
      throw new BadRequestException('End date must be after start date');
    }

    const { code } = await this.countriesService.findByCode(dto.countryCode);
    
    plan.countryCode = code;
    plan.title = dto.title;
    plan.startDate = start;
    plan.endDate = end;
    if (dto.notes !== undefined) {
      plan.notes = dto.notes;
    }

    return await this.travelPlanRepo.save(plan);
  }

  async remove(id: number): Promise<void> {
    const plan = await this.findOne(id);
    await this.travelPlanRepo.remove(plan);
  }
}
