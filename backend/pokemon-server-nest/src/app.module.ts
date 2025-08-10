import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { PokemonModule } from './pokemon/pokemon.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Makes the config available everywhere
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule], // make sure ConfigService is available
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('DATABASE_URL'),
      }),
    }),
    PokemonModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }