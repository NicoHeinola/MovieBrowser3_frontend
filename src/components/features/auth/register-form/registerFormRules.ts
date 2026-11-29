import { USER_REQUEST_LIMITS } from '@/interfaces/api/requests/userRequestLimits';
import { i18n } from '@/plugins/i18n';
import { maxLengthRule } from '@/rules/maxLengthRule';
import { requiredRule } from '@/rules/requiredRule';

/**
 * Build the register form rules.
 *
 * @param getPassword Returns the current password so the confirmation is compared against live input.
 * @returns Rules keyed by form field.
 */
export const getRules = (getPassword: () => string) => {
  return {
    username: [requiredRule, maxLengthRule(USER_REQUEST_LIMITS.username)],
    password: [requiredRule],
    confirmPassword: [
      requiredRule,
      (value: string) => value === getPassword() || i18n.global.t('common.passwordsMustMatch'),
    ],
  };
};
