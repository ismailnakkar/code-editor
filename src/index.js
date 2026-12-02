import {basicSetup, EditorView} from 'codemirror';
import {EditorState} from '@codemirror/state';
import {html} from '@codemirror/lang-html';
import {oneDark} from '@codemirror/theme-one-dark';
import {takeOver, textboxAttributes} from './field.js';

// Vite's convention for a page's CSP nonce. Browsers hide a nonce attribute from getAttribute once a CSP applies, so
// the property is read first.
const cspNonce = () => {
    const meta = document.querySelector('meta[property="csp-nonce"]');

    return meta?.nonce || meta?.getAttribute('nonce') || '';
};

export function codeEditor(textarea) {
    // A disabled field is never posted: its editor takes no focus and no edits.
    const disabled = textarea.matches(':disabled');

    const sync = () => {
        textarea.value = view.state.doc.toString();
    };

    const view = new EditorView({
        doc: textarea.value,
        extensions: [
            basicSetup,
            html(),
            oneDark,
            // CodeMirror mounts its styles as a <style> element, which a CSP without 'unsafe-inline' refuses unnonced.
            EditorView.cspNonce.of(cspNonce()),
            // style.css draws the frame on this class.
            EditorView.editorAttributes.of({class: 'editors-code'}),
            EditorView.contentAttributes.of(textboxAttributes(textarea)),
            EditorState.readOnly.of(disabled || textarea.readOnly),
            EditorView.editable.of(!disabled),
            EditorView.updateListener.of((update) => {
                if (update.docChanged) {
                    sync();
                }
            }),
        ],
    });

    const restore = takeOver(textarea, view.dom, {focus: () => view.focus(), sync});

    return {
        view,
        destroy() {
            view.destroy();
            restore();
        },
    };
}
