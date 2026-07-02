import * as yup from 'yup';

export interface OtpPhoneFormValues {
  phone: string;
}

export interface OtpCodeFormValues {
  code: string;
}

/** Validates the mobile number entered before requesting an OTP. */
export const otpPhoneSchema: yup.ObjectSchema<OtpPhoneFormValues> = yup.object({
  phone: yup
    .string()
    .trim()
    .required('Mobile number is required')
    .matches(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number'),
});

/** Validates the 6-digit code entered after an OTP has been sent. */
export const otpCodeSchema: yup.ObjectSchema<OtpCodeFormValues> = yup.object({
  code: yup
    .string()
    .trim()
    .required('Enter the 6-digit code')
    .matches(/^[0-9]{6}$/, 'The code must be exactly 6 digits'),
});
