export type RegistrationFieldErrors = Record<string, string[]>;

export type RegistrationActionState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: RegistrationFieldErrors }
  | { status: "success"; message: string };

export const initialRegistrationActionState: RegistrationActionState = { status: "idle" };
