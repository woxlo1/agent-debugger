# Localization

English is the source language. The initial translation targets are Japanese (`ja`), Simplified Chinese (`zh-CN`), Traditional Chinese (`zh-TW`) and Korean (`ko`). Translation coverage is pending.

Use stable keys for user-facing messages. Keep event identifiers, protocol fields, commands and paths literal. Pass counts and timestamps as named values and format them with the selected locale. Keep the two Chinese catalogs distinct and fall back to English for missing keys.

Before enabling a locale, check key and placeholder parity, missing-key fallback, persisted selection and narrow layouts. Verify that switching languages preserves the selected trace and produces identical machine-readable exports. Use synthetic content for translation review.
