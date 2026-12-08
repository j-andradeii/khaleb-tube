---
name: forms
description: |
  Forms: Zod 4 schemas in models/schemas, useForm + zodResolver + FormProvider, the Form* wrappers
  (FormInput, FormPassword, FormError), input-formatters.ts, useScrollToFirstError, submit through a mutation
  hook, and error/success display.

  Use when: adding or changing a form, a schema, a Form* component, an input format, or a submit flow.

  Keywords: zod, schema, z.infer, react-hook-form, useForm, zodResolver, FormProvider, Controller, FormInput,
  FormPassword, FormError, format, INPUT_FORMATTERS, scrollToError, handleSubmit, p-invalid, data-form-error
---

# Forms

Reference implementation: `src/app/(auth)/signin/SignInClient.tsx`.

## The rules

1. **Schema first**, in `models/schemas/<kebab>.schema.ts`; messages from `FORM_MESSAGES`, limits from
   `VALIDATION`. The form type is `z.infer<typeof schema>`. *Why:* one source for client and route-handler
   validation.
2. **Wiring:** `useForm<T>({ resolver: zodResolver(schema), defaultValues })` → `<FormProvider {...methods}>` →
   `<form onSubmit={methods.handleSubmit(onSubmit, scrollToError)} noValidate>`. Every field has a default.
3. **Fields are `Form*` wrappers** bound by `name` through `useFormContext` + `Controller`. Each shows its
   label, the required mark (`showRequired`), sets `p-invalid` + `aria-invalid`, and renders `FormError`.
4. **New input wrappers** follow `FormInput.tsx`: `React.memo`, `interface <Name>Props`, `useId()` ids,
   `aria-describedby` to the error, export from `components/forms/index.ts`.
5. **Input formats are data**: add an entry to `INPUT_FORMATTERS` and pass `format="<key>"`. Never add a
   boolean prop per format. *Why:* open/closed.
6. **Submit through a mutation hook** (`api-client`). Show `mutation.error.message` in a PrimeReact `Message`;
   disable/spin the button with `loading={mutation.isPending}`.
7. **Invalid submit scrolls**: always pass `useScrollToFirstError()` as the second `handleSubmit` argument.
8. **A form that posts to a route handler** is re-validated there with the same schema (`security`).

## Legacy and drift

None yet.

## Checklist before shipping

- [ ] Schema in `models/schemas`, type from `z.infer`, messages from `FORM_MESSAGES`
- [ ] `handleSubmit(onSubmit, scrollToError)`; all fields have defaults
- [ ] Fields are `Form*` wrappers; new wrappers exported from the barrel
- [ ] Server re-validates with the same schema (route handlers)
- [ ] Form submission against real services is an M line for the owner

## Related skills

[`api-client`](../api-client/SKILL.md), [`security`](../security/SKILL.md), [`ui-ux`](../ui-ux/SKILL.md)
