"use client";

import * as React from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useAudio } from "@/components/audio-provider";
import type { SfxName } from "@/lib/audio/bus";

interface SoundButtonProps extends ButtonProps {
  hoverSfx?: SfxName | false;
  clickSfx?: SfxName | false;
}

/**
 * Drop-in Button replacement that plays UI SFX on hover and click.
 * Falls back gracefully if audio isn't unlocked yet.
 */
export const SoundButton = React.forwardRef<HTMLButtonElement, SoundButtonProps>(
  (
    {
      hoverSfx = "uiHover",
      clickSfx = "uiClick",
      onMouseEnter,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const { playSfx } = useAudio();
    return (
      <Button
        ref={ref}
        onMouseEnter={(e) => {
          if (hoverSfx) playSfx(hoverSfx);
          onMouseEnter?.(e);
        }}
        onClick={(e) => {
          if (clickSfx) playSfx(clickSfx);
          onClick?.(e);
        }}
        {...rest}
      />
    );
  },
);
SoundButton.displayName = "SoundButton";
