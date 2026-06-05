import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { OtpCode } from './otp-code.entity';
import { RequestOtpDto, VerifyOtpDto } from './dto';
import { generateOtp, normalizeIndianPhoneNumber } from '../common/utils';
import { User } from '../users/user.entity';
import { SmsService } from './sms.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(OtpCode)
    private readonly otpRepository: Repository<OtpCode>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly smsService: SmsService,
  ) {}

  async requestOtp(dto: RequestOtpDto) {
    const phoneNumber = normalizeIndianPhoneNumber(dto.phoneNumber);
    const otpLength = Number(this.configService.get('OTP_LENGTH') || 6);
    const ttl = Number(this.configService.get('OTP_TTL_SECONDS') || 300);
    const code = generateOtp(otpLength);
    const expiresAt = new Date(Date.now() + ttl * 1000);

    const otp = this.otpRepository.create({
      phoneNumber,
      code,
      expiresAt,
      isUsed: false,
    });

    await this.otpRepository.save(otp);
    const smsResult = await this.smsService.sendOtp(phoneNumber, code);

    return {
      success: true,
      phoneNumber,
      expiresAt,
      providerMessage: smsResult.message,
      devOtp: this.configService.get('NODE_ENV') === 'development' ? code : undefined,
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const phoneNumber = normalizeIndianPhoneNumber(dto.phoneNumber);

    const otp = await this.otpRepository.findOne({
      where: { phoneNumber, code: dto.code, isUsed: false },
      order: { createdAt: 'DESC' },
    });

    if (!otp) {
      throw new UnauthorizedException('Invalid OTP');
    }

    if (otp.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('OTP expired');
    }

    otp.isUsed = true;
    await this.otpRepository.save(otp);

    let user = await this.usersRepository.findOne({ where: { phoneNumber } });

    if (!user) {
      user = this.usersRepository.create({
        phoneNumber,
        fullName: dto.fullName?.trim() || 'New User',
      });
      user = await this.usersRepository.save(user);
    } else if (dto.fullName?.trim() && !user.fullName) {
      user.fullName = dto.fullName.trim();
      user = await this.usersRepository.save(user);
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      phoneNumber: user.phoneNumber,
    });

    return {
      accessToken,
      user,
    };
  }
}
