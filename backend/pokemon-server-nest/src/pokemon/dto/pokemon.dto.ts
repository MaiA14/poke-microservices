import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsUrl } from 'class-validator';

export class PokemonDto {
  @ApiProperty({ description: 'Pokemon ID', required: false })
  @IsOptional()
  _id?: string;

  @ApiProperty({ description: 'Pokemon name', example: 'Pikachu' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Pokemon type', example: 'Electric' })
  @IsString()
  type: string;

  @ApiProperty({ description: 'Pokemon image URL', example: 'https://example.com/pikachu.jpg' })
  @IsUrl()
  image: string;

  @ApiProperty({ description: 'Creation date', required: false })
  @IsOptional()
  createdAt?: Date;
}