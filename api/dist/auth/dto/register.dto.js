var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';
export class RegisterDto {
    fullName;
    username;
    email;
    password;
}
__decorate([
    ApiProperty({ example: 'Harshil Dholakiya' }),
    IsString(),
    MinLength(2),
    MaxLength(60),
    __metadata("design:type", String)
], RegisterDto.prototype, "fullName", void 0);
__decorate([
    ApiProperty({ example: 'harshil' }),
    IsString(),
    MinLength(3),
    MaxLength(30),
    Matches(/^[a-z0-9-]+$/, {
        message: 'Username must contain only lowercase letters, numbers, and hyphens',
    }),
    __metadata("design:type", String)
], RegisterDto.prototype, "username", void 0);
__decorate([
    ApiProperty({ example: 'harshil0518@gmail.com' }),
    IsEmail(),
    __metadata("design:type", String)
], RegisterDto.prototype, "email", void 0);
__decorate([
    ApiProperty({ example: 'StrongPass123' }),
    IsString(),
    MinLength(8),
    MaxLength(64),
    __metadata("design:type", String)
], RegisterDto.prototype, "password", void 0);
//# sourceMappingURL=register.dto.js.map