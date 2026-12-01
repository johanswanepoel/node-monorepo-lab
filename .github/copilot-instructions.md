# Copilot Repository Instructions

## Scope

These instructions apply to implementation work in this repository.

## Engineering rules

- Use TypeScript strict mode and strong types.
- Keep Express routes thin; put application logic in injectable services.
- Avoid hardcoded configuration and secrets.
- Validate REST and event payloads at service boundaries.
- Use explicit event contracts with event name and schema version.
- Make event handlers idempotent and safe for at-least-once delivery.
- Propagate correlation IDs and OpenTelemetry trace context.
- Prefer focused abstractions over speculative frameworks.
- Add tests for new behavior, including failure paths.
- Do not generate Cloud credentials or secrets in source control.

## Review checklist

- Public APIs have consistent validation and error responses.
- Event contracts are documented and versioned.
- Retry, timeout, and dead-letter behavior is understood.
- Local and emulator-based paths do not require paid cloud infrastructure.
- AI-generated code is independently reviewed and tested.
