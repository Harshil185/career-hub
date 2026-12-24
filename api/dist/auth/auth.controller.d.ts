import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        user: {
            hasResume: boolean;
            email: string;
            role: import("@prisma/client").$Enums.Role;
            id: string;
            username: string;
            fullName: string;
        };
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            username: string;
            fullName: string;
            role: import("@prisma/client").$Enums.Role;
            hasResume: boolean;
        };
    }>;
    me(user: unknown): unknown;
}
