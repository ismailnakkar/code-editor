# @ismailnakkar/code-editor

> [!IMPORTANT]
> Moved to [@ismailnakkar/editors](https://github.com/ismailnakkar/editors): import `@ismailnakkar/editors/code`; see its Upgrading section. This package gets no further releases.

An HTML code editor ([CodeMirror 6](https://codemirror.net)) that takes a `<textarea>`'s place. The textarea stays in
the form, hidden, and holds the code, so the form still posts it, the page works without JavaScript, and old input
refills it.

To edit rich text instead, use [@ismailnakkar/rich-text-editor](https://github.com/ismailnakkar/rich-text-editor).

## Install

```bash
npm i @ismailnakkar/code-editor
```

npm also installs the peer dependencies `codemirror` (`^6.0.2`), `@codemirror/lang-html` (`^6.4.12`),
`@codemirror/state` (`^6.0.0`) and `@codemirror/theme-one-dark` (`^6.1.3`). Type declarations are included.

## Usage

```blade
<label for="ad-code">Ad code</label>
<textarea id="ad-code" name="code" data-code-editor>{{ old('code', $ad->code) }}</textarea>
```

CodeMirror weighs a few hundred kB, so load the editor only on pages that have a field:

```js
const fields = document.querySelectorAll('textarea[data-code-editor]');

if (fields.length > 0) {
    import('@ismailnakkar/code-editor/style.css');
    const {codeEditor} = await import('@ismailnakkar/code-editor');

    fields.forEach((field) => codeEditor(field));
}
```

The editor goes after the textarea, or after a `<label>` that wraps it. It reads the textarea once, then writes every
edit into it, and again on `submit`.

The textarea's states are read once too:

- `readonly` makes the editor read-only. `disabled`, on the textarea or its `<fieldset>`, makes it one that can't be
  focused or edited, since the form won't post it.
- `required` is lifted: a hidden field can't show the browser's message, so an empty one would block the submit
  without a word. Validate on the server.

## API

| Name | What it is |
| --- | --- |
| `codeEditor(textarea)` | Puts the editor in the textarea's place. It takes no options and returns nothing. |
| `@ismailnakkar/code-editor/style.css` | The stylesheet. |

## Styling

Import `@ismailnakkar/code-editor/style.css` once, then override these on `:root` or any ancestor of the field. The
shared ones have the same name and default in @ismailnakkar/rich-text-editor, so an app using both sets them once;
this editor's own start with `--editors-code-`.

| Property | Default | Styles | Shared |
| --- | --- | --- | --- |
| `--editors-border` | `1px solid #ced4da` | The frame | Yes |
| `--editors-radius` | `.375rem` | The frame | Yes |
| `--editors-focus-color` | `#2563eb` | The focus ring | Yes |
| `--editors-disabled-opacity` | `.6` | A disabled editor | Yes |
| `--editors-code-font` | `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` | The code | |
| `--editors-code-min-height` | `16em` | The code area's minimum height | |

The code area scrolls past `600px`. The colours are CodeMirror's One Dark theme. For anything else, target
`.editors-code`, the class on CodeMirror's `.cm-editor`.

## Content Security Policy

CodeMirror mounts its styles as a `<style>` element, which a policy without `'unsafe-inline'` in `style-src` refuses,
leaving the editor unstyled. Give the page a nonce the way Vite reads one, and the editor puts it on that element:

```blade
<meta property="csp-nonce" nonce="{{ Vite::cspNonce() }}">
```

The policy then allows it: `style-src 'self' 'nonce-…'`, the same nonce (in Laravel, `Vite::useCspNonce()` in a
middleware). The first editor on a page sets it for every editor after.

## Accessibility

- The text is CodeMirror's multi-line `textbox`. It takes the textarea's `aria-*` attributes (so its
  `aria-describedby` hint or error and `aria-invalid` reach it), and `aria-required` when the textarea is `required`,
  all read once, when the editor is made. A `readonly` textarea gives it `aria-readonly`, a disabled one
  `aria-disabled`.
- Without `aria-labelledby` or `aria-label`, the text is named by the textarea's labels, minus any `hidden` or
  `aria-hidden` content. Clicking a label focuses the text.
- A textarea focused when the editor is made, such as a refused field a script focused on load, hands its focus to
  the text, and the editor is centred on the screen. Otherwise the editor takes no focus.
- The frame is ringed while the text has focus.
- Tab leaves the editor; it does not indent.

## Testing

The editor needs a DOM, so run your app's tests in happy-dom or jsdom (Vitest: `environment: 'happy-dom'`).

Run this package's suite with `npm test`.

## Upgrading

### From 3.0

Nothing to change: require `^3.1.0` to have a textarea focused on load hand its focus to the editor.

### From 2.1

- `codeEditor()` returns nothing. `CodeEditor.view`, `CodeEditor.destroy()` and the `CodeEditor` type are gone: drop
  any use of them, and import only `codeEditor`.
- `--editors-code-max-height` is gone. The code area still scrolls past `600px`; drop the property where the app sets
  it.

### From 1.0

- `--editors-mono-font` is now `--editors-code-font`, with the same default, beside the other `--editors-code-*`
  properties. Rename it where the app sets it: the old name no longer applies.
