/**
 * CatalogError
 *
 * Shown when the video list can't be loaded (sheet unreachable or not configured), with a retry.
 */

'use client';

import React from 'react';
import { Button } from 'primereact/button';
import { ICON_CONSTANTS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { KIDS_STYLES } from './kids-styles';
import { StatusMessage } from './StatusMessage';

interface CatalogErrorProps {
  onRetry: () => void;
}

export function CatalogError({ onRetry }: CatalogErrorProps) {
  return (
    <StatusMessage icon={ICON_CONSTANTS.VIDEO} title={Messages.MESSAGE_CATALOG_UNAVAILABLE} headingLevel="h1">
      <Button type="button" label={Messages.MESSAGE_TRY_AGAIN} icon={ICON_CONSTANTS.REFRESH} onClick={onRetry} className={KIDS_STYLES.primaryButton} />
    </StatusMessage>
  );
}
