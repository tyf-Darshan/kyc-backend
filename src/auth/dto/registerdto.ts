import { IsString, IsEmail, MinLength } from "class-validator";

export class RegisterDto {
    @IsString()
    name!: string; // Added '!'

    @IsEmail()
    email!: string;

    @IsString()
    @MinLength(8)
    password!: string;
}