import { i18n } from '@/plugins/i18n';

/**
 * Creates a rule that limits a text value to a number of characters. Empty values pass so `requiredRule` handles them.
 * @param maxLength - The most characters allowed.
 * @returns The rule.
 */
export const maxLengthRule = (maxLength: number) => {
  return (value: string | null | undefined): true | string => {
    return !value || value.length <= maxLength || i18n.global.t('rules.maxLength', { max: maxLength });
  };
};
