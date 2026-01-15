import { IsEmail, IsString } from 'class-validator';
import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class LoginInput {
    @Field()
    @IsEmail({}, { message: 'Please provide a valid email address' })
    email: string;

    @Field()
    @IsString()
    password: string;
}
