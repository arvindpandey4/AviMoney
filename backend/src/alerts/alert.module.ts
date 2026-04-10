import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { Alert, AlertSchema } from './schemas/alert.schema';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { AlertService } from './alert.service';
import { AlertController } from './alert.controller';
import { AlertScheduler } from './alert.scheduler';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    MongooseModule.forFeature([
      { name: Alert.name, schema: AlertSchema },
      { name: User.name, schema: UserSchema },
    ]),
    AnalyticsModule,
  ],
  controllers: [AlertController],
  providers: [AlertService, AlertScheduler],
})
export class AlertModule {}
