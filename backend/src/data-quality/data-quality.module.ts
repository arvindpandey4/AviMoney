import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DataQualityService } from './data-quality.service';
import {
  MerchantMapping,
  MerchantMappingSchema,
} from './schemas/merchant-mapping.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: MerchantMapping.name, schema: MerchantMappingSchema },
    ]),
  ],
  providers: [DataQualityService],
  exports: [DataQualityService],
})
export class DataQualityModule {}
