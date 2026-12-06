import { PirateBayUploaderStatus } from '@/enums/torrent/PirateBayUploaderStatus';

/** The statuses the site vouches for: every status but member. */
type VouchedUploaderStatus = Exclude<PirateBayUploaderStatus, PirateBayUploaderStatus.Member>;

/** How every Pirate Bay badge looks: the kind badge, and the theme color of each vouched uploader status. */
export const PIRATEBAY_BADGE_STYLES = {
  kindColor: 'surface-variant',
  /** Plain members get no badge. */
  uploaderStatusColors: {
    [PirateBayUploaderStatus.Vip]: 'success',
    [PirateBayUploaderStatus.Trusted]: 'info',
    [PirateBayUploaderStatus.Helper]: 'primary',
    [PirateBayUploaderStatus.Moderator]: 'primary',
    [PirateBayUploaderStatus.Supermod]: 'primary',
    [PirateBayUploaderStatus.Admin]: 'primary',
  } satisfies Record<VouchedUploaderStatus, string>,
} as const;
