---
name: JSX code-snippet rendering
description: How to safely render multi-line code snippets (curl, C++, JSON) inside JSX without breaking the Babel/TS parser.
---

Rendering a code snippet inside a `<pre>` by hand-mixing literal braces/quotes with JSX expression containers (e.g. `{'{'}`, escaped `\\"` inside JSX text, or raw `${VAR}` template-looking text as JSX children) reliably breaks the Babel JSX parser with confusing "unexpected token" errors deep in the stack trace, especially in multi-line snippets combining `<span>` styling with raw code characters.

**Why:** JSX text nodes are not a great place to hand-splice curly braces and quotes; the parser tries to interpret `{...}` as expressions and gets confused by adjacent literal braces/quotes.

**How to apply:** Build the snippet as a plain string array (one line per array entry, plain JS string escaping) and render with `{lines.join('\n')}` inside `<pre>`. Avoid inline `<span>` syntax highlighting mixed with raw brace/quote characters — use a single plain-text block instead.
