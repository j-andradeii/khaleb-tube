/**
 * GrownUpPanel
 *
 * What the grown-ups dialog shows once unlocked: this session's screen time, a reset, and a reload of the
 * video list after the sheet was edited, and the way into the parent portal.
 */

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { ICON_CONSTANTS, ROUTES } from '@/core/constants';
import { formatDuration } from '@/core/date-utils';
import { Messages } from '@/core/messages';
import { useReloadCatalog } from '@/hooks/queries';
import { KIDS_STYLES } from './kids-styles';
import { selectElapsedSeconds, selectResetTimer, useSessionTimerStore } from '@/stores/session-timer.store';

export function GrownUpPanel() {
  const elapsed = useSessionTimerStore(selectElapsedSeconds);
  const resetTimer = useSessionTimerStore(selectResetTimer);
  const reloadCatalog = useReloadCatalog();
  const [notice, setNotice] = useState<string | null>(null);

  const onReset = () => {
    resetTimer();
    setNotice(Messages.MESSAGE_TIMER_RESET_DONE);
  };

  const onReload = async () => {
    await reloadCatalog();
    setNotice(Messages.MESSAGE_RELOAD_VIDEOS_DONE);
  };

  return (
    <div className="flex flex-col gap-5">
      <dl className="rounded-[var(--radius-kid)] bg-cat-6-soft p-4 text-center text-foreground">
        <dt className="font-semibold">{Messages.MESSAGE_SCREEN_TIME}</dt>
        <dd className="font-display text-5xl font-semibold tabular-nums">{formatDuration(elapsed)}</dd>
      </dl>
      <div className="flex flex-col gap-2">
        <Button type="button" label={Messages.MESSAGE_RESET_TIMER} icon={ICON_CONSTANTS.CLOCK} onClick={onReset} className={KIDS_STYLES.chipButton} />
        <Button type="button" label={Messages.MESSAGE_RELOAD_VIDEOS} icon={ICON_CONSTANTS.REFRESH} onClick={() => void onReload()} className={KIDS_STYLES.primaryButton} />
        <p className="text-sm text-muted">{Messages.MESSAGE_RELOAD_VIDEOS_HINT}</p>
        <Link href={ROUTES.PARENTAL} className={KIDS_STYLES.chipButton}>
          <i className={ICON_CONSTANTS.SETTINGS} aria-hidden />
          {Messages.MESSAGE_OPEN_PORTAL}
        </Link>
      </div>
      {notice && <Message severity="success" text={notice} className="w-full" />}
    </div>
  );
}
