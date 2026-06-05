import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class RequestOtpDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^(\+91)?[6-9]\d{9}$/, {
    message: 'Please enter a valid Indian mobile number',
  })
  phoneNumber: string;
}

export class VerifyOtpDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^(\+91)?[6-9]\d{9}$/, {
    message: 'Please enter a valid Indian mobile number',
  })
  phoneNumber: string;

  @IsString()
  @Length(4, 6)
  code: string;

  @IsString()
  fullName: string;
}
