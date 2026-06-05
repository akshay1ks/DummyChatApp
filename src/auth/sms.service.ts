import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  async sendOtp(phoneNumber: string, code: string) {
    this.logger.log(`OTP for ${phoneNumber}: ${code}`);

    return {
      success: true,
      provider: 'mock',
      message:
        'OTP generated successfully. Replace SmsService with MSG91/Twilio/Gupshup/Exotel integration.',
    };
  }
}
