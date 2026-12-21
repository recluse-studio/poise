// Generated from kits/web/react/react.tsx by npm run build:react.
import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import type { PoiseMarkName } from './marks.js';
export type { PoiseMarkName } from './marks.js';
type ChildrenProps = {
    children: ReactNode;
};
type Command = {
    label: string;
    onPress: () => void;
};
type Description = {
    label: string;
    hint?: string;
};
type Action = Command & {
    mark: PoiseMarkName;
    disabled?: boolean;
};
/** Only bundled, named drawings enter the markup. The enclosing control supplies the name. */
export declare function PoiseMark({ name }: {
    name: PoiseMarkName;
}): import("react").JSX.Element;
/** Mount the same two-control opening as the book. Unmounting clears all timers and listeners. */
export declare function PoiseOrientation({ onRead, still }: {
    onRead: () => void;
    still?: boolean;
}): import("react").JSX.Element;
export declare function PoiseButton({ tone, type, className, children, ...props }: ComponentPropsWithoutRef<'button'> & {
    tone?: 'primary' | 'secondary' | 'quiet' | 'destructive';
}): import("react").JSX.Element;
export declare function PoisePanel({ children }: ChildrenProps): import("react").JSX.Element;
export declare function PoiseSectionHeader({ children }: ChildrenProps): import("react").JSX.Element;
export declare function PoiseField({ label, hint, id, type, ...props }: Description & Omit<ComponentPropsWithoutRef<'input'>, 'children'>): import("react").JSX.Element;
export declare function PoiseDisclosure({ label, children }: ChildrenProps & {
    label: string;
}): import("react").JSX.Element;
export declare function PoiseRoomLayout({ rail, detail, children }: ChildrenProps & {
    rail?: ReactNode;
    detail?: ReactNode;
}): import("react").JSX.Element;
export declare function PoiseRail({ label, children, onSettings, onHelp }: ChildrenProps & {
    label: string;
    onSettings: () => void;
    onHelp: () => void;
}): import("react").JSX.Element;
export declare function PoiseSidebarRow({ label, onPress, selected, mark }: Command & {
    selected?: boolean;
    mark?: PoiseMarkName;
}): import("react").JSX.Element;
export declare function PoiseHelpEntry({ onPress }: Pick<Command, 'onPress'>): import("react").JSX.Element;
export declare function PoiseToolbar({ label, children }: ChildrenProps & {
    label: string;
}): import("react").JSX.Element;
export declare function PoiseSettingsPage({ title, children, onHelp, onReset }: ChildrenProps & {
    title?: string;
    onHelp: () => void;
    onReset?: () => void;
}): import("react").JSX.Element;
export declare function PoiseSettingsSection({ title, children }: ChildrenProps & {
    title: string;
}): import("react").JSX.Element;
export declare function PoiseSettingsRow({ label, hint, children }: Description & {
    children: (props: {
        id: string;
        'aria-describedby'?: string;
    }) => ReactNode;
}): import("react").JSX.Element;
export declare function PoiseToggleRow({ checked, onChange, ...description }: Description & {
    checked: boolean;
    onChange: (v: boolean) => void;
}): import("react").JSX.Element;
export declare function PoisePickerRow({ value, choices, onChange, ...description }: Description & {
    value: string;
    choices: readonly {
        label: string;
        value: string;
    }[];
    onChange: (v: string) => void;
}): import("react").JSX.Element;
export declare function PoiseSliderRow({ value, min, max, step, onChange, format, ...description }: Description & {
    value: number;
    min: number;
    max: number;
    step?: number;
    onChange: (v: number) => void;
    format?: (v: number) => string;
}): import("react").JSX.Element;
export declare function PoiseActionRow({ onPress, action, ...description }: Command & Description & {
    action: string;
}): import("react").JSX.Element;
export declare function PoiseResetBar({ onReset }: {
    onReset: () => void;
}): import("react").JSX.Element;
export type PoiseMenuItem = Command & {
    disabled?: boolean;
    mark?: PoiseMarkName;
};
export declare function PoiseMenu({ label, items }: {
    label: string;
    items: readonly PoiseMenuItem[];
}): import("react").JSX.Element;
export declare function PoiseConfirmation(props: {
    open: boolean;
    title: string;
    consequence: string;
    recovery: string;
    confirmTitle: string;
    onConfirm: () => void;
    onCancel: () => void;
}): import("react").JSX.Element | null;
type Presentation = 'firstLaunch' | 'reopened' | null;
/** One durable dismissal per app. A storage error stays observable to the host. */
export declare function usePoiseFirstRun(key: string): {
    presentation: Presentation;
    storageError: unknown;
    reopen: () => void;
    onDismiss: () => void;
};
export declare function PoiseFirstRun(props: {
    appName: string;
    summary: string;
    steps: string[];
    enterTitle?: string;
    presentation: Presentation;
    onDismiss: () => void;
}): import("react").JSX.Element | null;
export declare function PoiseEmptyState({ title, message, action }: {
    title: string;
    message: string;
    action?: Command;
}): import("react").JSX.Element;
export declare function PoiseNotice({ message, onDismiss, onUndo }: {
    message: string;
    onDismiss: () => void;
    onUndo?: () => void;
}): import("react").JSX.Element;
export declare function PoiseCornerControl({ primary, secondary, hand }: {
    primary: readonly Action[];
    secondary: readonly Action[];
    hand?: 'left' | 'right';
}): import("react").JSX.Element;
