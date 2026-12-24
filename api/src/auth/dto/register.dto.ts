import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Harshil Dholakiya' })
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  fullName: string;

  @ApiProperty({ example: 'harshil' })
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Username must contain only lowercase letters, numbers, and hyphens',
  })
  username: string;

  @ApiProperty({ example: 'harshil0518@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'StrongPass123' })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  password: string;
}