export type DialogButtonRole = 'default' | 'cancel' | 'destructive';

export type DialogButton = {
  label: string;
  role?: DialogButtonRole;
  onPress?: () => void;
};

export type DialogPayload = {
  title: string;
  message?: string;
  buttons: DialogButton[];
};

type Presenter = (payload: DialogPayload) => void;

let presenter: Presenter | null = null;
const pending: DialogPayload[] = [];

/** Called once by AppDialogHost to receive imperative dialogs. */
export function registerDialogPresenter(fn: Presenter) {
  presenter = fn;
  if (pending.length) {
    const batch = pending.splice(0, pending.length);
    for (const p of batch) fn(p);
  }
  return () => {
    if (presenter === fn) presenter = null;
  };
}

function present(payload: DialogPayload) {
  if (presenter) presenter(payload);
  else pending.push(payload);
}

/** Branded one-button alert (replaces Alert.alert / window.alert). */
export function notify(title: string, message?: string) {
  present({
    title,
    message,
    buttons: [{ label: 'OK', role: 'default' }],
  });
}

/** Branded yes/no prompt. Resolves true when confirmed. */
export function confirmAsync(
  title: string,
  message: string,
  confirmLabel = 'OK',
  destructive = false
): Promise<boolean> {
  return new Promise((resolve) => {
    present({
      title,
      message,
      buttons: [
        {
          label: 'Cancel',
          role: 'cancel',
          onPress: () => resolve(false),
        },
        {
          label: confirmLabel,
          role: destructive ? 'destructive' : 'default',
          onPress: () => resolve(true),
        },
      ],
    });
  });
}
