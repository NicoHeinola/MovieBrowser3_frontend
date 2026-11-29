import { USER_REQUEST_LIMITS } from '@/interfaces/api/requests/userRequestLimits';
import { maxLengthRule } from '@/rules/maxLengthRule';
import { requiredRule } from '@/rules/requiredRule';

export const getRules = () => {
  return {
    username: [requiredRule, maxLengthRule(USER_REQUEST_LIMITS.username)],
  };
};
