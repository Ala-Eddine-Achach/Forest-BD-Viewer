import { IsEmail, IsString, MinLength, Matches } from 'class-validator';
import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class RegisterInput {
    @Field()
    @IsEmail({}, { message: 'Please provide a valid email address' })
    email: string;

    @Field()
    @IsString()
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
        message: 'Password must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number',
    })
    password: string;
}
