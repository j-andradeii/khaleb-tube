/**
 * GrownUpButton
 *
 * The lock in the top bar. Opens a dialog that asks for the grown-up passcode, then shows the grown-ups panel.
 * Closing the dialog locks it again.
 */

'use client';

import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { ICON_CONSTANTS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { GrownUpPanel } from './GrownUpPanel';
import { GrownUpUnlockForm } from './GrownUpUnlockForm';

export function GrownUpButton() {
  const [open, setOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const close = () => {
    setOpen(false);
    setUnlocked(false);
  };

  return (
    <>
      <Button
        type="button"
        icon={ICON_CONSTANTS.LOCK}
        rounded
        aria-label={Messages.MESSAGE_GROWN_UPS}
        title={Messages.MESSAGE_GROWN_UPS}
        onClick={() => setOpen(true)}
        className="h-11 w-11 shrink-0 border-0 bg-chip text-foreground hover:bg-chip-hover focus:shadow-[0_0_0_4px_var(--color-brand-ring)]"
      />
      <Dialog
        header={Messages.MESSAGE_GROWN_UPS_ONLY}
        visible={open}
        onHide={close}
        dismissableMask
        // The dialog portals to <body>, outside the kids layout, so it names the kid fonts itself
        className="w-[min(26rem,92vw)] font-kids"
        headerClassName="font-display text-2xl"
      >
        {unlocked ? <GrownUpPanel /> : <GrownUpUnlockForm onUnlocked={() => setUnlocked(true)} />}
      </Dialog>
    </>
  );
}
